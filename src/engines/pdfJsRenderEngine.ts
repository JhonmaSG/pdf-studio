import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist/types/src/display/api';
import type { PdfDocumentHandle, PdfRenderEngine, RenderOptions } from '../types/engines';
import { ProcessingScope } from '../services/processingScope';

let pdfJsPromise: Promise<typeof import('pdfjs-dist')> | undefined;

/** Lazy-loads the browser PDF.js bundle and its locally bundled worker. */
export async function loadPdfJs(): Promise<typeof import('pdfjs-dist')> {
  if (!pdfJsPromise) {
    pdfJsPromise = import('pdfjs-dist').then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
      return pdfjs;
    });
  }
  return pdfJsPromise;
}

class PdfJsDocumentHandle implements PdfDocumentHandle {
  readonly pageCount: number;
  constructor(private readonly document: PDFDocumentProxy) {
    this.pageCount = document.numPages;
  }
  destroy(): Promise<void> { return this.document.destroy(); }
  getPage(page: number): Promise<PDFPageProxy> { return this.document.getPage(page); }
}

export class PdfJsRenderAdapter implements PdfRenderEngine {
  async load(input: Uint8Array, scope: ProcessingScope): Promise<PdfDocumentHandle> {
    if (scope.isDisposed) throw new Error('ProcessingScope has already been cleaned up');
    const pdfjs = await loadPdfJs();
    const loadingTask = pdfjs.getDocument({ data: input });
    scope.onCleanup(() => loadingTask.destroy());
    const document = await loadingTask.promise;
    const handle = new PdfJsDocumentHandle(document);
    scope.onCleanup(() => handle.destroy());
    return handle;
  }

  async renderPage(document: PdfDocumentHandle, page: number, options: RenderOptions, scope: ProcessingScope): Promise<HTMLCanvasElement> {
    if (scope.isDisposed) throw new Error('ProcessingScope has already been cleaned up');
    const handle = document as PdfJsDocumentHandle;
    const pdfPage = await handle.getPage(page);
    const viewport = pdfPage.getViewport({ scale: options.scale });
    if (viewport.width * viewport.height > options.maxPixels) throw new Error('PDF page exceeds the configured pixel limit');
    const canvas = scope.trackCanvas(documentCanvas(viewport.width, viewport.height));
    await pdfPage.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise;
    return canvas;
  }
}

function documentCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  return canvas;
}

export const pdfJsRenderEngine = new PdfJsRenderAdapter();
