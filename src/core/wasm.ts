import { initWasm, type WalletCore } from '@trustwallet/wallet-core';

const WASM_CDN_URL =
  'https://cdn.jsdelivr.net/npm/@trustwallet/wallet-core@4.6.0/dist/lib/wallet-core.wasm';
const IDB_NAME = 'wallet-core-cache';
const IDB_STORE = 'wasm';
const IDB_KEY = 'wallet-core-4.6.0';

let instance: WalletCore | null = null;
let initPromise: Promise<WalletCore> | null = null;

export type WasmLoadProgress = {
  stage: 'checking-cache' | 'downloading' | 'compiling' | 'ready';
  percent: number;
};

type ProgressCallback = (progress: WasmLoadProgress) => void;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(IDB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getCachedWasm(): Promise<ArrayBuffer | null> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function cacheWasm(buffer: ArrayBuffer): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(buffer, IDB_KEY);
  } catch {
    // best-effort
  }
}

async function downloadWasm(onProgress?: ProgressCallback): Promise<ArrayBuffer> {
  const response = await fetch(WASM_CDN_URL);
  if (!response.ok) throw new Error(`Failed to download WASM: ${response.status}`);

  const contentLength = Number(response.headers.get('content-length') || 0);
  if (!contentLength || !response.body) {
    return response.arrayBuffer();
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    onProgress?.({
      stage: 'downloading',
      percent: Math.round((received / contentLength) * 85) + 5,
    });
  }

  const buffer = new ArrayBuffer(received);
  const view = new Uint8Array(buffer);
  let offset = 0;
  for (const chunk of chunks) {
    view.set(chunk, offset);
    offset += chunk.length;
  }
  return buffer;
}

async function loadWasmBinary(onProgress?: ProgressCallback): Promise<ArrayBuffer> {
  onProgress?.({ stage: 'checking-cache', percent: 0 });

  const cached = await getCachedWasm();
  if (cached) {
    onProgress?.({ stage: 'compiling', percent: 90 });
    return cached;
  }

  onProgress?.({ stage: 'downloading', percent: 5 });
  const buffer = await downloadWasm(onProgress);
  await cacheWasm(buffer);
  onProgress?.({ stage: 'compiling', percent: 90 });
  return buffer;
}

export async function getWalletCore(onProgress?: ProgressCallback): Promise<WalletCore> {
  if (instance) {
    onProgress?.({ stage: 'ready', percent: 100 });
    return instance;
  }

  if (!initPromise) {
    initPromise = (async () => {
      try {
        const wasmBinary = await loadWasmBinary(onProgress);

        // The emscripten module doesn't accept wasmBinary/locateFile config.
        // Intercept fetch so it returns our cached binary when the module
        // requests wallet-core.wasm.
        const originalFetch = globalThis.fetch.bind(globalThis);
        let served = false;
        globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
          if (!served) {
            const url =
              typeof input === 'string'
                ? input
                : input instanceof URL
                  ? input.href
                  : input.url;
            if (url.endsWith('wallet-core.wasm')) {
              served = true;
              globalThis.fetch = originalFetch;
              return new Response(wasmBinary, {
                status: 200,
                headers: { 'Content-Type': 'application/wasm' },
              });
            }
          }
          return originalFetch(input, init);
        }) as typeof fetch;

        onProgress?.({ stage: 'compiling', percent: 92 });
        const core = await initWasm();
        globalThis.fetch = originalFetch;

        onProgress?.({ stage: 'ready', percent: 100 });
        instance = core;
        return core;
      } catch (err) {
        initPromise = null;
        throw err;
      }
    })();
  }

  return initPromise;
}
