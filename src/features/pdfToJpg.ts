import type { DownloadEntry, OperationResult, ResourceLimits } from '../types';
import { validatePdf } from '../services/fileValidation';
import { ProcessingScope } from '../services/processingScope';
import { localDownloadService } from '../services/download';
import { pdfJsRenderEngine } from '../engines/pdfJsRenderEngine';
import { planPdfToJpgPages } from '../workers/pdfToJpgClient';

export interface PdfToJpgOptions { readonly pages?: readonly number[]; readonly dpi?: number; readonly zip?: boolean; readonly filename?: string; readonly signal?: AbortSignal; readonly onProgress?: (completed: number, total: number) => void; }
export interface PdfToJpgResult { readonly entries: readonly DownloadEntry[]; readonly zip?: OperationResult; readonly pageCount: number; }

export function validatePdfToJpgDpi(dpi: number): void { if (!Number.isFinite(dpi) || dpi < 36 || dpi > 300) throw new Error('La resolución debe estar entre 36 y 300 DPI.'); }
export function validatePdfToJpgPages(pages: readonly number[], count: number): void { if (!pages.length || new Set(pages).size !== pages.length || pages.some((p) => !Number.isInteger(p) || p < 0 || p >= count)) throw new Error('Selecciona páginas válidas.'); }

function validatePages(pages: readonly number[], count: number) { validatePdfToJpgPages(pages, count); }
function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('No se pudo codificar la página como JPG.')), 'image/jpeg', 0.92));
}

/** Renders selected PDF pages locally, enforcing the configured pixel budget per page. */
export async function pdfToJpg(file: File, options: PdfToJpgOptions = {}, limits: ResourceLimits = { maxFileBytes: 50 * 1024 * 1024, maxPages: 500, maxPixels: 25_000_000, maxRenderScale: 3, maxConcurrentRenders: 2, operationTimeoutMs: 120_000 }): Promise<PdfToJpgResult> {
  const validated = await validatePdf(file, limits);
  const input = new Uint8Array(await file.arrayBuffer());
  const scope = new ProcessingScope();
  try {
    const document = await pdfJsRenderEngine.load(input, scope);
    if (document.pageCount > limits.maxPages) throw new Error('El PDF supera el límite de páginas.');
    const pages = options.pages ?? Array.from({ length: document.pageCount }, (_, i) => i);
    validatePages(pages, document.pageCount);
    const plannedPages = await planPdfToJpgPages({ pages, pageCount: document.pageCount, maxPages: limits.maxPages }, scope, { signal: options.signal, onProgress: (progress) => options.onProgress?.(progress.completed, progress.total) });
    const requestedDpi = options.dpi ?? 150;
    validatePdfToJpgDpi(requestedDpi);
    const scale = Math.min(requestedDpi / 72, limits.maxRenderScale);
    const entries: DownloadEntry[] = [];
    const stem = (options.filename ?? validated.file.name).replace(/\.pdf$/i, '') || 'documento';
    for (const page of plannedPages) {
      const canvas = await pdfJsRenderEngine.renderPage(document, page + 1, { scale, maxPixels: limits.maxPixels }, scope);
      if (!(canvas instanceof HTMLCanvasElement)) throw new Error('El navegador no permite exportar esta página.');
      const blob = await canvasBlob(canvas);
      entries.push({ blob, filename: `${stem}-${page + 1}.jpg`, mimeType: 'image/jpeg' });
    }
    const zip = options.zip && entries.length > 1 ? await localDownloadService.zip(entries, `${stem}-jpg.zip`, scope) : undefined;
    return { entries, zip, pageCount: document.pageCount };
  } finally { await scope.cleanup(); }
}
