export interface ProcessedCalligraphyAssets {
  /** Transparent PNG data URLs for Desktop horizontal layout (shared natural baseline) */
  horizontalWords: [string, string, string];
  /** Transparent PNG data URLs for Mobile vertical calligraphy layout (tightly trimmed per word) */
  verticalWords: [string, string, string];
  /** Aspect ratios (width / height) of horizontal word slices for smooth layout sizing */
  horizontalRatios: [number, number, number];
  /** Transparent PNG data URL of the vermilion red seal (ấn triện) */
  sealUrl: string;
  /** Transparent PNG data URL of combined signature + small calligraphy seal */
  compositeTransparentUrl: string;
  /** Pure-white-backed PNG data URL of combined signature + small seal for Word/PDF export */
  compositeWhiteUrl: string;
  /** Pixel dimensions of the combined signature + seal image */
  compositeWidth: number;
  compositeHeight: number;
}

let cachedAssetsPromise: Promise<ProcessedCalligraphyAssets | null> | null = null;

const loadImageFromUrl = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch asset: ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        const objUrl = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(objUrl);
          resolve(img);
        };
        img.onerror = (err) => {
          URL.revokeObjectURL(objUrl);
          reject(err);
        };
        img.src = objUrl;
      })
      .catch(reject);
  });

const sliceCanvas = (
  src: HTMLCanvasElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number
): HTMLCanvasElement => {
  const out = document.createElement('canvas');
  out.width = Math.max(1, sw);
  out.height = Math.max(1, sh);
  const ctx = out.getContext('2d');
  if (ctx) {
    ctx.drawImage(src, sx, sy, sw, sh, 0, 0, out.width, out.height);
  }
  return out;
};

const findTightBounds = (
  alphaMap: Uint8Array,
  w: number,
  h: number,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  alphaThreshold = 14
) => {
  let minX = x1;
  let maxX = x0;
  let minY = y1;
  let maxY = y0;
  let found = false;

  for (let y = y0; y <= y1; y++) {
    const rowOff = y * w;
    for (let x = x0; x <= x1; x++) {
      if (alphaMap[rowOff + x] > alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        found = true;
      }
    }
  }

  return found ? { minX, maxX, minY, maxY } : null;
};

const findBestSplitX = (
  colInkSum: Float32Array,
  rangeStart: number,
  rangeEnd: number
): number => {
  const start = Math.max(0, Math.floor(rangeStart));
  const end = Math.min(colInkSum.length - 1, Math.ceil(rangeEnd));

  // Prefer the widest near-zero ink gap inside the target range
  let bestRunStart = -1;
  let bestRunLen = 0;
  let curStart = -1;
  let curLen = 0;

  for (let x = start; x <= end; x++) {
    if (colInkSum[x] <= 24) {
      if (curStart === -1) curStart = x;
      curLen++;
      if (curLen > bestRunLen) {
        bestRunLen = curLen;
        bestRunStart = curStart;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }

  if (bestRunLen > 0) {
    return Math.round(bestRunStart + bestRunLen / 2);
  }

  // Fallback: column with minimum total ink inside the range
  let minX = Math.round((start + end) / 2);
  let minVal = Number.POSITIVE_INFINITY;
  for (let x = start; x <= end; x++) {
    if (colInkSum[x] < minVal) {
      minVal = colInkSum[x];
      minX = x;
    }
  }
  return minX;
};

/**
 * Remove paper background from black sumi-e calligraphy JPEG cleanly into a transparent PNG,
 * preserving dry-brush bristles without white halos, and segment into "Đỗ", "Tiến", "Sơn".
 */
const processCalligraphyImage = (img: HTMLImageElement) => {
  const natW = img.naturalWidth || 1600;
  const natH = img.naturalHeight || 360;
  const scale = natW > 1600 ? 1600 / natW : 1;
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  const alphaMap = new Uint8Array(w * h);

  // Sample average paper luminance from outer borders to adapt cleanly to paper tone
  let borderLumSum = 0;
  let borderCount = 0;
  for (let x = 0; x < w; x += 4) {
    for (const y of [2, h - 3]) {
      const idx = (y * w + x) * 4;
      borderLumSum += 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      borderCount++;
    }
  }
  const paperLum = borderCount > 0 ? borderLumSum / borderCount : 244;
  const whiteCutoff = Math.min(232, Math.max(206, paperLum - 18));
  const blackFloor = 28;
  const lumSpan = Math.max(1, whiteCutoff - blackFloor);

  for (let p = 0; p < w * h; p++) {
    const idx = p * 4;
    const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    if (lum >= whiteCutoff) {
      data[idx] = 0;
      data[idx + 1] = 0;
      data[idx + 2] = 0;
      data[idx + 3] = 0;
      alphaMap[p] = 0;
    } else {
      const density = Math.min(1, Math.max(0, (whiteCutoff - lum) / lumSpan));
      const alpha = Math.round(Math.pow(density, 0.86) * 255);
      // Rich sumi-e ink charcoal tone (un-premultiplied so edges have zero white fringe)
      data[idx] = 18;
      data[idx + 1] = 16;
      data[idx + 2] = 15;
      data[idx + 3] = alpha;
      alphaMap[p] = alpha;
    }
  }
  ctx.putImageData(imageData, 0, 0);

  const fullBounds = findTightBounds(alphaMap, w, h, 0, w - 1, 0, h - 1, 14) || {
    minX: 0,
    maxX: w - 1,
    minY: 0,
    maxY: h - 1,
  };

  const pad = Math.max(4, Math.round(w * 0.004));
  const fx0 = Math.max(0, fullBounds.minX - pad);
  const fy0 = Math.max(0, fullBounds.minY - pad);
  const fx1 = Math.min(w - 1, fullBounds.maxX + pad);
  const fy1 = Math.min(h - 1, fullBounds.maxY + pad);
  const fullCanvas = sliceCanvas(canvas, fx0, fy0, fx1 - fx0 + 1, fy1 - fy0 + 1);

  // Column ink sum across the trimmed calligraphy width for word splitting ("Đỗ" | "Tiến" | "Sơn")
  const trimmedW = fullBounds.maxX - fullBounds.minX + 1;
  const colInkSum = new Float32Array(w);
  for (let x = fullBounds.minX; x <= fullBounds.maxX; x++) {
    let sum = 0;
    for (let y = fullBounds.minY; y <= fullBounds.maxY; y++) {
      sum += alphaMap[y * w + x];
    }
    colInkSum[x] = sum;
  }

  // Band 1: gap between "Đỗ" and "Tiến" (~23%-39% of trimmed width)
  // Band 2: gap between "Tiến" and "Sơn" (~60%-76% of trimmed width)
  const split1 = findBestSplitX(
    colInkSum,
    fullBounds.minX + trimmedW * 0.23,
    fullBounds.minX + trimmedW * 0.39
  );
  const split2 = findBestSplitX(
    colInkSum,
    fullBounds.minX + trimmedW * 0.60,
    fullBounds.minX + trimmedW * 0.76
  );

  const segments: Array<[number, number]> = [
    [fullBounds.minX, Math.max(fullBounds.minX + 1, split1)],
    [split1, Math.max(split1 + 1, split2)],
    [split2, fullBounds.maxX],
  ];

  const horizontalWords: string[] = [];
  const horizontalRatios: number[] = [];
  const verticalWords: string[] = [];

  for (const [sx0, sx1] of segments) {
    const wb = findTightBounds(alphaMap, w, h, sx0, sx1, fullBounds.minY, fullBounds.maxY, 14) || {
      minX: sx0,
      maxX: sx1,
      minY: fullBounds.minY,
      maxY: fullBounds.maxY,
    };

    const wx0 = Math.max(0, wb.minX - pad);
    const wx1 = Math.min(w - 1, wb.maxX + pad);
    const wy0 = Math.max(0, wb.minY - pad);
    const wy1 = Math.min(h - 1, wb.maxY + pad);

    // Horizontal slice keeps full common vertical height (fy0..fy1) so the natural baseline aligns
    const hCanvas = sliceCanvas(canvas, wx0, fy0, wx1 - wx0 + 1, fy1 - fy0 + 1);
    horizontalWords.push(hCanvas.toDataURL('image/png'));
    horizontalRatios.push(hCanvas.width / Math.max(1, hCanvas.height));

    // Vertical slice uses tight Y bounds so each calligraphy word centers cleanly in vertical scroll
    const vCanvas = sliceCanvas(canvas, wx0, wy0, wx1 - wx0 + 1, wy1 - wy0 + 1);
    verticalWords.push(vCanvas.toDataURL('image/png'));
  }

  return {
    fullCanvas,
    horizontalWords: horizontalWords as [string, string, string],
    horizontalRatios: horizontalRatios as [number, number, number],
    verticalWords: verticalWords as [string, string, string],
  };
};

/**
 * Remove off-white paper background from vermilion red seal (ấn triện) using chromatic redness,
 * preserving weathered stone-carved edges & un-premultiplying color to avoid white halos.
 */
const processSealImage = (img: HTMLImageElement): HTMLCanvasElement => {
  const natW = img.naturalWidth || 512;
  const natH = img.naturalHeight || 512;
  const targetSize = Math.min(512, Math.max(natW, natH));
  const scale = targetSize / Math.max(natW, natH);
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  const alphaMap = new Uint8Array(w * h);

  const paperR = 246;
  const paperG = 245;
  const paperB = 242;

  for (let p = 0; p < w * h; p++) {
    const idx = p * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const redness = r - 0.5 * (g + b);

    if (redness <= 14) {
      data[idx] = 0;
      data[idx + 1] = 0;
      data[idx + 2] = 0;
      data[idx + 3] = 0;
      alphaMap[p] = 0;
    } else {
      const aNorm = Math.min(1, Math.max(0, (redness - 12) / 96));
      const alpha = Math.round(Math.pow(aNorm, 0.85) * 255);
      const aEff = Math.max(0.18, alpha / 255);

      // Color decontamination against paper white so vermilion edges stay vibrant
      const inkR = Math.min(220, Math.max(155, Math.round((r - (1 - aEff) * paperR) / aEff)));
      const inkG = Math.min(72, Math.max(24, Math.round((g - (1 - aEff) * paperG) / aEff)));
      const inkB = Math.min(54, Math.max(18, Math.round((b - (1 - aEff) * paperB) / aEff)));

      data[idx] = inkR;
      data[idx + 1] = inkG;
      data[idx + 2] = inkB;
      data[idx + 3] = alpha;
      alphaMap[p] = alpha;
    }
  }
  ctx.putImageData(imageData, 0, 0);

  const bounds = findTightBounds(alphaMap, w, h, 0, w - 1, 0, h - 1, 18);
  if (!bounds) return canvas;

  const pad = 4;
  const sx = Math.max(0, bounds.minX - pad);
  const sy = Math.max(0, bounds.minY - pad);
  const sw = Math.min(w - sx, bounds.maxX - bounds.minX + 1 + pad * 2);
  const sh = Math.min(h - sy, bounds.maxY - bounds.minY + 1 + pad * 2);
  return sliceCanvas(canvas, sx, sy, sw, sh);
};

/**
 * Compose calligraphy signature + small traditional red seal (ấn triện) tucked cleanly at lower-right.
 */
const buildCompositeSignature = (
  sigCanvas: HTMLCanvasElement,
  sealCanvas: HTMLCanvasElement
) => {
  const sigW = sigCanvas.width;
  const sigH = sigCanvas.height;

  // Delicate small seal (~42% of calligraphy height, traditional painting proportion)
  const sealSize = Math.max(24, Math.round(sigH * 0.42));
  const gap = Math.round(sigH * 0.14);
  const totalW = sigW + gap + sealSize;
  const totalH = sigH;

  const sealX = sigW + gap;
  // Sit slightly above the lowest descender tip so it aligns gracefully with "Sơn"
  const sealY = Math.round(sigH * 0.48);

  const transparentCanvas = document.createElement('canvas');
  transparentCanvas.width = totalW;
  transparentCanvas.height = totalH;
  const tCtx = transparentCanvas.getContext('2d');
  if (tCtx) {
    tCtx.imageSmoothingEnabled = true;
    tCtx.imageSmoothingQuality = 'high';
    tCtx.drawImage(sigCanvas, 0, 0, sigW, sigH);
    tCtx.drawImage(sealCanvas, sealX, sealY, sealSize, sealSize);
  }

  const whiteCanvas = document.createElement('canvas');
  whiteCanvas.width = totalW;
  whiteCanvas.height = totalH;
  const wCtx = whiteCanvas.getContext('2d');
  if (wCtx) {
    wCtx.fillStyle = '#ffffff';
    wCtx.fillRect(0, 0, totalW, totalH);
    wCtx.drawImage(transparentCanvas, 0, 0);
  }

  return {
    compositeTransparentUrl: transparentCanvas.toDataURL('image/png'),
    compositeWhiteUrl: whiteCanvas.toDataURL('image/png'),
    compositeWidth: totalW,
    compositeHeight: totalH,
  };
};

export const loadProcessedCalligraphyAssets = (
  sigPath: string,
  sealPath: string
): Promise<ProcessedCalligraphyAssets | null> => {
  if (!cachedAssetsPromise) {
    cachedAssetsPromise = Promise.all([
      loadImageFromUrl(sigPath),
      loadImageFromUrl(sealPath),
    ])
      .then(([sigImg, sealImg]) => {
        const cal = processCalligraphyImage(sigImg);
        const sealCanvas = processSealImage(sealImg);
        const composite = buildCompositeSignature(cal.fullCanvas, sealCanvas);
        return {
          horizontalWords: cal.horizontalWords,
          verticalWords: cal.verticalWords,
          horizontalRatios: cal.horizontalRatios,
          sealUrl: sealCanvas.toDataURL('image/png'),
          ...composite,
        };
      })
      .catch((err) => {
        console.error('Failed to process calligraphy assets:', err);
        cachedAssetsPromise = null;
        return null;
      });
  }
  return cachedAssetsPromise;
};
