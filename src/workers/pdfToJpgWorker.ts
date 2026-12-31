export interface PdfToJpgWorkerRequest {
  readonly type: 'pdf-to-jpg-plan';
  readonly pages: readonly number[];
  readonly pageCount: number;
  readonly maxPages: number;
}

export interface PdfToJpgWorkerProgress { readonly type: 'progress'; readonly completed: number; readonly total: number; }
export interface PdfToJpgWorkerResult { readonly type: 'result'; readonly pages: readonly number[]; }
export interface PdfToJpgWorkerError { readonly type: 'error'; readonly message: string; }
export interface PdfToJpgWorkerCancel { readonly type: 'cancelled'; }
export type PdfToJpgWorkerResponse = PdfToJpgWorkerProgress | PdfToJpgWorkerResult | PdfToJpgWorkerError | PdfToJpgWorkerCancel;

let cancelled = false;
self.onmessage = (event: MessageEvent<PdfToJpgWorkerRequest | { readonly type: 'cancel' }>) => {
  if (event.data.type === 'cancel') { cancelled = true; return; }
  cancelled = false;
  const request = event.data;
  if (request.type !== 'pdf-to-jpg-plan') return;
  try {
    if (!Number.isInteger(request.pageCount) || request.pageCount < 1 || request.pageCount > request.maxPages) throw new Error('El PDF supera el límite de páginas.');
    if (!request.pages.length || request.pages.some((page) => !Number.isInteger(page) || page < 0 || page >= request.pageCount) || new Set(request.pages).size !== request.pages.length) throw new Error('Selecciona páginas válidas.');
    const pages = [...request.pages];
    const send = (message: PdfToJpgWorkerResponse) => self.postMessage(message);
    const step = (index: number) => {
      if (cancelled) { send({ type: 'cancelled' }); return; }
      if (index >= pages.length) { send({ type: 'result', pages }); return; }
      send({ type: 'progress', completed: index, total: pages.length });
      setTimeout(() => step(index + 1), 0);
    };
    step(0);
  } catch (error) { self.postMessage({ type: 'error', message: error instanceof Error ? error.message : 'Error del worker.' } satisfies PdfToJpgWorkerError); }
};
