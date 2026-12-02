import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Copy, Check, CheckCheck, Info, Languages, User, FileText, Search, Lock, Camera, Upload, Eye, EyeOff, X, RotateCcw, LogOut, ChevronDown, Download, FileType, Dog, BookOpen, Contrast, Columns, FlipHorizontal, FlipVertical, Save, Loader2, Trash2, AlertTriangle } from 'lucide-react';
import { Document as DocxDocument, Packer, Paragraph, TextRun, AlignmentType, SectionType, BorderStyle, PageBorderDisplay, PageBorderOffsetFrom, Table, TableRow, TableCell, WidthType, VerticalAlign, UnderlineType, ImageRun } from 'docx';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Document, Page, pdfjs } from 'react-pdf';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ReferenceDot, AreaChart, Area, ReferenceArea } from 'recharts';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from './utils/cropImage';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { ATLAS_DATA, AtlasEntry } from './data';
import { DBAC_DATA_BOY } from './dbac_data';
import { DBAC_DATA_GIRL } from './dbac_data_girl';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const MagnifiablePage = ({ pageNumber, width, isActive, cropTopTwoThirds }: { pageNumber: number, width: number, isActive: boolean, cropTopTwoThirds?: boolean }) => {
  const ZOOM_LEVEL = 2;
  const LOUPE_SIZE = 220;
  const containerRef = useRef<HTMLDivElement>(null);
  const loupeRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isActive || !containerRef.current || !loupeRef.current || !innerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    
    loupeRef.current.style.opacity = '1';
    loupeRef.current.style.visibility = 'visible';
    loupeRef.current.style.display = 'block';
    
    loupeRef.current.style.left = `${x - LOUPE_SIZE / 2}px`;
    loupeRef.current.style.top = `${y - LOUPE_SIZE / 2}px`;
    
    innerRef.current.style.left = `${-x * ZOOM_LEVEL + LOUPE_SIZE / 2}px`;
    innerRef.current.style.top = `${-y * ZOOM_LEVEL + LOUPE_SIZE / 2}px`;
  };

  const handleMouseLeave = () => {
    if (loupeRef.current) {
      loupeRef.current.style.opacity = '0';
      loupeRef.current.style.visibility = 'hidden';
      loupeRef.current.style.display = 'none';
    }
  };

  return (
    <div 
      className={`relative ${isActive ? 'cursor-none' : ''} ${cropTopTwoThirds ? 'overflow-hidden' : ''} flex-shrink-0 touch-none`}
      style={cropTopTwoThirds ? { height: width * 1.35 * 0.67, width } : { width }}
      ref={containerRef}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onTouchStart={handleMouseMove}
      onTouchMove={handleMouseMove}
      onTouchEnd={handleMouseLeave}
      onTouchCancel={handleMouseLeave}
    >
      <Page 
        pageNumber={pageNumber} 
        renderTextLayer={false}
        renderAnnotationLayer={false}
        width={width}
        onRenderError={() => {}}
        className={`bg-white ${isActive ? 'cursor-none' : ''}`}
      />
      {isActive && (
        <div
          ref={loupeRef}
          className="absolute pointer-events-none border-2 border-emerald-500 rounded-xl overflow-hidden shadow-2xl z-50 bg-white"
          style={{
            opacity: 0,
            visibility: 'hidden',
            width: LOUPE_SIZE,
            height: LOUPE_SIZE,
            transition: 'opacity 0.1s ease',
          }}
        >
          <div
            ref={innerRef}
            style={{
              position: 'absolute',
              willChange: 'left, top',
            }}
          >
            <Page 
              pageNumber={pageNumber} 
              renderTextLayer={false}
              renderAnnotationLayer={false}
              width={width * ZOOM_LEVEL}
              onRenderError={() => {}}
              className="bg-white pointer-events-none"
            />
          </div>
          <svg 
            className="absolute top-1/2 left-1/2 w-[25px] h-[25px] -translate-x-1/2 translate-y-0 text-red-600 drop-shadow-[0_0_5px_rgba(220,38,38,1)] pointer-events-none animate-pulse mt-[2px]"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path stroke="rgba(255,255,255,0.8)" strokeWidth="2" strokeLinejoin="round" d="M12 2 L22 22 L2 22 Z" />
          </svg>
        </div>
      )}
    </div>
  );
};

const MagnifiableImage = ({ src, isActive }: { src: string, isActive: boolean }) => {
  const ZOOM_LEVEL = 2;
  const LOUPE_SIZE = 200;
  const imgRef = useRef<HTMLImageElement>(null);
  const loupeRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isActive || !imgRef.current || !loupeRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;
    
    loupeRef.current.style.display = 'block';
    loupeRef.current.style.left = `${x - LOUPE_SIZE / 2}px`;
    loupeRef.current.style.top = `${y - LOUPE_SIZE / 2}px`;
    loupeRef.current.style.backgroundSize = `${imgRef.current.clientWidth * ZOOM_LEVEL}px ${imgRef.current.clientHeight * ZOOM_LEVEL}px`;
    loupeRef.current.style.backgroundPosition = `-${x * ZOOM_LEVEL - LOUPE_SIZE / 2}px -${y * ZOOM_LEVEL - LOUPE_SIZE / 2}px`;
  };

  const handleMouseLeave = () => {
    if (loupeRef.current) {
      loupeRef.current.style.display = 'none';
    }
  };

  return (
    <div 
      className={`relative inline-block max-w-full max-h-[800px] ${isActive ? 'cursor-none' : ''} touch-none`}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onTouchStart={handleMouseMove}
      onTouchMove={handleMouseMove}
      onTouchEnd={handleMouseLeave}
      onTouchCancel={handleMouseLeave}
    >
      <img
        ref={imgRef}
        src={src}
        alt="Patient X-ray"
        className={`max-w-full max-h-[800px] object-contain rounded-xl border border-white/10 bg-black ${isActive ? 'cursor-none' : ''}`}
      />
      {isActive && (
        <div
          ref={loupeRef}
          className="absolute pointer-events-none border-2 border-emerald-500 rounded-xl shadow-2xl z-50 bg-no-repeat bg-[#111]"
          style={{
            display: 'none',
            width: LOUPE_SIZE,
            height: LOUPE_SIZE,
            backgroundImage: `url(${src})`,
          }}
        >
          <svg 
            className="absolute top-1/2 left-1/2 w-[25px] h-[25px] -translate-x-1/2 translate-y-0 text-red-600 drop-shadow-[0_0_5px_rgba(220,38,38,1)] pointer-events-none animate-pulse mt-[2px]"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path stroke="rgba(255,255,255,0.8)" strokeWidth="2" strokeLinejoin="round" d="M12 2 L22 22 L2 22 Z" />
          </svg>
        </div>
      )}
    </div>
  );
};

type PatientRecord = {
  id: string;
  patientName: string;
  patientId: string;
  realAgeYears: number;
  realAgeMonths: number;
  gender: 'boy' | 'girl';
  clinicalReason: string;
  examDate: string;
  boneAge1: string; // Glisanz-Osman
  boneAge2: string; // Gaskin et al
  createdAt: number;
};

const capitalizeNameWords = (str: string) => {
  return str.split(/\s+/).map(word => {
    if (!word) return '';
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  }).join(' ');
};

const BRUSH_DATA_BOY = [
  { ageM: 3, sd: 0.69 },
  { ageM: 6, sd: 1.13 },
  { ageM: 9, sd: 1.43 },
  { ageM: 12, sd: 1.97 },
  { ageM: 18, sd: 3.52 },
  { ageM: 24, sd: 3.92 },
  { ageM: 30, sd: 4.52 },
  { ageM: 36, sd: 5.08 },
  { ageM: 42, sd: 5.40 },
  { ageM: 48, sd: 6.66 },
  { ageM: 54, sd: 8.36 },
  { ageM: 60, sd: 8.79 },
  { ageM: 72, sd: 9.17 },
  { ageM: 84, sd: 8.91 },
  { ageM: 96, sd: 9.10 },
  { ageM: 108, sd: 9.00 },
  { ageM: 120, sd: 9.79 },
  { ageM: 132, sd: 10.09 },
  { ageM: 144, sd: 10.38 },
  { ageM: 156, sd: 10.44 },
  { ageM: 168, sd: 10.72 },
  { ageM: 180, sd: 11.32 },
  { ageM: 192, sd: 12.86 },
  { ageM: 204, sd: 13.05 }
];

const BRUSH_DATA_GIRL = [
  { ageM: 3, sd: 0.72 },
  { ageM: 6, sd: 1.16 },
  { ageM: 9, sd: 1.36 },
  { ageM: 12, sd: 1.77 },
  { ageM: 18, sd: 3.49 },
  { ageM: 24, sd: 4.64 },
  { ageM: 30, sd: 5.37 },
  { ageM: 36, sd: 5.97 },
  { ageM: 42, sd: 7.48 },
  { ageM: 48, sd: 8.98 },
  { ageM: 54, sd: 10.73 },
  { ageM: 60, sd: 11.65 },
  { ageM: 72, sd: 10.23 },
  { ageM: 84, sd: 9.64 },
  { ageM: 96, sd: 10.23 },
  { ageM: 108, sd: 10.74 },
  { ageM: 120, sd: 11.73 },
  { ageM: 132, sd: 11.94 },
  { ageM: 144, sd: 10.24 },
  { ageM: 156, sd: 10.67 },
  { ageM: 168, sd: 11.30 },
  { ageM: 180, sd: 9.23 },
  { ageM: 192, sd: 7.31 }
];

const BX_CHINA05_CORRECTIONS = [
  { age: 2.0, boy: 0.0, girl: -0.2 },
  { age: 2.5, boy: -0.1, girl: -0.2 },
  { age: 3.0, boy: -0.2, girl: 0.1 },
  { age: 3.5, boy: -0.2, girl: 0.3 },
  { age: 4.0, boy: -0.1, girl: 0.4 },
  { age: 4.5, boy: -0.0, girl: 0.4 },
  { age: 5.0, boy: 0.0, girl: 0.3 },
  { age: 5.5, boy: 0.1, girl: 0.1 },
  { age: 6.0, boy: 0.2, girl: -0.1 },
  { age: 6.5, boy: 0.3, girl: -0.1 },
  { age: 7.0, boy: 0.5, girl: 0.2 },
  { age: 7.5, boy: 0.6, girl: 0.3 },
  { age: 8.0, boy: 0.5, girl: 0.2 },
  { age: 8.5, boy: 0.4, girl: 0.1 },
  { age: 9.0, boy: 0.3, girl: -0.0 },
  { age: 9.5, boy: 0.2, girl: -0.1 },
  { age: 10.0, boy: 0.1, girl: -0.1 },
  { age: 10.5, boy: 0.0, girl: -0.2 },
  { age: 11.0, boy: -0.1, girl: -0.2 },
  { age: 11.5, boy: -0.2, girl: -0.3 },
  { age: 12.0, boy: -0.4, girl: -0.5 },
  { age: 12.5, boy: -0.5, girl: -0.6 },
  { age: 13.0, boy: -0.4, girl: -0.7 },
  { age: 13.5, boy: -0.4, girl: -0.8 },
  { age: 14.0, boy: -0.4, girl: -0.9 },
  { age: 14.5, boy: -0.5, girl: -1.0 },
  { age: 15.0, boy: -0.7, girl: -1.2 },
  { age: 15.5, boy: -0.9, girl: -1.2 },
  { age: 16.0, boy: -1.0, girl: -1.1 },
  { age: 16.5, boy: -1.1, girl: -1.1 },
  { age: 17.0, boy: -1.2, girl: -1.2 }
];

function getBxChina05Age(baDecimal: number, gender: 'boy' | 'girl') {
  if (baDecimal < 2.0) {
    return baDecimal + BX_CHINA05_CORRECTIONS[0][gender];
  }
  if (baDecimal >= 17.0) {
    return baDecimal + BX_CHINA05_CORRECTIONS[BX_CHINA05_CORRECTIONS.length - 1][gender];
  }
  
  for (let i = 0; i < BX_CHINA05_CORRECTIONS.length - 1; i++) {
    const lower = BX_CHINA05_CORRECTIONS[i];
    const upper = BX_CHINA05_CORRECTIONS[i + 1];
    if (baDecimal >= lower.age && baDecimal <= upper.age) {
      const fraction = (baDecimal - lower.age) / (upper.age - lower.age);
      const correction = lower[gender] + fraction * (upper[gender] - lower[gender]);
      return baDecimal + correction;
    }
  }
  return baDecimal;
}

function getBrushSdInfo(caMonths: number, gender: 'boy' | 'girl'): {
  sd: number;
  isInterpolated: boolean;
  lowerAgeM?: number;
  upperAgeM?: number;
} {
  const brushData = gender === 'boy' ? BRUSH_DATA_BOY : BRUSH_DATA_GIRL;
  if (caMonths <= brushData[0].ageM) {
    return { sd: brushData[0].sd, isInterpolated: false };
  }
  const last = brushData[brushData.length - 1];
  if (caMonths >= last.ageM) {
    return { sd: last.sd, isInterpolated: false };
  }
  for (let i = 0; i < brushData.length - 1; i++) {
    const lower = brushData[i];
    const upper = brushData[i + 1];
    if (caMonths === lower.ageM) {
      return { sd: lower.sd, isInterpolated: false };
    }
    if (caMonths === upper.ageM) {
      return { sd: upper.sd, isInterpolated: false };
    }
    if (caMonths > lower.ageM && caMonths < upper.ageM) {
      const fraction = (caMonths - lower.ageM) / (upper.ageM - lower.ageM);
      const sd = lower.sd + fraction * (upper.sd - lower.sd);
      return { sd, isInterpolated: true, lowerAgeM: lower.ageM, upperAgeM: upper.ageM };
    }
  }
  return { sd: last.sd, isInterpolated: false };
}

function formatMonthsToAgeText(monthsVal: number): string {
  const clamped = Math.max(0, monthsVal);
  let y = Math.floor(clamped / 12);
  let m = Number((clamped - y * 12).toFixed(1));
  if (m >= 12) {
    y += 1;
    m = 0;
  }
  const mStr = Number.isInteger(m) ? `${m}` : m.toFixed(1);
  return y > 0 ? `${y} tuổi ${mStr} tháng` : `${mStr} tháng`;
}

function getNormalBoneAgeRange(caMonths: number, gender: 'boy' | 'girl') {
  const { sd, isInterpolated, lowerAgeM, upperAgeM } = getBrushSdInfo(caMonths, gender);
  const twoSd = 2 * sd;
  const minMonths = Math.max(0, caMonths - twoSd);
  const maxMonths = caMonths + twoSd;
  const minText = formatMonthsToAgeText(minMonths);
  const maxText = formatMonthsToAgeText(maxMonths);
  return {
    sd,
    twoSd,
    isInterpolated,
    lowerAgeM,
    upperAgeM,
    minMonths,
    maxMonths,
    minText,
    maxText,
    rangeText: `${minText} – ${maxText}`
  };
}

const AUTH_TOKEN_KEY = 'txg_auth_token';
const AUTH_LOCKOUT_KEY = 'txg_auth_lockout';
const STATIC_SALT = 'txgcalc-v2.1.9-static-salt-9f8e7d6c';

// 1000-round stretched SHA-256 digests so plaintext suffix rules never appear in the bundle
const EXPECTED_RULE_DIGESTS: Record<'premium' | 'expert', string> = {
  premium: '5726d16606bf4365896c61a4e4afad9f15ae231660f011723c2829879e155b6d',
  expert: '4e809eeaa6ca246198884800128ad834ee74b92596d5c2f41dec281229bfb079',
};

// Base64-obscured asset paths so literal filenames (.pdf / signature image) do not appear in source or DOM
const ENCODED_ASSET_PATHS: Record<string, string> = {
  'gp-atlas': 'L2F0bGFzLnBkZg==',
  'dbac-male': 'L01hbGUucGRm',
  'dbac-female': 'L0ZlbWFsZSBBdGxhcy5wZGY=',
  'sauve-method': 'L1NhdXZlZ3JhaW4gMDEuanBn',
  'sauve-boy': 'L1NhdXZlIEJveSBSZXN1bHQucG5n',
  'sauve-girl': 'L1NhdXZlIEdpcmwgUmVzdWx0LnBuZw==',
  'sig-expert': 'L2Fzc2V0cy9haXN0dWRpby9JTUdfODAzN181YzRlZjU4ZC5qcGVn',
};

const sha256Hex = async (input: string): Promise<string> => {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
};

const stretchRuleDigest = async (role: 'premium' | 'expert', suffix: string): Promise<string> => {
  let h = await sha256Hex(`${role}:${suffix}:${STATIC_SALT}`);
  for (let i = 0; i < 1000; i++) {
    h = await sha256Hex(`${h}:${STATIC_SALT}:${i}`);
  }
  return h;
};

const createClientSessionToken = async (role: 'premium' | 'expert', ruleDigest: string): Promise<string> => {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payloadObj = { role, exp };
  const encodedPayload = btoa(JSON.stringify(payloadObj));
  const sig = await sha256Hex(`${encodedPayload}:${ruleDigest}:${STATIC_SALT}:${navigator.userAgent}`);
  return `${encodedPayload}.${sig}`;
};

const verifyClientSessionToken = async (token: string | null): Promise<'premium' | 'expert' | null> => {
  if (!token || !token.includes('.')) return null;
  try {
    const [encodedPayload, sig] = token.split('.');
    const payload = JSON.parse(atob(encodedPayload));
    if (!payload || (payload.role !== 'premium' && payload.role !== 'expert')) return null;
    if (typeof payload.exp !== 'number' || Date.now() > payload.exp) return null;
    const role: 'premium' | 'expert' = payload.role;
    const expectedSig = await sha256Hex(
      `${encodedPayload}:${EXPECTED_RULE_DIGESTS[role]}:${STATIC_SALT}:${navigator.userAgent}`
    );
    return sig === expectedSig ? role : null;
  } catch {
    return null;
  }
};

const safeStorageGet = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeStorageSet = (key: string, value: string): void => {
  try {
    window.localStorage.setItem(key, value);
  } catch {}
};

const safeStorageRemove = (key: string): void => {
  try {
    window.localStorage.removeItem(key);
  } catch {}
};

const copyTextSafely = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
};

const getStoredTokenRole = (): 'premium' | 'expert' | null => {
  try {
    const token = safeStorageGet(AUTH_TOKEN_KEY);
    if (!token || !token.includes('.')) return null;
    const [encodedPayload] = token.split('.');
    const payload = JSON.parse(atob(encodedPayload));
    if (!payload || (payload.role !== 'premium' && payload.role !== 'expert')) return null;
    if (typeof payload.exp !== 'number' || Date.now() > payload.exp) return null;
    return payload.role;
  } catch {
    return null;
  }
};

const getInitialDraft = () => {
  try {
    const auth = getStoredTokenRole();
    if (!auth) return {};
    const key = auth === 'expert' ? 'dualGP_draft_state_expert' : 'dualGP_draft_state_premium';
    const saved = safeStorageGet(key);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return {};
};

const generateNormalDistributionData = () => {
  const data = [];
  for (let i = -4; i <= 4; i += 0.1) {
    const x = Number(i.toFixed(1));
    const y = (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-(x * x) / 2);
    data.push({ x, y });
  }
  return data;
};

const NormalDistributionChart = ({ zScores }: { zScores: { name: string, z: number, color: string }[] }) => {
  const data = useMemo(() => generateNormalDistributionData(), []);
  
  const minZ = Math.min(...zScores.map(z => z.z), -4);
  const maxZ = Math.max(...zScores.map(z => z.z), 4);
  const domainMin = Math.floor(minZ) - 0.5;
  const domainMax = Math.ceil(maxZ) + 0.5;
  const range = domainMax - domainMin;
  const getPercent = (val: number) => `${((val - domainMin) / range) * 100}%`;
  
  return (
    <div className="w-full mt-2">
      {/* Desktop View: Bell Curve */}
      <div className="hidden md:block w-full h-56 mx-auto mb-6 max-w-2xl">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={180}>
          <AreaChart data={data} margin={{ top: 20, right: 30, bottom: 0, left: 30 }}>
            {/* Shaded area for -2 to +2 Z-score */}
            {/* @ts-ignore */}
            <ReferenceArea x1={-2} x2={2} fill="#ecfdf5" fillOpacity={1} />
            
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} vertical={false} />
            <XAxis 
              dataKey="x" 
              type="number" 
              domain={[domainMin, domainMax]} 
              ticks={[-4, -3, -2, -1, 0, 1, 2, 3, 4].filter(t => t >= domainMin && t <= domainMax)} 
              tick={{ fontSize: 13, fill: '#64748b' }}
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={false}
              dy={10}
            />
            <YAxis hide />
            <Tooltip 
              formatter={(value: any, name: any) => {
                if (name === 'Phân bố bình thường') return [Number(value).toFixed(3), 'Xác suất'];
                return null;
              }}
              labelFormatter={(label) => `Z = ${label}`}
              contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Area type="monotone" dataKey="y" name="Phân bố bình thường" stroke="#94a3b8" fill="none" strokeWidth={3} />
            
            <ReferenceLine x={0} stroke="#94a3b8" strokeDasharray="3 3" />
            <ReferenceLine x={-2} stroke="#10b981" strokeDasharray="3 3" label={{ value: '-2SD', position: 'top', fill: '#059669', fontSize: 13, fontWeight: 'bold' }} />
            <ReferenceLine x={2} stroke="#10b981" strokeDasharray="3 3" label={{ value: '+2SD', position: 'top', fill: '#059669', fontSize: 13, fontWeight: 'bold' }} />
            
            {zScores.map((zObj, idx) => (
              <ReferenceLine 
                  key={`line-${idx}`}
                  x={zObj.z} 
                  stroke={zObj.color} 
                  strokeWidth={2.5} 
              />
            ))}
            {zScores.map((zObj, idx) => (
              <ReferenceDot 
                key={`dot-${idx}`} 
                x={zObj.z} 
                y={(1 / Math.sqrt(2 * Math.PI)) * Math.exp(-(zObj.z * zObj.z) / 2)} 
                r={6} 
                fill={zObj.color} 
                stroke="white" 
                strokeWidth={2}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Mobile View: 1D Line */}
      <div className="md:hidden mt-8 mb-10 mx-2">
        <div className="w-full relative h-12">
          {/* Main axis line */}
          <div className="absolute top-1/2 left-0 w-full h-1.5 bg-gray-200 -mt-[3px] rounded-full" />
          
          {/* -2 to +2 shaded zone */}
          <div 
             className="absolute top-1/2 h-1.5 bg-[#d1fae5] -mt-[3px] opacity-80" 
             style={{ 
               left: getPercent(-2), 
               width: `${(4 / range) * 100}%` 
             }} 
          />
          
          {/* Ticks */}
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].filter(t => t >= domainMin && t <= domainMax).map(tick => (
            <div key={`tick-${tick}`} className="absolute top-1/2 w-[2px] h-3 bg-gray-400 -mt-1.5" style={{ left: getPercent(tick) }}>
              <span className="absolute top-5 left-1/2 -translate-x-1/2 text-[11px] text-gray-500 font-medium">{tick}</span>
              {Math.abs(tick) === 2 && (
                <span className="absolute bottom-5 left-1/2 -translate-x-1/2 text-xs font-bold text-emerald-600 whitespace-nowrap">
                  {tick > 0 ? '+2SD' : '-2SD'}
                </span>
              )}
            </div>
          ))}
          
          {/* ZScores Dots */}
          {zScores.map((zObj, idx) => (
            <div 
              key={`mob-z-${idx}`} 
              className="absolute top-1/2 z-10 w-[18px] h-[18px] rounded-full shadow-sm" 
              style={{ left: `calc(${getPercent(zObj.z)} - 9px)`, backgroundColor: zObj.color, border: '3px solid white', marginTop: '-9px' }}
            />
          ))}
        </div>
      </div>

      {/* Legend & Annotation */}
      <div className="mt-2 flex flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {zScores.map(zObj => (
            <div key={zObj.name} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: zObj.color }} />
              <span className="text-sm font-semibold text-zinc-700">{zObj.name} (Z = {zObj.z.toFixed(2)})</span>
            </div>
          ))}
        </div>
        <p className="text-[13px] text-zinc-500 text-center mt-1 italic max-w-md">
          Z-Score dựa vào Brush data, Stanford<br className="sm:hidden" />(Greulich & Pyle, 1959)
        </p>
      </div>
    </div>
  );
};

const ZCoreWordmark = ({ dark = false, className = '' }: { dark?: boolean; className?: string }) => (
  <span className={`inline-flex items-baseline font-bold tracking-[-0.02em] leading-none select-none ${className}`}>
    <span className="italic font-extrabold text-[#0172E3] pr-[0.04em]">z</span>
    <span className={dark ? 'text-white' : 'text-[#1F1F21]'}>Core</span>
  </span>
);

const buildExportFileName = (ext: string, examDateStr?: string) => {
  const now = new Date();
  const hhmm = `${now.getHours().toString().padStart(2, '0')}${now.getMinutes().toString().padStart(2, '0')}`;
  const todayStr = `${now.getDate().toString().padStart(2, '0')}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getFullYear()}`;
  const ngayKham = (examDateStr || '').replace(/\D/g, '') || todayStr;
  return `TxgCalc zCore ${hhmm} ${ngayKham} BS Do Tien Son.${ext}`;
};

interface ParsedTxgAiData {
  genderLabel: 'nam' | 'nữ' | null;
  baText: string | null;
  baTotalMonths: number | null;
  caText: string | null;
  caTotalMonths: number | null;
  ciText: string | null;
  zScoreText: string | null;
  hasHighUncertainty: boolean;
  bodyText: string;
  plainLine: string;
}

const normalizeSearchText = (str: string) =>
  str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();

const escapeHtml = (str: string) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const extractYearsMonthsText = (rawVal: string): string | null => {
  const cleaned = rawVal.replace(/\([^)]*\)/g, '').trim();
  const ymMatch = cleaned.match(/(\d+(?:[.,]\d+)?)\s*(?:năm|tuổi)(?:\s+(\d+(?:[.,]\d+)?)\s*tháng)?/i);
  if (ymMatch) {
    const years = ymMatch[1];
    const months = ymMatch[2];
    return months !== undefined ? `${years} tuổi ${months} tháng` : `${years} tuổi`;
  }
  const mOnlyMatch = cleaned.match(/(\d+(?:[.,]\d+)?)\s*tháng/i);
  if (mOnlyMatch) {
    return `${mOnlyMatch[1]} tháng`;
  }
  return cleaned ? cleaned.replace(/\bnăm\b/gi, 'tuổi') : null;
};

const parseTxgAiReport = (raw: string): ParsedTxgAiData | null => {
  if (!raw || !raw.trim()) return null;

  const genderMatch =
    raw.match(/giới(?:\s+tính)?\s*[:\-]\s*(nam|nữ)/i) ||
    raw.match(/(?:^|[(\[,])\s*(nam|nữ)\s*(?=,\s*tuổi\s*thực|\))/i);
  const genderLabel: 'nam' | 'nữ' | null = genderMatch
    ? (genderMatch[1].toLowerCase() === 'nam' ? 'nam' : 'nữ')
    : null;

  const txgIqLineMatch = raw.match(
    /(?:TxgIQ(?:\s+DualVision)?|TxgAI®?)(?:\s*\(\s*BA\s*\))?(?:\s*[:\-]|\s+)(.+?)(?=\s*(?:;|\.\s|\.$|[\n\r]|$))/i
  );
  const oldBaLineMatch = !txgIqLineMatch
    ? raw.match(/(?:^|[\n\r•\-])\s*tuổi\s*xương(?:\s*\(\s*BA\s*\))?\s*[:\-]\s*([^\n\r]+)/i)
    : null;
  const baLineMatch = txgIqLineMatch || oldBaLineMatch;
  const baText = baLineMatch ? extractYearsMonthsText(baLineMatch[1]) : null;
  let baTotalMonths: number | null = null;
  if (baLineMatch) {
    const baRaw = baLineMatch[1];
    const parenMonthsMatch = baRaw.match(/\(\s*(\d+(?:[.,]\d+)?)\s*tháng\s*\)/i);
    if (parenMonthsMatch) {
      baTotalMonths = parseFloat(parenMonthsMatch[1].replace(',', '.'));
    } else if (baText) {
      const ymM = baText.match(/(\d+(?:[.,]\d+)?)\s*(?:năm|tuổi)(?:\s+(\d+(?:[.,]\d+)?)\s*tháng)?/i);
      if (ymM) {
        const y = parseFloat(ymM[1].replace(',', '.'));
        const m = ymM[2] !== undefined ? parseFloat(ymM[2].replace(',', '.')) : 0;
        baTotalMonths = y * 12 + m;
      } else {
        const mOnly = baText.match(/(\d+(?:[.,]\d+)?)\s*tháng/i);
        if (mOnly) baTotalMonths = parseFloat(mOnly[1].replace(',', '.'));
      }
    }
  }

  const caLineMatch =
    raw.match(/tuổi\s*thực(?:\s*\(\s*CA\s*\))?\s*[:\-]\s*([^\n\r]+)/i) ||
    raw.match(/tuổi\s*thực(?:\s*\(\s*CA\s*\))?\s+(\d+(?:[.,]\d+)?\s*(?:năm|tuổi)(?:\s+\d+(?:[.,]\d+)?\s*tháng)?|\d+(?:[.,]\d+)?\s*tháng)/i);
  const caText = caLineMatch ? extractYearsMonthsText(caLineMatch[1]) : null;
  let caTotalMonths: number | null = null;
  if (caLineMatch) {
    const caRaw = caLineMatch[1];
    const parenCaMonthsMatch = caRaw.match(/\(\s*(\d+(?:[.,]\d+)?)\s*tháng\s*\)/i);
    if (parenCaMonthsMatch) {
      caTotalMonths = parseFloat(parenCaMonthsMatch[1].replace(',', '.'));
    } else if (caText) {
      const ymM = caText.match(/(\d+(?:[.,]\d+)?)\s*(?:năm|tuổi)(?:\s+(\d+(?:[.,]\d+)?)\s*tháng)?/i);
      if (ymM) {
        const y = parseFloat(ymM[1].replace(',', '.'));
        const m = ymM[2] !== undefined ? parseFloat(ymM[2].replace(',', '.')) : 0;
        caTotalMonths = y * 12 + m;
      } else {
        const mOnly = caText.match(/(\d+(?:[.,]\d+)?)\s*tháng/i);
        if (mOnly) caTotalMonths = parseFloat(mOnly[1].replace(',', '.'));
      }
    }
  }

  let ciText: string | null = null;
  const ciLineMatch = raw.match(/(?:khoảng\s*tin\s*cậy\s*95%|95%\s*CI)\s*(?:[:\-]\s*|\s+)([^\n\r.;]+)/i);
  if (ciLineMatch) {
    const ciVal = ciLineMatch[1].trim();
    const numRangeMatch = ciVal.match(
      /(\d+(?:[.,]\d+)?)\s*(?:tháng)?\s*(?:–|—|-|đến|to)\s*(\d+(?:[.,]\d+)?)\s*(?:tháng)?/i
    );
    if (numRangeMatch) {
      ciText = `${numRangeMatch[1]} đến ${numRangeMatch[2]} tháng`;
    } else {
      const genericRange = ciVal.split(/\s*(?:–|—|-|đến)\s*/i).filter(Boolean);
      if (genericRange.length >= 2) {
        ciText = `${genericRange[0].trim()} đến ${genericRange[1].trim()}`;
      } else if (ciVal) {
        ciText = ciVal;
      }
    }
  }

  let zScoreText: string | null = null;
  const zMatch = raw.match(/z[\s-]*score\s*(?:[:\-]\s*|\s+)([+\-−±]?\s*\d+(?:[.,]\d+)?(?:\s*SD)?)/i);
  if (zMatch) {
    zScoreText = zMatch[1]
      .replace(/−/g, '-')
      .replace(/^([+\-±])\s+/, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const hasHighUncertainty = /độ\s*bất\s*định\s*cao/i.test(raw);

  if (!genderLabel && !baText && !caText && !ciText && !zScoreText && !hasHighUncertainty) {
    return null;
  }

  let body = '';
  const formattedCaText = caText
    ? (/tuổi/i.test(caText) ? caText : `${caText} tuổi`)
    : null;
  const parenParts: string[] = [];
  if (formattedCaText) parenParts.push(`hiện ${formattedCaText}`);
  if (genderLabel) parenParts.push(genderLabel);
  const parenText = parenParts.length > 0 ? `(${parenParts.join(', ')})` : '';
  const subject = parenText ? `của trẻ ${parenText}` : '';

  if (baText) {
    body = `Tuổi xương hiện tại${subject ? ` ${subject}` : ''} là ${baText}`;
  } else if (parenText) {
    body = `Trẻ ${parenText}`;
  }

  if (ciText) {
    body += body ? ` với khoảng tin cậy 95% ${ciText}` : `Khoảng tin cậy 95% ${ciText}`;
  }

  if (zScoreText) {
    body += body ? `; z-score ${zScoreText}` : `z-score ${zScoreText}`;
  }

  if (hasHighUncertainty) {
    body += body ? ' (lưu ý: độ bất định cao)' : 'Lưu ý: độ bất định cao';
  }

  const bodyText = `${body}.`;
  const plainLine = `- Kết quả phân tích độc lập của TxgIQ DualVision zCore (ConvNeXtV2) (tham khảo): ${bodyText}`;

  return {
    genderLabel,
    baText,
    baTotalMonths,
    caText,
    caTotalMonths,
    ciText,
    zScoreText,
    hasHighUncertainty,
    bodyText,
    plainLine,
  };
};

// We get the draft once per component mount
export default function App() {
  const initialDraft = useMemo(() => getInitialDraft(), []);
  
  const [realAgeYears, setRealAgeYears] = useState<number>(initialDraft.realAgeYears ?? 0);
  const [realAgeMonths, setRealAgeMonths] = useState<number>(initialDraft.realAgeMonths ?? 0);
  const [isAgeManuallySet, setIsAgeManuallySet] = useState<boolean>(initialDraft.isAgeManuallySet ?? false);
  const [gender, setGender] = useState<'boy' | 'girl'>(initialDraft.gender ?? 'girl');
  const currentDbacData = gender === 'boy' ? DBAC_DATA_BOY : DBAC_DATA_GIRL;
  const [copied, setCopied] = useState(false);
  const [finalAgeYears, setFinalAgeYears] = useState<number | ''>(initialDraft.finalAgeYears ?? '');
  const [finalAgeMonths, setFinalAgeMonths] = useState<number | ''>(initialDraft.finalAgeMonths ?? '');
  const [clinicalReason, setClinicalReason] = useState<string>(initialDraft.clinicalReason ?? 'Đánh giá tăng trưởng');
  const clinicalOptions = ['Sàng lọc dậy thì sớm', 'Đánh giá tăng trưởng', 'Đánh giá bệnh lý', 'Lý do khác'];
  const [isMagnifierActive, setIsMagnifierActive] = useState(false);
  const [isXrayMagnifierActive, setIsXrayMagnifierActive] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [xrayImage, setXrayImage] = useState<string | null>(null);
  const [unprocessedXrayImage, setUnprocessedXrayImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [aspect, setAspect] = useState<number>(1);
  const [originalAspect, setOriginalAspect] = useState<number>(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isXrayVisible, setIsXrayVisible] = useState(true);
  const [isGpVisible, setIsGpVisible] = useState(true);
  const [isGaskinVisible, setIsGaskinVisible] = useState(true);

  const [isPatientConfirmed, setIsPatientConfirmed] = useState(false);
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);
  const [exportAction, setExportAction] = useState<'docx' | 'pdf' | 'reset' | null>(null);
  const [showExportConfirm, setShowExportConfirm] = useState(false);

  const [patientName, setPatientName] = useState(() => {
    if (initialDraft.patientName) return initialDraft.patientName;
    const auth = getStoredTokenRole();
    if (auth === 'premium' || auth === 'expert') {
      const d = new Date();
      const hhmm = `${d.getHours().toString().padStart(2, '0')}${d.getMinutes().toString().padStart(2, '0')}`;
      return `Ẩn danh ${hhmm}`;
    }
    return '';
  });
  const [patientId, setPatientId] = useState(() => {
    if (initialDraft.patientId) return initialDraft.patientId;
    const auth = getStoredTokenRole();
    if (auth === 'premium' || auth === 'expert') {
      const d = new Date();
      const ddmmyyyy = `${d.getDate().toString().padStart(2, '0')}${(d.getMonth()+1).toString().padStart(2, '0')}${d.getFullYear()}`;
      return `TA ${ddmmyyyy}`;
    }
    return '';
  });
  const [dob, setDob] = useState<string>(initialDraft.dob ?? '');
  const [examDate, setExamDate] = useState(() => {
    if (initialDraft.examDate) return initialDraft.examDate;
    const d = new Date();
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  });
  const [showRef, setShowRef] = useState(false);
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthChecking, setIsAuthChecking] = useState(() => Boolean(safeStorageGet(AUTH_TOKEN_KEY)));
  const [isVerifyingPasscode, setIsVerifyingPasscode] = useState(false);
  const [authError, setAuthError] = useState<string>('');
  const [isExpertMode, setIsExpertMode] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [loginTab, setLoginTab] = useState<'premium' | 'expert'>(initialDraft.loginTab ?? 'premium');
  const [protectedUrls, setProtectedUrls] = useState<Record<string, string>>({});
  
  const [dbacIndex, setDbacIndex] = useState(0);
  const [dbacSelections, setDbacSelections] = useState<Record<string, 'yes' | 'maybe' | 'no'>>(initialDraft.dbacSelections ?? {});
  const [dbacOtherFeatures, setDbacOtherFeatures] = useState<string>(initialDraft.dbacOtherFeatures ?? '');
  const [dbacBoneAgeYears, setDbacBoneAgeYears] = useState<number | ''>(initialDraft.dbacBoneAgeYears ?? '');
  const [dbacBoneAgeMonths, setDbacBoneAgeMonths] = useState<number | ''>(initialDraft.dbacBoneAgeMonths ?? '');
  const [hasAbnormality, setHasAbnormality] = useState<boolean>(initialDraft.hasAbnormality ?? false);
  const [abnormalityDetails, setAbnormalityDetails] = useState<string>(initialDraft.abnormalityDetails ?? '');
  const [dbacNumPages, setDbacNumPages] = useState<number | null>(null);
  const [dbacPageNumber, setDbacPageNumber] = useState<number>(1);
  const [isDbacMagnifierActive, setIsDbacMagnifierActive] = useState(false);
  const [isConsultation, setIsConsultation] = useState<boolean>(initialDraft.isConsultation ?? false);
  const [isLetterMode, setIsLetterMode] = useState<boolean>(initialDraft.isLetterMode ?? false);
  const [isHideAppendix, setIsHideAppendix] = useState<boolean>(initialDraft.isHideAppendix ?? false);
  const [isSigned, setIsSigned] = useState<boolean>(initialDraft.isSigned ?? false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isExportingWord, setIsExportingWord] = useState<boolean>(false);
  const [morphologyEnabled, setMorphologyEnabled] = useState<boolean>(initialDraft.morphologyEnabled ?? false);
  const [morphologyStates, setMorphologyStates] = useState<Record<string, boolean>>(initialDraft.morphologyStates ?? {});
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' | 'info' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [savedFeedback, setSavedFeedback] = useState<boolean>(false);
  const [shortCopied, setShortCopied] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [recordSearchQuery, setRecordSearchQuery] = useState<string>('');

  const showToast = (message: string, tone: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2400);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);
  const atlas1Ref = useRef<HTMLDivElement>(null);
  const atlas2Ref = useRef<HTMLDivElement>(null);
  const [activeAtlasView, setActiveAtlasView] = useState<1 | 2 | null>(null);
  const [vicenteViewMode, setVicenteViewMode] = useState<'single' | 'duet' | 'compare'>('single');

  const [patientRecords, setPatientRecords] = useState<PatientRecord[]>(() => {
    const auth = getStoredTokenRole();
    if (!auth) return [];
    const key = auth === 'expert' ? 'dualGP_patients_expert' : 'dualGP_patients_premium';
    const saved = safeStorageGet(key);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [];
  });

  useEffect(() => {
    const key = isExpertMode ? 'dualGP_patients_expert' : 'dualGP_patients_premium';
    safeStorageSet(key, JSON.stringify(patientRecords));
  }, [patientRecords, isExpertMode]);

  const handleSavePatient = (silent = false) => {
    const record: PatientRecord = {
      id: Date.now().toString(),
      patientName,
      patientId,
      realAgeYears,
      realAgeMonths,
      gender,
      clinicalReason,
      examDate,
      boneAge1: expertBoneAgeYears !== '' ? `${expertBoneAgeYears} tuổi ${expertBoneAgeMonths || 0} tháng` : '',
      boneAge2: dbacBoneAgeYears !== '' ? `${dbacBoneAgeYears} tuổi ${dbacBoneAgeMonths || 0} tháng` : '',
      createdAt: Date.now()
    };
    setPatientRecords(prev => [record, ...prev]);
    if (!silent) {
      setSavedFeedback(true);
      window.setTimeout(() => setSavedFeedback(false), 1800);
      showToast('Đã lưu ca bệnh vào danh sách', 'success');
    }
  };

  const handleDeleteRecord = (id: string) => {
    setPatientRecords(prev => prev.filter(r => r.id !== id));
    setConfirmDeleteId(null);
    showToast('Đã xoá ca khỏi danh sách', 'info');
  };

  const filteredPatientRecords = useMemo(() => {
    const q = normalizeSearchText(recordSearchQuery);
    if (!q) return patientRecords;
    return patientRecords.filter(r => {
      const haystack = normalizeSearchText(
        `${r.patientName || ''} ${r.patientId || ''} ${r.examDate || ''} ${r.clinicalReason || ''} ${r.boneAge1 || ''} ${r.boneAge2 || ''}`
      );
      return haystack.includes(q);
    });
  }, [patientRecords, recordSearchQuery]);

  const handleExportRecords = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(patientRecords, null, 2));
    const fileName = buildExportFileName('json', examDate);
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", fileName);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    showToast(`Đã sao lưu ${patientRecords.length} ca bệnh`, 'success');
  };

  const handleImportRecords = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported)) {
          setPatientRecords(prev => {
            const combined = [...prev, ...imported];
            const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
            return unique.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          });
          showToast(`Đã khôi phục ${imported.length} ca từ file sao lưu`, 'success');
        } else {
          showToast('Sai định dạng file backup.', 'error');
        }
      } catch (err) {
        showToast('Lỗi khi đọc file backup.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // reset input
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY.current && currentScrollY > 50) {
        setIsHeaderVisible(false);
      } else {
        setIsHeaderVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (entry.target === atlas1Ref.current) setActiveAtlasView(1);
          if (entry.target === atlas2Ref.current) setActiveAtlasView(2);
        } else {
          setActiveAtlasView(prev => {
            if (prev === 1 && entry.target === atlas1Ref.current) return null;
            if (prev === 2 && entry.target === atlas2Ref.current) return null;
            return prev;
          });
        }
      });
    }, { threshold: 0.5 });
    
    if (atlas1Ref.current) observer.observe(atlas1Ref.current);
    if (atlas2Ref.current) observer.observe(atlas2Ref.current);
    
    return () => observer.disconnect();
  }, [isExpertMode, isPatientConfirmed]);

  useEffect(() => {
    safeStorageRemove('boneAgeAuth');
    const token = safeStorageGet(AUTH_TOKEN_KEY);
    if (!token) {
      setIsAuthenticated(false);
      setIsAuthChecking(false);
      return;
    }

    let cancelled = false;
    verifyClientSessionToken(token)
      .then((verifiedRole) => {
        if (cancelled) return;
        if (verifiedRole === 'premium' || verifiedRole === 'expert') {
          setIsAuthenticated(true);
          setIsExpertMode(verifiedRole === 'expert');
        } else {
          safeStorageRemove(AUTH_TOKEN_KEY);
          setIsAuthenticated(false);
        }
      })
      .finally(() => {
        if (!cancelled) setIsAuthChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    let cancelled = false;
    const createdUrls: string[] = [];
    const resourceKeys = isExpertMode
      ? ['gp-atlas', 'dbac-male', 'dbac-female', 'sauve-method', 'sauve-boy', 'sauve-girl']
      : ['gp-atlas'];

    Promise.all(
      resourceKeys.map(async (key) => {
        try {
          const encodedPath = ENCODED_ASSET_PATHS[key];
          if (!encodedPath) return null;
          const decodedPath = atob(encodedPath);
          const res = await fetch(decodedPath);
          if (!res.ok) return null;
          const blob = await res.blob();
          const objUrl = URL.createObjectURL(blob);
          createdUrls.push(objUrl);
          return [key, objUrl] as const;
        } catch {
          return null;
        }
      })
    ).then((entries) => {
      if (cancelled) {
        createdUrls.forEach((u) => URL.revokeObjectURL(u));
        return;
      }
      const nextMap: Record<string, string> = {};
      entries.forEach((entry) => {
        if (entry) nextMap[entry[0]] = entry[1];
      });
      setProtectedUrls(nextMap);
    });

    return () => {
      cancelled = true;
      createdUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [isAuthenticated, isExpertMode]);
  
  const [expertBoneAgeYears, setExpertBoneAgeYears] = useState<number | ''>(initialDraft.expertBoneAgeYears ?? '');
  const [expertBoneAgeMonths, setExpertBoneAgeMonths] = useState<number | ''>(initialDraft.expertBoneAgeMonths ?? '');
  const [sauvegrainScore1, setSauvegrainScore1] = useState<number | ''>(initialDraft.sauvegrainScore1 ?? '');
  const [sauvegrainScore2, setSauvegrainScore2] = useState<number | ''>(initialDraft.sauvegrainScore2 ?? '');
  const [sauvegrainScore3, setSauvegrainScore3] = useState<number | ''>(initialDraft.sauvegrainScore3 ?? '');
  const [sauvegrainScore4, setSauvegrainScore4] = useState<number | ''>(initialDraft.sauvegrainScore4 ?? '');
  const [sauvegrainAgeYears, setSauvegrainAgeYears] = useState<number | ''>(initialDraft.sauvegrainAgeYears ?? '');
  const [sauvegrainAgeMonths, setSauvegrainAgeMonths] = useState<number | ''>(initialDraft.sauvegrainAgeMonths ?? '');
  const [isSauvegrainVisible, setIsSauvegrainVisible] = useState<boolean>(false);
  const [txgAiRawText, setTxgAiRawText] = useState<string>(initialDraft.txgAiRawText ?? '');
  const [isTxgAiVisible, setIsTxgAiVisible] = useState<boolean>(true);
  const rawParsedTxgAi = useMemo(() => parseTxgAiReport(txgAiRawText), [txgAiRawText]);
  const txgAiConflict = useMemo(() => {
    if (!rawParsedTxgAi) return null;
    const currentGenderLabel: 'nam' | 'nữ' = gender === 'boy' ? 'nam' : 'nữ';
    const currentCaMonths = realAgeYears * 12 + realAgeMonths;
    const genderMismatch =
      rawParsedTxgAi.genderLabel !== null &&
      rawParsedTxgAi.genderLabel !== currentGenderLabel;
    const ageMismatch =
      rawParsedTxgAi.caTotalMonths !== null &&
      Math.abs(rawParsedTxgAi.caTotalMonths - currentCaMonths) >= 0.5;
    if (!genderMismatch && !ageMismatch) return null;
    return {
      genderMismatch,
      ageMismatch,
      currentGenderLabel,
      aiGenderLabel: rawParsedTxgAi.genderLabel,
      currentCaText: `${realAgeYears} tuổi ${realAgeMonths} tháng`,
      aiCaText: rawParsedTxgAi.caText,
    };
  }, [rawParsedTxgAi, gender, realAgeYears, realAgeMonths]);
  const parsedTxgAi = useMemo(
    () => (txgAiConflict ? null : rawParsedTxgAi),
    [rawParsedTxgAi, txgAiConflict]
  );
  const lastConflictToastKeyRef = useRef<string>('');
  useEffect(() => {
    if (!txgAiRawText.trim() || !txgAiConflict) {
      lastConflictToastKeyRef.current = '';
      return;
    }
    const key = `${txgAiConflict.genderMismatch ? 'g' : ''}-${txgAiConflict.ageMismatch ? 'a' : ''}-${txgAiConflict.aiGenderLabel ?? ''}-${txgAiConflict.aiCaText ?? ''}-${gender}-${realAgeYears}-${realAgeMonths}`;
    if (lastConflictToastKeyRef.current !== key) {
      lastConflictToastKeyRef.current = key;
      const parts: string[] = [];
      if (txgAiConflict.genderMismatch) parts.push('giới tính');
      if (txgAiConflict.ageMismatch) parts.push('tuổi thực');
      showToast(`Đã chặn đồng bộ TxgIQ: xung đột ${parts.join(' & ')}`, 'error');
    }
  }, [txgAiRawText, txgAiConflict, gender, realAgeYears, realAgeMonths]);
  const [xrayDate, setXrayDate] = useState<string>(() => {
    if (initialDraft.xrayDate) return initialDraft.xrayDate;
    const d = new Date();
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  });
  const [xrayLocation, setXrayLocation] = useState<string>(initialDraft.xrayLocation ?? 'BVĐK Tâm Anh');
  const [xrayQuality, setXrayQuality] = useState<string>(initialDraft.xrayQuality ?? 'Đạt');

  const [pendingAdminChange, setPendingAdminChange] = useState<{updater: Function, newValue: any} | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isAuthenticated) return;
      if (showConfirmPopup || showExportConfirm || pendingAdminChange || Boolean(unprocessedXrayImage)) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        if (isExpertMode) {
          e.preventDefault();
          handleSavePatient();
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
      }

      if (!isPatientConfirmed) return;

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        if (activeAtlasView === 2 && isExpertMode && isGaskinVisible) {
          e.preventDefault();
          setDbacPageNumber(prev => {
            const maxP = dbacNumPages || currentDbacData.length || 1;
            const next = Math.min(maxP, Math.max(1, prev + dir));
            if (next > 0 && next <= currentDbacData.length) {
              setDbacIndex(next - 1);
            }
            return next;
          });
        } else if (isGpVisible) {
          e.preventDefault();
          setPageNumber(prev => {
            const maxP = numPages || 1;
            return Math.min(maxP, Math.max(1, prev + dir));
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isAuthenticated,
    isExpertMode,
    isPatientConfirmed,
    activeAtlasView,
    isGpVisible,
    isGaskinVisible,
    numPages,
    dbacNumPages,
    currentDbacData.length,
    showConfirmPopup,
    showExportConfirm,
    pendingAdminChange,
    unprocessedXrayImage,
    patientName,
    patientId,
    realAgeYears,
    realAgeMonths,
    gender,
    clinicalReason,
    examDate,
    expertBoneAgeYears,
    expertBoneAgeMonths,
    dbacBoneAgeYears,
    dbacBoneAgeMonths,
  ]);

  const confirmAdminChange = () => {
    if (pendingAdminChange) {
      pendingAdminChange.updater(pendingAdminChange.newValue);
      setExpertBoneAgeYears('');
      setExpertBoneAgeMonths('');
      setDbacSelections({});
      setDbacBoneAgeYears('');
      setDbacBoneAgeMonths('');
      setDbacOtherFeatures('');
      setHasAbnormality(false);
      setAbnormalityDetails('');
      setFinalAgeYears('');
      setFinalAgeMonths('');
      setSauvegrainScore1('');
      setSauvegrainScore2('');
      setSauvegrainScore3('');
      setSauvegrainScore4('');
      setSauvegrainAgeYears('');
      setSauvegrainAgeMonths('');
      setTxgAiRawText('');
      setMorphologyEnabled(false);
      setMorphologyStates({});
      setPendingAdminChange(null);
    }
  };

  const cancelAdminChange = () => {
    setPendingAdminChange(null);
  };

  const handleAdminChangeAttempt = (newValue: any, updater: Function) => {
    const hasResults = expertBoneAgeYears !== '' || Object.keys(dbacSelections).length > 0 || (typeof dbacBoneAgeYears === 'number' && dbacBoneAgeYears >= 0) || dbacBoneAgeYears !== '' || sauvegrainAgeYears !== '' || txgAiRawText.trim() !== '';
    if (hasResults) {
      setPendingAdminChange({ updater, newValue });
    } else {
      updater(newValue);
    }
  };

  useEffect(() => {
    if (dob.length === 10 && examDate.length === 10) {
      const partsDob = dob.split('/');
      const partsExam = examDate.split('/');
      if (partsDob.length === 3 && partsExam.length === 3) {
        const d1 = new Date(Number(partsDob[2]), Number(partsDob[1]) - 1, Number(partsDob[0]));
        const d2 = new Date(Number(partsExam[2]), Number(partsExam[1]) - 1, Number(partsExam[0]));
        if (!isNaN(d1.getTime()) && !isNaN(d2.getTime()) && d2 >= d1) {
          let months = (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
          if (d2.getDate() < d1.getDate()) {
            months--;
          }
          if (months >= 0) {
            let y = Math.floor(months / 12);
            if (y > 19) y = 19;
            setRealAgeYears(y);
            setRealAgeMonths(months % 12);
          }
        }
      }
    }
  }, [dob, examDate]);
  
  useEffect(() => {
    const draft = {
      realAgeYears,
      realAgeMonths,
      isAgeManuallySet,
      gender,
      finalAgeYears,
      finalAgeMonths,
      clinicalReason,
      patientName,
      patientId,
      dob,
      examDate,
      loginTab,
      dbacSelections,
      dbacOtherFeatures,
      dbacBoneAgeYears,
      dbacBoneAgeMonths,
      hasAbnormality,
      abnormalityDetails,
      expertBoneAgeYears,
      expertBoneAgeMonths,
      sauvegrainScore1,
      sauvegrainScore2,
      sauvegrainScore3,
      sauvegrainScore4,
      sauvegrainAgeYears,
      sauvegrainAgeMonths,
      xrayDate,
      xrayLocation,
      xrayQuality,
      isConsultation,
      isLetterMode,
      isHideAppendix,
      isSigned,
      morphologyEnabled,
      morphologyStates,
      txgAiRawText
    };
    if (isAuthenticated) {
      const key = isExpertMode ? 'dualGP_draft_state_expert' : 'dualGP_draft_state_premium';
      safeStorageSet(key, JSON.stringify(draft));
    }
  }, [
    realAgeYears,
    realAgeMonths,
    isAgeManuallySet,
    gender,
    finalAgeYears,
    finalAgeMonths,
    clinicalReason,
    patientName,
    patientId,
    dob,
    examDate,
    loginTab,
    dbacSelections,
    dbacOtherFeatures,
    dbacBoneAgeYears,
    dbacBoneAgeMonths,
    hasAbnormality,
    abnormalityDetails,
    expertBoneAgeYears,
    expertBoneAgeMonths,
    sauvegrainScore1,
    sauvegrainScore2,
    sauvegrainScore3,
    sauvegrainScore4,
    sauvegrainAgeYears,
    sauvegrainAgeMonths,
    xrayDate,
    xrayLocation,
    xrayQuality,
    isConsultation,
    isLetterMode,
    isHideAppendix,
    isSigned,
    morphologyEnabled,
    morphologyStates,
    txgAiRawText,
    isAuthenticated,
    isExpertMode
  ]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 8) val = val.slice(0, 8);
    let formattedDate = val;
    if (val.length > 4) {
      formattedDate = `${val.slice(0, 2)}/${val.slice(2, 4)}/${val.slice(4)}`;
    } else if (val.length > 2) {
      formattedDate = `${val.slice(0, 2)}/${val.slice(2)}`;
    }
    setXrayDate(formattedDate);
  };
  
  const qualityOptions = ['Đạt', 'Tốt', 'Kém', 'Ảnh chụp', 'Tư thế không tối ưu'];

  const handlePasscodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasscode(e.target.value);
    if (authError) setAuthError('');
  };

  const handlePasscodeSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const rawCode = passcode.trim();
    if (!rawCode || isVerifyingPasscode) return;
    setIsVerifyingPasscode(true);
    setAuthError('');

    try {
      const now = Date.now();
      let lockoutState = { failures: 0, lockedUntil: 0 };
      try {
        const rawLock = safeStorageGet(AUTH_LOCKOUT_KEY);
        if (rawLock) lockoutState = JSON.parse(rawLock);
      } catch {}

      if (lockoutState.lockedUntil > now) {
        const remainingSec = Math.ceil((lockoutState.lockedUntil - now) / 1000);
        await new Promise((r) => setTimeout(r, 380));
        setAuthError(`Tạm khóa do nhập sai nhiều lần. Thử lại sau ${remainingSec} giây.`);
        setIsVerifyingPasscode(false);
        return;
      }

      // Uniform delay + 1000-round SHA-256 key stretching
      await new Promise((r) => setTimeout(r, 380));
      let isValid = false;
      if (rawCode.length >= 2 && rawCode.length <= 64) {
        const candidateSuffix = rawCode.slice(-2);
        const candidateDigest = await stretchRuleDigest(loginTab, candidateSuffix);
        isValid = candidateDigest === EXPECTED_RULE_DIGESTS[loginTab];
      }

      if (isValid) {
        safeStorageRemove(AUTH_LOCKOUT_KEY);
        safeStorageRemove('boneAgeAuth');
        const token = await createClientSessionToken(loginTab, EXPECTED_RULE_DIGESTS[loginTab]);
        safeStorageSet(AUTH_TOKEN_KEY, token);
        window.location.reload();
      } else {
        const nextFailures = (lockoutState.failures || 0) + 1;
        const lockedUntil = nextFailures >= 5 ? Date.now() + 10 * 60 * 1000 : 0;
        safeStorageSet(
          AUTH_LOCKOUT_KEY,
          JSON.stringify({ failures: nextFailures >= 5 ? 0 : nextFailures, lockedUntil })
        );
        const remaining = Math.max(0, 5 - nextFailures);
        setAuthError(
          remaining > 0
            ? `Mã truy cập không hợp lệ (còn ${remaining} lần thử).`
            : 'Tạm khóa truy cập 10 phút do nhập sai quá 5 lần.'
        );
        setPasscode('');
      }
    } catch {
      setAuthError('Đã xảy ra lỗi khi kiểm tra mã truy cập.');
    } finally {
      setIsVerifyingPasscode(false);
    }
  };

    const getDbacParsedData = () => {
      const yesFeatures: string[] = [];
      const noFeatures: string[] = [];
      let summaryText = '';
      if (dbacBoneAgeYears !== '') {
        Object.entries(dbacSelections).forEach(([key, val]) => {
          const [mIdx, fIdx] = key.split('-').map(Number);
          const milestone = currentDbacData[mIdx];
          if (!milestone) return;
          const feature = milestone.features[fIdx];
          if (val === 'yes') yesFeatures.push(`${feature} [${milestone.label}]`);
          if (val === 'maybe') yesFeatures.push(`${feature} [${milestone.label}] [chưa rõ ràng]`);
          if (val === 'no') noFeatures.push(`${feature} [${milestone.label}]`);
        });
        if (dbacOtherFeatures.trim()) {
          yesFeatures.push(dbacOtherFeatures.trim());
        }
        const grouped: Record<number, { val: 'yes'|'maybe'|'no' }[]> = {};
        Object.entries(dbacSelections).forEach(([key, val]) => {
          const [mIdx] = key.split('-').map(Number);
          if (!grouped[mIdx]) grouped[mIdx] = [];
          grouped[mIdx].push({ val: val as 'yes' | 'maybe' | 'no' });
        });
        const summaryParts: string[] = [];
        Object.keys(grouped)
          .map(Number)
          .sort((a, b) => a - b)
          .forEach((mIdx) => {
            const items = grouped[mIdx];
            const milestone = currentDbacData[mIdx];
            if (milestone && items.length > 0) {
              const yesCount = items.filter(x => x.val === 'yes' || x.val === 'maybe').length;
              summaryParts.push(`${yesCount}/${milestone.features.length} tiêu chuẩn mốc ${milestone.label}`);
            }
          });
        if (summaryParts.length > 0) {
          summaryText = `Phim tuổi xương của trẻ có ${summaryParts.join(', ')}.`;
        }
      }
      return { yesFeatures, noFeatures, summaryText };
    };

    const getDoctorSignatureParts = () => {
      const rolePrefix = isConsultation
        ? 'Bác sĩ hội chẩn từ xa về tuổi xương'
        : 'Bác sĩ lâm sàng đọc tuổi xương';
      return {
        prefix: `${rolePrefix}: ThS.BS. Đỗ Tiến Sơn`,
        suffix: ''
      };
    };

    const getDoctorSignatureLine = () => {
      const { prefix } = getDoctorSignatureParts();
      return prefix;
    };

    const getSignatureVerificationLines = () => {
      const now = new Date();
      const hh = now.getHours().toString().padStart(2, '0');
      const mm = now.getMinutes().toString().padStart(2, '0');
      const ss = now.getSeconds().toString().padStart(2, '0');
      const dd = now.getDate().toString().padStart(2, '0');
      const mo = (now.getMonth() + 1).toString().padStart(2, '0');
      const yy = now.getFullYear().toString().slice(-2);
      return {
        line1: 'Dr. Do Tien Son, MD, MSc, BA.',
        line2: `Verified at ${hh}:${mm}:${ss} ${dd}/${mo}/${yy} in Hanoi`,
        line3: 'TxgCalc® Expert version 2.1.9'
      };
    };

    const clinicalReferenceNote = 'Kết quả tham khảo cho đánh giá về nội tiết nhi, không thay thế kết quả chính thức của bác sĩ chẩn đoán hình ảnh';

    const [trimmedSigUrl, setTrimmedSigUrl] = useState<string>('');

    const getCroppedSignatureCanvas = (img: HTMLImageElement): HTMLCanvasElement => {
      const w = img.naturalWidth || 600;
      const h = img.naturalHeight || 220;
      const srcCanvas = document.createElement('canvas');
      srcCanvas.width = w;
      srcCanvas.height = h;
      const srcCtx = srcCanvas.getContext('2d');
      if (!srcCtx) return srcCanvas;
      srcCtx.fillStyle = '#ffffff';
      srcCtx.fillRect(0, 0, w, h);
      srcCtx.drawImage(img, 0, 0);

      try {
        const imageObj = srcCtx.getImageData(0, 0, w, h);
        const imgData = imageObj.data;
        const lumMap = new Float32Array(w * h);

        for (let i = 0, p = 0; i < imgData.length; i += 4, p++) {
          lumMap[p] = 0.299 * imgData[i] + 0.587 * imgData[i + 1] + 0.114 * imgData[i + 2];
        }

        let minX = w, minY = h, maxX = 0, maxY = 0;
        let found = false;
        const whiteThreshold = 212;
        const blackPoint = 175;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const p = y * w + x;
            const idx = p * 4;
            // Use local 3x3 minimum luminance slightly weighted to reinforce thin ink strokes when scaled down
            let minNeighborLum = lumMap[p];
            if (x > 0 && x < w - 1 && y > 0 && y < h - 1) {
              const n1 = lumMap[p - 1];
              const n2 = lumMap[p + 1];
              const n3 = lumMap[p - w];
              const n4 = lumMap[p + w];
              const localMin = Math.min(minNeighborLum, n1, n2, n3, n4);
              minNeighborLum = minNeighborLum * 0.65 + localMin * 0.35;
            }

            if (minNeighborLum < whiteThreshold) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
              found = true;

              // Maximize contrast: push core ink strokes to pure black (0) with crisp anti-aliased edge ramp
              let outVal = 0;
              if (minNeighborLum > blackPoint) {
                const norm = (minNeighborLum - blackPoint) / (whiteThreshold - blackPoint);
                outVal = Math.round(Math.pow(norm, 2.2) * 255);
              }
              imgData[idx] = outVal;
              imgData[idx + 1] = outVal;
              imgData[idx + 2] = outVal;
              imgData[idx + 3] = 255;
            } else {
              // Pure white background
              imgData[idx] = 255;
              imgData[idx + 1] = 255;
              imgData[idx + 2] = 255;
              imgData[idx + 3] = 255;
            }
          }
        }

        srcCtx.putImageData(imageObj, 0, 0);

        if (found && maxX > minX && maxY > minY) {
          const pad = 6;
          const cx = Math.max(0, minX - pad);
          const cy = Math.max(0, minY - pad);
          const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
          const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);
          const outCanvas = document.createElement('canvas');
          outCanvas.width = cw;
          outCanvas.height = ch;
          const outCtx = outCanvas.getContext('2d');
          if (outCtx) {
            outCtx.fillStyle = '#ffffff';
            outCtx.fillRect(0, 0, cw, ch);
            outCtx.drawImage(srcCanvas, cx, cy, cw, ch, 0, 0, cw, ch);
            return outCanvas;
          }
        }
      } catch {}
      return srcCanvas;
    };

    useEffect(() => {
      if (!isAuthenticated || !isExpertMode) return;
      let cancelled = false;
      let tempObjUrl: string | null = null;
      const encodedSigPath = ENCODED_ASSET_PATHS['sig-expert'];
      if (!encodedSigPath) return;

      fetch(atob(encodedSigPath))
        .then((res) => (res.ok ? res.blob() : null))
        .then((blob) => {
          if (!blob || cancelled) return;
          tempObjUrl = URL.createObjectURL(blob);
          const img = new Image();
          img.onload = () => {
            if (!cancelled) {
              const cropped = getCroppedSignatureCanvas(img);
              setTrimmedSigUrl(cropped.toDataURL('image/png'));
            }
            if (tempObjUrl) {
              URL.revokeObjectURL(tempObjUrl);
              tempObjUrl = null;
            }
          };
          img.src = tempObjUrl;
        })
        .catch(() => {});

      return () => {
        cancelled = true;
        if (tempObjUrl) URL.revokeObjectURL(tempObjUrl);
      };
    }, [isAuthenticated, isExpertMode]);

    const MORPHOLOGY_CHECKLIST_ITEMS = [
      'Loãng xương lan toả',
      'Đường Harris',
      'Đường Frankel',
      'Ngắn nhiều xương bàn',
      'Xương bàn IV ngắn',
      'Bàn tay “đinh ba”',
      'Biến dạng Madelung',
      'Hành xương bất thường (lõm chén, nham nhở, loe rộng…)'
    ];

    const getMorphologyConclusionData = () => {
      if (!morphologyEnabled) return null;
      const presentSigns = MORPHOLOGY_CHECKLIST_ITEMS.filter(item => !!morphologyStates[item]);
      const absentSigns = MORPHOLOGY_CHECKLIST_ITEMS.filter(item => !morphologyStates[item]);
      const parts: string[] = [];
      if (presentSigns.length > 0) {
        const presentPrefix = presentSigns.length > 1 ? 'Hiện thấy các dấu hiệu:' : 'Hiện thấy dấu hiệu:';
        parts.push(`${presentPrefix} ${presentSigns.join('; ')}.`);
      }
      if (absentSigns.length > 0) {
        const absentPrefix = absentSigns.length > 1 ? 'Hiện chưa ghi nhận các dấu hiệu:' : 'Hiện chưa ghi nhận dấu hiệu:';
        parts.push(`${absentPrefix} ${absentSigns.join('; ')}.`);
      }
      const fullText = `* Về hình thái xương: ${parts.join('  ')}`;
      return { presentSigns, absentSigns, bodyText: parts.join('  '), fullText };
    };

  const getZScoreChartSVGString = (zScores?: {name: string, z: number, color: string}[]) => {
    if (!zScores || zScores.length === 0) return '';
    const width = 540;
    const height = 176;
    const padding = { top: 15, right: 24, bottom: 58, left: 24 };
    const innerWidth = width - padding.left - padding.right;
    const innerHeight = height - padding.top - padding.bottom;
    
    const minZ = -4;
    const maxZ = 4;
    const range = maxZ - minZ;
    
    const getX = (z: number) => padding.left + ((z - minZ) / range) * innerWidth;
    const getY = (z: number) => {
      const val = (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-(z * z) / 2);
      const maxVal = 1 / Math.sqrt(2 * Math.PI);
      return padding.top + innerHeight - (val / maxVal) * innerHeight;
    };

    const points = [];
    for (let z = minZ; z <= maxZ; z += 0.1) {
      points.push(`${getX(z)},${getY(z)}`);
    }
    points.push(`${getX(maxZ)},${getY(maxZ)}`);
    const pathData = `M ${points.join(' L ')}`;
    
    const fillPoints = [];
    fillPoints.push(`${getX(-2)},${padding.top + innerHeight}`);
    for (let z = -2; z <= 2; z += 0.1) {
      fillPoints.push(`${getX(z)},${getY(z)}`);
    }
    fillPoints.push(`${getX(2)},${getY(2)}`);
    fillPoints.push(`${getX(2)},${padding.top + innerHeight}`);
    const fillPathData = `M ${fillPoints.join(' L ')} Z`;

    const ticks = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
    const escapeXML = (str: string) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const svgFont = "'Lexend', 'Plus Jakarta Sans', 'Segoe UI', sans-serif";

    const ticksHtml = ticks.map(tick => `
      <line x1="${getX(tick)}" y1="${padding.top + innerHeight}" x2="${getX(tick)}" y2="${padding.top + innerHeight + 5}" stroke="#000" stroke-width="1.5" />
      <text x="${getX(tick)}" y="${padding.top + innerHeight + 16}" text-anchor="middle" font-size="11" font-weight="bold" fill="#000" font-family="${svgFont}">${tick}</text>
      ${Math.abs(tick) === 2 ? `<text x="${getX(tick)}" y="${padding.top + innerHeight + 28}" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#000" font-family="${svgFont}">${tick > 0 ? '+2SD' : '-2SD'}</text>` : ''}
    `).join('');

    let dotsHtml = zScores.map((zObj) => {
      const x = getX(zObj.z);
      const y = getY(zObj.z);
      const isGaskin = zObj.name === 'Gaskin';
      if (isGaskin) {
        return `
          <circle cx="${x}" cy="${y}" r="6.2" fill="#fff" stroke="#000" stroke-width="2.5" />
        `;
      }
      return `
        <circle cx="${x}" cy="${y}" r="6.2" fill="#000" stroke="none" />
      `;
    }).join('');

    const axisHtml = `<line x1="${padding.left}" y1="${padding.top + innerHeight}" x2="${padding.left + innerWidth}" y2="${padding.top + innerHeight}" stroke="#000" stroke-width="1.5" />`;

    let dropLinesHtml = zScores.map((zObj) => {
      const x = getX(zObj.z);
      const y = getY(zObj.z);
      return `<line x1="${x}" y1="${y}" x2="${x}" y2="${padding.top + innerHeight}" stroke="#666" stroke-width="1.5" stroke-dasharray="3,3" />`;
    }).join('');
    
    const legendY = padding.top + innerHeight + 41;
    const legendHtml = zScores.map((zObj, idx) => {
      const isGaskin = zObj.name === 'Gaskin';
      const startX = zScores.length === 1
        ? (width / 2) - 65
        : idx === 0
          ? (width / 2) - 152
          : (width / 2) + 20;
      const iconSvg = isGaskin 
        ? `<circle cx="${startX + 8}" cy="${legendY - 4}" r="5" fill="#fff" stroke="#000" stroke-width="2.3"/>`
        : `<circle cx="${startX + 8}" cy="${legendY - 4}" r="5.4" fill="#000" stroke="none"/>`;
      return `
        ${iconSvg}
        <text x="${startX + 19}" y="${legendY}" font-size="11.5" font-weight="bold" fill="#000" font-family="${svgFont}">${escapeXML(zObj.name)} (Z = ${zObj.z.toFixed(2)})</text>
      `;
    }).join('');

    const footerY = padding.top + innerHeight + 55;
    const footerHtml = `<text x="${width/2}" y="${footerY}" text-anchor="middle" font-size="10.5" fill="#444" font-style="italic" font-family="${svgFont}">Z-Score dựa vào Brush data, Stanford (Greulich &amp; Pyle, 1959)</text>`;

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="width: 100%; height: auto; display: block; background-color: white; font-family: ${svgFont};">
        <defs>
          <pattern id="diagonalHatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#000" stroke-width="1" stroke-opacity="0.2" />
          </pattern>
        </defs>
        <path d="${fillPathData}" fill="url(#diagonalHatch)" />
        ${axisHtml}
        ${ticksHtml}
        <path d="${pathData}" fill="none" stroke="#000" stroke-width="2" />
        ${dropLinesHtml}
        ${dotsHtml}
        ${legendHtml}
        ${footerHtml}
      </svg>
    `;
  };

  const svgToPngUint8Array = async (svgString: string, width: number, height: number): Promise<Uint8Array> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width * 2; // high res
        canvas.height = height * 2;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            reject(new Error("No context")); return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(2, 2);
        ctx.drawImage(img, 0, 0);
        
        try {
          const dataUrl = canvas.toDataURL('image/png');
          const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
          const binaryStr = window.atob(base64Data);
          const len = binaryStr.length;
          const bytes = new Uint8Array(len);
          for (let i = 0; i < len; i++) {
              bytes[i] = binaryStr.charCodeAt(i);
          }
          resolve(bytes);
        } catch (e) {
          reject(e);
        }
      };
      img.onerror = reject;
      img.src = url;
    });
  };

  const handleExportWord = async () => {
    if (!isExpertMode || isExportingWord) return;
    setIsExportingWord(true);
    handleSavePatient(true);
    try {
    
    // Parse findings
    const dbacPopulated = dbacBoneAgeYears !== '';
    const { yesFeatures, noFeatures, summaryText } = getDbacParsedData();
    const hasDbacDetails = dbacPopulated && (yesFeatures.length > 0 || noFeatures.length > 0);
    const showAppendix = hasDbacDetails && !isHideAppendix;
    const devZ = getDeviationAndZScore();
    const sauvegrainPopulated = sauvegrainAgeYears !== '';
    const doctorSigParts = getDoctorSignatureParts();
    const wordFont = "Segoe UI";

    let devZPngBuffer: Uint8Array | null = null;
    if (devZ && devZ.zScores && devZ.zScores.length > 0) {
      try {
        const svgStr = getZScoreChartSVGString(devZ.zScores);
        if (svgStr) {
          devZPngBuffer = await svgToPngUint8Array(svgStr, 540, 176);
        }
      } catch (err) {
        console.error("Failed to generate PNG for docx:", err);
      }
    }

    const sigVerify = getSignatureVerificationLines();
    let sigPngBuffer: Uint8Array | null = null;
    let sigWidth = 145;
    let sigHeight = 52;
    if (isSigned) {
      try {
        const sigData = await new Promise<{ bytes: Uint8Array; width: number; height: number }>((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            const canvas = getCroppedSignatureCanvas(img);
            const dataUrl = canvas.toDataURL('image/png');
            const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
            const binaryStr = window.atob(base64Data);
            const len = binaryStr.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
              bytes[i] = binaryStr.charCodeAt(i);
            }
            const targetH = 52;
            const ratio = canvas.width / canvas.height;
            resolve({
              bytes,
              width: Math.round(targetH * ratio),
              height: targetH
            });
          };
          img.onerror = reject;
          img.src = trimmedSigUrl;
        });
        sigPngBuffer = sigData.bytes;
        sigWidth = sigData.width;
        sigHeight = sigData.height;
      } catch (err) {
        console.error("Failed to load signature for docx:", err);
      }
    }

    const appendixReferences = [
      "1. Bunch, P. M., Altes, T. A., McIlhenny, J., Patrie, J., & Gaskin, C. M. (2017). Skeletal development of the hand and wrist: digital bone age companion-a suitable alternative to the Greulich and Pyle atlas for bone age assessment?. Skeletal radiology, 46(6), 785–793.",
      "2. Gilsanz V, Ratib O. Hand bone age a digital atlas of skeletal maturity. New York: Springer; 2011; Second Edition.",
      "3. Martin, D. D., Wit, J. M., Hochberg, Z., Sävendahl, L., van Rijn, R. R., Fricke, O., Cameron, N., Caliebe, J., Hertel, T., Kiepe, D., Albertsson-Wikland, K., Thodberg, H. H., Binder, G., & Ranke, M. B. (2011). The use of bone age in clinical practice - part 1. Hormone research in paediatrics, 76(1), 1–9. https://doi.org/10.1159/000329372",
      "4. Greulich WW, Pyle SI. Radiographic Atlas of Skeletal Development of the Hand and Wrist, 2nd ed. Stanford, CA: Stanford University Press and London, UK: Oxford University Press, 1959.",
      "5. Zhang, Shao-Yan et al. “Automated determination of bone age in a modern chinese population.” ISRN radiology vol. 2013 874570. 25 Feb. 2013, doi:10.5402/2013/874570"
    ];

    const createBlankLine = (afterSpacing = 40) => new Paragraph({
      children: [new TextRun({ text: "", size: 21, font: wordFont })],
      spacing: { before: 0, after: afterSpacing }
    });

    const doc = new DocxDocument({
      sections: [{
        properties: {
          type: SectionType.CONTINUOUS,
          page: {
            margin: { top: 680, right: 850, bottom: 680, left: 850 },
            borders: {
              pageBorders: {
                display: PageBorderDisplay.ALL_PAGES,
                offsetFrom: PageBorderOffsetFrom.PAGE,
              },
              pageBorderTop: { style: BorderStyle.SINGLE, size: 12, color: "000000", space: 18 },
              pageBorderRight: { style: BorderStyle.SINGLE, size: 12, color: "000000", space: 18 },
              pageBorderBottom: { style: BorderStyle.SINGLE, size: 12, color: "000000", space: 18 },
              pageBorderLeft: { style: BorderStyle.SINGLE, size: 12, color: "000000", space: 18 },
            }
          }
        },
        children: [
          ...(isLetterMode ? [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({ text: "THS.BS. ĐỖ TIẾN SƠN", bold: true, size: 20, font: wordFont })
              ],
              spacing: { after: 20 }
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({ text: "Bệnh viện Đa khoa Tâm Anh Hà Nội", size: 20, font: wordFont })
              ],
              spacing: { after: 20 }
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({ text: "108 Hoàng Như Tiếp, Bồ Đề, Hà Nội", size: 20, font: wordFont })
              ],
              spacing: { after: 20 }
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({ text: "Tel: 024 3872 3872", size: 20, font: wordFont })
              ],
              spacing: { after: 80 }
            }),
          ] : []),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "THƯ DIỄN GIẢI KẾT QUẢ TUỔI XƯƠNG", bold: true, size: 30, font: wordFont })
            ],
            spacing: { after: isLetterMode ? 100 : 45 }
          }),
          ...(!isLetterMode ? [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: "Bằng phương pháp Greulich & Pyle với 2 Atlas", size: 21, font: wordFont })
              ],
              spacing: { after: 20 }
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: "Gilsanz & Ratib (Springer, 2004, 2011) và Gaskin (Oxford, 2011)", size: 21, font: wordFont, italics: true })
              ],
              spacing: { after: 95 }
            }),
          ] : [
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [
                new TextRun({ text: "Kính gửi Quý khách hàng,", size: 21, font: wordFont, italics: true })
              ],
              spacing: { after: 45 }
            }),
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [
                new TextRun({ text: "Tuổi xương (bone age, BA) phản ánh độ trưởng thành sinh học của hệ xương thông qua quá trình cốt hóa (sự chuyển đổi dần từ mô sụn thành xương cứng). Chỉ số này giúp bác sĩ đánh giá tiềm năng tăng trưởng còn lại, chẩn đoán các rối loạn phát triển và dự đoán chiều cao lúc trưởng thành.", size: 21, font: wordFont, italics: true })
              ],
              spacing: { after: 80 }
            }),
          ]),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            children: [
              new TextRun({ text: `Tên khách hàng: ${patientName || '........................................'}`, size: 21, font: wordFont, bold: true }),
              new TextRun({ text: `        Giới: ${gender === 'boy' ? 'Nam' : 'Nữ'}`, size: 21, font: wordFont }),
            ],
            spacing: { after: 50 }
          }),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            children: [
              new TextRun({ text: `Tuổi theo ngày sinh tại ngày chụp: ${realAgeYears} tuổi ${realAgeMonths} tháng (${(realAgeYears + realAgeMonths / 12).toFixed(2)} tuổi)`, size: 21, font: wordFont }),
            ],
            spacing: { after: 50 }
          }),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            children: [
              new TextRun({ text: `Ngày tư vấn: ${examDate || '....................'}        Phim chụp tại: ${xrayLocation || '....................'}        Chất lượng phim: ${xrayQuality || 'Đạt'}`, size: 21, font: wordFont }),
            ],
            spacing: { after: 280 }
          }),
          
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            columnWidths: [4670, 4670],
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    verticalAlign: VerticalAlign.CENTER,
                    margins: { top: 0, bottom: 0, left: 90, right: 90 },
                    children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 90, after: 90, line: 240 }, children: [new TextRun({ text: "Atlas tham chiếu", bold: true, size: 21, font: wordFont })] })],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    verticalAlign: VerticalAlign.CENTER,
                    margins: { top: 0, bottom: 0, left: 90, right: 90 },
                    children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 90, after: 90, line: 240 }, children: [new TextRun({ text: "Kết quả đánh giá", bold: true, size: 21, font: wordFont })] })],
                  }),
                ]
              }),
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    verticalAlign: VerticalAlign.CENTER,
                    margins: { top: 0, bottom: 0, left: 90, right: 90 },
                    children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 90, after: 90, line: 240 }, children: [new TextRun({ text: "V.Gilsanz và O.Ratib", size: 21, font: wordFont })] })],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    verticalAlign: VerticalAlign.CENTER,
                    margins: { top: 0, bottom: 0, left: 90, right: 90 },
                    children: [
                      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 90, after: 90, line: 240 }, children: [
                        new TextRun({ text: expertBoneAgeYears !== '' ? `${expertBoneAgeYears} tuổi ${expertBoneAgeMonths || 0} tháng` : '-', size: 21, font: wordFont, bold: true, color: "800020" }),
                        new TextRun({ text: " ± 0.5", size: 20, font: wordFont, color: "666666" })
                      ] })
                    ],
                  }),
                ]
              }),
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    verticalAlign: VerticalAlign.CENTER,
                    margins: { top: 0, bottom: 0, left: 90, right: 90 },
                    children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 90, after: 90, line: 240 }, children: [new TextRun({ text: "Cree M. Gaskin và cộng sự", size: 21, font: wordFont })] })],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    verticalAlign: VerticalAlign.CENTER,
                    margins: { top: 0, bottom: 0, left: 90, right: 90 },
                    children: [
                      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 90, after: 90, line: 240 }, children: [
                        new TextRun({ text: dbacPopulated ? `${dbacBoneAgeYears} tuổi ${dbacBoneAgeMonths || 0} tháng` : '-', size: 21, font: wordFont, bold: true, color: "800020" }),
                        new TextRun({ text: " ± 0.5", size: 20, font: wordFont, color: "666666" })
                      ] })
                    ],
                  }),
                ]
              }),
              ...(((realAgeYears >= 9 && realAgeYears <= 13 && gender === 'girl') || (realAgeYears >= 11 && realAgeYears <= 15 && gender === 'boy')) ? [
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      verticalAlign: VerticalAlign.CENTER,
                      margins: { top: 0, bottom: 0, left: 90, right: 90 },
                      children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 90, after: 90, line: 240 }, children: [new TextRun({ text: "Sauvegrain (Diméglio cải tiến)", size: 21, font: wordFont })] })],
                    }),
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      verticalAlign: VerticalAlign.CENTER,
                      margins: { top: 0, bottom: 0, left: 90, right: 90 },
                      children: [
                        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 90, after: 90, line: 240 }, children: [
                          new TextRun({ text: sauvegrainPopulated ? `${sauvegrainAgeYears} tuổi ${sauvegrainAgeMonths || 0} tháng` : '-', size: 21, font: wordFont, bold: true, color: "800020" })
                        ] })
                      ],
                    }),
                  ]
                })
              ] : [])
            ]
          }),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            children: [new TextRun({ text: "KẾT QUẢ:", bold: true, size: 21, font: wordFont })],
            spacing: { before: 200, after: 55 }
          }),
          ...(!isLetterMode ? [
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [new TextRun({ text: "Tuổi xương (bone age, BA) phản ánh độ trưởng thành sinh học của hệ xương thông qua quá trình cốt hóa (sự chuyển đổi dần từ mô sụn thành xương cứng). Chỉ số này giúp bác sĩ đánh giá tiềm năng tăng trưởng còn lại, chẩn đoán các rối loạn phát triển và dự đoán chiều cao lúc trưởng thành.", size: 21, font: wordFont, italics: true })],
              spacing: { after: 50 }
            }),
          ] : []),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            children: [new TextRun({ text: "Áp dụng phương pháp Greulich - Pyle, bác sĩ lâm sàng so sánh và đánh giá thấy mức độ cốt hoá trung bình của các xương cổ - bàn - ngón tay phù hợp với kết quả sau:", size: 21, font: wordFont })],
            spacing: { after: 50 }
          }),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            children: [
              new TextRun({ text: "- Tuổi xương ước tính: ", size: 21, font: wordFont }),
              new TextRun({ text: expertBoneAgeYears !== '' ? `${expertBoneAgeYears} tuổi ${expertBoneAgeMonths || 0} tháng` : '-', size: 21, font: wordFont, bold: true, color: "800020" }),
              new TextRun({ text: " ± 0.5 tuổi (Tham chiếu theo: Atlas Kỹ thuật số của V.Gilsanz và O.Ratib, Springer).", size: 21, font: wordFont })
            ],
            spacing: { after: 50 }
          }),
          ...(dbacPopulated ? [
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [
                new TextRun({ text: "- Tuổi xương ước tính: ", size: 21, font: wordFont }),
                new TextRun({ text: `${dbacBoneAgeYears} tuổi ${dbacBoneAgeMonths || 0} tháng`, size: 21, font: wordFont, bold: true, color: "800020" }),
                new TextRun({ text: ` ± 0.5 tuổi (Tham chiếu theo: Atlas Thực tế chuẩn hoá của C.M. Gaskin et al., sử dụng mốc cốt hoá cổ điển của Brush Foundation, OUP).${hasDbacDetails ? `${summaryText ? ` ${summaryText}` : ''}${!isHideAppendix ? ' Chi tiết ở Trang Phụ lục A.' : ''}` : ''}`, size: 21, font: wordFont })
              ],
              spacing: { after: 50 }
            }),
            (() => {
              const baDecimal = Number(dbacBoneAgeYears) + Number(dbacBoneAgeMonths || 0) / 12;
              const bxAge = getBxChina05Age(baDecimal, gender);
              const bxYears = Math.floor(bxAge);
              const bxMonths = Math.round((bxAge - bxYears) * 12);
              const bxFormatted = bxMonths === 12 ? `${bxYears + 1} tuổi 0 tháng` : `${bxYears} tuổi ${bxMonths} tháng`;
              return new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                children: [
                  new TextRun({ text: "- Quy đổi cho trẻ em gốc Á (tham khảo): ", size: 21, font: wordFont }),
                  new TextRun({ text: bxFormatted, size: 21, font: wordFont, bold: true, color: "800020" }),
                  new TextRun({ text: " (Zhang, Thodberg et al. 2013)", size: 21, font: wordFont })
                ],
                spacing: { after: 50 }
              });
            })()
          ] : []),
          ...(parsedTxgAi ? [
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [
                new TextRun({ text: "- Kết quả phân tích độc lập của ", size: 21, font: wordFont }),
                new TextRun({ text: "TxgIQ DualVision zCore", size: 21, font: wordFont, bold: true }),
                new TextRun({ text: " (ConvNeXtV2) (", size: 21, font: wordFont }),
                new TextRun({ text: "tham khảo", size: 21, font: wordFont, italics: true }),
                new TextRun({ text: `): ${parsedTxgAi.bodyText}`, size: 21, font: wordFont })
              ],
              spacing: { after: 50 }
            })
          ] : []),
          ...(() => {
            const morphData = getMorphologyConclusionData();
            if (!morphData) return [];
            return [
              new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                children: [
                  new TextRun({ text: morphData.fullText, size: 21, font: wordFont })
                ],
                spacing: { after: 50 }
              })
            ];
          })(),
          ...(sauvegrainPopulated ? [
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [
                new TextRun({ text: `- Dựa theo phương pháp đánh giá tuổi xương dựa trên khớp khuỷu tay trái của Sauvegrain (Diméglio cải tiến), tuổi xương của trẻ hiện tương đương `, size: 21, font: wordFont }),
                new TextRun({ text: `${sauvegrainAgeYears} tuổi${sauvegrainAgeMonths ? ` ${sauvegrainAgeMonths} tháng` : ''}`, size: 21, font: wordFont, bold: true, color: "800020" }),
                new TextRun({ text: ` (tổng điểm = ${(sauvegrainScore1 || 0) + (sauvegrainScore2 || 0) + (sauvegrainScore3 || 0) + (sauvegrainScore4 || 0)}).`, size: 21, font: wordFont }),
              ],
              spacing: { after: 50 }
            })
          ] : []),
          ...(devZPngBuffer ? [
            createBlankLine(20),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new ImageRun({
                  data: devZPngBuffer,
                  transformation: {
                    width: 525,
                    height: 171,
                  },
                  type: "png",
                })
              ],
              spacing: { before: 20, after: 20 }
            }),
            createBlankLine(20),
          ] : []),
          ...(devZ ? [
            ...devZ.diffText.split('\n').map(line => new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [new TextRun({ text: line, size: 21, font: wordFont, italics: true })],
              spacing: { after: 45 }
            })),
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [new TextRun({ text: devZ.significanceText, size: 21, font: wordFont, bold: true })],
              spacing: { after: 30 }
            }),
            createBlankLine(20),
          ] : []),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            children: [new TextRun({ text: "Lưu ý: Kết quả trên do bác sĩ lâm sàng trực tiếp đánh giá và có thể có sai số nhất định tuỳ thuộc vào người phiên giải cũng như hệ thống tham chiếu được áp dụng. Tuổi xương mang giá trị tham khảo và cần được biện luận kết hợp với diễn tiến lâm sàng của từng bệnh nhân cụ thể.", size: 18, font: wordFont, italics: true })],
            spacing: { after: 60 }
          }),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            children: [
              new TextRun({ text: doctorSigParts.prefix, size: 21, font: wordFont, bold: true })
            ],
            spacing: { after: 25 }
          }),
          new Paragraph({
            alignment: AlignmentType.LEFT,
            children: [
              new TextRun({ text: clinicalReferenceNote, size: 18, font: wordFont, italics: true })
            ],
            spacing: { after: sigPngBuffer ? 40 : 0 }
          }),
          ...(sigPngBuffer ? [
            new Paragraph({
              alignment: AlignmentType.LEFT,
              children: [
                new ImageRun({
                  data: sigPngBuffer,
                  transformation: { width: sigWidth, height: sigHeight },
                  type: "png"
                })
              ],
              spacing: { before: 20, after: 8 }
            }),
            new Paragraph({
              alignment: AlignmentType.LEFT,
              children: [
                new TextRun({ text: sigVerify.line1, size: 15, font: wordFont, bold: true, color: "222222" }),
                new TextRun({ text: sigVerify.line2, size: 14, font: wordFont, italics: true, color: "444444", break: 1 }),
                new TextRun({ text: sigVerify.line3, size: 14, font: wordFont, italics: true, color: "444444", break: 1 })
              ],
              spacing: { before: 0, after: 0, line: 210 }
            })
          ] : []),

          // Page 2: Phụ lục A
          ...(showAppendix ? [
            new Paragraph({
              pageBreakBefore: true,
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: "Phụ lục A: Chi tiết đánh giá theo Atlas Cree M. Gaskin", bold: true, size: 28, font: wordFont })
              ],
              spacing: { after: 160 }
            }),
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [
                new TextRun({
                  text: `Khi so với Atlas Thực tế chuẩn hoá của C.M. Gaskin et al., sử dụng mốc cốt hoá cổ điển của Brush Foundation, OUP. ${summaryText || 'Phim tuổi xương của trẻ đã được đối chiếu chi tiết theo các mốc chuẩn.'}`,
                  size: 21,
                  font: wordFont
                })
              ],
              spacing: { after: 100 }
            }),
            ...(yesFeatures.length > 0 ? [
              new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                children: [
                  new TextRun({ text: "+ Các dấu hiệu được ghi nhận: ", size: 21, font: wordFont, bold: true }),
                  new TextRun({ text: yesFeatures.join('; '), size: 21, font: wordFont })
                ],
                spacing: { after: 100 }
              })
            ] : []),
            ...(noFeatures.length > 0 ? [
              new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                children: [
                  new TextRun({ text: "+ Hiện ", size: 21, font: wordFont, bold: true }),
                  new TextRun({ text: "chưa thấy rõ", size: 21, font: wordFont, bold: true, underline: { type: UnderlineType.SINGLE } }),
                  new TextRun({ text: " các dấu hiệu sau: ", size: 21, font: wordFont, bold: true }),
                  new TextRun({ text: noFeatures.join('; '), size: 21, font: wordFont })
                ],
                spacing: { after: 100 }
              })
            ] : []),
            ...(hasAbnormality ? [
              new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                children: [
                  new TextRun({ text: `+ Bất thường hình thái xương: Có`, size: 21, font: wordFont, bold: true }),
                  ...(abnormalityDetails ? [new TextRun({ text: `; Chi tiết: ${abnormalityDetails}`, size: 21, font: wordFont })] : [])
                ],
                spacing: { after: 100 }
              })
            ] : []),
            createBlankLine(60),
            createBlankLine(60),
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [
                new TextRun({ text: "Tài liệu tham khảo và Nguyên lí đánh giá", bold: true, size: 22, font: wordFont })
              ],
              spacing: { before: 40, after: 80 }
            }),
            ...appendixReferences.map(ref => new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [new TextRun({ text: ref, size: 19, font: wordFont })],
              spacing: { after: 55 }
            })),
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [
                new TextRun({ text: "Atlas tuổi xương của Gilsanz và Ratib: ", bold: true, size: 19, font: wordFont }),
                new TextRun({ text: "Hình ảnh \"lý tưởng hóa\" (idealized images) tạo ra bằng kĩ thuật số; Dựa trên quần thể trẻ em người da trắng (Caucasian) khỏe mạnh trong bối cảnh hiện đại (đầu những năm 2000). Các trẻ được lựa chọn đều có chỉ số cân nặng bình thường và các giai đoạn phát triển dậy thì (Tanner stage) hoàn toàn bình thường.", size: 19, font: wordFont })
              ],
              spacing: { before: 50, after: 60 }
            }),
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [
                new TextRun({ text: "Atlas tuổi xương của Gaskin: ", bold: true, size: 19, font: wordFont }),
                new TextRun({ text: "Chỉnh sửa kỹ thuật số từng phần xương (digitally edited standards); Nhóm tác giả của Gaskin đã lấy dữ liệu từ các phim chụp X-quang kỹ thuật số (CR/DR) chất lượng cao của bệnh nhi thời hiện đại (trước 2011). Với tiêu chí kế thừa trực tiếp hệ thống phân loại của G&P, dữ liệu nền tảng của Gaskin vẫn dựa trên tiêu chuẩn cốt hoá của nghiên cứu Brush Foundation (tiến hành từ 1931-1942 trên gần 1.000 trẻ em da trắng, thuộc tầng lớp trung lưu tại Ohio, Mỹ).", size: 19, font: wordFont })
              ],
              spacing: { after: 100 }
            }),
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              children: [new TextRun({ text: "Lưu ý: Kết quả trên do bác sĩ lâm sàng trực tiếp đánh giá và có thể có sai số nhất định tuỳ thuộc vào người phiên giải. Tuổi xương mang giá trị tham khảo và cần được biện luận kết hợp với diễn tiến lâm sàng của từng bệnh nhân cụ thể.", size: 18, font: wordFont, italics: true })],
              spacing: { before: 60, after: 0 }
            })
          ] : [])
        ]
      }]
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, buildExportFileName('docx', examDate));
    showToast('Đã xuất phiếu kết quả Word (.docx)', 'success');
    } catch (err) {
      console.error('Failed to export Word:', err);
      showToast('Xuất Word thất bại, vui lòng thử lại.', 'error');
    } finally {
      setIsExportingWord(false);
    }
  };

  const handleExportPdf = async () => {
    if (!isExpertMode || isExportingPdf) return;
    setIsExportingPdf(true);
    handleSavePatient(true);
    
    try {
      // Parse findings
      const dbacPopulated = dbacBoneAgeYears !== '';
      const { yesFeatures, noFeatures, summaryText } = getDbacParsedData();
      const hasDbacDetails = dbacPopulated && (yesFeatures.length > 0 || noFeatures.length > 0);
      const showAppendix = hasDbacDetails && !isHideAppendix;
      const devZ = getDeviationAndZScore();
      const sauvegrainPopulated = sauvegrainAgeYears !== '';
      const doctorSigParts = getDoctorSignatureParts();
      const showSauvegrainRow = (realAgeYears >= 9 && realAgeYears <= 13 && gender === 'girl') || (realAgeYears >= 11 && realAgeYears <= 15 && gender === 'boy');

      // Pre-render Z-score SVG chart to high-DPI PNG data URL so html2canvas renders hatching and fonts crisply
      let chartDataUrl = '';
      if (devZ && devZ.zScores && devZ.zScores.length > 0) {
        const svgStr = getZScoreChartSVGString(devZ.zScores);
        if (svgStr) {
          try {
            chartDataUrl = await new Promise<string>((resolve, reject) => {
              const img = new Image();
              const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
              img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = 540 * 3;
                canvas.height = 176 * 3;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                  reject(new Error('No canvas context'));
                  return;
                }
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.scale(3, 3);
                ctx.drawImage(img, 0, 0);
                resolve(canvas.toDataURL('image/png'));
              };
              img.onerror = reject;
              img.src = url;
            });
          } catch (e) {
            console.error('Failed to pre-render Z chart for PDF:', e);
          }
        }
      }

      // Pre-render cropped signature image onto white background data URL for reliable html2canvas capture
      const sigVerify = getSignatureVerificationLines();
      let sigDataUrl = '';
      if (isSigned) {
        try {
          sigDataUrl = await new Promise<string>((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              const canvas = getCroppedSignatureCanvas(img);
              resolve(canvas.toDataURL('image/png'));
            };
            img.onerror = reject;
            img.src = trimmedSigUrl;
          });
        } catch (e) {
          console.error('Failed to load signature for PDF:', e);
        }
      }

      // Pre-render summary result table onto high-DPI canvas so html2canvas never shifts text baselines inside table cells
      let resultTableDataUrl = '';
      try {
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
        const tableRows: Array<{
          isHeader?: boolean;
          leftText: string;
          rightMainText: string;
          rightSubText?: string;
        }> = [
          {
            isHeader: true,
            leftText: 'Atlas tham chiếu',
            rightMainText: 'Kết quả đánh giá',
          },
          {
            leftText: 'V.Gilsanz và O.Ratib',
            rightMainText: expertBoneAgeYears !== '' ? `${expertBoneAgeYears} tuổi ${expertBoneAgeMonths || 0} tháng` : '-',
            rightSubText: ' ± 0.5',
          },
          {
            leftText: 'Cree M. Gaskin và cộng sự',
            rightMainText: dbacPopulated ? `${dbacBoneAgeYears} tuổi ${dbacBoneAgeMonths || 0} tháng` : '-',
            rightSubText: ' ± 0.5',
          },
          ...(showSauvegrainRow
            ? [
                {
                  leftText: 'Sauvegrain (Diméglio cải tiến)',
                  rightMainText: sauvegrainPopulated ? `${sauvegrainAgeYears} tuổi ${sauvegrainAgeMonths || 0} tháng` : '-',
                },
              ]
            : []),
        ];

        const tableW = 678;
        const rowH = 27; // ~15px text line box + 6px before + 6px after
        const tableH = tableRows.length * rowH;
        const dpr = 4;
        const tCanvas = document.createElement('canvas');
        tCanvas.width = tableW * dpr;
        tCanvas.height = tableH * dpr;
        const tCtx = tCanvas.getContext('2d');
        if (tCtx) {
          tCtx.scale(dpr, dpr);
          tCtx.fillStyle = '#ffffff';
          tCtx.fillRect(0, 0, tableW, tableH);

          const fontBase = "'Lexend', 'Plus Jakarta Sans', 'Segoe UI', sans-serif";
          const mainFontSize = 13.33; // 10pt
          const subFontSize = 12.5; // 9.4pt

          tCtx.font = `700 ${mainFontSize}px ${fontBase}`;
          const capMetrics = tCtx.measureText('H0');
          const capAscent = capMetrics.actualBoundingBoxAscent || mainFontSize * 0.72;

          const colW = tableW / 2;
          const col1Center = colW / 2;
          const col2Center = colW + colW / 2;

          tableRows.forEach((row, idx) => {
            const rowTop = idx * rowH;
            const rowMidY = rowTop + rowH / 2;
            const baselineY = rowMidY + capAscent / 2;

            if (row.isHeader) {
              tCtx.fillStyle = '#f4f4f5';
              tCtx.fillRect(0.5, rowTop + 0.5, tableW - 1, rowH - 1);
            }

            // Left column text (centered horizontally and vertically)
            tCtx.font = `${row.isHeader ? '700' : '400'} ${mainFontSize}px ${fontBase}`;
            tCtx.fillStyle = '#111111';
            tCtx.textAlign = 'left';
            tCtx.textBaseline = 'alphabetic';
            const leftW = tCtx.measureText(row.leftText).width;
            tCtx.fillText(row.leftText, col1Center - leftW / 2, baselineY);

            // Right column text (centered horizontally and vertically)
            if (row.isHeader) {
              tCtx.font = `700 ${mainFontSize}px ${fontBase}`;
              tCtx.fillStyle = '#111111';
              const rightW = tCtx.measureText(row.rightMainText).width;
              tCtx.fillText(row.rightMainText, col2Center - rightW / 2, baselineY);
            } else {
              tCtx.font = `700 ${mainFontSize}px ${fontBase}`;
              const mainW = tCtx.measureText(row.rightMainText).width;
              let subW = 0;
              if (row.rightSubText) {
                tCtx.font = `400 ${subFontSize}px ${fontBase}`;
                subW = tCtx.measureText(row.rightSubText).width;
              }
              const totalW = mainW + subW;
              const startX = col2Center - totalW / 2;

              tCtx.font = `700 ${mainFontSize}px ${fontBase}`;
              tCtx.fillStyle = '#800020';
              tCtx.fillText(row.rightMainText, startX, baselineY);

              if (row.rightSubText) {
                tCtx.font = `400 ${subFontSize}px ${fontBase}`;
                tCtx.fillStyle = '#555555';
                tCtx.fillText(row.rightSubText, startX + mainW, baselineY);
              }
            }
          });

          // Draw crisp 1px outer border, horizontal row dividers, and center vertical divider
          tCtx.strokeStyle = '#333333';
          tCtx.lineWidth = 1;
          tCtx.strokeRect(0.5, 0.5, tableW - 1, tableH - 1);

          tCtx.beginPath();
          tCtx.moveTo(colW, 0.5);
          tCtx.lineTo(colW, tableH - 0.5);
          for (let r = 1; r < tableRows.length; r++) {
            const y = r * rowH + 0.5;
            tCtx.moveTo(0.5, y);
            tCtx.lineTo(tableW - 0.5, y);
          }
          tCtx.stroke();

          resultTableDataUrl = tCanvas.toDataURL('image/png');
        }
      } catch (e) {
        console.error('Failed to pre-render result table for PDF:', e);
      }

      const renderZScoreChartHTML = (zScores?: {name: string, z: number, color: string}[]) => {
        if (chartDataUrl) {
          return `
            <div class="blank-line"></div>
            <div class="z-chart-wrap" style="text-align:center; page-break-inside:avoid; break-inside:avoid;">
              <div class="z-chart-inner" style="width:100%; max-width:500px; margin:0 auto;">
                <img src="${chartDataUrl}" alt="Z-Score Chart" style="width:100%; height:auto; display:block;" />
              </div>
            </div>
            <div class="blank-line"></div>
          `;
        }
        const svgStr = getZScoreChartSVGString(zScores);
        if (!svgStr) return '';
        return `
          <div class="blank-line"></div>
          <div class="z-chart-wrap" style="text-align:center; page-break-inside:avoid; break-inside:avoid;">
            <div class="z-chart-inner" style="width:100%; max-width:500px; margin:0 auto;">
              ${svgStr}
            </div>
          </div>
          <div class="blank-line"></div>
        `;
      };

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8" />
          <title>Ket qua Tuoi xuong - ${patientName}</title>
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Lexend:ital,wght@0,300..700;1,300..700&family=Plus+Jakarta+Sans:ital,wght@0,400..700;1,400..700&display=swap" rel="stylesheet">
          <style>
            @page {
              size: A4 portrait;
              margin: 0mm !important;
            }
            html, body {
              margin: 0;
              padding: 0;
              width: 794px;
              background: #ffffff;
              font-family: 'Lexend', 'Plus Jakarta Sans', 'Segoe UI', sans-serif;
              line-height: 1.35;
              color: #111;
              font-size: 10pt;
              text-align: justify;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
              -webkit-text-size-adjust: 100%;
              text-size-adjust: 100%;
            }
            .page-sheet {
              width: 794px;
              padding: 44px 58px;
              box-sizing: border-box;
              background: #ffffff;
              position: relative;
            }
            .page-content {
              width: 100%;
              box-sizing: border-box;
            }
            .letter-header {
              text-align: right;
              font-size: 9.5pt;
              line-height: 1.26;
              margin-bottom: 2mm;
            }
            h1 {
              text-align: center;
              font-size: 14pt;
              font-weight: 700;
              margin-top: 0;
              margin-bottom: 1.2mm;
              letter-spacing: -0.01em;
            }
            h2.appendix-title {
              text-align: center;
              font-size: 13pt;
              font-weight: 700;
              margin-top: 0;
              margin-bottom: 3.5mm;
            }
            .subtitle {
              text-align: center;
              font-size: 9.8pt;
              margin-bottom: 2.5mm;
            }
            .blank-line {
              height: 2.8mm;
            }
            .admin-table-gap {
              height: 5.2mm;
            }
            .result-table-wrap {
              width: 100%;
              margin: 0 0 3.2mm 0;
            }
            .result-table-img {
              width: 100%;
              height: auto;
              display: block;
            }
            .mb-1 { margin-bottom: 1.1mm; text-align: justify; }
            .mb-2 { margin-bottom: 1.6mm; text-align: justify; }
            .mb-3 { margin-bottom: 2.2mm; text-align: justify; }
            .mb-4 { margin-bottom: 3mm; text-align: justify; }
            .font-bold { font-weight: 700; }
            .text-red { color: #800020; font-weight: 700; }
            .text-gray { color: #555; font-size: 9.4pt; }
            .underline { text-decoration: underline; font-weight: 700; }
            .result-table {
              width: 100%;
              table-layout: fixed;
              border-collapse: collapse;
              margin: 0 0 3.2mm 0;
              font-size: 10pt;
            }
            .result-table th, .result-table td {
              width: 50%;
              border: 1px solid #333;
              padding: 6px 6px;
              text-align: center !important;
              vertical-align: middle !important;
              line-height: 1.25;
              box-sizing: border-box;
            }
            .result-table th {
              background-color: #f4f4f5;
              font-weight: 700;
            }
            .ref-section {
              padding-top: 2.8mm;
              border-top: 0.75pt solid #ccc;
              font-size: 9pt;
              line-height: 1.34;
            }
            .ref-title {
              font-weight: 700;
              font-size: 9.8pt;
              margin-bottom: 1.5mm;
            }
            .ref-item {
              margin-bottom: 1.1mm;
              text-align: justify;
            }
            .page-footer {
              page-break-inside: avoid;
              break-inside: avoid;
            }
            .footer-bottom-row {
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              width: 100%;
              margin-top: 1.6mm;
            }
            .pdf-brand-mark {
              margin-left: auto;
              display: inline-flex;
              align-items: flex-start;
              gap: 16px;
              text-align: left;
              user-select: none;
              padding-bottom: 0.5mm;
            }
            .pdf-brand-grid {
              display: inline-flex;
              flex-direction: column;
              align-items: flex-start;
            }
            .pdf-brand-top-row {
              display: inline-flex;
              align-items: baseline;
              gap: 6px;
              line-height: 1.18;
            }
            .pdf-brand-main,
            .pdf-brand-ai-main {
              display: inline-block;
              font-size: 28px;
              font-weight: 800;
              letter-spacing: -0.025em;
              color: #059669;
              line-height: 1.18;
              white-space: nowrap;
            }
            .pdf-brand-ai-accent {
              color: #0172E3;
            }
            .pdf-brand-by {
              display: inline-block;
              font-size: 13.5px;
              letter-spacing: -0.015em;
              line-height: 1.1;
              white-space: nowrap;
            }
            .pdf-brand-by-word {
              font-weight: 400;
              color: #71717a;
            }
            .pdf-brand-dr-word {
              font-weight: 700;
              color: #3f3f46;
            }
            .pdf-brand-sub,
            .pdf-brand-ai-sub {
              display: inline-block;
              font-size: 12.6px;
              font-weight: 400;
              letter-spacing: -0.02em;
              color: #71717a;
              line-height: 1.25;
              white-space: nowrap;
              margin-top: 5px;
            }
            /* Compact mode when many optional sections are active */
            .page-sheet.compact-fit {
              line-height: 1.26;
              font-size: 9.4pt;
              padding: 36px 54px;
            }
            .page-sheet.compact-fit .blank-line { height: 1.8mm; }
            .page-sheet.compact-fit .admin-table-gap { height: 4.2mm; }
            .page-sheet.compact-fit .result-table-wrap { margin: 0 0 2.4mm 0; }
            .page-sheet.compact-fit .mb-1 { margin-bottom: 0.65mm; }
            .page-sheet.compact-fit .mb-2 { margin-bottom: 1mm; }
            .page-sheet.compact-fit .result-table { margin: 0 0 2.4mm 0; font-size: 9.4pt; }
            .page-sheet.compact-fit .result-table th,
            .page-sheet.compact-fit .result-table td { padding: 6px 6px; }
            .page-sheet.compact-fit .z-chart-inner { max-width: 430px !important; }
            .page-sheet.compact-fit .sig-img { height: 11.5mm !important; }
          </style>
        </head>
        <body>
          <div class="page-sheet">
            <div class="page-content">
              ${isLetterMode ? `
                <div class="letter-header">
                  <div class="font-bold">THS.BS. ĐỖ TIẾN SƠN</div>
                  <div>Bệnh viện Đa khoa Tâm Anh Hà Nội</div>
                  <div>108 Hoàng Như Tiếp, Bồ Đề, Hà Nội</div>
                  <div>Tel: 024 3872 3872</div>
                </div>
              ` : ''}

              <h1>THƯ DIỄN GIẢI KẾT QUẢ TUỔI XƯƠNG</h1>

              ${!isLetterMode ? `
                <div class="subtitle">
                  Bằng phương pháp Greulich &amp; Pyle với 2 Atlas<br/>
                  <i>Gilsanz &amp; Ratib (Springer, 2004, 2011) và Gaskin (Oxford, 2011)</i>
                </div>
              ` : `
                <div style="margin-top: 1.8mm;" class="mb-1"><i>Kính gửi Quý khách hàng,</i></div>
                <div class="mb-2" style="font-style: italic;">Tuổi xương (bone age, BA) phản ánh độ trưởng thành sinh học của hệ xương thông qua quá trình cốt hóa (sự chuyển đổi dần từ mô sụn thành xương cứng). Chỉ số này giúp bác sĩ đánh giá tiềm năng tăng trưởng còn lại, chẩn đoán các rối loạn phát triển và dự đoán chiều cao lúc trưởng thành.</div>
              `}

              <div class="mb-1"><span class="font-bold">Tên khách hàng:</span> ${patientName || '........................................'} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Giới: ${gender === 'boy' ? 'Nam' : 'Nữ'}</div>
              <div class="mb-1">Tuổi theo ngày sinh tại ngày chụp: ${realAgeYears} tuổi ${realAgeMonths} tháng (${(realAgeYears + realAgeMonths / 12).toFixed(2)} tuổi)</div>
              <div class="mb-1">Ngày tư vấn: ${examDate || '....................'} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Phim chụp tại: ${xrayLocation || '....................'} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Chất lượng phim: ${xrayQuality || 'Đạt'}</div>

              <div class="admin-table-gap"></div>

              ${resultTableDataUrl ? `
                <div class="result-table-wrap">
                  <img src="${resultTableDataUrl}" alt="Bảng tóm tắt kết quả" class="result-table-img" />
                </div>
              ` : `
                <table class="result-table">
                  <thead>
                    <tr>
                      <th>Atlas tham chiếu</th>
                      <th>Kết quả đánh giá</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>V.Gilsanz và O.Ratib</td>
                      <td><span class="text-red">${expertBoneAgeYears !== '' ? `${expertBoneAgeYears} tuổi ${expertBoneAgeMonths || 0} tháng` : '-'}</span> <span class="text-gray">± 0.5</span></td>
                    </tr>
                    <tr>
                      <td>Cree M. Gaskin và cộng sự</td>
                      <td><span class="text-red">${dbacPopulated ? `${dbacBoneAgeYears} tuổi ${dbacBoneAgeMonths || 0} tháng` : '-'}</span> <span class="text-gray">± 0.5</span></td>
                    </tr>
                    ${showSauvegrainRow ? `
                    <tr>
                      <td>Sauvegrain (Diméglio cải tiến)</td>
                      <td><span class="text-red">${sauvegrainPopulated ? `${sauvegrainAgeYears} tuổi ${sauvegrainAgeMonths || 0} tháng` : '-'}</span></td>
                    </tr>
                    ` : ''}
                  </tbody>
                </table>
              `}

              <div class="mb-1 font-bold">KẾT QUẢ:</div>
              ${!isLetterMode ? `
                <div class="mb-2" style="font-style: italic;">Tuổi xương (bone age, BA) phản ánh độ trưởng thành sinh học của hệ xương thông qua quá trình cốt hóa (sự chuyển đổi dần từ mô sụn thành xương cứng). Chỉ số này giúp bác sĩ đánh giá tiềm năng tăng trưởng còn lại, chẩn đoán các rối loạn phát triển và dự đoán chiều cao lúc trưởng thành.</div>
              ` : ''}
              <div class="mb-2">Áp dụng phương pháp Greulich - Pyle, bác sĩ lâm sàng so sánh và đánh giá thấy mức độ cốt hoá trung bình của các xương cổ - bàn - ngón tay phù hợp với kết quả sau:</div>
              
              <div class="mb-1">- Tuổi xương ước tính: ${expertBoneAgeYears !== '' ? `<span class="text-red">${expertBoneAgeYears} tuổi ${expertBoneAgeMonths || 0} tháng</span>` : '-'} ± 0.5 tuổi (Tham chiếu theo: Atlas Kỹ thuật số của V.Gilsanz và O.Ratib, Springer).</div>
              
              ${dbacPopulated ? `
              <div class="mb-1">- Tuổi xương ước tính: <span class="text-red">${dbacBoneAgeYears} tuổi ${dbacBoneAgeMonths || 0} tháng</span> ± 0.5 tuổi (Tham chiếu theo: Atlas Thực tế chuẩn hoá của C.M. Gaskin et al., sử dụng mốc cốt hoá cổ điển của Brush Foundation, OUP).${hasDbacDetails ? `${summaryText ? ` ${summaryText}` : ''}${!isHideAppendix ? ' Chi tiết ở Trang Phụ lục A.' : ''}` : ''}</div>
              ${(() => {
                const baDecimal = Number(dbacBoneAgeYears) + Number(dbacBoneAgeMonths || 0) / 12;
                const bxAge = getBxChina05Age(baDecimal, gender);
                const bxYears = Math.floor(bxAge);
                const bxMonths = Math.round((bxAge - bxYears) * 12);
                const bxFormatted = bxMonths === 12 ? `${bxYears + 1} tuổi 0 tháng` : `${bxYears} tuổi ${bxMonths} tháng`;
                return `<div class="mb-1">- Quy đổi cho trẻ em gốc Á (tham khảo): <span class="text-red">${bxFormatted}</span> (Zhang, Thodberg et al. 2013)</div>`;
              })()}
              ` : ''}

              ${parsedTxgAi ? `
              <div class="mb-1">- Kết quả phân tích độc lập của <strong>TxgIQ DualVision zCore</strong> (ConvNeXtV2) (<em>tham khảo</em>): ${escapeHtml(parsedTxgAi.bodyText)}</div>
              ` : ''}

              ${(() => {
                const morphData = getMorphologyConclusionData();
                if (!morphData) return '';
                return `<div class="mb-1">${morphData.fullText}</div>`;
              })()}

              ${sauvegrainPopulated ? `
                <div class="mb-1">- Dựa theo phương pháp đánh giá tuổi xương dựa trên khớp khuỷu tay trái của Sauvegrain (Diméglio cải tiến), tuổi xương của trẻ hiện tương đương <span class="text-red">${sauvegrainAgeYears} tuổi${sauvegrainAgeMonths ? ` ${sauvegrainAgeMonths} tháng` : ''}</span> (tổng điểm = ${(sauvegrainScore1 || 0) + (sauvegrainScore2 || 0) + (sauvegrainScore3 || 0) + (sauvegrainScore4 || 0)}).</div>
              ` : ''}

              ${devZ ? `
                ${renderZScoreChartHTML(devZ.zScores)}
                <div class="mb-1" style="font-style: italic; font-weight: normal; text-align: justify;">${devZ.diffText.replace(/\n/g, '<br/>')}</div>
                <div class="mb-1 font-bold" style="text-align: justify;">${devZ.significanceText}</div>
                <div class="blank-line"></div>
              ` : ''}

              <div class="page-footer">
                <div class="mb-1" style="text-align: justify; font-style: italic; font-size: 8.6pt; color: #333;">Lưu ý: Kết quả trên do bác sĩ lâm sàng trực tiếp đánh giá và có thể có sai số nhất định tuỳ thuộc vào người phiên giải cũng như hệ thống tham chiếu được áp dụng. Tuổi xương mang giá trị tham khảo và cần được biện luận kết hợp với diễn tiến lâm sàng của từng bệnh nhân cụ thể.</div>
                <div class="font-bold" style="font-size: 9.8pt; margin-top: 1mm; text-align: justify;">${doctorSigParts.prefix}</div>
                <div style="font-size: 8.6pt; font-style: italic; font-weight: normal; margin-top: 0.4mm; text-align: left; white-space: nowrap; color: #222;">${clinicalReferenceNote}</div>
                <div class="footer-bottom-row">
                  ${isSigned && sigDataUrl ? `
                    <div class="sig-block" style="text-align: left;">
                      <div style="display: inline-flex; flex-direction: column; align-items: center; text-align: center;">
                        <img src="${sigDataUrl}" alt="Chữ kí bác sĩ" class="sig-img" style="display: block; height: 14mm; width: auto; object-fit: contain; margin-bottom: 0.4mm;" />
                        <div style="font-size: 7.4pt; line-height: 1.15; font-weight: 700; color: #222;">${sigVerify.line1}</div>
                        <div style="font-size: 7pt; line-height: 1.15; font-style: italic; color: #444;">${sigVerify.line2}</div>
                        <div style="font-size: 7pt; line-height: 1.15; font-style: italic; color: #444;">${sigVerify.line3}</div>
                      </div>
                    </div>
                  ` : '<div></div>'}
                  <div class="pdf-brand-mark">
                    <div class="pdf-brand-grid">
                      <span class="pdf-brand-main">TxgCalc<sup style="font-size: 0.36em; font-weight: 600; vertical-align: super; margin-left: 1px;">®</sup></span>
                      <span class="pdf-brand-sub">Txg = Tuổi Xương</span>
                    </div>
                    ${parsedTxgAi ? `
                      <div class="pdf-brand-grid">
                        <span class="pdf-brand-ai-main">Txg<span class="pdf-brand-ai-accent">IQ</span></span>
                      </div>
                    ` : ''}
                  </div>
                </div>
              </div>
            </div>
          </div>

          ${showAppendix ? `
          <div class="page-sheet page-break">
            <div class="page-content">
              <h2 class="appendix-title">Phụ lục A: Chi tiết đánh giá theo Atlas Cree M. Gaskin</h2>
              <div class="mb-2" style="text-align: justify;">Khi so với Atlas Thực tế chuẩn hoá của C.M. Gaskin et al., sử dụng mốc cốt hoá cổ điển của Brush Foundation, OUP. ${summaryText || 'Phim tuổi xương của trẻ đã được đối chiếu chi tiết theo các mốc chuẩn.'}</div>

              ${yesFeatures.length > 0 ? `
                <div class="mb-2" style="text-align: justify;"><span class="font-bold">+ Các dấu hiệu được ghi nhận:</span> ${yesFeatures.join('; ')}</div>
              ` : ''}

              ${noFeatures.length > 0 ? `
                <div class="mb-2" style="margin-top: 1.5mm; text-align: justify;"><span class="font-bold">+ Hiện <span class="underline">chưa thấy rõ</span> các dấu hiệu sau:</span> ${noFeatures.join('; ')}</div>
              ` : ''}

              ${hasAbnormality ? `
                <div class="mb-2" style="margin-top: 1.5mm; text-align: justify;"><span class="font-bold">+ Bất thường hình thái xương: Có</span>${abnormalityDetails ? `; Chi tiết: ${abnormalityDetails}` : ''}</div>
              ` : ''}

              <div class="blank-line"></div>
              <div class="blank-line"></div>

              <div class="ref-section">
                <div class="ref-title">Tài liệu tham khảo và Nguyên lí đánh giá</div>
                <div class="ref-item">1. Bunch, P. M., Altes, T. A., McIlhenny, J., Patrie, J., &amp; Gaskin, C. M. (2017). Skeletal development of the hand and wrist: digital bone age companion-a suitable alternative to the Greulich and Pyle atlas for bone age assessment?. Skeletal radiology, 46(6), 785–793.</div>
                <div class="ref-item">2. Gilsanz V, Ratib O. Hand bone age a digital atlas of skeletal maturity. New York: Springer; 2011; Second Edition.</div>
                <div class="ref-item">3. Martin, D. D., Wit, J. M., Hochberg, Z., Sävendahl, L., van Rijn, R. R., Fricke, O., Cameron, N., Caliebe, J., Hertel, T., Kiepe, D., Albertsson-Wikland, K., Thodberg, H. H., Binder, G., &amp; Ranke, M. B. (2011). The use of bone age in clinical practice - part 1. Hormone research in paediatrics, 76(1), 1–9. https://doi.org/10.1159/000329372</div>
                <div class="ref-item">4. Greulich WW, Pyle SI. Radiographic Atlas of Skeletal Development of the Hand and Wrist, 2nd ed. Stanford, CA: Stanford University Press and London, UK: Oxford University Press, 1959.</div>
                <div class="ref-item">5. Zhang, Shao-Yan et al. “Automated determination of bone age in a modern chinese population.” ISRN radiology vol. 2013 874570. 25 Feb. 2013, doi:10.5402/2013/874570</div>
                <div class="ref-item" style="margin-top: 1.8mm;"><span class="font-bold">Atlas tuổi xương của Gilsanz và Ratib:</span> Hình ảnh "lý tưởng hóa" (idealized images) tạo ra bằng kĩ thuật số; Dựa trên quần thể trẻ em người da trắng (Caucasian) khỏe mạnh trong bối cảnh hiện đại (đầu những năm 2000). Các trẻ được lựa chọn đều có chỉ số cân nặng bình thường và các giai đoạn phát triển dậy thì (Tanner stage) hoàn toàn bình thường.</div>
                <div class="ref-item"><span class="font-bold">Atlas tuổi xương của Gaskin:</span> Chỉnh sửa kỹ thuật số từng phần xương (digitally edited standards); Nhóm tác giả của Gaskin đã lấy dữ liệu từ các phim chụp X-quang kỹ thuật số (CR/DR) chất lượng cao của bệnh nhi thời hiện đại (trước 2011). Với tiêu chí kế thừa trực tiếp hệ thống phân loại của G&amp;P, dữ liệu nền tảng của Gaskin vẫn dựa trên tiêu chuẩn cốt hoá của nghiên cứu Brush Foundation (tiến hành từ 1931-1942 trên gần 1.000 trẻ em da trắng, thuộc tầng lớp trung lưu tại Ohio, Mỹ).</div>
              </div>

              <div class="page-footer" style="margin-top: 3.5mm;">
                <div style="text-align: justify; font-style: italic; font-size: 8.6pt; color: #333;">Lưu ý: Kết quả trên do bác sĩ lâm sàng trực tiếp đánh giá và có thể có sai số nhất định tuỳ thuộc vào người phiên giải. Tuổi xương mang giá trị tham khảo và cần được biện luận kết hợp với diễn tiến lâm sàng của từng bệnh nhân cụ thể.</div>
              </div>
            </div>
          </div>
          ` : ''}
        </body>
        </html>
      `;

      // Render inside an isolated offscreen iframe so html2canvas captures clean A4 pages without browser URL/page footers
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.left = '-10000px';
      iframe.style.top = '0';
      iframe.style.width = '794px';
      iframe.style.height = '1200px';
      iframe.style.border = '0';
      iframe.style.visibility = 'hidden';
      document.body.appendChild(iframe);

      try {
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!iframeDoc) {
          throw new Error('Cannot access iframe document');
        }
        iframeDoc.open();
        iframeDoc.write(htmlContent);
        iframeDoc.close();

        // Wait for fonts and images inside iframe
        await new Promise<void>((resolve) => {
          const checkReady = async () => {
            try {
              if (iframeDoc.fonts && iframeDoc.fonts.ready) {
                await iframeDoc.fonts.ready;
              }
            } catch {}
            const imgs = Array.from(iframeDoc.querySelectorAll('img'));
            await Promise.all(
              imgs.map(
                (img) =>
                  img.complete
                    ? Promise.resolve()
                    : new Promise<void>((res) => {
                        img.onload = () => res();
                        img.onerror = () => res();
                      })
              )
            );
            setTimeout(resolve, 150);
          };
          checkReady();
        });

        const sheets = Array.from(iframeDoc.querySelectorAll('.page-sheet')) as HTMLElement[];
        // Max A4 height at 794px width is 1122.8px. Apply compact-fit if sheet exceeds 1100px
        sheets.forEach((sheet) => {
          if (sheet.scrollHeight > 1100) {
            sheet.classList.add('compact-fit');
          }
        });

        // Dynamically scale Page 1 bottom-right brand wordmark based on Page 1 content density
        if (sheets.length > 0) {
          const page1 = sheets[0];
          const mainEl = page1.querySelector('.pdf-brand-main') as HTMLElement | null;
          const subEl = page1.querySelector('.pdf-brand-sub') as HTMLElement | null;
          const aiMainEl = page1.querySelector('.pdf-brand-ai-main') as HTMLElement | null;
          const aiSubEl = page1.querySelector('.pdf-brand-ai-sub') as HTMLElement | null;

          const fitPdfBrandSizes = (mainFontSize: number) => {
            if (!mainEl || !subEl) return;
            const subMarginTop = `${Math.max(4, Math.round(mainFontSize * 0.16))}px`;
            mainEl.style.fontSize = `${mainFontSize}px`;
            subEl.style.marginTop = subMarginTop;

            const initialSubSize = mainFontSize * 0.50;
            subEl.style.fontSize = `${initialSubSize}px`;

            let finalSubSize = initialSubSize;
            const mainWidth = mainEl.getBoundingClientRect().width;
            const subWidth = subEl.getBoundingClientRect().width;
            if (mainWidth > 0 && subWidth > 0) {
              finalSubSize = initialSubSize * (mainWidth / subWidth);
              subEl.style.fontSize = `${finalSubSize.toFixed(2)}px`;
            }

            if (aiMainEl) {
              aiMainEl.style.fontSize = `${mainFontSize}px`;
              if (aiSubEl) {
                aiSubEl.style.marginTop = subMarginTop;
                aiSubEl.style.fontSize = `${finalSubSize.toFixed(2)}px`;
              }
            }
          };

          if (mainEl && subEl) {
            const isCompact = page1.classList.contains('compact-fit');
            const h1 = page1.scrollHeight;
            const sparePx = Math.max(0, 1105 - h1);

            let mainFontSize = aiMainEl ? 19 : 21;
            if (!isCompact) {
              const tRatio = Math.min(1, Math.max(0, (sparePx - 20) / 240));
              mainFontSize = aiMainEl
                ? Math.round(20 + tRatio * 9) // 20px -> 29px when both logos shown side-by-side
                : Math.round(23 + tRatio * 14); // 23px (dense) -> 37px (spacious)
            }

            fitPdfBrandSizes(mainFontSize);

            // Re-check if scaling pushed page1 over 1105px when unsigned
            if (!isCompact && page1.scrollHeight > 1105) {
              fitPdfBrandSizes(aiMainEl ? 19 : 22);
            }
          }
        }

        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4',
          compress: true,
        });

        for (let i = 0; i < sheets.length; i++) {
          const sheet = sheets[i];
          const canvas = await html2canvas(sheet, {
            scale: 2.5,
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff',
            windowWidth: 794,
            width: 794,
          });

          const imgData = canvas.toDataURL('image/jpeg', 0.96);
          const pageWidthMm = 210;
          const pageHeightMm = 297;
          let renderWidthMm = pageWidthMm;
          let renderHeightMm = (canvas.height / canvas.width) * pageWidthMm;
          let xOffsetMm = 0;

          if (renderHeightMm > pageHeightMm) {
            renderHeightMm = pageHeightMm;
            renderWidthMm = (canvas.width / canvas.height) * pageHeightMm;
            xOffsetMm = (pageWidthMm - renderWidthMm) / 2;
          }

          if (i > 0) {
            pdf.addPage('a4', 'portrait');
          }
          pdf.addImage(imgData, 'JPEG', xOffsetMm, 0, renderWidthMm, renderHeightMm, undefined, 'FAST');
        }

        const pdfBlob = pdf.output('blob');
        saveAs(pdfBlob, buildExportFileName('pdf', examDate));
        showToast('Đã xuất phiếu kết quả PDF', 'success');
      } finally {
        document.body.removeChild(iframe);
      }
    } catch (err) {
      console.error('Failed to export PDF:', err);
      showToast('Xuất PDF thất bại, vui lòng thử lại.', 'error');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleLogout = () => {
    safeStorageRemove(AUTH_TOKEN_KEY);
    safeStorageRemove('boneAgeAuth');
    Object.values(protectedUrls).forEach((u) => {
      if (typeof u === 'string') URL.revokeObjectURL(u);
    });
    window.location.reload();
  };

  const promptExportConfirm = (action: 'docx' | 'pdf' | 'reset') => {
    setExportAction(action);
    setShowExportConfirm(true);
  };

  const handleConfirmExportAction = () => {
    if (exportAction === 'docx') {
      handleExportWord();
    } else if (exportAction === 'pdf') {
      handleExportPdf();
    } else if (exportAction === 'reset') {
      handleReset();
    }
    setShowExportConfirm(false);
    setExportAction(null);
  };

  const handleReset = () => {
    setRealAgeYears(0);
    setRealAgeMonths(0);
    setIsAgeManuallySet(false);
    setGender('boy');
    setFinalAgeYears('');
    setFinalAgeMonths('');
    setExpertBoneAgeYears('');
    setExpertBoneAgeMonths('');
    setSauvegrainScore1('');
    setSauvegrainScore2('');
    setSauvegrainScore3('');
    setSauvegrainScore4('');
    setSauvegrainAgeYears('');
    setSauvegrainAgeMonths('');
    const d = new Date();
    setXrayDate(`${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`);
    setExamDate(`${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`);
    setXrayLocation('BVĐK Tâm Anh');
    setXrayQuality('Đạt');
    setDbacIndex(0);
    setDbacSelections({});
    setDbacBoneAgeYears('');
    setDbacBoneAgeMonths('');
    setDbacOtherFeatures('');
    setHasAbnormality(false);
    setAbnormalityDetails('');
    setMorphologyEnabled(false);
    setMorphologyStates({});
    setTxgAiRawText('');
    setDbacPageNumber(1);
    setCopied(false);
    
    const hhmm = `${d.getHours().toString().padStart(2, '0')}${d.getMinutes().toString().padStart(2, '0')}`;
    const ddmmyyyy = `${d.getDate().toString().padStart(2, '0')}${(d.getMonth()+1).toString().padStart(2, '0')}${d.getFullYear()}`;
    setPatientName(`Ẩn danh ${hhmm}`);
    setPatientId(`TA ${ddmmyyyy}`);
    
    setDob('');
    setIsPatientConfirmed(false);
    setShowConfirmPopup(false);
  };

  const capitalizeWords = (str: string) => {
    return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 768);
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    setDbacNumPages(null);
  }, [gender]);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setPageNumber((prev) => Math.max(1, Math.min(prev, numPages)));
  }

  function onDbacDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setDbacNumPages(numPages);
    setDbacPageNumber((prev) => Math.max(1, Math.min(prev, numPages)));
  }

  // Total real age in months
  const totalRealAgeMonths = realAgeYears * 12 + realAgeMonths;

  // Find initial closest page when inputs change
  useEffect(() => {
    const filteredData = ATLAS_DATA.filter(d => d.gender === gender);
    let closestPage = filteredData[0].page;
    let minDiff = Math.abs(filteredData[0].ageMonths - totalRealAgeMonths);

    for (let i = 1; i < filteredData.length; i++) {
      const diff = Math.abs(filteredData[i].ageMonths - totalRealAgeMonths);
      if (diff < minDiff) {
        minDiff = diff;
        closestPage = filteredData[i].page;
      }
    }
    setPageNumber(closestPage);
    
    let cIndex = 0;
    if (currentDbacData && currentDbacData.length > 0) {
      let minD = Math.abs(currentDbacData[0].ageMonths - totalRealAgeMonths);
      for (let i = 1; i < currentDbacData.length; i++) {
        const d = Math.abs(currentDbacData[i].ageMonths - totalRealAgeMonths);
        if (d < minD) {
          minD = d;
          cIndex = i;
        }
      }
      setDbacIndex(cIndex);
      setDbacPageNumber(cIndex + 1);
    }
  }, [totalRealAgeMonths, gender]);

  const selectedEntry = useMemo(() => {
    return ATLAS_DATA.find(d => d.page === pageNumber) || null;
  }, [pageNumber]);

  const getConclusion = () => {
    if (finalAgeYears === '' || finalAgeMonths === '') {
      return '';
    }

    const totalFinalAgeMonths = Number(finalAgeYears) * 12 + Number(finalAgeMonths);
    const diffMonths = Math.abs(totalFinalAgeMonths - totalRealAgeMonths);
    const diffYears = Math.floor(diffMonths / 12);
    const remainingMonths = diffMonths % 12;
    
    let diffTextVi = '';
    let diffTextEn = '';

    if (diffMonths === 0) {
      diffTextVi = 'tương đương với tuổi thực';
      diffTextEn = 'equivalent to chronological age';
    } else {
      const isAdvanced = totalFinalAgeMonths > totalRealAgeMonths;
      const directionVi = isAdvanced ? 'tăng' : 'giảm';
      const directionEn = isAdvanced ? 'advanced by' : 'delayed by';
      
      const partsVi = [];
      const partsEn = [];
      
      if (diffYears > 0) {
        partsVi.push(`${diffYears} năm`);
        partsEn.push(`${diffYears} year${diffYears > 1 ? 's' : ''}`);
      }
      if (remainingMonths > 0) {
        partsVi.push(`${remainingMonths} tháng`);
        partsEn.push(`${remainingMonths} month${remainingMonths > 1 ? 's' : ''}`);
      }
      
      diffTextVi = `(${directionVi} ${partsVi.join(' ')} so với tuổi thực)`;
      diffTextEn = `(${directionEn} ${partsEn.join(' ')} compared to chronological age)`;
    }

    const finalAgeTextVi = `${finalAgeYears} năm ${finalAgeMonths} tháng +/- 0,5 năm`;
    const finalAgeTextEn = `${finalAgeYears} years ${finalAgeMonths} months +/- 0.5 years`;

    const disclaimerVi = '\n\n* Lưu ý: Kết quả tuổi xương được BS. Đỗ Tiến Sơn đánh giá trực tiếp, chỉ có ý nghĩa khi được bác sĩ lâm sàng ứng dụng trong đánh giá, theo dõi trên từng trường hợp cụ thể.';
    
    return `Bằng phương pháp Greulich - Pyle, khi so với atlas của Vicente Gilsanz và Osman Ratib: Hand Bone Age - A Digital Atlas of Skeletal Maturity - Ấn bản thứ 2, NXB Springer cho thấy Tuổi xương hiện tại của trẻ tương đương ${finalAgeTextVi} ${diffTextVi}${disclaimerVi}`;
  };

  const getDeviationAndZScore = () => {
    const gpAgeMonths = expertBoneAgeYears !== '' ? Number(expertBoneAgeYears) * 12 + Number(expertBoneAgeMonths || 0) : 0;
    const dbacPopulated = dbacBoneAgeYears !== '';
    const dbacAgeMonths = dbacPopulated ? (dbacBoneAgeYears || 0) * 12 + (dbacBoneAgeMonths || 0) : 0;

    if (gpAgeMonths === 0 && dbacAgeMonths === 0) return null;

    const caMonths = realAgeYears * 12 + realAgeMonths;
    const caDecimal = caMonths / 12;

    const { sd, isInterpolated } = getBrushSdInfo(caMonths, gender);
    const twoSd = 2 * sd;
    const normalRange = getNormalBoneAgeRange(caMonths, gender);
    const gpSourceShort = isInterpolated
      ? 'G&P - Nội suy tuyến tính theo tuổi'
      : 'G&P';

    let diffText = '';
    let significanceText = '';
    let isSignificant = false;
    let zScores: { name: string, z: number, color: string }[] = [];

    const formatSign = (val: number) => val > 0 ? `+${val.toFixed(1)}` : val.toFixed(1);
    const formatZ = (val: number) => val > 0 ? `+${val.toFixed(2)}` : val.toFixed(2);

    const gpFormatted = gpAgeMonths > 0 ? `${expertBoneAgeYears} tuổi ${expertBoneAgeMonths || 0} tháng` : '';
    const dbacFormatted = dbacAgeMonths > 0 ? `${dbacBoneAgeYears} tuổi ${dbacBoneAgeMonths || 0} tháng` : '';

    if (gpAgeMonths > 0 && dbacAgeMonths > 0) {
      const gDec = gpAgeMonths / 12;
      const dbDec = dbacAgeMonths / 12;

      const rawDiffGm = (gDec - caDecimal) * 12;
      const rawDiffDm = (dbDec - caDecimal) * 12;

      const zG = rawDiffGm / sd;
      const zD = rawDiffDm / sd;
      
      zScores = [
        { name: 'Gilsanz & Ratib', z: zG, color: '#3b82f6' },
        { name: 'Gaskin', z: zD, color: '#10b981' }
      ];

      const z2SdSeparator = isInterpolated ? '\n' : '      ';

      diffText = [
        `Delta (BA-CA) = ${formatSign(rawDiffGm)} tháng (G&R) và ${formatSign(rawDiffDm)} tháng (Gaskin)`,
        `Z-Score BA = ${formatZ(zG)} (G&R) và ${formatZ(zD)} (Gaskin)${z2SdSeparator}Khoảng 2SD ở tuổi này = ${twoSd.toFixed(2)} tháng (${gpSourceShort})`,
        `Khoảng BA tham chiếu (±2SD): ${normalRange.rangeText}`
      ].join('\n');

      const baConclusionLabel = gpAgeMonths === dbacAgeMonths
        ? gpFormatted
        : `${gpFormatted} hoặc ${dbacFormatted}`;

      const gpOutOfRange = Math.abs(zG) > 2;
      const dbacOutOfRange = Math.abs(zD) > 2;
      isSignificant = gpOutOfRange || dbacOutOfRange;

      if (gpOutOfRange !== dbacOutOfRange) {
        const inRangeLabel = !gpOutOfRange
          ? `${gpFormatted} theo Gilsanz & Ratib`
          : `${dbacFormatted} theo Gaskin`;
        const outOfRangeLabel = gpOutOfRange
          ? `${gpFormatted} theo Gilsanz & Ratib`
          : `${dbacFormatted} theo Gaskin`;
        significanceText = `Vì thế, tuổi xương (${inRangeLabel}) trong khoảng cho phép nhưng tuổi xương (${outOfRangeLabel}) ngoài khoảng, cần đánh giá cụ thể của bác sĩ chuyên khoa.`;
      } else {
        significanceText = isSignificant
          ? `Vì thế, tuổi xương (${baConclusionLabel}) ngoài khoảng cho phép theo tuổi`
          : `Vì thế, tuổi xương (${baConclusionLabel}) trong khoảng cho phép theo tuổi`;
      }
    } else {
      const maxBaMonths = gpAgeMonths > 0 ? gpAgeMonths : dbacAgeMonths;
      const maxAtlasName = gpAgeMonths > 0 ? 'Gilsanz & Ratib' : 'Gaskin';
      const shortAtlasName = gpAgeMonths > 0 ? 'G&R' : 'Gaskin';
      const singleBaLabel = gpAgeMonths > 0 ? gpFormatted : dbacFormatted;

      const maxBaDecimal = maxBaMonths / 12;
      const rawDiffMonths = (maxBaDecimal - caDecimal) * 12;
      const zScore = rawDiffMonths / sd;
      
      zScores = [
        { name: maxAtlasName, z: zScore, color: maxAtlasName === 'Gaskin' ? '#10b981' : '#3b82f6' }
      ];

      const z2SdSeparator = isInterpolated ? '\n' : '      ';

      diffText = [
        `Delta (BA-CA) = ${formatSign(rawDiffMonths)} tháng (${shortAtlasName})`,
        `Z-Score BA = ${formatZ(zScore)} (${shortAtlasName})${z2SdSeparator}Khoảng 2SD ở tuổi này = ${twoSd.toFixed(2)} tháng (${gpSourceShort})`,
        `Khoảng BA tham chiếu (±2SD): ${normalRange.rangeText}`
      ].join('\n');

      isSignificant = Math.abs(zScore) > 2;
      significanceText = isSignificant
        ? `Vì thế, tuổi xương (${singleBaLabel}) ngoài khoảng cho phép theo tuổi`
        : `Vì thế, tuổi xương (${singleBaLabel}) trong khoảng cho phép theo tuổi`;
    }

    let shortDeltaText = '';
    const shortInterpSuffix = isInterpolated ? ' - Nội suy tuyến tính theo tuổi' : '';
    if (gpAgeMonths > 0 && dbacAgeMonths > 0) {
      if (gpAgeMonths === dbacAgeMonths) {
        const rawDiffGm = (gpAgeMonths / 12 - caDecimal) * 12;
        const zG = rawDiffGm / sd;
        const diffGm = Math.abs(gpAgeMonths / 12 - caDecimal) * 12;
        let opG = '~';
        if (diffGm > twoSd) opG = '>'; else if (diffGm < twoSd) opG = '<';
        
        shortDeltaText = `Delta (BA-CA) ~ ${formatSign(rawDiffGm)} tháng (${opG} 2SD GP) (Z-score ~ ${zG.toFixed(2)}${shortInterpSuffix}).`;
      } else {
        const rawDiffGm = (gpAgeMonths / 12 - caDecimal) * 12;
        const rawDiffDm = (dbacAgeMonths / 12 - caDecimal) * 12;
        const minDiff = Math.min(rawDiffGm, rawDiffDm);
        const maxDiff = Math.max(rawDiffGm, rawDiffDm);
        const zG = rawDiffGm / sd;
        const zD = rawDiffDm / sd;
        const minZ = Math.min(zG, zD);
        const maxZ = Math.max(zG, zD);
        const maxDiffAbs = Math.max(Math.abs(rawDiffGm), Math.abs(rawDiffDm));
        const minDiffAbs = Math.min(Math.abs(rawDiffGm), Math.abs(rawDiffDm));
        let op = '~';
        if (minDiffAbs > twoSd) {
          op = '>';
        } else if (maxDiffAbs < twoSd) {
          op = '<';
        }

        shortDeltaText = `Delta (BA-CA) ~ từ ${formatSign(minDiff)} đến ${formatSign(maxDiff)} tháng (${op} 2SD GP) (Z-score ~ ${minZ.toFixed(2)} đến ${maxZ.toFixed(2)}${shortInterpSuffix}).`;
      }
    } else if (gpAgeMonths > 0 || dbacAgeMonths > 0) {
      const maxBaMonths = gpAgeMonths > 0 ? gpAgeMonths : dbacAgeMonths;
      const rawDiffMonths = (maxBaMonths / 12 - caDecimal) * 12;
      const zScore = rawDiffMonths / sd;
      let op = '~';
      if (Math.abs(rawDiffMonths) > twoSd) op = '>';
      else if (Math.abs(rawDiffMonths) < twoSd) op = '<';

      shortDeltaText = `Delta (BA-CA) ~ ${formatSign(rawDiffMonths)} tháng (${op} 2SD GP) (Z-score ~ ${zScore.toFixed(2)}${shortInterpSuffix}).`;
    }

    return { diffText, significanceText, isSignificant, zScores, shortDeltaText };
  };

  const getExpertConclusion = () => {
    if (expertBoneAgeYears === '') return '';
    const locationText = xrayLocation ? xrayLocation : '....';
    const qualityText = xrayQuality ? xrayQuality : '...';
    const nameText = patientName ? patientName : '........................................';
    const consultDateText = examDate ? examDate : '....................';
    
    const formattedBoneAge = expertBoneAgeYears !== '' ? `${expertBoneAgeYears} tuổi ${expertBoneAgeMonths || 0} tháng` : '-';
    const boneAgeIntro = 'Tuổi xương (bone age, BA) phản ánh độ trưởng thành sinh học của hệ xương thông qua quá trình cốt hóa (sự chuyển đổi dần từ mô sụn thành xương cứng). Chỉ số này giúp bác sĩ đánh giá tiềm năng tăng trưởng còn lại, chẩn đoán các rối loạn phát triển và dự đoán chiều cao lúc trưởng thành.';
    
    const headerBlock = isLetterMode
      ? `THS.BS. ĐỖ TIẾN SƠN\nBệnh viện Đa khoa Tâm Anh Hà Nội\n108 Hoàng Như Tiếp, Bồ Đề, Hà Nội\nTel: 024 3872 3872\n\nTHƯ DIỄN GIẢI KẾT QUẢ TUỔI XƯƠNG\n\nKính gửi Quý khách hàng,\n${boneAgeIntro}`
      : `THƯ DIỄN GIẢI KẾT QUẢ TUỔI XƯƠNG\nBằng phương pháp Greulich & Pyle với 2 Atlas\nGilsanz & Ratib (Springer, 2004, 2011) và Gaskin (Oxford, 2011)`;

    let vText = `${headerBlock}\nTên khách hàng: ${nameText}        Giới: ${gender === 'boy' ? 'Nam' : 'Nữ'}\nTuổi theo ngày sinh tại ngày chụp: ${realAgeYears} tuổi ${realAgeMonths} tháng (${(realAgeYears + realAgeMonths / 12).toFixed(2)} tuổi)\nNgày tư vấn: ${consultDateText}        Phim chụp tại: ${locationText}        Chất lượng phim: ${qualityText}\nKẾT QUẢ:${!isLetterMode ? `\n${boneAgeIntro}` : ''}\nÁp dụng phương pháp Greulich - Pyle, bác sĩ lâm sàng so sánh và đánh giá thấy mức độ cốt hoá trung bình của các xương cổ - bàn - ngón tay phù hợp với kết quả sau:\n- Tuổi xương ước tính: ${formattedBoneAge} ± 0.5 tuổi (Tham chiếu theo: Atlas Kỹ thuật số của V.Gilsanz và O.Ratib, Springer).`;

    const dbacPopulated = dbacBoneAgeYears !== '';
    const { yesFeatures, noFeatures, summaryText } = getDbacParsedData();
    const hasDbacDetails = dbacPopulated && (yesFeatures.length > 0 || noFeatures.length > 0);
    const showAppendix = hasDbacDetails && !isHideAppendix;
    if (dbacPopulated) {
      const dbacFormatted = `${dbacBoneAgeYears} tuổi ${dbacBoneAgeMonths || 0} tháng`;
      const baDecimal = Number(dbacBoneAgeYears) + Number(dbacBoneAgeMonths || 0) / 12;
      const bxAge = getBxChina05Age(baDecimal, gender);
      const bxYears = Math.floor(bxAge);
      const bxMonths = Math.round((bxAge - bxYears) * 12);
      const bxFormatted = bxMonths === 12 ? `${bxYears + 1} tuổi 0 tháng` : `${bxYears} tuổi ${bxMonths} tháng`;
      const bxText = `\n- Quy đổi cho trẻ em gốc Á (tham khảo): ${bxFormatted} (Zhang, Thodberg et al. 2013)`;
      
      const vDbac = `\n- Tuổi xương ước tính: ${dbacFormatted} ± 0.5 tuổi (Tham chiếu theo: Atlas Thực tế chuẩn hoá của C.M. Gaskin et al., sử dụng mốc cốt hoá cổ điển của Brush Foundation, OUP).${hasDbacDetails ? `${summaryText ? ` ${summaryText}` : ''}${!isHideAppendix ? ' Chi tiết ở Trang Phụ lục A.' : ''}` : ''}`.trimEnd() + bxText;
      vText += vDbac;
    }

    if (parsedTxgAi) {
      vText += `\n${parsedTxgAi.plainLine}`;
    }

    const morphData = getMorphologyConclusionData();
    if (morphData) {
      vText += `\n${morphData.fullText}`;
    }

    const devZ = getDeviationAndZScore();
    if (devZ) {
      vText += `\n\n${devZ.diffText}\n${devZ.significanceText}`;
    }

    const disclaimerVi = '\n\nLưu ý: Kết quả trên do bác sĩ lâm sàng trực tiếp đánh giá và có thể có sai số nhất định tuỳ thuộc vào người phiên giải cũng như hệ thống tham chiếu được áp dụng. Tuổi xương mang giá trị tham khảo và cần được biện luận kết hợp với diễn tiến lâm sàng của từng bệnh nhân cụ thể.';
    const sigVerify = getSignatureVerificationLines();
    vText += disclaimerVi + `\n${getDoctorSignatureLine()}\n${clinicalReferenceNote}${isSigned ? `\n${sigVerify.line1}\n${sigVerify.line2}\n${sigVerify.line3}` : ''}`;

    if (showAppendix) {
      vText += `\n\n--- Phụ lục A: Chi tiết đánh giá theo Atlas Cree M. Gaskin ---\nKhi so với Atlas Thực tế chuẩn hoá của C.M. Gaskin et al., sử dụng mốc cốt hoá cổ điển của Brush Foundation, OUP. ${summaryText}`;
      if (yesFeatures.length > 0) {
        vText += `\n+ Các dấu hiệu được ghi nhận: ${yesFeatures.join('; ')}`;
      }
      if (noFeatures.length > 0) {
        vText += `\n+ Hiện chưa thấy rõ các dấu hiệu sau: ${noFeatures.join('; ')}`;
      }
      if (hasAbnormality) {
        vText += `\n+ Bất thường hình thái xương: Có${abnormalityDetails ? `; Chi tiết: ${abnormalityDetails}` : ''}`;
      }
      vText += `\n\nTài liệu tham khảo và Nguyên lí đánh giá\n1. Bunch, P. M., Altes, T. A., McIlhenny, J., Patrie, J., & Gaskin, C. M. (2017). Skeletal development of the hand and wrist: digital bone age companion-a suitable alternative to the Greulich and Pyle atlas for bone age assessment?. Skeletal radiology, 46(6), 785–793.\n2. Gilsanz V, Ratib O. Hand bone age a digital atlas of skeletal maturity. New York: Springer; 2011; Second Edition.\n3. Martin, D. D., Wit, J. M., Hochberg, Z., Sävendahl, L., van Rijn, R. R., Fricke, O., Cameron, N., Caliebe, J., Hertel, T., Kiepe, D., Albertsson-Wikland, K., Thodberg, H. H., Binder, G., & Ranke, M. B. (2011). The use of bone age in clinical practice - part 1. Hormone research in paediatrics, 76(1), 1–9. https://doi.org/10.1159/000329372\n4. Greulich WW, Pyle SI. Radiographic Atlas of Skeletal Development of the Hand and Wrist, 2nd ed. Stanford, CA: Stanford University Press and London, UK: Oxford University Press, 1959.\n5. Zhang, Shao-Yan et al. “Automated determination of bone age in a modern chinese population.” ISRN radiology vol. 2013 874570. 25 Feb. 2013, doi:10.5402/2013/874570\nAtlas tuổi xương của Gilsanz và Ratib: Hình ảnh "lý tưởng hóa" (idealized images) tạo ra bằng kĩ thuật số; Dựa trên quần thể trẻ em người da trắng (Caucasian) khỏe mạnh trong bối cảnh hiện đại (đầu những năm 2000). Các trẻ được lựa chọn đều có chỉ số cân nặng bình thường và các giai đoạn phát triển dậy thì (Tanner stage) hoàn toàn bình thường.\nAtlas tuổi xương của Gaskin: Chỉnh sửa kỹ thuật số từng phần xương (digitally edited standards); Nhóm tác giả của Gaskin đã lấy dữ liệu từ các phim chụp X-quang kỹ thuật số (CR/DR) chất lượng cao của bệnh nhi thời hiện đại (trước 2011). Với tiêu chí kế thừa trực tiếp hệ thống phân loại của G&P, dữ liệu nền tảng của Gaskin vẫn dựa trên tiêu chuẩn cốt hoá của nghiên cứu Brush Foundation (tiến hành từ 1931-1942 trên gần 1.000 trẻ em da trắng, thuộc tầng lớp trung lưu tại Ohio, Mỹ).`;
      vText += '\nLưu ý: Kết quả trên do bác sĩ lâm sàng trực tiếp đánh giá và có thể có sai số nhất định tuỳ thuộc vào người phiên giải. Tuổi xương mang giá trị tham khảo và cần được biện luận kết hợp với diễn tiến lâm sàng của từng bệnh nhân cụ thể.';
    }

    return vText;
  };

  const renderExpertConclusionDisplay = () => {
    if (expertBoneAgeYears === '') return null;
    const locationText = xrayLocation ? xrayLocation : '....';
    const qualityText = xrayQuality ? xrayQuality : '...';
    const nameText = patientName ? patientName : '........................................';
    const consultDateText = examDate ? examDate : '....................';
    
    const formattedBoneAge = expertBoneAgeYears !== '' ? `${expertBoneAgeYears} tuổi ${expertBoneAgeMonths || 0} tháng` : '-';
    const dbacPopulated = dbacBoneAgeYears !== '';
    const dbacFormatted = dbacPopulated ? `${dbacBoneAgeYears} tuổi ${dbacBoneAgeMonths || 0} tháng` : '-';
    const sauvegrainPopulated = sauvegrainAgeYears !== '';
    const sauvegrainFormatted = sauvegrainPopulated ? `${sauvegrainAgeYears} tuổi ${sauvegrainAgeMonths || 0} tháng` : '-';

    const { yesFeatures, noFeatures, summaryText } = getDbacParsedData();
    const hasDbacDetails = dbacPopulated && (yesFeatures.length > 0 || noFeatures.length > 0);
    const showAppendix = hasDbacDetails && !isHideAppendix;

    return (
      <div className="space-y-3 text-justify">
        {isLetterMode && (
          <div className="text-right text-xs sm:text-sm text-zinc-700 leading-snug mb-2">
            <p className="font-bold text-zinc-900">THS.BS. ĐỖ TIẾN SƠN</p>
            <p>Bệnh viện Đa khoa Tâm Anh Hà Nội</p>
            <p>108 Hoàng Như Tiếp, Bồ Đề, Hà Nội</p>
            <p>Tel: 024 3872 3872</p>
          </div>
        )}
        <div className="text-center">
          <p className="font-bold whitespace-pre-wrap">THƯ DIỄN GIẢI KẾT QUẢ TUỔI XƯƠNG</p>
          {!isLetterMode && (
            <>
              <p className="text-sm text-zinc-700">Bằng phương pháp Greulich &amp; Pyle với 2 Atlas</p>
              <p className="italic text-sm text-zinc-700">Gilsanz &amp; Ratib (Springer, 2004, 2011) và Gaskin (Oxford, 2011)</p>
            </>
          )}
        </div>
        {isLetterMode && (
          <div className="pt-2 space-y-1.5">
            <p className="italic text-justify">Kính gửi Quý khách hàng,</p>
            <p className="italic text-justify">Tuổi xương (bone age, BA) phản ánh độ trưởng thành sinh học của hệ xương thông qua quá trình cốt hóa (sự chuyển đổi dần từ mô sụn thành xương cứng). Chỉ số này giúp bác sĩ đánh giá tiềm năng tăng trưởng còn lại, chẩn đoán các rối loạn phát triển và dự đoán chiều cao lúc trưởng thành.</p>
          </div>
        )}
        <p className="whitespace-pre-wrap"><span className="font-bold">Tên khách hàng:</span> {nameText}      Giới: {gender === 'boy' ? 'Nam' : 'Nữ'}<br/>Tuổi theo ngày sinh tại ngày chụp: {realAgeYears} tuổi {realAgeMonths} tháng ({(realAgeYears + realAgeMonths / 12).toFixed(2)} tuổi)<br/>Ngày tư vấn: {consultDateText}      Phim chụp tại: {locationText}      Chất lượng phim: {qualityText}</p>
        
        <div className="overflow-x-auto rounded-xl border border-zinc-300 bg-white shadow-sm mt-5 mb-4 whitespace-normal">
          <table className="w-full table-fixed text-center text-sm text-zinc-800 border-collapse">
            <thead className="bg-[#800020]/10 border-b border-[#800020]/20">
              <tr>
                <th className="w-1/2 px-[6px] py-[6px] font-semibold border-r border-[#800020]/20 text-[#800020] text-center align-middle leading-snug">Atlas tham chiếu</th>
                <th className="w-1/2 px-[6px] py-[6px] font-semibold text-[#800020] text-center align-middle leading-snug">
                  <span className="hidden sm:inline">Kết quả đánh giá</span>
                  <span className="sm:hidden">Kết quả</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              <tr>
                <td className="w-1/2 px-[6px] py-[6px] border-r border-zinc-200 text-center align-middle leading-snug">V.Gilsanz và O.Ratib</td>
                <td className="w-1/2 px-[6px] py-[6px] text-center align-middle leading-snug whitespace-nowrap">
                  <span className="font-bold text-[#800020]">{expertBoneAgeYears !== '' ? formattedBoneAge : '-'}</span>
                  <span className="text-zinc-500 ml-1 font-medium">± 0.5</span>
                </td>
              </tr>
              <tr>
                <td className="w-1/2 px-[6px] py-[6px] border-r border-zinc-200 text-center align-middle leading-snug">
                  <span className="hidden sm:inline">Cree M. Gaskin và cộng sự</span>
                  <span className="sm:hidden">Cree M. Gaskin</span>
                </td>
                <td className="w-1/2 px-[6px] py-[6px] text-center align-middle leading-snug whitespace-nowrap">
                  <span className="font-bold text-[#800020]">{dbacPopulated ? dbacFormatted : '-'}</span>
                  <span className="text-zinc-500 ml-1 font-medium">± 0.5</span>
                </td>
              </tr>
              {((realAgeYears >= 9 && realAgeYears <= 13 && gender === 'girl') || (realAgeYears >= 11 && realAgeYears <= 15 && gender === 'boy')) && (
              <tr>
                <td className="w-1/2 px-[6px] py-[6px] border-r border-zinc-200 text-center align-middle leading-snug">
                  Sauvegrain (Diméglio cải tiến)
                </td>
                <td className="w-1/2 px-[6px] py-[6px] text-center align-middle leading-snug whitespace-nowrap">
                  <span className="font-bold text-[#800020]">{sauvegrainPopulated ? sauvegrainFormatted : '-'}</span>
                </td>
              </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-4 font-bold">KẾT QUẢ:</p>
        {!isLetterMode && (
          <p className="italic text-justify">Tuổi xương (bone age, BA) phản ánh độ trưởng thành sinh học của hệ xương thông qua quá trình cốt hóa (sự chuyển đổi dần từ mô sụn thành xương cứng). Chỉ số này giúp bác sĩ đánh giá tiềm năng tăng trưởng còn lại, chẩn đoán các rối loạn phát triển và dự đoán chiều cao lúc trưởng thành.</p>
        )}
        <p className="whitespace-pre-wrap text-justify">Áp dụng phương pháp Greulich - Pyle, bác sĩ lâm sàng so sánh và đánh giá thấy mức độ cốt hoá trung bình của các xương cổ - bàn - ngón tay phù hợp với kết quả sau:</p>
        <p className="whitespace-pre-wrap text-justify">- Tuổi xương ước tính: <span className="font-bold text-[#800020]">{formattedBoneAge}</span> ± 0.5 tuổi (Tham chiếu theo: Atlas Kỹ thuật số của V.Gilsanz và O.Ratib, Springer).</p>
        
        {dbacPopulated && (
          <>
            <p className="whitespace-pre-wrap mt-2 text-justify">- Tuổi xương ước tính: <span className="font-bold text-[#800020]">{dbacFormatted}</span> ± 0.5 tuổi (Tham chiếu theo: Atlas Thực tế chuẩn hoá của C.M. Gaskin et al., sử dụng mốc cốt hoá cổ điển của Brush Foundation, OUP).{hasDbacDetails ? `${summaryText ? ` ${summaryText}` : ''}${!isHideAppendix ? ' Chi tiết ở Trang Phụ lục A.' : ''}` : ''}</p>
            {(() => {
              const baDecimal = Number(dbacBoneAgeYears) + Number(dbacBoneAgeMonths || 0) / 12;
              const bxAge = getBxChina05Age(baDecimal, gender);
              const bxYears = Math.floor(bxAge);
              const bxMonths = Math.round((bxAge - bxYears) * 12);
              const bxFormatted = bxMonths === 12 ? `${bxYears + 1} tuổi 0 tháng` : `${bxYears} tuổi ${bxMonths} tháng`;
              return <p className="whitespace-pre-wrap mt-2 text-justify">- Quy đổi cho trẻ em gốc Á (tham khảo): <span className="font-bold text-[#800020]">{bxFormatted}</span> (Zhang, Thodberg et al. 2013)</p>;
            })()}
          </>
        )}

        {parsedTxgAi && (
          <p className="whitespace-pre-wrap mt-2 text-justify">
            - Kết quả phân tích độc lập của <strong className="font-bold">TxgIQ DualVision zCore</strong> (ConvNeXtV2) (<em className="italic">tham khảo</em>): {parsedTxgAi.bodyText}
          </p>
        )}

        {(() => {
          const morphData = getMorphologyConclusionData();
          if (!morphData) return null;
          return (
            <p className="whitespace-pre-wrap mt-2 text-justify">
              {morphData.fullText}
            </p>
          );
        })()}

        {sauvegrainPopulated && (
          <p className="whitespace-pre-wrap mt-2 text-justify">- Dựa theo phương pháp đánh giá tuổi xương dựa trên khớp khuỷu tay trái của Sauvegrain (Diméglio cải tiến), tuổi xương của trẻ hiện tương đương <span className="font-bold text-[#800020]">{sauvegrainAgeYears} tuổi{sauvegrainAgeMonths ? ` ${sauvegrainAgeMonths} tháng` : ''}</span> (tổng điểm = {(sauvegrainScore1 || 0) + (sauvegrainScore2 || 0) + (sauvegrainScore3 || 0) + (sauvegrainScore4 || 0)}).</p>
        )}
        
        {(() => {
          const devZ = getDeviationAndZScore();
          if (!devZ) return null;
          const isSignificant = devZ.isSignificant;
          return (
            <div className={`mt-4 p-3.5 rounded-lg border ${isSignificant ? 'bg-amber-50/70 border-amber-200/80 text-amber-950' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>
              <div className="flex items-center gap-2 mb-1">
                 <span className={`font-semibold text-xs tracking-wide ${isSignificant ? 'text-amber-800' : 'text-teal-800'}`}>
                   {isSignificant ? 'Ghi nhận lệch chuẩn (> 2SD)' : 'Trong giới hạn tham chiếu (± 2SD)'}
                 </span>
              </div>
              <p className="italic font-normal whitespace-pre-wrap text-justify">{devZ.diffText}</p>
              <p className="mt-1 font-bold text-justify">{devZ.significanceText}</p>
            </div>
          );
        })()}

        <p className="whitespace-pre-wrap mt-6 text-xs italic text-zinc-600 text-justify">Lưu ý: Kết quả trên do bác sĩ lâm sàng trực tiếp đánh giá và có thể có sai số nhất định tuỳ thuộc vào người phiên giải cũng như hệ thống tham chiếu được áp dụng. Tuổi xương mang giá trị tham khảo và cần được biện luận kết hợp với diễn tiến lâm sàng của từng bệnh nhân cụ thể.</p>
        <p className="whitespace-pre-wrap font-semibold text-sm text-zinc-800 text-justify">
          {getDoctorSignatureLine()}
        </p>
        <p className="whitespace-pre-wrap italic font-normal text-xs text-zinc-700 text-justify -mt-1">
          {clinicalReferenceNote}
        </p>
        {isSigned && (() => {
          const sigVerify = getSignatureVerificationLines();
          return (
            <div className="pt-1.5 text-left">
              <div className="inline-flex flex-col items-center text-center">
                {trimmedSigUrl && (
                  <img
                    src={trimmedSigUrl}
                    alt="Chữ kí bác sĩ"
                    className="block h-14 sm:h-16 w-auto object-contain mix-blend-multiply select-none pointer-events-none"
                  />
                )}
                <span className="mt-0.5 text-[10px] sm:text-[11px] leading-tight font-semibold text-zinc-800">
                  {sigVerify.line1}
                </span>
                <span className="text-[9.5px] sm:text-[10.5px] leading-tight italic text-zinc-600">
                  {sigVerify.line2}
                </span>
                <span className="text-[9.5px] sm:text-[10.5px] leading-tight italic text-zinc-600">
                  {sigVerify.line3}
                </span>
              </div>
            </div>
          );
        })()}

        {showAppendix && (
          <div className="mt-6 pt-6 border-t border-slate-200 space-y-2 text-justify">
            <p className="font-bold text-[#800020] text-center">Phụ lục A: Chi tiết đánh giá theo Atlas Cree M. Gaskin</p>
            <p className="whitespace-pre-wrap text-sm text-justify">Khi so với Atlas Thực tế chuẩn hoá của C.M. Gaskin et al., sử dụng mốc cốt hoá cổ điển của Brush Foundation, OUP. {summaryText}</p>
            {yesFeatures.length > 0 && (
              <p className="whitespace-pre-wrap text-sm text-justify">
                <span className="font-semibold">+ Các dấu hiệu được ghi nhận:</span> {yesFeatures.join('; ')}
              </p>
            )}
            {noFeatures.length > 0 && (
              <p className="whitespace-pre-wrap text-sm text-justify">
                <span className="font-semibold">+ Hiện <span className="underline">chưa thấy rõ</span> các dấu hiệu sau:</span> {noFeatures.join('; ')}
              </p>
            )}
            {hasAbnormality && (
              <p className="whitespace-pre-wrap text-sm text-justify">
                <span className="font-semibold">+ Bất thường hình thái xương: Có</span>
                {abnormalityDetails && <span>; Chi tiết: {abnormalityDetails}</span>}
              </p>
            )}
            <div className="pt-3 mt-2 border-t border-slate-200 space-y-1.5 text-xs text-zinc-700 text-justify">
              <p className="font-bold text-zinc-900">Tài liệu tham khảo và Nguyên lí đánh giá</p>
              <p>1. Bunch, P. M., Altes, T. A., McIlhenny, J., Patrie, J., &amp; Gaskin, C. M. (2017). Skeletal development of the hand and wrist: digital bone age companion-a suitable alternative to the Greulich and Pyle atlas for bone age assessment?. Skeletal radiology, 46(6), 785–793.</p>
              <p>2. Gilsanz V, Ratib O. Hand bone age a digital atlas of skeletal maturity. New York: Springer; 2011; Second Edition.</p>
              <p>3. Martin, D. D., Wit, J. M., Hochberg, Z., Sävendahl, L., van Rijn, R. R., Fricke, O., Cameron, N., Caliebe, J., Hertel, T., Kiepe, D., Albertsson-Wikland, K., Thodberg, H. H., Binder, G., &amp; Ranke, M. B. (2011). The use of bone age in clinical practice - part 1. Hormone research in paediatrics, 76(1), 1–9. https://doi.org/10.1159/000329372</p>
              <p>4. Greulich WW, Pyle SI. Radiographic Atlas of Skeletal Development of the Hand and Wrist, 2nd ed. Stanford, CA: Stanford University Press and London, UK: Oxford University Press, 1959.</p>
              <p>5. Zhang, Shao-Yan et al. “Automated determination of bone age in a modern chinese population.” ISRN radiology vol. 2013 874570. 25 Feb. 2013, doi:10.5402/2013/874570</p>
              <p className="pt-1"><span className="font-semibold text-zinc-800">Atlas tuổi xương của Gilsanz và Ratib:</span> Hình ảnh &quot;lý tưởng hóa&quot; (idealized images) tạo ra bằng kĩ thuật số; Dựa trên quần thể trẻ em người da trắng (Caucasian) khỏe mạnh trong bối cảnh hiện đại (đầu những năm 2000). Các trẻ được lựa chọn đều có chỉ số cân nặng bình thường và các giai đoạn phát triển dậy thì (Tanner stage) hoàn toàn bình thường.</p>
              <p><span className="font-semibold text-zinc-800">Atlas tuổi xương của Gaskin:</span> Chỉnh sửa kỹ thuật số từng phần xương (digitally edited standards); Nhóm tác giả của Gaskin đã lấy dữ liệu từ các phim chụp X-quang kỹ thuật số (CR/DR) chất lượng cao của bệnh nhi thời hiện đại (trước 2011). Với tiêu chí kế thừa trực tiếp hệ thống phân loại của G&amp;P, dữ liệu nền tảng của Gaskin vẫn dựa trên tiêu chuẩn cốt hoá của nghiên cứu Brush Foundation (tiến hành từ 1931-1942 trên gần 1.000 trẻ em da trắng, thuộc tầng lớp trung lưu tại Ohio, Mỹ).</p>
            </div>
            <p className="whitespace-pre-wrap text-xs italic text-zinc-600 text-justify pt-2">Lưu ý: Kết quả trên do bác sĩ lâm sàng trực tiếp đánh giá và có thể có sai số nhất định tuỳ thuộc vào người phiên giải. Tuổi xương mang giá trị tham khảo và cần được biện luận kết hợp với diễn tiến lâm sàng của từng bệnh nhân cụ thể.</p>
          </div>
        )}
      </div>
    );
  };

  const copyToClipboard = () => {
    handleSavePatient();
    void copyTextSafely(isExpertMode ? getExpertConclusion() : getConclusion());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const t = {
    title: 'TxgCalc® từ zCore',
    realAge: 'Tuổi thực',
    finalBoneAge: 'Tuổi xương kết luận',
    years: 'Năm',
    months: 'Tháng',
    gender: 'Giới tính',
    boy: 'Nam',
    girl: 'Nữ',
    interpretingDoctor: 'Bác sĩ phiên giải',
    otherDoctor: 'BS khác',
    conclusion: 'Kết luận',
    copy: 'Sao chép',
    footer: 'BS. Đỗ Tiến Sơn TAHN',
    footerSub: 'Phát triển phục vụ thực hành lâm sàng',
    selectBoneAge: 'Đối chiếu nhanh tuổi xương theo atlas mẫu (Vicente Gilsanz và Osman Ratib)',
    expertAtlasTitle: 'Đối chiếu tuổi xương theo Atlas kĩ thuật số của Vicente Gilsanz và Osman Ratib',
    expertBoneAgeLabel: 'Tuổi xương:',
    xrayDateLabel: 'Ngày chụp phim',
    xrayLocationLabel: 'Nơi chụp',
    xrayQualityLabel: 'Chất lượng',
    page: 'Trang',
    of: 'trên',
    magnifier: 'Kính lúp',
    xrayTitle: 'X-quang của trẻ',
    uploadXray: 'Tải lên hoặc Chụp ảnh',
    xrayReminder: 'Hãy chụp thẳng; đủ sáng; với mũi ngón tay hướng lên trên',
    showXray: 'Hiện phim',
    hideXray: 'Ẩn phim',
  };

  const handleXrayUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUnprocessedXrayImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onCropComplete = (croppedArea: any, pixels: any) => {
    setCroppedAreaPixels(pixels);
  };

  const handleApplyCrop = async () => {
    if (unprocessedXrayImage && croppedAreaPixels) {
      const croppedImage = await getCroppedImg(unprocessedXrayImage, croppedAreaPixels, rotation, { horizontal: flipH, vertical: flipV });
      setXrayImage(croppedImage);
      setUnprocessedXrayImage(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
    }
  };

  const handleCancelCrop = () => {
    setUnprocessedXrayImage(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
  };

  const renderProgressIndicator = (baYears: number | '', baMonths: number | '') => {
    if (baYears === '' || realAgeYears === null || isNaN(Number(realAgeYears))) return null;
    const caMonths = Number(realAgeYears) * 12 + Number(realAgeMonths || 0);
    const totalBaMonths = Number(baYears) * 12 + Number(baMonths || 0);
    const diff = totalBaMonths - caMonths;
    const diffAbs = Math.abs(diff);
    const { sd, isInterpolated } = getBrushSdInfo(caMonths, gender);
    const zScore = sd > 0 ? diff / sd : 0;
    const zAbs = Math.abs(zScore);
    const zStr = zScore > 0 ? `+${zScore.toFixed(2)}` : zScore.toFixed(2);
    
    let colorClass = 'text-teal-300 bg-teal-950/50 border-teal-800/60';

    if (zAbs > 2.0) {
      colorClass = 'text-rose-300 bg-rose-950/50 border-rose-800/60';
    } else if (zAbs > 1.0) {
      colorClass = 'text-amber-300 bg-amber-950/50 border-amber-800/60';
    }

    const diffText = diff === 0
      ? 'Bằng tuổi thực'
      : `${diff > 0 ? 'Nhanh' : 'Chậm'} ${diffAbs} tháng`;

    return (
      <div
        title={`1SD = ${sd.toFixed(2)} tháng | 2SD = ${(2 * sd).toFixed(2)} tháng${isInterpolated ? ' (Nội suy tuyến tính theo tuổi)' : ' (Chuẩn Brush Foundation)'}`}
        className={`px-3 py-1.5 rounded-md border flex items-center justify-center gap-2 text-sm font-medium whitespace-nowrap mt-4 sm:mt-0 ${colorClass}`}
      >
        <span>{diffText}</span>
        <span className="opacity-40">·</span>
        <span className="font-mono tabular-nums text-xs sm:text-sm">
          Z = {zStr}{zAbs > 2.0 ? ' (>2SD)' : ''}
        </span>
      </div>
    );
  };

  const isStacked = isMobile || isPortrait;

  const syncBrandWordmarkNode = (container: HTMLElement | null) => {
    if (!container) return;
    const applyFit = () => {
      const mainEl = container.querySelector('[data-brand-main]') as HTMLElement | null;
      const subEl = container.querySelector('[data-brand-sub]') as HTMLElement | null;
      if (!mainEl || !subEl) return;
      const mainWidth = mainEl.getBoundingClientRect().width;
      if (mainWidth <= 0) return;
      const computedMainSize = parseFloat(window.getComputedStyle(mainEl).fontSize) || 25;
      const baseSubSize = computedMainSize * 0.50;
      subEl.style.fontSize = `${baseSubSize}px`;
      const subWidth = subEl.getBoundingClientRect().width;
      if (subWidth > 0) {
        const matchedSize = baseSubSize * (mainWidth / subWidth);
        subEl.style.fontSize = `${matchedSize.toFixed(2)}px`;
      }
    };
    applyFit();
    requestAnimationFrame(applyFit);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(applyFit).catch(() => {});
    }
  };

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 font-sans flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-7 h-7 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-slate-400 tracking-wide">Đang xác thực phiên làm việc...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-teal-500/30 flex items-center justify-center p-4">
        <div className="bg-white p-7 rounded-xl shadow-xl border border-slate-200 max-w-md w-full space-y-6">
          <div className="text-center flex flex-col items-center">
            <div ref={syncBrandWordmarkNode} className="inline-flex flex-col items-start text-left">
              <span data-brand-main className="inline-block text-[34px] sm:text-[40px] font-extrabold tracking-tight text-teal-700 leading-[1.15]">
                TxgCalc<sup className="text-[0.36em] font-semibold align-super ml-[1px]">®</sup>
              </span>
              <span data-brand-sub className="inline-block text-[17px] sm:text-[19.8px] font-normal tracking-tight text-slate-500 leading-tight whitespace-nowrap mt-1">
                Txg = Tuổi Xương
              </span>
            </div>
          </div>
          
          <div className="flex p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button 
              type="button"
              onClick={() => { setLoginTab('premium'); setPasscode(''); setAuthError(''); }}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${loginTab === 'premium' ? 'bg-teal-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Premium
            </button>
            <button 
              type="button"
              onClick={() => { setLoginTab('expert'); setPasscode(''); setAuthError(''); }}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${loginTab === 'expert' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Expert
            </button>
          </div>

          <form onSubmit={handlePasscodeSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold tracking-wide text-slate-500">Passcode</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock size={16} className="text-slate-400" />
                </div>
                <input 
                  type="password" 
                  value={passcode}
                  onChange={handlePasscodeChange}
                  disabled={isVerifyingPasscode}
                  autoComplete="off"
                  placeholder="Nhập mã truy cập"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:border-teal-600 transition-colors tracking-widest disabled:opacity-60"
                />
              </div>
              {authError && (
                <p className="text-xs font-medium text-rose-600 pt-1">{authError}</p>
              )}
            </div>
            <button
              type="submit"
              disabled={isVerifyingPasscode || !passcode.trim()}
              className={`w-full py-2.5 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                loginTab === 'expert'
                  ? 'bg-slate-800 hover:bg-slate-700'
                  : 'bg-teal-700 hover:bg-teal-600'
              }`}
            >
              {isVerifyingPasscode ? 'Đang kiểm tra...' : 'Đăng nhập'}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-500">
              Liên hệ <span className="font-semibold text-teal-700">BS. Sơn</span> để có đăng ký truy cập.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-teal-500/30">

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between w-full relative">
          <div className="flex items-center gap-3">
            <h1 ref={syncBrandWordmarkNode} className="inline-flex flex-col items-start">
              <div className="inline-flex items-center gap-2 leading-[1.15]">
                <span data-brand-main className="inline-block text-[23px] sm:text-[26px] font-extrabold tracking-tight text-teal-400 leading-[1.15]">
                  TxgCalc<sup className="text-[0.36em] font-semibold align-super ml-[1px]">®</sup>
                </span>
                {isAuthenticated && (
                  <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wider bg-slate-800 text-slate-300 border border-slate-700">
                    {isExpertMode ? 'PRO' : 'LITE'}
                  </span>
                )}
              </div>
              <span data-brand-sub className="inline-block text-[11.5px] sm:text-[13px] font-normal tracking-tight text-slate-400 leading-tight whitespace-nowrap mt-0.5">
                Txg = Tuổi Xương
              </span>
            </h1>
          </div>
          <a
            href="https://zcore.io.vn"
            target="_blank"
            rel="noopener noreferrer"
            title="Truy cập zCore.io.vn"
            className="hidden sm:inline-flex absolute left-1/2 -translate-x-1/2 items-center hover:opacity-85 transition-opacity"
          >
            <ZCoreWordmark dark className="text-[26px]" />
          </a>
          <div className="flex items-center gap-1.5">
            {isAuthenticated && (
              <>
                {isExpertMode && (
                  <>
                    <button 
                      onClick={() => handleSavePatient()}
                      title="Lưu Case (Ctrl+S)"
                      className={`px-2 sm:px-2.5 py-2 rounded-lg border transition-colors flex items-center justify-center gap-1.5 text-xs font-semibold ${
                        savedFeedback
                          ? 'border-teal-700 bg-teal-950/80 text-teal-300'
                          : 'border-slate-700/80 bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white'
                      }`}
                    >
                      {savedFeedback ? <Check size={16} /> : <Save size={16} />}
                      <span className="hidden lg:inline">{savedFeedback ? 'Đã lưu' : 'Lưu'}</span>
                    </button>
                    <button 
                      onClick={() => promptExportConfirm('docx')}
                      disabled={isExportingWord}
                      title="Xuất Word (.docx)"
                      className="px-2 sm:px-2.5 py-2 rounded-lg border border-slate-700/80 bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 text-xs font-semibold"
                    >
                      {isExportingWord ? <Loader2 size={16} className="animate-spin text-teal-400" /> : <FileType size={16} />}
                      <span className="hidden lg:inline">Word</span>
                    </button>
                    <button 
                      onClick={() => promptExportConfirm('pdf')}
                      disabled={isExportingPdf}
                      title="Xuất PDF"
                      className="px-2 sm:px-2.5 py-2 rounded-lg border border-teal-600/80 bg-teal-700/90 text-white hover:bg-teal-600 disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 text-xs font-semibold"
                    >
                      {isExportingPdf ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
                      <span className="hidden lg:inline">PDF</span>
                    </button>
                  </>
                )}
                <button 
                  onClick={() => promptExportConfirm('reset')}
                  title="Tạo mới / Reset ca"
                  className="p-2 rounded-lg border border-slate-700/80 bg-slate-800/90 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors flex items-center justify-center"
                >
                  <RotateCcw size={16} />
                </button>
                <button 
                  onClick={handleLogout}
                  title="Đăng xuất"
                  className="p-2 rounded-lg border border-slate-700/80 bg-slate-800/90 text-slate-400 hover:bg-rose-950/70 hover:text-rose-300 hover:border-rose-800/70 transition-colors flex items-center justify-center"
                >
                  <LogOut size={16} />
                </button>
              </>
            )}
          </div>
        </div>
        
      </header>

      {/* Sticky Clinical Summary & Quick-Jump Navigator */}
      {isAuthenticated && isPatientConfirmed && (
        <nav
          aria-label="Điều hướng nhanh các bước đọc phim"
          className="sticky top-[55px] sm:top-[61px] z-40 bg-slate-900/95 backdrop-blur-sm border-b border-slate-800/90 shadow-sm"
        >
          <div
            className={`max-w-7xl mx-auto px-2 sm:px-4 py-1.5 gap-1.5 sm:gap-2 text-[11px] sm:text-xs ${
              isExpertMode ? 'grid grid-cols-3 sm:flex sm:flex-wrap sm:items-center' : 'grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center'
            }`}
          >
            <button
              type="button"
              onClick={() => scrollToSection('section-admin')}
              className="w-full sm:w-auto sm:shrink-0 inline-flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 rounded-md bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 text-slate-200 transition-colors min-w-0"
            >
              <span className="hidden sm:inline text-[10px] font-bold text-slate-400">01</span>
              <span className="text-slate-400 shrink-0">CA:</span>
              <span className="font-semibold tabular-nums text-white truncate">{realAgeYears}t {realAgeMonths}th</span>
              <span className={`hidden sm:inline text-[10px] font-semibold ${gender === 'boy' ? 'text-sky-300' : 'text-rose-300'}`}>
                ({gender === 'boy' ? 'Nam' : 'Nữ'})
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('atlas-target')}
              className={`w-full sm:w-auto sm:shrink-0 inline-flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 rounded-md border transition-colors min-w-0 ${
                (isExpertMode ? expertBoneAgeYears !== '' : finalAgeYears !== '')
                  ? 'bg-teal-950/60 hover:bg-teal-950 border-teal-800/70 text-teal-200'
                  : 'bg-slate-800/70 hover:bg-slate-700 border-slate-700/70 text-slate-300'
              }`}
            >
              <span className="hidden sm:inline text-[10px] font-bold opacity-75">02</span>
              <span className="sm:hidden shrink-0">A1:</span>
              <span className="hidden sm:inline shrink-0">Atlas 1:</span>
              <span className="font-semibold tabular-nums truncate">
                {isExpertMode
                  ? (expertBoneAgeYears !== '' ? `${expertBoneAgeYears}t ${expertBoneAgeMonths || 0}th` : '--')
                  : (finalAgeYears !== '' ? `${finalAgeYears}t ${finalAgeMonths || 0}th` : '--')}
              </span>
            </button>

            {isExpertMode && (
              <>
                <button
                  type="button"
                  onClick={() => scrollToSection('section-atlas2')}
                  className={`w-full sm:w-auto sm:shrink-0 inline-flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 rounded-md border transition-colors min-w-0 ${
                    dbacBoneAgeYears !== ''
                      ? 'bg-teal-950/60 hover:bg-teal-950 border-teal-800/70 text-teal-200'
                      : 'bg-slate-800/70 hover:bg-slate-700 border-slate-700/70 text-slate-300'
                  }`}
                >
                  <span className="hidden sm:inline text-[10px] font-bold opacity-75">03</span>
                  <span className="sm:hidden shrink-0">A2:</span>
                  <span className="hidden sm:inline shrink-0">Atlas 2:</span>
                  <span className="font-semibold tabular-nums truncate">
                    {dbacBoneAgeYears !== '' ? `${dbacBoneAgeYears}t ${dbacBoneAgeMonths || 0}th` : '--'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('section-txgai')}
                  className={`w-full sm:w-auto sm:shrink-0 inline-flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 rounded-md border transition-colors min-w-0 ${
                    txgAiConflict
                      ? 'bg-rose-950/70 hover:bg-rose-950 border-rose-700/80 text-rose-200'
                      : parsedTxgAi?.baText
                      ? 'bg-sky-950/60 hover:bg-sky-950 border-sky-800/70 text-sky-200'
                      : 'bg-slate-800/70 hover:bg-slate-700 border-slate-700/70 text-slate-300'
                  }`}
                >
                  <span className="hidden sm:inline text-[10px] font-bold opacity-75">04</span>
                  <span className="sm:hidden shrink-0">IQ:</span>
                  <span className="hidden sm:inline shrink-0">TxgIQ DualVision:</span>
                  <span className="font-semibold tabular-nums truncate">
                    {txgAiConflict
                      ? 'Xung đột'
                      : parsedTxgAi?.baText
                      ? parsedTxgAi.baText.replace(/\s*tuổi\s*/i, 't ').replace(/\s*tháng/i, 'th')
                      : '--'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={expertBoneAgeYears === ''}
                  onClick={() => scrollToSection('section-conclusion')}
                  className={`w-full sm:w-auto sm:shrink-0 inline-flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 rounded-md border font-semibold transition-colors min-w-0 ${
                    expertBoneAgeYears !== ''
                      ? 'bg-teal-700/90 hover:bg-teal-600 border-teal-600 text-white'
                      : 'bg-slate-800/40 border-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <span className="hidden sm:inline text-[10px] font-bold opacity-85">05</span>
                  <span className="truncate">Kết luận</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('section-records')}
                  className="w-full sm:w-auto sm:shrink-0 sm:ml-auto inline-flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 rounded-md bg-slate-800/70 hover:bg-slate-700 border border-slate-700/70 text-slate-300 transition-colors min-w-0"
                >
                  <span className="sm:hidden truncate">DS</span>
                  <span className="hidden sm:inline">Danh sách</span>
                  <span className="px-1.5 py-0.2 rounded bg-slate-900 text-slate-300 text-[10px] font-semibold tabular-nums">
                    {patientRecords.length}
                  </span>
                </button>
              </>
            )}
          </div>
        </nav>
      )}

      <main className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-5 sm:space-y-6">
        {/* Input Section */}
        <section id="section-admin" className="scroll-mt-32 bg-slate-800/90 p-4 sm:p-5 rounded-xl border border-slate-700/80 shrink-0 flex flex-col gap-3 sm:gap-4 w-full">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-700/60">
            <h2 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-teal-950/90 border border-teal-800/70 text-teal-300 text-xs font-bold tabular-nums shrink-0">01</span>
              <span>Thông tin hành chính &amp; Phim chụp</span>
            </h2>
            {isPatientConfirmed && (
              <span className="text-[11px] font-medium text-teal-300 bg-teal-950/60 border border-teal-800/60 px-2 py-0.5 rounded-md">
                Đã xác nhận
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 lg:flex lg:flex-nowrap items-start gap-3 sm:gap-4 w-full">
            <div className="space-y-1.5 w-full lg:w-auto lg:flex-1 shrink-0">
              <label className="text-xs font-medium text-slate-400">{'Giới tính'}</label>
              <div className="flex p-1 bg-slate-900 rounded-lg border border-slate-700/80 h-[42px]">
                <button 
                  onClick={() => handleAdminChangeAttempt('boy', setGender)}
                  className={`flex-1 rounded-md text-sm font-medium transition-colors ${gender === 'boy' ? 'bg-sky-700 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  {'Nam'}
                </button>
                <button 
                  onClick={() => handleAdminChangeAttempt('girl', setGender)}
                  className={`flex-1 rounded-md text-sm font-medium transition-colors ${gender === 'girl' ? 'bg-rose-700 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  {'Nữ'}
                </button>
              </div>
            </div>
            <div className="space-y-1.5 w-full lg:w-[144px] shrink-0">
              <label className="text-xs font-medium text-slate-400 flex items-center justify-between">
                <span>{'Ngày sinh'}</span>
                {isAgeManuallySet && (
                  <button 
                    onClick={() => setIsAgeManuallySet(false)}
                    className="text-teal-400 hover:text-teal-300 text-[10px] flex items-center gap-1"
                  >
                    <Lock size={10} /> Mở khóa
                  </button>
                )}
              </label>
              <input type="text" placeholder="DD/MM/YYYY" value={dob} onChange={e => {
                let val = e.target.value.replace(/\D/g, '');
                if (val.length > 2) val = val.substring(0, 2) + '/' + val.substring(2);
                if (val.length > 5) val = val.substring(0, 5) + '/' + val.substring(5, 9);
                handleAdminChangeAttempt(val, setDob);
              }} 
              disabled={isAgeManuallySet}
              onBlur={() => {
                if (dob.length === 8) {
                  const parts = dob.split('/');
                  if (parts.length === 3 && parts[2].length === 2) {
                    handleAdminChangeAttempt(`${parts[0]}/${parts[1]}/20${parts[2]}`, setDob);
                  }
                }
              }}
              className={`w-full bg-slate-900 border border-slate-700/80 text-slate-100 rounded-lg px-2.5 py-2 focus:outline-none focus:border-teal-500 transition-colors text-base ${isAgeManuallySet ? 'opacity-50 cursor-not-allowed' : ''}`} maxLength={10} />
            </div>
            <div className="space-y-1.5 w-full lg:w-auto lg:flex-1 shrink-0">
              <label className="text-xs font-medium text-slate-400">{'Tuổi thực'} <span className="text-[10px] text-slate-500 font-normal">({(realAgeYears + realAgeMonths / 12).toFixed(2)} tuổi)</span></label>
              <div className="flex gap-2">
                <div className="flex-1">
                  <input 
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={realAgeYears} 
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, '');
                      let num = val === '' ? 0 : Number(val);
                      if (num > 19) num = 19;
                      handleAdminChangeAttempt(num, (v: number) => {
                        setRealAgeYears(v);
                        setIsAgeManuallySet(true);
                        setDob('');
                      });
                    }}
                    className="w-full bg-slate-900 border border-slate-700/80 text-slate-100 rounded-lg px-2.5 py-2 focus:outline-none focus:border-teal-500 transition-colors text-base"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">{'Năm'}</span>
                </div>
                <div className="flex-1">
                  <input 
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={realAgeMonths} 
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, '');
                      let num = val === '' ? 0 : Number(val);
                      if (num > 11) num = 11;
                      handleAdminChangeAttempt(num, (v: number) => {
                        setRealAgeMonths(v);
                        setIsAgeManuallySet(true);
                        setDob('');
                      });
                    }}
                    className="w-full bg-slate-900 border border-slate-700/80 text-slate-100 rounded-lg px-2.5 py-2 focus:outline-none focus:border-teal-500 transition-colors text-base"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">{'Tháng'}</span>
                </div>
              </div>
            </div>
            {isExpertMode && (
              <>
                <div className="space-y-1.5 w-full lg:w-auto lg:flex-1 shrink-0">
                  <label className="text-xs font-medium text-slate-400">{'Ngày khám'}</label>
                  <input type="text" value={examDate} onChange={e => {
                    let val = e.target.value.replace(/\D/g, '');
                    if (val.length > 2) val = val.substring(0, 2) + '/' + val.substring(2);
                    if (val.length > 5) val = val.substring(0, 5) + '/' + val.substring(5, 9);
                    handleAdminChangeAttempt(val, setExamDate);
                  }} 
                  onBlur={() => {
                    if (examDate.length === 8) {
                      const parts = examDate.split('/');
                      if (parts.length === 3 && parts[2].length === 2) {
                        handleAdminChangeAttempt(`${parts[0]}/${parts[1]}/20${parts[2]}`, setExamDate);
                      }
                    }
                  }}
                  className="w-full bg-slate-900 border border-slate-700/80 text-slate-100 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 transition-colors text-base h-[42px]" maxLength={10} />
                </div>
                <div className="space-y-1.5 w-full lg:w-auto lg:flex-1 shrink-0">
                  <label className="text-xs font-medium text-slate-400">{'Ngày chụp phim'}</label>
                  <input type="text" value={xrayDate} onChange={handleDateChange} 
                  onBlur={() => {
                    if (xrayDate.length === 8) {
                      const parts = xrayDate.split('/');
                      if (parts.length === 3 && parts[2].length === 2) {
                        setXrayDate(`${parts[0]}/${parts[1]}/20${parts[2]}`);
                      }
                    }
                  }}
                  className="w-full bg-slate-900 border border-slate-700/80 text-slate-100 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 transition-colors text-base h-[42px]"  maxLength={10} />
                </div>
              </>
            )}
          </div>
          <div className="grid grid-cols-2 lg:flex lg:flex-nowrap items-start gap-3 sm:gap-4 w-full">
            <div className="space-y-1.5 w-full lg:w-auto lg:flex-[1.5] shrink-0 col-span-2 lg:col-span-1">
              <label className="text-xs font-medium text-slate-400">{'Tên khách hàng'}</label>
              <input type="text" value={patientName} onChange={e => handleAdminChangeAttempt(e.target.value, setPatientName)} onBlur={() => setPatientName(capitalizeNameWords(patientName))} className="w-full bg-slate-900 border border-slate-700/80 text-slate-100 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 transition-colors text-base h-[42px]" />
            </div>
            <div className="space-y-1.5 w-full lg:w-auto lg:flex-[1] shrink-0">
              <label className="text-xs font-medium text-slate-400">{'Mã khách hàng'}</label>
              <input type="text" value={patientId} onChange={e => handleAdminChangeAttempt(e.target.value, setPatientId)} className="w-full bg-slate-900 border border-slate-700/80 text-slate-100 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 transition-colors text-base h-[42px]" />
            </div>
            {isExpertMode && (
              <>
                <div className="space-y-1.5 w-full lg:w-auto lg:flex-[1.5] shrink-0">
                  <label className="text-xs font-medium text-slate-400">{'Nơi chụp'}</label>
                  <input type="text" value={xrayLocation} onChange={e => setXrayLocation(e.target.value)} className="w-full bg-slate-900 border border-slate-700/80 text-slate-100 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 transition-colors text-base h-[42px]"  />
                </div>
                <div className="space-y-1.5 w-full lg:w-auto lg:flex-[1.2] shrink-0">
                  <label className="text-xs font-medium text-slate-400">{'Chất lượng'}</label>
                  <select value={xrayQuality} onChange={e => setXrayQuality(e.target.value)} className="w-full bg-slate-900 text-slate-100 border border-slate-700/80 rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500 transition-colors appearance-none text-base h-[42px]">
                    {qualityOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>
              </>
            )}
          </div>


          {/* Action to confirm patient */}
          {!isPatientConfirmed ? (
            <div className="mt-3 flex justify-center pb-1">
              <button 
                onClick={() => {
                  setShowConfirmPopup(true);
                }}
                disabled={(!dob.trim() && !isAgeManuallySet)}
                className="px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Xác nhận & Bắt đầu phân tích
              </button>
            </div>
          ) : (
            <div className="mt-3 flex justify-center pb-1">
              <button
                onClick={() => setIsPatientConfirmed(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-sm transition-colors border border-slate-700"
              >
                Sửa thông tin hành chính
              </button>
            </div>
          )}
        </section>

        {isPatientConfirmed && (
        <>
        {/* Atlas Comparison Section */}
        <section id="atlas-target" className="space-y-4 scroll-mt-32">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-teal-950/90 border border-teal-800/70 text-teal-300 text-xs font-bold tabular-nums shrink-0">02</span>
              <span className="hidden sm:inline">{isExpertMode ? 'Đối chiếu tuổi xương theo Atlas kĩ thuật số của Vicente Gilsanz và Osman Ratib' : 'Đối chiếu nhanh tuổi xương theo atlas mẫu (Vicente Gilsanz và Osman Ratib)'}</span>
              <span className="sm:hidden">So Atlas Vincente &amp; Ratib</span>
            </h2>
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                 onClick={() => setIsGpVisible(!isGpVisible)}
                 className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${!isGpVisible ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'}`}
              >
                 {isGpVisible ? <EyeOff size={15} className="shrink-0" /> : <Eye size={15} className="shrink-0" />}
                 <span>{isGpVisible ? 'Ẩn' : 'Hiện'}</span>
              </button>
              {isGpVisible && isExpertMode && (
                <button
                  onClick={() => setVicenteViewMode(prev => prev === 'single' ? 'duet' : prev === 'duet' ? 'compare' : 'single')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200"
                >
                  {vicenteViewMode === 'single' ? <Eye size={15} className="shrink-0" /> : vicenteViewMode === 'duet' ? <BookOpen size={15} className="shrink-0" /> : <Columns size={15} className="shrink-0" />}
                  <span className="hidden sm:inline">{vicenteViewMode === 'single' ? 'Chế độ Single' : vicenteViewMode === 'duet' ? 'Chế độ Duet' : 'Chế độ Compare'}</span>
                  <span className="sm:hidden">{vicenteViewMode === 'single' ? 'Single' : vicenteViewMode === 'duet' ? 'Duet' : 'Compare'}</span>
                </button>
              )}
              {isGpVisible && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsMagnifierActive(!isMagnifierActive)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${isMagnifierActive ? 'bg-teal-950/80 border-teal-700 text-teal-300' : 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200'}`}
                  >
                    <Search size={15} className="shrink-0" />
                    <span className="hidden sm:inline">{'Kính lúp'}</span>
                  </button>
                </div>
              )}
              {isGpVisible && (
                <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                  {selectedEntry && (() => {
                    const selY = Math.floor(selectedEntry.ageMonths / 12);
                    const selM = selectedEntry.ageMonths % 12;
                    const isSynced = isExpertMode
                      ? (expertBoneAgeYears === selY && Number(expertBoneAgeMonths || 0) === selM)
                      : (finalAgeYears === selY && Number(finalAgeMonths || 0) === selM);
                    return (
                      <>
                        <span className="bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-md text-slate-200">{selectedEntry.labelVi}</span>
                        <button
                          onClick={() => {
                            if (isExpertMode) {
                              setExpertBoneAgeYears(selY);
                              setExpertBoneAgeMonths(selM);
                            } else {
                              setFinalAgeYears(selY);
                              setFinalAgeMonths(selM);
                            }
                          }}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${isSynced ? 'bg-teal-950/80 border-teal-700 text-teal-300' : 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200'}`}
                          title="Chọn nhanh tuổi xương từ trang Atlas đang mở"
                        >
                          <Check size={15} className="shrink-0" />
                          <span className="hidden sm:inline">Chọn mốc này</span>
                        </button>
                      </>
                    );
                  })()}
                </div>
              )}
              {isGpVisible && (
                <div className="flex gap-1.5">
                  <button 
                    disabled={pageNumber <= 1}
                    onClick={() => setPageNumber(prev => prev - 1)}
                    title="Trang trước (phím ←)"
                    className="p-2 sm:p-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-slate-200"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button 
                    disabled={numPages ? pageNumber >= numPages : false}
                    onClick={() => setPageNumber(prev => prev + 1)}
                    title="Trang sau (phím →)"
                    className="p-2 sm:p-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-slate-200"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <AnimatePresence>
            {isGpVisible && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden">
                <div ref={atlas1Ref} className="relative rounded-xl overflow-hidden border border-slate-700/80 bg-slate-800/90 flex justify-center items-center sm:min-h-[600px] p-0 sm:p-4 md:p-6" style={{ perspective: 1200 }}>
            {numPages && (
              <>
                <button 
                  disabled={pageNumber <= 1}
                  onClick={() => setPageNumber(prev => prev - 1)}
                  className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 sm:py-6 bg-black/40 text-white rounded-xl backdrop-blur-sm opacity-50 hover:opacity-100 hover:scale-105 active:scale-95 transition-all disabled:opacity-0"
                >
                  <ChevronLeft size={28} />
                </button>
                <button 
                  disabled={pageNumber >= numPages}
                  onClick={() => setPageNumber(prev => prev + 1)}
                  className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 sm:py-6 bg-black/40 text-white rounded-xl backdrop-blur-sm opacity-50 hover:opacity-100 hover:scale-105 active:scale-95 transition-all disabled:opacity-0"
                >
                  <ChevronRight size={28} />
                </button>
              </>
            )}
            <Document
              file={protectedUrls['gp-atlas'] || null}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={() => {}}
              onSourceError={() => {}}
              loading={
                <div className="flex flex-col items-center gap-2 text-zinc-400">
                  <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm font-medium">Loading PDF...</span>
                </div>
              }
              error={
                <div className="flex flex-col items-center gap-2 text-zinc-400 p-8 text-center">
                  <FileText size={48} className="opacity-20" />
                  <p className="text-sm">
                    {'Không tìm thấy file atlas.pdf. Vui lòng đặt file atlas.pdf vào thư mục public của dự án.'}
                  </p>
                </div>
              }
            >
              <AnimatePresence mode="wait">
                {numPages && (
                  <motion.div
                    key={Math.min(pageNumber, numPages)}
                    initial={isStacked ? { opacity: 0 } : { opacity: 0, rotateY: 15, scale: 0.95 }}
                    animate={isStacked ? { opacity: 1 } : { opacity: 1, rotateY: 0, scale: 1 }}
                    exit={isStacked ? { opacity: 0 } : { opacity: 0, rotateY: -15, scale: 0.95 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className={`flex origin-center ${vicenteViewMode === 'compare' ? (isStacked ? 'flex-col w-full max-w-[600px] gap-4' : 'flex-row w-full max-w-[1200px] gap-4') : (vicenteViewMode === 'duet' && isStacked ? 'flex-col w-full max-w-[600px] gap-4 bg-transparent border-none' : 'shadow-2xl bg-white overflow-hidden rounded-xl border border-white/20')}`}
                    style={{ transformStyle: vicenteViewMode === 'duet' && !isStacked ? 'preserve-3d' : 'flat' }}
                  >
                    {vicenteViewMode === 'compare' ? (
                      <>
                        <div className={`relative ${isStacked ? 'w-full' : (xrayImage ? 'w-1/2' : 'flex-1 max-w-[800px]')} shrink-0 min-w-0 flex justify-center bg-white items-center overflow-hidden rounded-xl border border-white/20 shadow-2xl`}>
                          <MagnifiablePage 
                            pageNumber={Math.max(1, Math.min(pageNumber, numPages))} 
                            width={isStacked ? Math.min(600, window.innerWidth - 48) : Math.min(xrayImage ? 600 : 800, (window.innerWidth - 48) * (xrayImage ? 0.5 : 0.65))} 
                            isActive={isMagnifierActive} 
                            cropTopTwoThirds={isMobile ? true : !!xrayImage}
                          />
                          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/60 text-white px-3 py-1.5 rounded-lg text-sm font-medium z-10 backdrop-blur-md pointer-events-none whitespace-nowrap shadow-lg">
                            Mốc tham chiếu {selectedEntry?.labelVi}, {gender === 'boy' ? 'Nam' : 'Nữ'}
                          </div>
                        </div>
                        
                        <div className={`relative ${isStacked ? 'w-full' : (xrayImage ? 'w-1/2' : 'w-[300px] shrink-0')} min-w-0 flex justify-center items-center overflow-hidden group rounded-xl border border-white/20 shadow-2xl ${xrayImage ? 'bg-black' : 'border-dashed bg-zinc-800/20 backdrop-blur-xl min-h-[400px]'}`}>
                           {xrayImage ? (
                             <>
                               <MagnifiableImage src={xrayImage} isActive={isMagnifierActive} />
                               <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/60 text-white px-3 py-1.5 rounded-lg text-sm font-medium z-10 backdrop-blur-md pointer-events-none whitespace-nowrap shadow-lg">
                                 Phim chụp của trẻ
                               </div>
                               <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                 <label className="cursor-pointer p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg shadow-lg transition-colors">
                                   <Camera size={20} />
                                   <input type="file" accept="image/*" onChange={handleXrayUpload} className="hidden" />
                                 </label>
                                 <button onClick={() => setXrayImage(null)} className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-lg shadow-lg transition-colors">
                                   <X size={20} />
                                 </button>
                               </div>
                             </>
                           ) : (
                             <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-emerald-500/50 hover:bg-white/5 transition-all text-white/70 w-[80%] my-8">
                               <Camera size={48} className="mb-4 opacity-50" />
                               <span className="text-center font-medium">Tải lên X-quang của trẻ</span>
                               <span className="text-center text-sm opacity-50 mt-2">Nhấp để chọn ảnh chụp</span>
                               <input type="file" accept="image/*" onChange={handleXrayUpload} className="hidden" />
                             </label>
                           )}
                        </div>
                      </>
                    ) : vicenteViewMode === 'single' ? (
                      <div className="relative shadow-2xl rounded-xl overflow-hidden">
                        <MagnifiablePage 
                          pageNumber={Math.max(1, Math.min(pageNumber, numPages))} 
                          width={isMobile ? window.innerWidth - 20 : 800} 
                          isActive={isMagnifierActive} 
                          cropTopTwoThirds={true}
                        />
                      </div>
                    ) : (
                      <>
                        {/* Left Page */}
                        {(pageNumber % 2 === 0 ? pageNumber : pageNumber - 1) > 0 && (pageNumber % 2 === 0 ? pageNumber : pageNumber - 1) <= numPages ? (
                          <div className={`${isStacked ? 'shadow-2xl rounded-xl overflow-hidden mb-4' : 'border-r border-zinc-300'} relative bg-white`}>
                            {!isStacked && <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black/10 to-transparent z-10 pointer-events-none" />}
                            <MagnifiablePage 
                              pageNumber={pageNumber % 2 === 0 ? pageNumber : pageNumber - 1} 
                              width={isStacked ? window.innerWidth - 20 : 500}
                              isActive={isMagnifierActive}
                              cropTopTwoThirds={isMobile ? true : false}
                            />
                          </div>
                        ) : (
                          <div style={{ width: isStacked ? window.innerWidth - 20 : 500 }} className={`bg-zinc-100 ${isStacked ? 'rounded-xl mb-4 h-[300px]' : ''}`} />
                        )}
                        
                        {/* Right Page */}
                        {(pageNumber % 2 === 0 ? pageNumber + 1 : pageNumber) <= numPages ? (
                          <div className={`${isStacked ? 'shadow-2xl rounded-xl overflow-hidden' : ''} relative bg-white`}>
                            {!isStacked && <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/10 to-transparent z-10 pointer-events-none" />}
                            <MagnifiablePage 
                              pageNumber={pageNumber % 2 === 0 ? pageNumber + 1 : pageNumber} 
                              width={isStacked ? window.innerWidth - 20 : 500}
                              isActive={isMagnifierActive}
                              cropTopTwoThirds={isMobile ? true : false}
                            />
                          </div>
                        ) : (
                          <div style={{ width: isStacked ? window.innerWidth - 20 : 500 }} className={`bg-zinc-100 ${isStacked ? 'rounded-xl h-[300px]' : ''}`} />
                        )}
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </Document>
          </div>

          {isExpertMode && (
            <div className="mt-4 bg-slate-800/90 p-4 md:p-5 rounded-xl border border-slate-700/80 flex flex-col gap-4">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm md:text-base font-semibold text-slate-100">{'Kết luận mốc tuổi xương (Vicente - Osman Atlas):'}</label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {selectedEntry && (
                      <button
                        onClick={() => {
                          setExpertBoneAgeYears(Math.floor(selectedEntry.ageMonths / 12));
                          setExpertBoneAgeMonths(selectedEntry.ageMonths % 12);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-teal-950/70 text-teal-300 border border-teal-800/70 hover:bg-teal-900/60 transition-colors"
                      >
                        <Check size={13} />
                        <span>Chọn mốc này ({selectedEntry.labelVi})</span>
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                      <input 
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={expertBoneAgeYears} 
                        onChange={e => {
                          let val = e.target.value.replace(/\D/g, '');
                          setExpertBoneAgeYears(val === '' ? '' : Number(val));
                        }} 
                        placeholder="0"
                        className="w-16 md:w-20 bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 focus:outline-none focus:border-teal-500 transition-colors font-bold text-lg text-center tabular-nums" 
                      />
                      <span className="text-slate-300 text-sm">tuổi</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input 
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={expertBoneAgeMonths} 
                        onChange={e => {
                          let val = e.target.value.replace(/\D/g, '');
                          setExpertBoneAgeMonths(val === '' ? '' : Number(val));
                        }} 
                        placeholder="0"
                        className="w-16 md:w-20 bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 focus:outline-none focus:border-teal-500 transition-colors font-bold text-lg text-center tabular-nums" 
                      />
                      <span className="text-slate-300 text-sm">tháng</span>
                    </div>
                  </div>
                  {renderProgressIndicator(expertBoneAgeYears, expertBoneAgeMonths)}
                </div>
              </div>
            </div>
          )}
          </motion.div>
          )}
          </AnimatePresence>
        </section>

        {/* DBAC Section */}
        {isExpertMode && currentDbacData.length > 0 && (
          <section id="section-atlas2" className="space-y-4 scroll-mt-32">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-teal-950/90 border border-teal-800/70 text-teal-300 text-xs font-bold tabular-nums shrink-0">03</span>
                <span className="hidden sm:inline">Đối chiếu tuổi xương theo Atlas của Cree M. Gaskin và cộng sự</span>
                <span className="sm:hidden">So Atlas Gaskin et al.</span>
              </h2>
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                   onClick={() => setIsGaskinVisible(!isGaskinVisible)}
                   className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${!isGaskinVisible ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'}`}
                >
                   {isGaskinVisible ? <EyeOff size={15} className="shrink-0" /> : <Eye size={15} className="shrink-0" />}
                   <span>{isGaskinVisible ? 'Ẩn' : 'Hiện'}</span>
                </button>
                {isGaskinVisible && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsDbacMagnifierActive(!isDbacMagnifierActive)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${isDbacMagnifierActive ? 'bg-teal-950/80 border-teal-700 text-teal-300' : 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200'}`}
                    >
                      <Search size={15} className="shrink-0" />
                      <span className="hidden sm:inline">{'Kính lúp'}</span>
                    </button>
                  </div>
                )}
                {isGaskinVisible && (
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                    <span className="bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-md text-slate-200">{currentDbacData[dbacIndex]?.label || ''}</span>
                    {currentDbacData[dbacIndex] && (() => {
                      const ageM = currentDbacData[dbacIndex].ageMonths;
                      const selY = Math.floor(ageM / 12);
                      const selM = ageM % 12;
                      const isSynced = dbacBoneAgeYears === selY && Number(dbacBoneAgeMonths || 0) === selM;
                      return (
                        <button
                          onClick={() => {
                            setDbacBoneAgeYears(selY);
                            setDbacBoneAgeMonths(selM);
                          }}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${isSynced ? 'bg-teal-950/80 border-teal-700 text-teal-300' : 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200'}`}
                          title="Chọn nhanh tuổi xương từ trang Atlas đang mở"
                        >
                          <Check size={15} className="shrink-0" />
                          <span className="hidden sm:inline">Chọn mốc này</span>
                        </button>
                      );
                    })()}
                  </div>
                )}
                {isGaskinVisible && (
                  <div className="flex gap-1.5">
                    <button 
                      disabled={dbacPageNumber <= 1}
                      onClick={() => {
                        setDbacPageNumber(prev => {
                          const next = prev - 1;
                          if (next > 0 && next <= currentDbacData.length) {
                            setDbacIndex(next - 1);
                          }
                          return next;
                        });
                      }}
                      title="Trang trước (phím ←)"
                      className="p-2 sm:p-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-slate-200"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button 
                      disabled={dbacNumPages ? dbacPageNumber >= dbacNumPages : false}
                      onClick={() => {
                        setDbacPageNumber(prev => {
                          const next = prev + 1;
                          if (next > 0 && next <= currentDbacData.length) {
                            setDbacIndex(next - 1);
                          }
                          return next;
                        });
                      }}
                      title="Trang sau (phím →)"
                      className="p-2 sm:p-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-slate-200"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <AnimatePresence>
            {isGaskinVisible && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div ref={atlas2Ref} className="relative rounded-xl overflow-hidden border border-slate-700/80 bg-slate-800/90 flex justify-center items-center sm:min-h-[500px] p-0 sm:p-4 lg:p-6" style={{ perspective: 1200 }}>
                {dbacNumPages && (
                  <>
                    <button 
                      disabled={dbacPageNumber <= 1}
                      onClick={() => {
                        setDbacPageNumber(prev => prev - 1);
                        setDbacIndex(prev => Math.max(0, prev - 1));
                      }}
                      className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 sm:py-6 bg-black/40 text-white rounded-xl backdrop-blur-sm opacity-50 hover:opacity-100 hover:scale-105 active:scale-95 transition-all disabled:opacity-0"
                    >
                      <ChevronLeft size={28} />
                    </button>
                    <button 
                      disabled={dbacPageNumber >= dbacNumPages}
                      onClick={() => {
                        setDbacPageNumber(prev => prev + 1);
                        setDbacIndex(prev => Math.min(currentDbacData.length - 1, prev + 1));
                      }}
                      className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 sm:py-6 bg-black/40 text-white rounded-xl backdrop-blur-sm opacity-50 hover:opacity-100 hover:scale-105 active:scale-95 transition-all disabled:opacity-0"
                    >
                      <ChevronRight size={28} />
                    </button>
                  </>
                )}
              <Document
                file={gender === 'boy' ? (protectedUrls['dbac-male'] || null) : (protectedUrls['dbac-female'] || null)}
                  onLoadSuccess={onDbacDocumentLoadSuccess}
                  onLoadError={() => {}}
                  onSourceError={() => {}}
                  loading={
                    <div className="flex flex-col items-center gap-2 text-zinc-400">
                      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                      <span className="text-sm">Loading PDF...</span>
                    </div>
                  }
                  error={
                    <div className="flex flex-col items-center gap-2 text-zinc-400 p-8 text-center">
                      <FileText size={48} className="opacity-20" />
                      <p className="text-sm">
                        {`Không tìm thấy file ${gender === 'boy' ? 'Male.pdf' : 'Female Atlas.pdf'}. Vui lòng đặt file vào thư mục public của dự án.`}
                      </p>
                    </div>
                  }
                >
                  <AnimatePresence mode="wait">
                    {dbacNumPages && (
                      <motion.div
                        key={Math.min(dbacPageNumber, dbacNumPages)}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="flex shadow-2xl bg-white relative"
                      >
                        <MagnifiablePage 
                          pageNumber={Math.max(1, Math.min(dbacPageNumber, dbacNumPages))} 
                          width={isMobile ? window.innerWidth - 20 : 500} 
                          isActive={isDbacMagnifierActive} 
                          cropTopTwoThirds={false}
                        />
                        <div className="absolute bottom-1 left-0 right-0 text-center pointer-events-none z-10">
                          <span className="text-[10px] text-black/30 font-medium">Bản dịch của BS. Đỗ Tiến Sơn</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Document>
              </div>

              <div className="bg-slate-800/90 p-4 sm:p-5 rounded-xl border border-slate-700/80 flex flex-col h-full overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 pb-3 border-b border-slate-700/80 gap-2">
                  <h3 className="text-slate-100 font-semibold text-sm sm:text-[15px]">
                    Mốc cốt hoá ứng với <span className="text-teal-300">{currentDbacData[dbacIndex]?.label}</span> (<span className={gender === 'boy' ? 'text-sky-300' : 'text-rose-300'}>{gender === 'boy' ? 'nam' : 'nữ'}</span>)
                  </h3>
                  <div className="flex gap-2 shrink-0">
                    <button 
                      onClick={() => {
                        const newSels = { ...dbacSelections };
                        currentDbacData[dbacIndex].features.forEach((_, idx) => newSels[`${dbacIndex}-${idx}`] = 'yes');
                        setDbacSelections(newSels);
                      }}
                      className="px-2.5 py-1 text-xs font-medium rounded-md bg-teal-950/70 text-teal-300 border border-teal-800/70 hover:bg-teal-900/60 transition-colors"
                    >
                      All Có
                    </button>
                    <button 
                      onClick={() => {
                        const newSels = { ...dbacSelections };
                        currentDbacData[dbacIndex].features.forEach((_, idx) => newSels[`${dbacIndex}-${idx}`] = 'no');
                        setDbacSelections(newSels);
                      }}
                      className="px-2.5 py-1 text-xs font-medium rounded-md bg-rose-950/60 text-rose-300 border border-rose-800/60 hover:bg-rose-900/50 transition-colors"
                    >
                      All Không
                    </button>
                  </div>
                </div>
                <ul className="space-y-2 overflow-y-auto pr-2">
                  {currentDbacData[dbacIndex].features.map((feature, idx) => {
                    const sKey = `${dbacIndex}-${idx}`;
                    const val = dbacSelections[sKey];
                    return (
                      <li key={idx} className={`relative flex items-center justify-between gap-3 p-3 bg-slate-900/60 rounded-lg border ${val ? 'border-slate-700/80' : 'border-slate-800'}`}>
                        <span className="text-slate-200 text-xs sm:text-[13px] leading-relaxed flex-1">
                          {feature}
                        </span>
                        <div className="flex bg-slate-950 p-1 rounded-md border border-slate-800 shrink-0 gap-1 ml-auto relative z-10">
                          <button
                            onClick={() => setDbacSelections(prev => {
                              if (prev[sKey] === 'yes') {
                                const next = { ...prev };
                                delete next[sKey];
                                return next;
                              }
                              return { ...prev, [sKey]: 'yes' };
                            })}
                            className={`flex items-center justify-center w-8 py-1.5 sm:w-9 rounded transition-colors ${val === 'yes' ? 'bg-teal-700 text-white' : 'text-slate-400 hover:text-teal-300 hover:bg-slate-800'}`}
                            title="Có"
                          >
                            <CheckCheck size={15} />
                          </button>
                          <button
                            onClick={() => setDbacSelections(prev => {
                              if (prev[sKey] === 'maybe') {
                                const next = { ...prev };
                                delete next[sKey];
                                return next;
                              }
                              return { ...prev, [sKey]: 'maybe' };
                            })}
                            className={`flex items-center justify-center w-8 py-1.5 sm:w-9 rounded transition-colors ${val === 'maybe' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-amber-300 hover:bg-slate-800'}`}
                            title="Nghi ngờ"
                          >
                            <Check size={15} />
                          </button>
                          <button
                            onClick={() => setDbacSelections(prev => {
                              if (prev[sKey] === 'no') {
                                const next = { ...prev };
                                delete next[sKey];
                                return next;
                              }
                              return { ...prev, [sKey]: 'no' };
                            })}
                            className={`flex items-center justify-center w-8 py-1.5 sm:w-9 rounded transition-colors ${val === 'no' ? 'bg-rose-700 text-white' : 'text-slate-400 hover:text-rose-300 hover:bg-slate-800'}`}
                            title="Không"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="flex flex-col gap-4 mt-4">
              <div className="bg-slate-800/90 p-4 sm:p-5 rounded-xl border border-slate-700/80 space-y-4">
                <label className="text-base font-semibold text-slate-100 block">Tổng kết cụm mốc cốt hoá</label>
                {Object.entries(dbacSelections).length > 0 && (() => {
                  const grouped: Record<number, { fIdx: number, val: 'yes' | 'maybe' | 'no' }[]> = {};
                  Object.entries(dbacSelections).forEach(([key, val]) => {
                    const [mIdx, fIdx] = key.split('-').map(Number);
                    if (!grouped[mIdx]) grouped[mIdx] = [];
                    grouped[mIdx].push({ fIdx, val: val as 'yes' | 'maybe' | 'no' });
                  });
                  
                  const summaryParts: string[] = [];
                  const sortedMilestoneIndices = Object.keys(grouped).map(Number).sort((a, b) => a - b);

                  interface MilestoneEvalStat {
                    mIdx: number;
                    label: string;
                    ageMonths: number;
                    yesCount: number;
                    maybeCount: number;
                    noCount: number;
                    checkedCount: number;
                    uncheckedCount: number;
                    totalFeatures: number;
                    achievedPoints: number;
                    ratio: number;
                    percent: number;
                  }

                  const mStats: MilestoneEvalStat[] = [];

                  sortedMilestoneIndices.forEach((mIdx) => {
                    const items = grouped[mIdx];
                    const milestone = currentDbacData[mIdx];
                    if (!milestone) return;
                    const yesOnly = items.filter(x => x.val === 'yes').length;
                    const maybeOnly = items.filter(x => x.val === 'maybe').length;
                    const noOnly = items.filter(x => x.val === 'no').length;
                    const yesCount = yesOnly + maybeOnly;
                    const checkedCount = items.length;
                    const totalCount = milestone.features.length;
                    const uncheckedCount = Math.max(0, totalCount - checkedCount);
                    summaryParts.push(`${yesCount}/${totalCount} tiêu chuẩn mốc ${milestone.label}`);

                    const achievedPoints = items.reduce((acc, item) => {
                      const mult = item.val === 'yes' ? 1 : item.val === 'maybe' ? 0.5 : 0;
                      return acc + mult;
                    }, 0);

                    const ratio = totalCount > 0 ? achievedPoints / totalCount : 0;
                    mStats.push({
                      mIdx,
                      label: milestone.label,
                      ageMonths: milestone.ageMonths,
                      yesCount,
                      maybeCount: maybeOnly,
                      noCount: noOnly,
                      checkedCount,
                      uncheckedCount,
                      totalFeatures: totalCount,
                      achievedPoints,
                      ratio,
                      percent: Math.round(ratio * 100)
                    });
                  });

                  const summaryText = `Phim tuổi xương của trẻ có ${summaryParts.join('; ')}.`;

                  // 1. Clinical Logic & Biological Monotonicity Validation
                  interface LogicWarning {
                    severity: 'high' | 'medium';
                    title: string;
                    detail: string;
                    targetMilestoneIdx?: number;
                    targetMilestoneLabel?: string;
                  }
                  const logicWarnings: LogicWarning[] = [];

                  for (let i = 0; i < mStats.length; i++) {
                    const earlier = mStats[i];
                    for (let j = i + 1; j < mStats.length; j++) {
                      const later = mStats[j];
                      // Rule A: Prior milestone < 50% while later milestone > 30%
                      if (earlier.ratio < 0.5 && later.ratio > 0.3) {
                        const incompleteNote =
                          earlier.uncheckedCount > 0
                            ? ` (Mốc ${earlier.label} còn ${earlier.uncheckedCount}/${earlier.totalFeatures} tiêu chuẩn chưa chấm — có thể làm tỷ lệ mốc trước bị thấp giả tạo).`
                            : ' — cần kiểm tra lại dấu hiệu đã chọn hoặc lưu ý tình trạng cốt hoá phân ly/không đồng bộ giữa các nhóm xương.';
                        logicWarnings.push({
                          severity: 'high',
                          title: `Bất tương xứng trình tự cốt hoá (${earlier.label} → ${later.label})`,
                          detail: `Mốc trước (${earlier.label}) chỉ đạt ${earlier.percent}% (<50%) nhưng mốc sau (${later.label}) lại đạt ${later.percent}% (>30%)${incompleteNote}`,
                          targetMilestoneIdx: earlier.uncheckedCount > 0 ? earlier.mIdx : undefined,
                          targetMilestoneLabel: earlier.uncheckedCount > 0 ? earlier.label : undefined,
                        });
                      } else if (later.ratio > earlier.ratio + 0.1) {
                        // Rule B: Later milestone has higher completion percentage than earlier milestone
                        logicWarnings.push({
                          severity: 'medium',
                          title: `Đảo ngược tỷ lệ hoàn thành mốc (${earlier.label} → ${later.label})`,
                          detail: `Mốc sau (${later.label} đạt ${later.percent}%) có tỷ lệ tiêu chuẩn cao hơn mốc trước (${earlier.label} đạt ${earlier.percent}%). Thuật toán đã tự động trích điểm mốc sau để bù thiếu hụt cho mốc trước.`,
                          targetMilestoneIdx: earlier.uncheckedCount > 0 ? earlier.mIdx : undefined,
                          targetMilestoneLabel: earlier.uncheckedCount > 0 ? earlier.label : undefined,
                        });
                      }
                    }

                    // Rule C: Skipped intermediate milestone between two adjacent evaluated milestones
                    if (i < mStats.length - 1) {
                      const nextEval = mStats[i + 1];
                      if (nextEval.mIdx - earlier.mIdx > 1 && earlier.ratio < 0.9 && nextEval.ratio > 0) {
                        const skippedM = currentDbacData[earlier.mIdx + 1];
                        if (skippedM) {
                          logicWarnings.push({
                            severity: 'medium',
                            title: `Bỏ qua mốc trung gian (${skippedM.label})`,
                            detail: `Đang chấm mốc ${earlier.label} và mốc ${nextEval.label} nhưng bỏ qua mốc ${skippedM.label} ở giữa. Nên kiểm tra thêm mốc ${skippedM.label} để nội suy chính xác hơn.`,
                            targetMilestoneIdx: earlier.mIdx + 1,
                            targetMilestoneLabel: skippedM.label,
                          });
                        }
                      }
                    }
                  }

                  // 2. Sequential Prerequisite-Gated & Deficit-Compensated Bone Age Estimation
                  // Ensures that when neither prior nor later milestones are 100% complete,
                  // positive signs at later milestones first compensate for the deficit of earlier milestones
                  // (dampened by a prerequisite gate weight) before advancing bone age past the earlier milestone.
                  let estimatedAgeMonths: number | null = null;
                  let explanationText = '';
                  const gateWeights: Record<number, number> = {};

                  if (mStats.length === 1) {
                    const s = mStats[0];
                    gateWeights[s.mIdx] = 1.0;
                    const prevAge = s.mIdx > 0 ? currentDbacData[s.mIdx - 1].ageMonths : 0;
                    const prevLabel = s.mIdx > 0 ? currentDbacData[s.mIdx - 1].label : '0 tháng';

                    if (s.ratio >= 0.85) {
                      estimatedAgeMonths = s.ageMonths;
                      explanationText = `Đạt ${s.percent}% tiêu chuẩn tại mốc ${s.label}. Phù hợp với tuổi xương mốc ${s.label}.`;
                    } else if (s.ratio >= 0.4) {
                      if (s.mIdx > 0) {
                        const span = s.ageMonths - prevAge;
                        estimatedAgeMonths = Math.round(prevAge + s.ratio * span);
                        explanationText = `Đạt một phần (${s.percent}%) tiêu chuẩn tại mốc ${s.label}. Nội suy giữa mốc ${prevLabel} và ${s.label}.`;
                      } else {
                        estimatedAgeMonths = Math.max(1, Math.round(s.ageMonths * s.ratio));
                        explanationText = `Đạt ${s.percent}% tiêu chuẩn tại mốc đầu tiên (${s.label}).`;
                      }
                    } else {
                      if (s.mIdx > 0) {
                        const span = s.ageMonths - prevAge;
                        estimatedAgeMonths = Math.round(prevAge + s.ratio * span * 0.85);
                        explanationText = `Chỉ đạt ${s.percent}% tiêu chuẩn tại mốc ${s.label}. Tuổi xương nghiêng về mốc thấp hơn (${prevLabel}) — khuyến nghị kiểm tra thêm mốc ${prevLabel}.`;
                      } else {
                        estimatedAgeMonths = Math.max(1, Math.round(s.ageMonths * Math.max(0.25, s.ratio)));
                        explanationText = `Chỉ đạt ${s.percent}% tiêu chuẩn tại mốc ${s.label}. Tuổi xương thấp hơn mốc ${s.label}.`;
                      }
                    }
                  } else if (mStats.length > 1) {
                    const totalSignal = mStats.reduce((acc, s) => acc + s.ratio, 0);
                    const first = mStats[0];
                    const basePrevAge = first.mIdx > 0 ? currentDbacData[first.mIdx - 1].ageMonths : 0;
                    const basePrevLabel = first.mIdx > 0 ? currentDbacData[first.mIdx - 1].label : '0 tháng';

                    if (totalSignal === 0) {
                      // All evaluated milestones have 0% (all 'Không')
                      gateWeights[first.mIdx] = 1.0;
                      if (first.mIdx > 0) {
                        estimatedAgeMonths = basePrevAge;
                        explanationText = `Không có tiêu chuẩn nào đạt tại các mốc đã chọn (0%). Đề xuất lùi về mốc ${basePrevLabel}.`;
                      } else {
                        estimatedAgeMonths = Math.max(1, Math.round(first.ageMonths * 0.5));
                        explanationText = `Không đạt tiêu chuẩn nào tại mốc đầu tiên (${first.label}).`;
                      }
                    } else {
                      // Sequential Deficit-Compensation Chain across evaluated milestones
                      // Start at the interval below the lowest evaluated milestone: [basePrevAge, first.ageMonths]
                      let anchorIdx = 0;
                      let effAnchorRatio = first.ratio;
                      gateWeights[first.mIdx] = 1.0;
                      let compensationNotes: string[] = [];

                      for (let i = 1; i < mStats.length; i++) {
                        const nextM = mStats[i];
                        // Prerequisite gate factor: later milestone features are discounted if the prior anchor milestone is weak
                        const rawGate = Math.min(1.0, Math.max(0.25, effAnchorRatio / 0.75));
                        const gateFactor = Number(Math.pow(rawGate, 1.1).toFixed(2));
                        gateWeights[nextM.mIdx] = gateFactor;

                        const gatedContribution = nextM.ratio * gateFactor;
                        if (gatedContribution <= 0) continue;

                        if (effAnchorRatio < 0.55) {
                          // Prior milestone is below foundation threshold (<55%):
                          // Later milestone points are absorbed to compensate the prior milestone's deficit
                          const boost = gatedContribution * 0.75;
                          const prevEff = effAnchorRatio;
                          effAnchorRatio = Math.min(0.92, effAnchorRatio + boost);
                          compensationNotes.push(
                            `Mốc ${mStats[anchorIdx].label} đạt thấp (${Math.round(prevEff * 100)}%) nên dấu hiệu tại mốc ${nextM.label} (${nextM.percent}%, hệ số tiên quyết ×${gateFactor}) được dùng để bù thiếu hụt cho mốc ${mStats[anchorIdx].label} (nâng hiệu dụng lên ${Math.round(effAnchorRatio * 100)}%)`
                          );
                        } else {
                          // Prior milestone is >= 55%: absorb part of nextM's contribution to close remaining deficit (1 - effAnchorRatio),
                          // and use the net surplus to advance into [anchor.ageMonths, nextM.ageMonths]
                          const deficit = Math.max(0, 1.0 - effAnchorRatio);
                          const absorbed = Math.min(gatedContribution, deficit * 0.55);
                          const netAdvance = Math.max(0, gatedContribution - absorbed);
                          const anchorBonus = Math.max(0, (effAnchorRatio - 0.75) * 0.25);
                          const progressInNextSpan = Math.min(0.96, netAdvance + anchorBonus);

                          if (progressInNextSpan > 0.03) {
                            const prevLabel = mStats[anchorIdx].label;
                            anchorIdx = i;
                            effAnchorRatio = progressInNextSpan;
                            if (deficit > 0.05) {
                              compensationNotes.push(
                                `Đã trích một phần điểm của mốc ${nextM.label} (hệ số ×${gateFactor}) để bù ${Math.round(deficit * 100)}% tiêu chuẩn còn thiếu ở mốc ${prevLabel}, phần dư (${Math.round(progressInNextSpan * 100)}%) được nội suy tiến lên mốc ${nextM.label}`
                              );
                            } else {
                              compensationNotes.push(
                                `Mốc ${prevLabel} đã hoàn thiện tốt (${mStats[i - 1].percent}%), nội suy tiến lên mốc ${nextM.label} theo tỷ lệ ${Math.round(progressInNextSpan * 100)}%`
                              );
                            }
                          } else {
                            effAnchorRatio = Math.min(0.98, effAnchorRatio + gatedContribution * 0.5);
                            compensationNotes.push(
                              `Điểm tại mốc ${nextM.label} được dùng để hoàn thiện nốt mức thiếu hụt tại mốc ${mStats[anchorIdx].label}`
                            );
                          }
                        }
                      }

                      // Compute final age from the resolved interval
                      const targetM = mStats[anchorIdx];
                      const lowerAge =
                        anchorIdx === 0
                          ? basePrevAge
                          : mStats[anchorIdx - 1].ageMonths;
                      const lowerLabel =
                        anchorIdx === 0
                          ? basePrevLabel
                          : mStats[anchorIdx - 1].label;

                      if (anchorIdx === 0 && effAnchorRatio >= 0.85) {
                        estimatedAgeMonths = targetM.ageMonths;
                      } else if (lowerAge > 0) {
                        const span = targetM.ageMonths - lowerAge;
                        estimatedAgeMonths = Math.round(lowerAge + effAnchorRatio * span);
                      } else {
                        estimatedAgeMonths = Math.max(1, Math.round(targetM.ageMonths * effAnchorRatio));
                      }

                      explanationText =
                        compensationNotes.length > 0
                          ? `${compensationNotes.join('. ')}. Kết quả nằm trong khoảng ${lowerLabel} – ${targetM.label}.`
                          : `Nội suy tích luỹ theo trình tự cốt hoá giữa mốc ${lowerLabel} và ${targetM.label}.`;
                    }
                  }

                  const estYears = estimatedAgeMonths !== null ? Math.floor(estimatedAgeMonths / 12) : null;
                  const estMonths = estimatedAgeMonths !== null ? estimatedAgeMonths % 12 : null;
                  const estDecimal = estimatedAgeMonths !== null ? (estimatedAgeMonths / 12).toFixed(2) : null;

                  return (
                    <div className="space-y-4">
                      {estimatedAgeMonths !== null && estYears !== null && estMonths !== null && (
                        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/80 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
                            <span className="text-xs font-semibold tracking-wide text-teal-400">
                              Tự động đề xuất tuổi xương (Gaskin — Nội suy bù trừ trình tự)
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Ưu tiên bù thiếu hụt mốc trước trước khi tiến lên mốc sau
                            </span>
                          </div>

                          {logicWarnings.length > 0 && (
                            <div className="space-y-2">
                              {logicWarnings.map((w, wIdx) => (
                                <div
                                  key={wIdx}
                                  className={`p-3 rounded-lg border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                                    w.severity === 'high'
                                      ? 'bg-rose-950/50 border-rose-800/70 text-rose-200'
                                      : 'bg-amber-950/40 border-amber-800/60 text-amber-200'
                                  }`}
                                >
                                  <div className="space-y-0.5">
                                    <div className="font-semibold flex items-center gap-1.5">
                                      <span
                                        className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                                          w.severity === 'high' ? 'bg-rose-400' : 'bg-amber-400'
                                        }`}
                                      />
                                      <span>{w.title}</span>
                                    </div>
                                    <p className="text-[11.5px] opacity-90 leading-relaxed pl-3.5">
                                      {w.detail}
                                    </p>
                                  </div>
                                  {typeof w.targetMilestoneIdx === 'number' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const idx = w.targetMilestoneIdx!;
                                        setDbacIndex(idx);
                                        setDbacPageNumber(idx + 1);
                                      }}
                                      className="shrink-0 self-start sm:self-center px-2.5 py-1.5 rounded-md bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 text-[11px] font-medium transition-colors cursor-pointer"
                                    >
                                      Kiểm tra mốc {w.targetMilestoneLabel}
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                            {mStats.map(s => {
                              const gFactor = gateWeights[s.mIdx] ?? 1;
                              return (
                                <div key={s.mIdx} className="bg-slate-800/80 border border-slate-700/70 rounded-lg p-2.5 space-y-1.5">
                                  <div className="flex items-center justify-between text-xs gap-1">
                                    <span className="font-semibold text-slate-200">Mốc {s.label}</span>
                                    <div className="flex items-center gap-1.5">
                                      {gFactor < 1 && (
                                        <span
                                          className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-700/80"
                                          title="Hệ số giảm chấn do mốc trước chưa đạt đủ tiêu chuẩn"
                                        >
                                          ×{gFactor}
                                        </span>
                                      )}
                                      <span className={`font-semibold ${s.percent >= 70 ? 'text-teal-400' : s.percent >= 40 ? 'text-amber-400' : 'text-rose-400'}`}>
                                        {s.yesCount}/{s.totalFeatures} ({s.percent}%)
                                      </span>
                                    </div>
                                  </div>
                                  <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full rounded-full transition-all duration-300 ${
                                        s.percent >= 70 ? 'bg-teal-500' : s.percent >= 40 ? 'bg-amber-500' : 'bg-rose-500'
                                      }`}
                                      style={{ width: `${Math.min(100, Math.max(4, s.percent))}%` }}
                                    />
                                  </div>
                                  {s.uncheckedCount > 0 && (
                                    <div className="text-[10.5px] text-slate-400 flex items-center justify-between pt-0.5">
                                      <span>Chưa chấm: {s.uncheckedCount} mục</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const m = currentDbacData[s.mIdx];
                                          if (!m) return;
                                          setDbacSelections(prev => {
                                            const next = { ...prev };
                                            m.features.forEach((_, fIdx) => {
                                              const k = `${s.mIdx}-${fIdx}`;
                                              if (!next[k]) next[k] = 'no';
                                            });
                                            return next;
                                          });
                                        }}
                                        className="text-teal-400 hover:text-teal-300 underline cursor-pointer"
                                      >
                                        Điền Không phần còn lại
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                            <div className="space-y-0.5">
                              <div className="flex items-baseline gap-2 flex-wrap">
                                <span className="text-xs text-slate-400">Tuổi xương ước tính:</span>
                                <span className="text-lg font-bold text-teal-300">
                                  {estYears} tuổi {estMonths} tháng
                                </span>
                                <span className="text-xs text-slate-400">({estDecimal} tuổi)</span>
                              </div>
                              <p className="text-xs text-slate-400 leading-relaxed">{explanationText}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setDbacBoneAgeYears(estYears);
                                setDbacBoneAgeMonths(estMonths);
                              }}
                              className="shrink-0 flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <CheckCheck size={14} />
                              <span>Áp dụng kết quả này</span>
                            </button>
                          </div>
                        </div>
                      )}

                      <p className="text-sm text-slate-300 italic">{summaryText}</p>
                      {sortedMilestoneIndices.map(mIdx => {
                        const milestone = currentDbacData[mIdx];
                        if (!milestone) return null;
                        return (
                          <div key={mIdx} className="space-y-2.5">
                            <h4 className="text-xs font-semibold text-slate-200 bg-slate-900/80 inline-block px-2.5 py-1 rounded-md border border-slate-700">Mốc {milestone.label}</h4>
                            <div className="space-y-1.5 pl-1">
                              {grouped[mIdx].map(({ fIdx, val }) => (
                                <div key={fIdx} className="flex items-start gap-3 text-sm">
                                  <span className={`shrink-0 w-14 text-center font-semibold whitespace-nowrap px-2 py-0.5 rounded text-xs mt-0.5 ${val === 'yes' ? 'text-teal-300 bg-teal-950/60 border border-teal-800/60' : val === 'maybe' ? 'text-amber-300 bg-amber-950/60 border border-amber-800/60' : 'text-rose-300 bg-rose-950/60 border border-rose-800/60'}`}>{val === 'yes' ? 'Có' : val === 'maybe' ? 'Có' : 'Không'}</span>
                                  <span className="text-slate-300 leading-relaxed text-sm">{milestone.features[fIdx]}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
                <div className="pt-3 border-t border-slate-700/80 mt-2">
                  <label className="text-xs font-medium text-slate-400 block mb-1.5">Dấu hiệu khác (nếu có)</label>
                  <input 
                    type="text" 
                    value={dbacOtherFeatures} 
                    onChange={e => setDbacOtherFeatures(e.target.value)} 
                    className="w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-teal-500 transition-colors placeholder:text-slate-500" 
                    placeholder="Nhập dấu hiệu xương ghi nhận thêm..." 
                  />
                </div>
              </div>

              <div className="bg-slate-800/90 p-4 md:p-5 rounded-xl border border-slate-700/80 flex flex-col gap-4 w-full">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 w-full">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm md:text-base font-semibold text-slate-100">{'Kết luận mốc tuổi xương (Gaskin Atlas):'}</label>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {currentDbacData[dbacIndex] && (
                        <button
                          onClick={() => {
                            const ageM = currentDbacData[dbacIndex].ageMonths;
                            setDbacBoneAgeYears(Math.floor(ageM / 12));
                            setDbacBoneAgeMonths(ageM % 12);
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-teal-950/70 text-teal-300 border border-teal-800/70 hover:bg-teal-900/60 transition-colors"
                        >
                          <Check size={13} />
                          <span>Chọn mốc này ({currentDbacData[dbacIndex].label})</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2">
                        <input 
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={dbacBoneAgeYears} 
                          onChange={e => {
                            let val = e.target.value.replace(/\D/g, '');
                            setDbacBoneAgeYears(val === '' ? '' : Number(val));
                          }} 
                          placeholder="0"
                          className="w-16 md:w-20 bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 focus:outline-none focus:border-teal-500 transition-colors font-bold text-lg text-center tabular-nums" 
                        />
                        <span className="text-slate-300 text-sm">tuổi</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input 
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={dbacBoneAgeMonths} 
                          onChange={e => {
                            let val = e.target.value.replace(/\D/g, '');
                            setDbacBoneAgeMonths(val === '' ? '' : Number(val));
                          }} 
                          placeholder="0"
                          className="w-16 md:w-20 bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-3 py-2.5 focus:outline-none focus:border-teal-500 transition-colors font-bold text-lg text-center tabular-nums" 
                        />
                        <span className="text-slate-300 text-sm">tháng</span>
                      </div>
                    </div>
                    {renderProgressIndicator(dbacBoneAgeYears, dbacBoneAgeMonths)}
                  </div>
                </div>
              </div>
            </div>
            {/* Abnormal morphology Section */}
            <div className="bg-slate-800/90 p-4 sm:p-5 rounded-xl border border-slate-700/80 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-sm sm:text-base font-semibold text-slate-100">Bất thường hình thái xương:</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input 
                      type="radio" 
                      name="abnormality"
                      checked={hasAbnormality === true} 
                      onChange={() => setHasAbnormality(true)}
                      className="accent-teal-600"
                    />
                    <span className="text-slate-200">Có</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input 
                      type="radio" 
                      name="abnormality"
                      checked={hasAbnormality === false} 
                      onChange={() => {
                        setHasAbnormality(false);
                        setAbnormalityDetails('');
                      }}
                      className="accent-teal-600"
                    />
                    <span className="text-slate-200">Không</span>
                  </label>
                </div>
              </div>
              {hasAbnormality && (
                <div>
                  <textarea
                    value={abnormalityDetails}
                    onChange={e => setAbnormalityDetails(e.target.value)}
                    placeholder="Mô tả chi tiết các bất thường hình thái xương ghi nhận trên phim..."
                    className="w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-teal-500 transition-colors placeholder:text-slate-500 min-h-[80px] resize-y"
                  />
                </div>
              )}
            </div>
            </motion.div>
            )}
            </AnimatePresence>
          </section>
        )}

        {/* Đối chiếu TxgIQ DualVision by zCore (Level 3) */}
        {isExpertMode && (
          <section id="section-txgai" className="space-y-4 scroll-mt-32">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-teal-950/90 border border-teal-800/70 text-teal-300 text-xs font-bold tabular-nums shrink-0">04</span>
                <span className="inline-flex items-baseline gap-1.5">
                  <span>Đối chiếu TxgIQ DualVision by</span>
                  <ZCoreWordmark dark className="text-base sm:text-lg" />
                </span>
              </h2>
              <div className="flex items-center gap-2">
                {txgAiRawText.trim() !== '' && (
                  <button
                    type="button"
                    onClick={() => setTxgAiRawText('')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors bg-slate-800 border-slate-700 hover:bg-rose-950/60 hover:border-rose-800/70 hover:text-rose-200 text-slate-300"
                  >
                    <X size={14} />
                    <span>Xoá</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsTxgAiVisible(!isTxgAiVisible)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200"
                >
                  {isTxgAiVisible ? <EyeOff size={15} /> : <Eye size={15} />}
                  <span>{isTxgAiVisible ? 'Ẩn' : 'Hiện'}</span>
                </button>
              </div>
            </div>

            <AnimatePresence>
              {isTxgAiVisible && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="bg-slate-800/90 p-3.5 sm:p-4 rounded-xl border border-slate-700/80 space-y-3">
                    <textarea
                      rows={2}
                      aria-label="Nhập kết quả đối chiếu TxgIQ DualVision"
                      value={txgAiRawText}
                      onChange={e => setTxgAiRawText(e.target.value)}
                      className={`w-full max-w-xl bg-slate-900 border text-slate-100 rounded-lg px-3 py-2 text-xs sm:text-sm leading-snug focus:outline-none transition-colors resize-y font-mono ${
                        txgAiConflict
                          ? 'border-rose-600 focus:border-rose-500'
                          : 'border-slate-700 focus:border-teal-500'
                      }`}
                    />

                    {txgAiRawText.trim() !== '' && (
                      txgAiConflict ? (
                        <div className="p-3.5 rounded-lg bg-rose-950/45 border border-rose-700/80 space-y-2 text-xs text-rose-100">
                          <div className="flex items-center gap-2 font-semibold text-rose-300">
                            <AlertTriangle size={15} className="shrink-0 text-rose-400" />
                            <span>Đã chặn đồng bộ — Xung đột thông tin bệnh nhân</span>
                          </div>
                          <ul className="space-y-1 pl-5 list-disc text-rose-200/95">
                            {txgAiConflict.genderMismatch && (
                              <li>
                                Khác giới tính: Hồ sơ hiện tại là <strong className="text-white">{txgAiConflict.currentGenderLabel}</strong>, dữ liệu IQ ghi <strong className="text-rose-200">{txgAiConflict.aiGenderLabel}</strong>.
                              </li>
                            )}
                            {txgAiConflict.ageMismatch && (
                              <li>
                                Khác tuổi thực: Hồ sơ hiện tại là <strong className="text-white">{txgAiConflict.currentCaText}</strong>, dữ liệu IQ ghi <strong className="text-rose-200">{txgAiConflict.aiCaText}</strong>.
                              </li>
                            )}
                          </ul>
                          <p className="text-[11px] text-rose-300/80">
                            Dữ liệu IQ này đã bị chặn và không được đồng bộ vào kết luận, xem trước hoặc xuất báo cáo.
                          </p>
                        </div>
                      ) : parsedTxgAi ? (
                        <div className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-700/80 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="font-semibold text-teal-400">Dữ liệu đã lọc tự động:</span>
                            {parsedTxgAi.genderLabel && (
                              <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">
                                Giới: {parsedTxgAi.genderLabel}
                              </span>
                            )}
                            {parsedTxgAi.caText && (
                              <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">
                                Tuổi thực: {parsedTxgAi.caText}
                              </span>
                            )}
                            {parsedTxgAi.baText && (
                              <span className="px-2 py-0.5 rounded bg-teal-950/70 border border-teal-800/70 text-teal-300 font-medium">
                                Tuổi xương: {parsedTxgAi.baText}
                              </span>
                            )}
                            {parsedTxgAi.ciText && (
                              <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">
                                95% CI: {parsedTxgAi.ciText}
                              </span>
                            )}
                            {parsedTxgAi.zScoreText && (
                              <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">
                                Z-score: {parsedTxgAi.zScoreText}
                              </span>
                            )}
                            {parsedTxgAi.hasHighUncertainty && (
                              <span className="px-2 py-0.5 rounded bg-amber-950/60 border border-amber-800/70 text-amber-300 font-medium">
                                Lưu ý: độ bất định cao
                              </span>
                            )}
                          </div>
                          {parsedTxgAi.baTotalMonths !== null && (expertBoneAgeYears !== '' || dbacBoneAgeYears !== '') && (() => {
                            const aiMonths = parsedTxgAi.baTotalMonths!;
                            const a1Months = expertBoneAgeYears !== '' ? Number(expertBoneAgeYears) * 12 + Number(expertBoneAgeMonths || 0) : null;
                            const a2Months = dbacBoneAgeYears !== '' ? Number(dbacBoneAgeYears) * 12 + Number(dbacBoneAgeMonths || 0) : null;
                            const formatDelta = (diff: number) => {
                              const rounded = Math.round(diff * 10) / 10;
                              if (Math.abs(rounded) < 0.5) return 'Khớp';
                              const sign = rounded > 0 ? '+' : '';
                              return `${sign}${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)} tháng`;
                            };
                            return (
                              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800 text-[11px]">
                                <span className="text-slate-400 font-medium">Đối chiếu chênh lệch (AI − Bác sĩ):</span>
                                {a1Months !== null && (() => {
                                  const d1 = aiMonths - a1Months;
                                  const isDivergent = Math.abs(d1) > 6;
                                  return (
                                    <span className={`px-2 py-0.5 rounded border font-semibold tabular-nums ${
                                      isDivergent
                                        ? 'bg-amber-950/60 border-amber-700/70 text-amber-300'
                                        : 'bg-teal-950/60 border-teal-800/70 text-teal-300'
                                    }`}>
                                      Δ Atlas 1: {formatDelta(d1)}
                                    </span>
                                  );
                                })()}
                                {a2Months !== null && (() => {
                                  const d2 = aiMonths - a2Months;
                                  const isDivergent = Math.abs(d2) > 6;
                                  return (
                                    <span className={`px-2 py-0.5 rounded border font-semibold tabular-nums ${
                                      isDivergent
                                        ? 'bg-amber-950/60 border-amber-700/70 text-amber-300'
                                        : 'bg-teal-950/60 border-teal-800/70 text-teal-300'
                                    }`}>
                                      Δ Atlas 2: {formatDelta(d2)}
                                    </span>
                                  );
                                })()}
                              </div>
                            );
                          })()}
                        </div>
                      ) : (
                        <p className="text-xs text-amber-400">
                          Chưa nhận diện được trường dữ liệu hợp lệ từ nội dung đã dán. Vui lòng kiểm tra lại định dạng mẫu TxgIQ DualVision.
                        </p>
                      )
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        )}

        {/* Sauvegrain Module */}
        {isExpertMode && ((realAgeYears >= 9 && realAgeYears <= 13 && gender === 'girl') || (realAgeYears >= 11 && realAgeYears <= 15 && gender === 'boy')) && (
          <section className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="text-base sm:text-lg font-semibold text-slate-100">
                Đối chiếu tuổi xương theo phương pháp Sauvegrain
              </h2>
              <button
                 onClick={() => setIsSauvegrainVisible(!isSauvegrainVisible)}
                 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200"
              >
                 {isSauvegrainVisible ? <EyeOff size={15} /> : <Eye size={15} />}
                 {isSauvegrainVisible ? 'Ẩn' : 'Hiện'}
              </button>
            </div>
            
            <AnimatePresence>
            {isSauvegrainVisible && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden space-y-4"
              >
                <div className="relative rounded-xl overflow-hidden border border-slate-700/80 bg-slate-800/90 flex flex-col lg:flex-row items-stretch min-h-[400px] p-4 md:p-6 gap-6">
                   
                   <div className="w-full lg:w-1/2 flex items-center justify-center">
                     {(sauvegrainScore1 !== '' && sauvegrainScore2 !== '' && sauvegrainScore3 !== '' && sauvegrainScore4 !== '') ? (
                       <div className="flex flex-col items-center w-full">
                         <p className="text-center text-sm font-medium text-slate-400 mb-3">Bảng kết quả đối chiếu tuổi ({gender === 'boy' ? 'Nam' : 'Nữ'}):</p>
                         {protectedUrls[gender === 'boy' ? 'sauve-boy' : 'sauve-girl'] && (
                           <img src={protectedUrls[gender === 'boy' ? 'sauve-boy' : 'sauve-girl']} alt="Kết quả Sauvegrain" className="w-full max-w-xl object-contain rounded-lg select-none pointer-events-none" />
                         )}
                       </div>
                     ) : (
                       protectedUrls['sauve-method'] ? (
                         <img src={protectedUrls['sauve-method']} alt="Sauvegrain Methods" className="w-full max-w-xl object-contain rounded-lg select-none pointer-events-none" />
                       ) : null
                     )}
                   </div>
                   
                   <div className="w-full lg:w-1/2 bg-slate-900/90 border border-slate-700/80 p-5 sm:p-6 rounded-xl text-slate-100 flex flex-col justify-center">
                      <div className="flex items-center gap-2.5 mb-6">
                        <h3 className="font-semibold text-lg text-slate-100">Chấm điểm Sauvegrain</h3>
                      </div>

                      <div className="flex-1 flex flex-col space-y-3">
                          <div className="flex items-center justify-between p-3.5 rounded-lg bg-slate-800/70 border border-slate-700/70 gap-4">
                             <div className="flex flex-col flex-1 pr-2">
                               <span className="font-medium text-slate-200 text-sm md:text-base break-words leading-snug">1. Lồi cầu ngoài & mỏm trên lồi cầu</span>
                             </div>
                             <input type="number" min="1" max="9" placeholder="1-9" value={sauvegrainScore1} onChange={e => { let v = e.target.value.replace(/\D/g, ''); if(v) { let n=Number(v); if(n>9)n=9; if(n<1)n=1; setSauvegrainScore1(n); } else setSauvegrainScore1(''); }} className="w-16 md:w-20 bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-2 py-2.5 focus:outline-none focus:border-teal-500 transition-colors text-center font-bold text-base tabular-nums placeholder:text-slate-600 placeholder:font-normal" />
                          </div>

                          <div className="flex items-center justify-between p-3.5 rounded-lg bg-slate-800/70 border border-slate-700/70 gap-4">
                             <div className="flex flex-col flex-1 pr-2">
                               <span className="font-medium text-slate-200 text-sm md:text-base break-words leading-snug">2. Ròng rọc thuộc xương cánh tay</span>
                             </div>
                             <input type="number" min="1" max="5" placeholder="1-5" value={sauvegrainScore2} onChange={e => { let v = e.target.value.replace(/\D/g, ''); if(v) { let n=Number(v); if(n>5)n=5; if(n<1)n=1; setSauvegrainScore2(n); } else setSauvegrainScore2(''); }} className="w-16 md:w-20 bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-2 py-2.5 focus:outline-none focus:border-teal-500 transition-colors text-center font-bold text-base tabular-nums placeholder:text-slate-600 placeholder:font-normal" />
                          </div>

                          <div className="flex items-center justify-between p-3.5 rounded-lg bg-slate-800/70 border border-slate-700/70 gap-4">
                             <div className="flex flex-col flex-1 pr-2">
                               <span className="font-medium text-slate-200 text-sm md:text-base break-words leading-snug">3. Mỏm khuỷu thuộc xương trụ</span>
                             </div>
                             <input type="number" min="1" max="7" placeholder="1-7" value={sauvegrainScore3} onChange={e => { let v = e.target.value.replace(/\D/g, ''); if(v) { let n=Number(v); if(n>7)n=7; if(n<1)n=1; setSauvegrainScore3(n); } else setSauvegrainScore3(''); }} className="w-16 md:w-20 bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-2 py-2.5 focus:outline-none focus:border-teal-500 transition-colors text-center font-bold text-base tabular-nums placeholder:text-slate-600 placeholder:font-normal" />
                          </div>

                          <div className="flex items-center justify-between p-3.5 rounded-lg bg-slate-800/70 border border-slate-700/70 gap-4">
                             <div className="flex flex-col flex-1 pr-2">
                               <span className="font-medium text-slate-200 text-sm md:text-base break-words leading-snug">4. Đầu trên xương quay</span>
                             </div>
                             <input type="number" min="1" max="6" placeholder="1-6" value={sauvegrainScore4} onChange={e => { let v = e.target.value.replace(/\D/g, ''); if(v) { let n=Number(v); if(n>6)n=6; if(n<1)n=1; setSauvegrainScore4(n); } else setSauvegrainScore4(''); }} className="w-16 md:w-20 bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-2 py-2.5 focus:outline-none focus:border-teal-500 transition-colors text-center font-bold text-base tabular-nums placeholder:text-slate-600 placeholder:font-normal" />
                          </div>
                      </div>
                      
                      <div className="mt-6 pt-4 border-t border-slate-700/80 flex justify-between items-center">
                          <span className="font-medium text-base text-slate-400">Tổng điểm:</span>
                          <span className="text-teal-300 font-bold text-2xl tabular-nums">{(sauvegrainScore1 || 0) + (sauvegrainScore2 || 0) + (sauvegrainScore3 || 0) + (sauvegrainScore4 || 0)}</span>
                      </div>
                   </div>
                </div>

                <div className="bg-slate-800/90 p-4 md:p-5 rounded-xl border border-slate-700/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 w-full text-slate-100">
                  <div className="flex flex-col gap-1">
                    <label className="text-sm md:text-base font-semibold">Kết luận tuổi xương khớp khuỷu (Sauvegrain):</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input 
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={sauvegrainAgeYears} 
                      onChange={e => {
                        let val = e.target.value.replace(/\D/g, '');
                        setSauvegrainAgeYears(val === '' ? '' : Number(val));
                      }} 
                      placeholder="0"
                      className="w-16 md:w-20 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 focus:outline-none focus:border-teal-500 transition-colors font-bold text-lg text-center tabular-nums" 
                    />
                    <span className="text-slate-300 text-sm">tuổi</span>
                    <input 
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={sauvegrainAgeMonths} 
                      onChange={e => {
                        let val = e.target.value.replace(/\D/g, '');
                        setSauvegrainAgeMonths(val === '' ? '' : Number(val));
                      }} 
                      placeholder="0"
                      className="w-16 md:w-20 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 focus:outline-none focus:border-teal-500 transition-colors font-bold text-lg text-center tabular-nums" 
                    />
                    <span className="text-slate-300 text-sm">tháng</span>
                  </div>
                </div>
              </motion.div>
            )}
            </AnimatePresence>
          </section>
        )}

        {/* X-ray Section */}
        {false && (
          <section className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-white">
              <Camera size={20} className="text-emerald-400" />
              {'X-quang của trẻ'}
            </h2>
            <div className="flex items-center gap-4">
              {xrayImage && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsXrayMagnifierActive(!isXrayMagnifierActive)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${isXrayMagnifierActive ? 'bg-emerald-100 border-emerald-500 text-emerald-700' : 'bg-white/10 border-white/20 hover:bg-white/20 text-white'}`}
                  >
                    <Search size={16} className="shrink-0" />
                    <span className="hidden sm:inline">{'Kính lúp'}</span>
                  </button>
                </div>
              )}
              <button
                onClick={() => setIsXrayVisible(!isXrayVisible)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors text-sm font-medium border border-white/20"
              >
                {isXrayVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                {isXrayVisible ? 'Ẩn phim' : 'Hiện phim'}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {isXrayVisible && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-zinc-900/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6 space-y-6">
                  {!xrayImage ? (
                    <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-white/20 rounded-xl space-y-4">
                      <div className="p-4 bg-emerald-500/10 rounded-full">
                        <Upload size={32} className="text-emerald-500" />
                      </div>
                      <div className="text-center space-y-1 px-4">
                        <p className="text-white font-medium">{'Tải lên hoặc Chụp ảnh'}</p>
                      </div>
                      <label className="cursor-pointer bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-xl transition-colors font-semibold shadow-lg shadow-emerald-900/20">
                        {'Tải lên hoặc Chụp ảnh'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleXrayUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="relative group flex justify-center items-center bg-black rounded-xl border border-white/10 overflow-hidden">
                      <MagnifiableImage src={xrayImage} isActive={isXrayMagnifierActive} />
                      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <label className="cursor-pointer p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg shadow-lg transition-colors">
                          <Camera size={20} />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleXrayUpload}
                            className="hidden"
                          />
                        </label>
                        <button
                          onClick={() => setXrayImage(null)}
                          className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-lg shadow-lg transition-colors"
                        >
                          <X size={20} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
        )}

        {/* Conclusion Section */}
        {isExpertMode && expertBoneAgeYears !== '' && (
            <section id="section-conclusion" className="space-y-4 scroll-mt-32">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-teal-950/90 border border-teal-800/70 text-teal-300 text-xs font-bold tabular-nums shrink-0">05</span>
                  <span>Kết luận &amp; Xuất phiếu</span>
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none text-xs font-medium transition-colors ${
                      isConsultation ? 'bg-teal-950/70 border-teal-700/80 text-teal-200' : 'bg-slate-800/90 hover:bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                    title="Tick để đổi dòng ký bác sĩ thành Bác sĩ hội chẩn từ xa về tuổi xương"
                  >
                    <input
                      type="checkbox"
                      checked={isConsultation}
                      onChange={e => setIsConsultation(e.target.checked)}
                      className="rounded border-slate-600 text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 accent-teal-600 cursor-pointer"
                    />
                    <span>Hội chẩn</span>
                  </label>
                  <label
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none text-xs font-medium transition-colors ${
                      isLetterMode ? 'bg-teal-950/70 border-teal-700/80 text-teal-200' : 'bg-slate-800/90 hover:bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                    title="Tick để tạo báo cáo dạng Thư diễn giải gửi khách hàng"
                  >
                    <input
                      type="checkbox"
                      checked={isLetterMode}
                      onChange={e => setIsLetterMode(e.target.checked)}
                      className="rounded border-slate-600 text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 accent-teal-600 cursor-pointer"
                    />
                    <span>Tạo thư</span>
                  </label>
                  <label
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none text-xs font-medium transition-colors ${
                      isHideAppendix ? 'bg-teal-950/70 border-teal-700/80 text-teal-200' : 'bg-slate-800/90 hover:bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                    title="Tick để ẩn Trang Phụ lục A và cụm Chi tiết ở Trang Phụ lục A ở trang 1"
                  >
                    <input
                      type="checkbox"
                      checked={isHideAppendix}
                      onChange={e => setIsHideAppendix(e.target.checked)}
                      className="rounded border-slate-600 text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 accent-teal-600 cursor-pointer"
                    />
                    <span>Ẩn Phụ lục</span>
                  </label>
                  <label
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none text-xs font-medium transition-colors ${
                      isSigned ? 'bg-teal-950/70 border-teal-700/80 text-teal-200' : 'bg-slate-800/90 hover:bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                    title="Tick để thêm chữ kí số của bác sĩ ở dưới dòng Phần mềm hỗ trợ"
                  >
                    <input
                      type="checkbox"
                      checked={isSigned}
                      onChange={e => setIsSigned(e.target.checked)}
                      className="rounded border-slate-600 text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 accent-teal-600 cursor-pointer"
                    />
                    <span>Kí số</span>
                  </label>
                </div>
              </div>

              {/* Horizontal Bone Morphology Checklist with On/Off toggles (above Preview for instant visual feedback) */}
              <div className="p-4 md:p-5 bg-slate-800/90 border border-slate-700/80 rounded-xl space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={morphologyEnabled}
                      onClick={() => {
                        setMorphologyEnabled(prev => !prev);
                      }}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        morphologyEnabled ? 'bg-teal-600' : 'bg-slate-600'
                      }`}
                      title="Bật/Tắt đưa nhận xét hình thái xương vào kết luận"
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          morphologyEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                    <span className="text-sm md:text-base font-semibold text-slate-100">
                      Đánh giá hình thái xương
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded font-medium border ${
                      morphologyEnabled
                        ? 'bg-teal-950/60 text-teal-300 border-teal-800/60'
                        : 'bg-slate-900/70 text-slate-400 border-slate-700/80'
                    }`}>
                      {morphologyEnabled ? 'Đang bật trong kết luận' : 'Chưa chọn (Ẩn)'}
                    </span>
                  </div>

                  {morphologyEnabled && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMorphologyStates({});
                        }}
                        className="px-2.5 py-1 text-xs font-medium rounded-md bg-slate-700/80 hover:bg-slate-700 text-slate-200 border border-slate-600 transition-colors"
                      >
                        Tất cả Không (Off)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMorphologyEnabled(false);
                          setMorphologyStates({});
                        }}
                        className="px-2.5 py-1 text-xs font-medium rounded-md bg-rose-950/60 hover:bg-rose-900/50 text-rose-300 border border-rose-800/60 transition-colors"
                      >
                        Bỏ chọn
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {MORPHOLOGY_CHECKLIST_ITEMS.map((item) => {
                    const isOn = morphologyEnabled && !!morphologyStates[item];
                    return (
                      <div
                        key={item}
                        onClick={() => {
                          const nextVal = !(morphologyEnabled && !!morphologyStates[item]);
                          setMorphologyEnabled(true);
                          setMorphologyStates(prev => ({
                            ...prev,
                            [item]: nextVal
                          }));
                        }}
                        className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg border cursor-pointer select-none transition-colors ${
                          !morphologyEnabled
                            ? 'bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                            : isOn
                            ? 'bg-teal-950/50 border-teal-800/70 text-teal-200'
                            : 'bg-slate-900/80 border-slate-700/80 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <span className="text-xs sm:text-sm font-medium leading-snug flex-1">
                          {item}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className={`text-[10px] font-semibold uppercase tracking-wider ${
                            !morphologyEnabled ? 'text-slate-500' : isOn ? 'text-teal-300' : 'text-slate-400'
                          }`}>
                            {isOn ? 'ON' : 'OFF'}
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isOn}
                            onClick={(e) => {
                              e.stopPropagation();
                              const nextVal = !(morphologyEnabled && !!morphologyStates[item]);
                              setMorphologyEnabled(true);
                              setMorphologyStates(prev => ({
                                ...prev,
                                [item]: nextVal
                              }));
                            }}
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              isOn ? 'bg-teal-600' : morphologyEnabled ? 'bg-slate-600' : 'bg-slate-700'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                isOn ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live Report Preview Sheet */}
              <div className="p-4 md:p-6 bg-stone-50 border border-slate-200 rounded-xl relative group shadow-sm">
                <div className="text-zinc-800 leading-relaxed font-sans text-sm md:text-base whitespace-pre-wrap">
                  {renderExpertConclusionDisplay()}
                </div>
              </div>
              
              {(() => {
                const devZ = getDeviationAndZScore();
                if (devZ && devZ.diffText && devZ.significanceText) {
                  const formattedBoneAge = expertBoneAgeYears !== '' ? `${expertBoneAgeYears} tuổi ${expertBoneAgeMonths || 0} tháng` : '-';
                  const dbacPopulated = dbacBoneAgeYears !== '';
                  const summaryParts: string[] = [`${formattedBoneAge} (Gilsanz & Ratib)`];
                  if (dbacPopulated) {
                    const baDecimal = Number(dbacBoneAgeYears) + Number(dbacBoneAgeMonths || 0) / 12;
                    const bxAge = getBxChina05Age(baDecimal, gender);
                    const bxYears = Math.floor(bxAge);
                    const bxMonths = Math.round((bxAge - bxYears) * 12);
                    const bxFormatted = bxMonths === 12 ? `${bxYears + 1} tuổi 0 tháng` : `${bxYears} tuổi ${bxMonths} tháng`;
                    summaryParts.push(`${dbacBoneAgeYears} tuổi ${dbacBoneAgeMonths || 0} tháng (Gaskin et al)`);
                    if (parsedTxgAi?.baText) {
                      summaryParts.push(`${parsedTxgAi.baText} (TxgIQ DualVision - tham khảo)`);
                    }
                    summaryParts.push(`${bxFormatted} (BX-China05, Zhang et al)`);
                  } else {
                    summaryParts.push('-');
                    if (parsedTxgAi?.baText) {
                      summaryParts.push(`${parsedTxgAi.baText} (TxgIQ DualVision - tham khảo)`);
                    }
                  }
                  const boneAgeSummary = `Áp dụng phương pháp GP với 2 atlas, bác sĩ lâm sàng ghi nhận tuổi xương ước tính: ${summaryParts.join('; ')}.`;
                  const shortText = `${boneAgeSummary} ${devZ.shortDeltaText}`;
                  return (
                    <div className="p-4 md:p-5 bg-slate-800/90 border border-slate-700/80 rounded-xl relative group">
                      <div className="text-slate-200 leading-relaxed font-sans text-sm md:text-base">
                        <span className="font-semibold text-teal-300 mr-2">Kết luận rút gọn:</span>
                        {shortText}
                        <button 
                          type="button"
                          onClick={() => {
                            void copyTextSafely(shortText);
                            setShortCopied(true);
                            window.setTimeout(() => setShortCopied(false), 1800);
                            showToast('Đã sao chép kết luận rút gọn', 'success');
                          }}
                          className={`inline-flex items-center gap-1 ml-2 px-2 py-1 rounded-md text-xs font-medium transition-colors align-middle ${
                            shortCopied
                              ? 'bg-teal-700 text-white'
                              : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
                          }`}
                          title="Sao chép kết luận rút gọn"
                        >
                          {shortCopied ? <Check size={14} /> : <Copy size={14} />}
                          <span>{shortCopied ? 'Đã sao chép' : 'Sao chép'}</span>
                        </button>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-2.5 mt-4 pt-4 border-t border-slate-700/80">
                        <button 
                          type="button"
                          onClick={() => promptExportConfirm('docx')}
                          disabled={isExportingWord}
                          className="flex items-center px-4 py-2 bg-slate-700 hover:bg-slate-600 border border-slate-600 disabled:opacity-60 text-slate-100 text-sm font-medium rounded-lg transition-colors"
                        >
                          {isExportingWord ? <Loader2 size={16} className="mr-2 animate-spin" /> : <FileType size={16} className="mr-2" />}
                          {isExportingWord ? 'Đang xuất Word...' : 'Xuất Word'}
                        </button>
                        <button 
                          type="button"
                          onClick={() => promptExportConfirm('pdf')}
                          disabled={isExportingPdf}
                          className="flex items-center px-4 py-2 bg-teal-700 hover:bg-teal-600 border border-teal-600/80 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                          {isExportingPdf ? <Loader2 size={16} className="mr-2 animate-spin" /> : <FileText size={16} className="mr-2" />}
                          {isExportingPdf ? 'Đang xuất PDF...' : 'Xuất PDF'}
                        </button>
                        <button 
                          type="button"
                          onClick={() => promptExportConfirm('reset')}
                          className="flex items-center px-4 py-2 bg-slate-900/80 hover:bg-slate-700 border border-slate-700 text-slate-300 text-sm font-medium rounded-lg transition-colors md:ml-auto"
                        >
                          <RotateCcw size={16} className="mr-2" /> Reset ca nhập
                        </button>
                      </div>
                    </div>
                  );
                }
                return null;
              })()}

              {/* Separate Card for Chart */}
              {(() => {
                const devZ = getDeviationAndZScore();
                if (devZ && devZ.zScores && devZ.zScores.length > 0) {
                  return (
                    <div className="mt-4 p-4 md:p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
                      <NormalDistributionChart zScores={devZ.zScores} />
                    </div>
                  );
                }
                return null;
              })()}
            </section>
          )}
        


        {/* Patient Records Dashboard */}
        {isExpertMode && (
          <section id="section-records" className="scroll-mt-32 bg-slate-800/90 p-4 sm:p-5 rounded-xl border border-slate-700/80 mt-6 space-y-4 overflow-hidden">
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-base sm:text-lg font-semibold text-slate-100">Danh sách kết quả</h2>
                <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-300 text-xs font-medium tabular-nums">
                  {recordSearchQuery.trim()
                    ? `${filteredPatientRecords.length} / ${patientRecords.length} ca`
                    : `${patientRecords.length} ca`}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto">
                <div className="relative flex-1 sm:flex-initial sm:w-56 min-w-[180px]">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={recordSearchQuery}
                    onChange={e => setRecordSearchQuery(e.target.value)}
                    placeholder="Tìm tên, mã BN, ngày..."
                    aria-label="Tìm kiếm trong danh sách kết quả"
                    className="w-full bg-slate-900 border border-slate-700/80 text-slate-100 placeholder:text-slate-500 rounded-lg pl-8 pr-7 py-2 text-xs sm:text-sm focus:outline-none focus:border-teal-500 transition-colors"
                  />
                  {recordSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setRecordSearchQuery('')}
                      aria-label="Xoá từ khoá tìm kiếm"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-0.5"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleSavePatient()}
                  className="flex-1 sm:flex-none flex items-center justify-center px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white transition-colors text-sm font-medium min-w-0 sm:min-w-[120px]"
                  title="Lưu ca hiện tại (Ctrl+S)"
                >
                  {savedFeedback ? <Check size={15} className="inline sm:mr-1.5" /> : <Save size={15} className="inline sm:mr-1.5" />}
                  <span className="hidden sm:inline">{savedFeedback ? 'Đã lưu' : 'Lưu Case'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportRecords}
                  className="flex-1 sm:flex-none flex items-center justify-center px-3.5 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-100 transition-colors text-sm font-medium min-w-0 sm:min-w-[110px]"
                >
                  <Download size={15} className="inline sm:mr-1.5" /> <span className="hidden sm:inline">Sao lưu</span>
                </button>
                <label className="flex-1 sm:flex-none flex items-center justify-center px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors text-sm font-medium cursor-pointer text-center min-w-0 sm:min-w-[115px]">
                  <Upload size={15} className="inline sm:mr-1.5" /> <span className="hidden sm:inline">Khôi phục</span>
                  <input type="file" accept=".json" onChange={handleImportRecords} className="hidden" />
                </label>
              </div>
            </div>
            
            <div className="overflow-x-auto rounded-lg border border-slate-700/80 bg-slate-900/40">
              <table className="w-full text-left text-sm text-slate-300 min-w-[800px]">
                <thead className="text-xs text-slate-400 bg-slate-900/80 border-b border-slate-700/80">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Khám</th>
                    <th className="px-4 py-3 font-semibold">Tên &amp; ID</th>
                    <th className="px-4 py-3 font-semibold">Tuổi</th>
                    <th className="px-4 py-3 font-semibold">Giới tính</th>
                    <th className="px-4 py-3 font-semibold">Lý do</th>
                    <th className="px-4 py-3 font-semibold">Gilsanz-Ratib</th>
                    <th className="px-4 py-3 font-semibold">Gaskin et al</th>
                    <th className="px-4 py-3 font-semibold text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredPatientRecords.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center text-slate-500 font-medium">
                        {patientRecords.length === 0 ? 'Chưa có ca bệnh lưu trữ.' : 'Không tìm thấy ca bệnh phù hợp.'}
                      </td>
                    </tr>
                  ) : (
                    filteredPatientRecords.map((record) => (
                      <tr key={record.id} className="hover:bg-slate-800/50 transition-colors group">
                        <td className="px-4 py-3 whitespace-nowrap text-slate-400 tabular-nums">{record.examDate}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-100">{record.patientName || '-'}</div>
                          <div className="text-[11px] text-slate-500 tracking-wide font-mono tabular-nums mt-0.5">{record.patientId || '-'}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                          <span className="text-slate-200">{record.realAgeYears}y {record.realAgeMonths}m</span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={record.gender === 'boy' ? 'text-sky-300' : 'text-rose-300'}>{record.gender === 'boy' ? 'Nam' : 'Nữ'}</span>
                        </td>
                        <td className="px-4 py-3"><span className="text-slate-400 max-w-[150px] truncate block" title={record.clinicalReason}>{record.clinicalReason}</span></td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {record.boneAge1 ? <span className="text-slate-200 text-xs font-mono tabular-nums">{record.boneAge1}</span> : '-'}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {record.boneAge2 ? <span className="text-teal-300 text-xs font-mono tabular-nums">{record.boneAge2}</span> : '-'}
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          {confirmDeleteId === record.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteRecord(record.id)}
                                className="px-2 py-1 rounded-md bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold transition-colors"
                              >
                                Xoá
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded-md bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium transition-colors"
                              >
                                Huỷ
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(record.id)}
                              className="text-slate-400 hover:text-rose-300 hover:bg-rose-950/40 p-1.5 rounded-md transition-colors"
                              title="Xoá ca này"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
        </>
        )}
      </main>

      {/* Reference Section */}
      {isExpertMode && (
        <section className="max-w-7xl mx-auto mt-8 border-t border-slate-800 pt-6 px-4">
          <button 
            onClick={() => setShowRef(!showRef)}
            className="flex items-center justify-center w-full gap-2 text-slate-400 hover:text-slate-200 transition-colors text-sm font-medium"
          >
            <ChevronDown size={16} className={`transition-transform ${showRef ? 'rotate-180' : ''}`} />
            Tài liệu tham khảo và Nguyên lí đánh giá
          </button>
          
          <AnimatePresence>
            {showRef && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 p-4 bg-slate-800/60 rounded-xl border border-slate-700/70 space-y-3 text-xs md:text-sm text-slate-400">
                  <p>1. Bunch, P. M., Altes, T. A., McIlhenny, J., Patrie, J., & Gaskin, C. M. (2017). Skeletal development of the hand and wrist: digital bone age companion-a suitable alternative to the Greulich and Pyle atlas for bone age assessment?. Skeletal radiology, 46(6), 785–793.</p>
                  <p>2. Gilsanz V, Ratib O. Hand bone age a digital atlas of skeletal maturity. New York: Springer; 2011; Second Edition.</p>
                  <p>3. Martin, D. D., Wit, J. M., Hochberg, Z., Sävendahl, L., van Rijn, R. R., Fricke, O., Cameron, N., Caliebe, J., Hertel, T., Kiepe, D., Albertsson-Wikland, K., Thodberg, H. H., Binder, G., & Ranke, M. B. (2011). The use of bone age in clinical practice - part 1. Hormone research in paediatrics, 76(1), 1–9. https://doi.org/10.1159/000329372</p>
                  <p>4. Greulich WW, Pyle SI. Radiographic Atlas of Skeletal Development of the Hand and Wrist, 2nd ed. Stanford, CA: Stanford University Press and London, UK: Oxford University Press, 1959.</p>
                  <p>5. Zhang, Shao-Yan et al. “Automated determination of bone age in a modern chinese population.” ISRN radiology vol. 2013 874570. 25 Feb. 2013, doi:10.5402/2013/874570</p>
                  <p>6. Diméglio, Alain (2005). Accuracy of the Sauvegrain Method in Determining Skeletal Age During Puberty. The Journal of Bone and Joint Surgery (American), 87(8), 1689–. doi:10.2106/JBJS.D.02418</p>

                  <div className="mt-6 space-y-3 text-[11px] md:text-xs text-slate-500 pt-3 border-t border-slate-700/60">
                    <p><strong>Atlas tuổi xương của Gilsanz và Ratib ["rượu mới bình mới"]:</strong> Hình ảnh "lý tưởng hóa" (idealized images) tạo ra bằng kĩ thuật số; Dựa trên quần thể trẻ em người da trắng (Caucasian) khỏe mạnh trong bối cảnh hiện đại (đầu những năm 2000). Các trẻ được lựa chọn đều có chỉ số cân nặng bình thường và các giai đoạn phát triển dậy thì (Tanner stage) hoàn toàn bình thường.</p>
                    <p><strong>Atlas tuổi xương của Gaskin ["bình mới rượu cũ"]:</strong> Chỉnh sửa kỹ thuật số từng phần xương (digitally edited standards); Nhóm tác giả của Gaskin đã lấy dữ liệu từ các phim chụp X-quang kỹ thuật số (CR/DR) chất lượng cao của bệnh nhi thời hiện đại (trước 2011). Với tiêu chí kế thừa trực tiếp hệ thống phân loại của G&P, dữ liệu nền tảng của Gaskin vẫn dựa trên tiêu chuẩn cốt hoá của nghiên cứu Brush Foundation (tiến hành từ 1931-1942 trên gần 1.000 trẻ em da trắng, thuộc tầng lớp trung lưu tại Ohio, Mỹ).</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      )}

      {showConfirmPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl shadow-xl max-w-sm w-full relative">
            <h3 className="text-lg font-semibold text-slate-100 mb-5 text-center">Xác nhận thông tin</h3>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span>Khách hàng:</span>
                <span className="font-semibold text-slate-100">{patientName || '-'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span>Mã KH:</span>
                <span className="font-semibold text-slate-100 tabular-nums">{patientId || '-'}</span>
              </div>
              <div className="flex justify-between px-3 py-2 bg-slate-800/90 border border-slate-700/80 text-slate-100 rounded-lg">
                <span>Giới tính:</span>
                <span className="font-semibold text-teal-300">{gender === 'boy' ? 'Nam' : 'Nữ'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span>Ngày sinh:</span>
                <span className="font-semibold text-slate-100 tabular-nums">{dob || '-'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span>Ngày chụp:</span>
                <span className="font-semibold text-slate-100 tabular-nums">{xrayDate || '-'}</span>
              </div>
              <div className="flex justify-between px-3 py-2 bg-slate-800/90 border border-slate-700/80 text-slate-100 rounded-lg">
                <span>Tuổi lúc chụp (CA):</span>
                <span className="font-semibold text-teal-300 tabular-nums">{realAgeYears} tuổi {realAgeMonths} tháng</span>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowConfirmPopup(false)}
                className="flex-1 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-medium transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  setIsPatientConfirmed(true);
                  setShowConfirmPopup(false);
                  setTimeout(() => {
                    document.getElementById('atlas-target')?.scrollIntoView({ behavior: 'smooth' });
                  }, 200);
                }}
                className="flex-1 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-sm font-semibold transition-colors"
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}

      {showExportConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl shadow-xl max-w-sm sm:max-w-md w-full relative">
            <h3 className="text-lg font-semibold text-slate-100 mb-5 text-center">Xác nhận thao tác</h3>
            {exportAction === 'reset' ? (
              <div className="text-center text-slate-300 text-sm py-3">
                Bạn có chắc chắn muốn reset để tạo ca mới? Toàn bộ dữ liệu hiện tại sẽ bị xóa.
              </div>
            ) : (
              <div className="space-y-3 text-sm text-slate-300">
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span>Khách hàng:</span>
                  <span className="font-semibold text-slate-100 truncate max-w-[200px] text-right">{patientName || '-'}</span>
                </div>
                <div className="flex justify-between px-3 py-2 bg-slate-800/90 border border-slate-700/80 text-slate-100 rounded-lg">
                  <span>Tuổi lúc chụp (CA):</span>
                  <span className="font-semibold text-teal-300 text-right tabular-nums">{realAgeYears} tuổi {realAgeMonths} tháng</span>
                </div>
                <div className="border-b border-slate-800 pb-2 flex flex-col space-y-1">
                  <span className="text-slate-400 text-xs">Kết luận rút gọn:</span>
                  <span className="font-medium text-slate-200 break-words mt-1 leading-relaxed">
                    {(() => {
                      const devZ = getDeviationAndZScore();
                      if (!devZ) return '-';
                      const formattedBoneAge = expertBoneAgeYears !== '' ? `${expertBoneAgeYears} tuổi ${expertBoneAgeMonths || 0} tháng` : '-';
                      const dbacPopulated = dbacBoneAgeYears !== '';
                      const summaryParts: string[] = [`${formattedBoneAge} (Gilsanz & Ratib)`];
                      if (dbacPopulated) {
                        const baDecimal = Number(dbacBoneAgeYears) + Number(dbacBoneAgeMonths || 0) / 12;
                        const bxAge = getBxChina05Age(baDecimal, gender);
                        const bxYears = Math.floor(bxAge);
                        const bxMonths = Math.round((bxAge - bxYears) * 12);
                        const bxFormatted = bxMonths === 12 ? `${bxYears + 1} tuổi 0 tháng` : `${bxYears} tuổi ${bxMonths} tháng`;
                        summaryParts.push(`${dbacBoneAgeYears} tuổi ${dbacBoneAgeMonths || 0} tháng (Gaskin et al)`);
                        if (parsedTxgAi?.baText) {
                          summaryParts.push(`${parsedTxgAi.baText} (TxgIQ DualVision - tham khảo)`);
                        }
                        summaryParts.push(`${bxFormatted} (BX-China05, Zhang et al)`);
                      } else {
                        summaryParts.push('-');
                        if (parsedTxgAi?.baText) {
                          summaryParts.push(`${parsedTxgAi.baText} (TxgIQ DualVision - tham khảo)`);
                        }
                      }
                      const boneAgeSummary = `Áp dụng phương pháp GP với 2 atlas, bác sĩ lâm sàng ghi nhận tuổi xương ước tính: ${summaryParts.join('; ')}.`;
                      return `${boneAgeSummary} ${devZ.shortDeltaText}`;
                    })()}
                  </span>
                </div>
              </div>
            )}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowExportConfirm(false);
                  setExportAction(null);
                }}
                className="flex-1 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-medium transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmExportAction}
                className={`flex-[1.5] px-4 py-2 rounded-lg text-white text-sm font-semibold transition-colors ${
                  exportAction === 'docx' ? 'bg-slate-700 hover:bg-slate-600 border border-slate-600' :
                  exportAction === 'pdf' ? 'bg-teal-700 hover:bg-teal-600' :
                  'bg-rose-700 hover:bg-rose-600'
                }`}
              >
                {exportAction === 'docx' ? 'Xuất Word' :
                 exportAction === 'pdf' ? 'Xuất PDF' :
                 'Xác nhận Làm mới'}
              </button>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {pendingAdminChange && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-zinc-900 border border-white/10 p-6 rounded-2xl max-w-md w-full shadow-2xl"
            >
              <h3 className="text-xl font-bold text-white mb-2">Tạo ca khám mới?</h3>
              <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
                Thay đổi thông tin hành chính (giới tính, họ tên, ...) sẽ <strong className="text-white">làm mới ca khám và xoá kết quả đánh giá hiện tại</strong>. Bạn có chắc chắn muốn tiếp tục?
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={cancelAdminChange}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  Huỷ bỏ
                </button>
                <button
                  onClick={confirmAdminChange}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-900/20"
                >
                  Đồng ý tạo ca mới
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Crop Modal */}
      {unprocessedXrayImage && (
        <div className="fixed inset-0 z-[200] flex flex-col bg-black/90 backdrop-blur-md items-center justify-center p-4">
          <div className="relative w-full h-[50vh] sm:h-[60vh] max-w-4xl max-h-[800px] mb-4">
            <Cropper
              image={unprocessedXrayImage}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspect}
              onCropChange={setCrop}
              onRotationChange={setRotation}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
              onMediaLoaded={(mediaSize) => setOriginalAspect(mediaSize.width / mediaSize.height)}
              transform={`translate(${crop.x}px, ${crop.y}px) rotate(${rotation}deg) scale(${zoom * (flipH ? -1 : 1)}, ${zoom * (flipV ? -1 : 1)})`}
            />
          </div>
          <div className="flex flex-col items-center gap-6 bg-zinc-900 p-6 rounded-2xl border border-white/10 shadow-2xl w-full max-w-md my-4 z-10">
            <h3 className="text-white font-semibold text-lg">Chỉnh sửa phim X-quang</h3>
            <div className="flex flex-col gap-4 w-full">
              <div className="flex items-center gap-4 w-full">
                <span className="text-white/70 text-sm font-medium w-20">Tỷ lệ</span>
                <div className="flex gap-2 flex-1 text-xs">
                  <button onClick={() => setAspect(1)} className={`py-1.5 px-2 flex-1 rounded-lg border transition-colors ${aspect === 1 ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-zinc-800 border-white/10 text-white hover:bg-zinc-700'}`}>1:1</button>
                  <button onClick={() => setAspect(3/4)} className={`py-1.5 px-2 flex-1 rounded-lg border transition-colors ${aspect === 3/4 ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-zinc-800 border-white/10 text-white hover:bg-zinc-700'}`}>3:4</button>
                  <button onClick={() => setAspect(4/3)} className={`py-1.5 px-2 flex-1 rounded-lg border transition-colors ${aspect === 4/3 ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-zinc-800 border-white/10 text-white hover:bg-zinc-700'}`}>4:3</button>
                  <button onClick={() => setAspect(originalAspect)} className={`py-1.5 px-2 flex-1 rounded-lg border transition-colors ${aspect === originalAspect ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-zinc-800 border-white/10 text-white hover:bg-zinc-700'}`}>Gốc</button>
                  <button onClick={() => setAspect(undefined as any)} className={`py-1.5 px-2 flex-1 rounded-lg border transition-colors ${aspect === undefined ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-zinc-800 border-white/10 text-white hover:bg-zinc-700'}`}>Tự do</button>
                </div>
              </div>
              <div className="flex items-center gap-4 w-full">
                <span className="text-white/70 text-sm font-medium w-20">Lật</span>
                <div className="flex gap-2 flex-1">
                  <button onClick={() => setFlipH(!flipH)} className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center gap-2 transition-colors ${flipH ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-zinc-800 border-white/10 text-white hover:bg-zinc-700'}`}>
                    <FlipHorizontal size={18} /> Lật ngang
                  </button>
                  <button onClick={() => setFlipV(!flipV)} className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center gap-2 transition-colors ${flipV ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-zinc-800 border-white/10 text-white hover:bg-zinc-700'}`}>
                    <FlipVertical size={18} /> Lật dọc
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-4 w-full">
                <span className="text-white/70 text-sm font-medium w-20">Xoay</span>
                <input
                  type="range"
                  value={rotation}
                  min={0}
                  max={360}
                  step={1}
                  aria-label="Xoay"
                  onChange={(e) => setRotation(Number(e.target.value))}
                  className="flex-1 accent-emerald-500"
                />
                <span className="text-white/50 text-xs w-8 text-right">{rotation}°</span>
              </div>
              <div className="flex items-center gap-4 w-full">
                <span className="text-white/70 text-sm font-medium w-20">Thu/phóng</span>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={4}
                  step={0.1}
                  aria-label="Thu/phóng"
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="flex-1 accent-emerald-500"
                />
                <span className="text-white/50 text-xs w-8 text-right">{zoom.toFixed(1)}x</span>
              </div>
            </div>
            <div className="flex gap-4 w-full mt-2">
              <button
                onClick={handleCancelCrop}
                className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-medium transition-colors border border-white/5"
              >
                Hủy
              </button>
              <button
                onClick={handleApplyCrop}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <Check size={18} />
                Lưu & Áp dụng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800 py-7 pb-14 mt-12 bg-slate-950/40">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center text-center gap-3">
          <a
            href="https://zcore.io.vn"
            target="_blank"
            rel="noopener noreferrer"
            title="Truy cập zCore.io.vn"
            className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-lg bg-white/95 hover:bg-white border border-slate-200/80 shadow-sm transition-all hover:scale-[1.02]"
          >
            <ZCoreWordmark className="text-xl sm:text-2xl" />
          </a>
          <div className="text-slate-500 text-xs font-medium tracking-wide">
            <p>
              Bản quyền ý tưởng và kĩ thuật thuộc về{' '}
              <a href="https://tamanhhospital.vn/chuyen-gia/do-tien-son/" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition-colors">BS. Đỗ Tiến Sơn</a>
            </p>
          </div>
        </div>
      </footer>
      <div className="fixed bottom-11 right-4 sm:bottom-12 sm:right-5 z-40 w-11 h-11 sm:w-12 sm:h-12 group [contain:layout_style]">
        {/* Lightweight GPU-only PCB Circuit Traces (no SVG blur filter, no stroke-dashoffset repaint) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 180"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[176px] h-[176px] sm:w-[192px] sm:h-[192px] overflow-visible select-none"
        >
          {/* Base dim etched traces (static) */}
          <g fill="none" stroke="#14b8a6" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.22">
            <path d="M 74 74 L 54 54 L 30 54" />
            <path d="M 80 68 L 68 56 L 68 32 L 54 18" />
            <path d="M 90 66 L 90 42 L 100 32 L 100 18" />
            <path d="M 66 90 L 42 90 L 30 78 L 16 78" />
            <path d="M 69 101 L 52 101 L 40 113 L 26 113" />
            <path d="M 106 74 L 116 64 L 116 46" />
            <path d="M 114 90 L 122 90 L 127 85" />
            <path d="M 82 112 L 74 120 L 58 120" />
          </g>

          {/* Wave Stage 1: Inner segments near IQ icon (opacity-only GPU layer) */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round" className="ai-circuit-wave [animation-delay:0s]">
            <g stroke="#2dd4bf" strokeWidth="4" opacity="0.22">
              <path d="M 74 74 L 54 54" />
              <path d="M 80 68 L 68 56 L 68 42" />
              <path d="M 90 66 L 90 42" />
              <path d="M 66 90 L 42 90" />
              <path d="M 69 101 L 52 101" />
              <path d="M 106 74 L 116 64" />
              <path d="M 114 90 L 122 90" />
              <path d="M 82 112 L 74 120" />
            </g>
            <g stroke="#5eead4" strokeWidth="1.7">
              <path d="M 74 74 L 54 54" />
              <path d="M 80 68 L 68 56 L 68 42" />
              <path d="M 90 66 L 90 42" />
              <path d="M 66 90 L 42 90" />
              <path d="M 69 101 L 52 101" />
              <path d="M 106 74 L 116 64" />
              <path d="M 114 90 L 122 90" />
              <path d="M 82 112 L 74 120" />
            </g>
          </g>

          {/* Wave Stage 2: Outer trace branches (opacity-only GPU layer) */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round" className="ai-circuit-wave [animation-delay:0.35s]">
            <g stroke="#2dd4bf" strokeWidth="4" opacity="0.22">
              <path d="M 54 54 L 30 54" />
              <path d="M 68 42 L 68 32 L 54 18" />
              <path d="M 90 42 L 100 32 L 100 18" />
              <path d="M 42 90 L 30 78 L 16 78" />
              <path d="M 52 101 L 40 113 L 26 113" />
              <path d="M 116 64 L 116 46" />
              <path d="M 122 90 L 127 85" />
              <path d="M 74 120 L 58 120" />
            </g>
            <g stroke="#5eead4" strokeWidth="1.7">
              <path d="M 54 54 L 30 54" />
              <path d="M 68 42 L 68 32 L 54 18" />
              <path d="M 90 42 L 100 32 L 100 18" />
              <path d="M 42 90 L 30 78 L 16 78" />
              <path d="M 52 101 L 40 113 L 26 113" />
              <path d="M 116 64 L 116 46" />
              <path d="M 122 90 L 127 85" />
              <path d="M 74 120 L 58 120" />
            </g>
          </g>

          {/* Wave Stage 3: Endpoint solder pads lighting up (opacity-only GPU layer) */}
          <g className="ai-circuit-wave [animation-delay:0.65s]">
            <g fill="#2dd4bf" opacity="0.28">
              <circle cx="30" cy="54" r="5" />
              <circle cx="54" cy="18" r="4.8" />
              <circle cx="100" cy="18" r="4.8" />
              <circle cx="16" cy="78" r="5" />
              <circle cx="26" cy="113" r="4.6" />
              <circle cx="116" cy="46" r="4.5" />
              <circle cx="127" cy="85" r="4.4" />
              <circle cx="58" cy="120" r="4.5" />
            </g>
            <g fill="#0f766e" stroke="#5eead4" strokeWidth="1.4">
              <circle cx="30" cy="54" r="2.6" />
              <circle cx="54" cy="18" r="2.5" />
              <circle cx="100" cy="18" r="2.5" />
              <circle cx="16" cy="78" r="2.6" />
              <circle cx="26" cy="113" r="2.4" />
              <circle cx="116" cy="46" r="2.3" />
              <circle cx="127" cy="85" r="2.2" />
              <circle cx="58" cy="120" r="2.3" />
            </g>
          </g>
        </svg>

        {/* Radiating halo ring */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border border-teal-400/70 ai-core-ring-anim"
        />

        {/* Core IQ floating button */}
        <a
          href="https://txgcalc.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          title="Mở TxgIQ DualVision (txgcalc.vercel.app)"
          aria-label="Mở TxgIQ DualVision tại txgcalc.vercel.app"
          className="relative z-10 w-full h-full rounded-full bg-teal-700 hover:bg-teal-600 text-white font-extrabold text-sm sm:text-base tracking-tight shadow-[0_0_16px_rgba(20,184,166,0.4)] hover:shadow-[0_0_22px_rgba(45,212,191,0.65)] border border-teal-400/60 flex items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          IQ
        </a>
      </div>
      {/* Global Non-Blocking Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            role="status"
            aria-live="polite"
            className={`fixed bottom-12 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 rounded-lg border shadow-xl text-xs sm:text-sm font-medium flex items-center gap-2 whitespace-nowrap max-w-[92vw] ${
              toast.tone === 'error'
                ? 'bg-rose-950/95 border-rose-700/80 text-rose-100'
                : toast.tone === 'info'
                ? 'bg-slate-800/95 border-slate-600/80 text-slate-100'
                : 'bg-teal-950/95 border-teal-700/80 text-teal-100'
            }`}
          >
            {toast.tone === 'error' ? <X size={15} className="text-rose-400 shrink-0" /> : <Check size={15} className="text-teal-400 shrink-0" />}
            <span className="truncate">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-950/95 border-t border-slate-800 text-slate-400 text-[10px] sm:text-xs font-medium py-1.5 px-4 overflow-hidden flex items-center w-full">
        <div className="animate-marquee-mobile sm:w-full sm:text-center w-full tracking-wide">
          KẾT QUẢ DO BÁC SĨ PHÂN TÍCH THỦ CÔNG - KHÔNG PHẢI SẢN PHẨM CỦA TRÍ TUỆ NHÂN TẠO (AI)
        </div>
      </div>
    </div>
  );
}