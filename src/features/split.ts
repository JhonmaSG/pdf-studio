import { loadPdfLib } from '../engines/pdfLib';
import type { DownloadEntry, OperationResult, PageRange, ResourceLimits } from '../types';
import { validatePdf } from '../services/fileValidation';
import { ProcessingScope } from '../services/processingScope';
import { localDownloadService } from '../services/download';
import { pdfLibEngine } from '../engines/pdfLibEngine';

export interface SplitOptions {
  readonly pages?: readonly number[];
  readonly ranges?: readonly PageRange[];
  readonly zip?: boolean;
  readonly filename?: string;
}

export interface SplitResult {
  readonly entries: readonly DownloadEntry[];
  readonly zip?: OperationResult;
  readonly pageCount: number;
}

const defaultLimits: ResourceLimits = { maxFileBytes: 50 * 1024 * 1024, maxPages: 500, maxPixels: 16_000_000, maxRenderScale: 3, maxConcurrentRenders: 2, operationTimeoutMs: 120_000 };

function validatePages(pages: readonly number[], pageCount: number): void {
  const unique = new Set(pages);
  if (unique.size !== pages.length || pages.some((page) => !Number.isInteger(page) || page < 0 || page >= pageCount)) throw new Error('La selección de páginas no es válida.');
}
function validateRanges(ranges: readonly PageRange[], pageCount: number): void {
  if (ranges.some((range) => !Number.isInteger(range.start) || !Number.isInteger(range.end) || range.start < 0 || range.end < range.start || range.end >= pageCount)) throw new Error('Uno de los rangos no es válido.');
}

/** Splits one PDF locally into page or range PDFs and optionally a local ZIP. */
export async function splitPdf(file: File, options: SplitOptions = {}, limits: ResourceLimits = defaultLimits): Promise<SplitResult> {
  const validated = await validatePdf(file, limits);
  const input = new Uint8Array(await file.arrayBuffer());
  const { PDFDocument } = await loadPdfLib();
  const source = await PDFDocument.load(input);
  const pageCount = source.getPageCount();
  if (pageCount > limits.maxPages) throw new Error('El PDF supera el límite de páginas.');
  const pages = options.pages ?? (options.ranges?.length ? [] : Array.from({ length: pageCount }, (_, index) => index));
  const ranges = options.ranges ?? [];
  validatePages(pages, pageCount); validateRanges(ranges, pageCount);
  const scope = new ProcessingScope();
  try {
    const requested = [...pages.map((page) => ({ start: page, end: page })), ...ranges];
    const outputs = await pdfLibEngine.extract(input, requested, scope);
    const stem = (options.filename ?? validated.file.name).replace(/\.pdf$/i, '') || 'documento';
    const entries = outputs.map((bytes, index) => ({ blob: new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }), filename: `${stem}-${index + 1}.pdf`, mimeType: 'application/pdf' }));
    const zip = options.zip && entries.length > 1 ? await localDownloadService.zip(entries, `${stem}-split.zip`, scope) : undefined;
    return { entries, zip, pageCount };
  } finally { await scope.cleanup(); }
}
