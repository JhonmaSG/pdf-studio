import type { ProcessingScope } from '../services/processingScope';
import type { PdfToJpgWorkerRequest, PdfToJpgWorkerResponse } from './pdfToJpgWorker';

export interface WorkerProgress { readonly completed: number; readonly total: number; }
export interface PdfToJpgWorkerOptions { readonly signal?: AbortSignal; readonly onProgress?: (progress: WorkerProgress) => void; readonly workerFactory?: () => Worker; }

export function planPdfToJpgPages(request: Omit<PdfToJpgWorkerRequest, 'type'>, scope: ProcessingScope, options: PdfToJpgWorkerOptions = {}): Promise<readonly number[]> {
  if (options.signal?.aborted) return Promise.reject(new DOMException('La operación fue cancelada.', 'AbortError'));
  const workerConstructor = globalThis.Worker;
  const createWorker = options.workerFactory ?? (typeof workerConstructor === 'function'
    ? () => new workerConstructor(new URL('./pdfToJpgWorker.ts', import.meta.url), { type: 'module' })
    : undefined);
  if (!createWorker) {
    options.onProgress?.({ completed: 0, total: request.pages.length });
    return Promise.resolve([...request.pages]);
  }
  const worker = scope.trackWorker(createWorker());
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (callback: () => void) => { if (!settled) { settled = true; options.signal?.removeEventListener('abort', cancel); callback(); } };
    const cancel = () => { worker.postMessage({ type: 'cancel' }); worker.terminate(); finish(() => reject(new DOMException('La operación fue cancelada.', 'AbortError'))); };
    worker.onmessage = (event: MessageEvent<PdfToJpgWorkerResponse>) => {
      const message = event.data;
      if (message.type === 'progress') options.onProgress?.({ completed: message.completed, total: message.total });
      else if (message.type === 'result') finish(() => resolve(message.pages));
      else if (message.type === 'cancelled') finish(() => reject(new DOMException('La operación fue cancelada.', 'AbortError')));
      else finish(() => reject(new Error(message.message)));
    };
    worker.onerror = () => finish(() => reject(new Error('El worker de PDF no pudo completar la operación.')));
    options.signal?.addEventListener('abort', cancel, { once: true });
    worker.postMessage({ type: 'pdf-to-jpg-plan', ...request });
  });
}
