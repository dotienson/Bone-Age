// Polyfills for Safari / WebKit builds lacking ES2024+ helpers required by pdfjs-dist v5
const PromiseCtor = Promise as PromiseConstructor & {
  withResolvers?: <T>() => {
    promise: Promise<T>;
    resolve: (value: T | PromiseLike<T>) => void;
    reject: (reason?: unknown) => void;
  };
};

if (typeof PromiseCtor.withResolvers !== 'function') {
  PromiseCtor.withResolvers = function withResolvers<T>() {
    let resolve!: (value: T | PromiseLike<T>) => void;
    let reject!: (reason?: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  };
}

const UrlCtor = URL as typeof URL & {
  parse?: (url: string | URL, base?: string | URL) => URL | null;
};

if (typeof UrlCtor.parse !== 'function') {
  UrlCtor.parse = function parse(url: string | URL, base?: string | URL): URL | null {
    try {
      return base !== undefined ? new URL(String(url), String(base)) : new URL(String(url));
    } catch {
      return null;
    }
  };
}
