import { loadPdfLib } from '../engines/pdfLib';
import type { OperationResult, ResourceLimits } from '../types';
import { validateImage } from '../services/fileValidation';
import { ProcessingScope } from '../services/processingScope';
import { normalizeDownloadFilename } from '../services/download';
import { canvasToJpeg, createCanvas, decodeJpeg } from '../engines/canvasEngine';
export type ImageOrientation = 'portrait' | 'landscape' | 'auto';
export type ImageFit = 'contain' | 'cover' | 'stretch';
export interface JpgToPdfOptions { readonly orientation?: ImageOrientation; readonly margin?: number; readonly fit?: ImageFit; readonly quality?: number; readonly filename?: string; }
const limits: ResourceLimits = { maxFileBytes: 50 * 1024 * 1024, maxPages: 500, maxPixels: 25_000_000, maxRenderScale: 3, maxConcurrentRenders: 2, operationTimeoutMs: 120_000 };
const A4 = { width: 595.28, height: 841.89 };
const bounded = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export async function jpgToPdf(files: readonly File[], options: JpgToPdfOptions = {}, resourceLimits: ResourceLimits = limits): Promise<OperationResult> {
  if (!files.length) throw new Error('Selecciona al menos una imagen JPG.');
  const validated = await Promise.all(files.map((file) => validateImage(file, resourceLimits)));
  const first = validated[0];
  if (!first) throw new Error('No se pudo leer una imagen JPG.');
  const margin = bounded(options.margin ?? 24, 0, 200), quality = bounded(options.quality ?? .92, .1, 1), fit = options.fit ?? 'contain';
  const { PDFDocument } = await loadPdfLib();
  const document = await PDFDocument.create(), scope = new ProcessingScope();
  try { for (let index = 0; index < validated.length; index += 1) { const current = validated[index]; if (!current) throw new Error('No se pudo leer una imagen JPG.'); const decoded = await decodeJpeg(current.file, scope); try {
    const landscape = options.orientation === 'landscape' || (options.orientation !== 'portrait' && decoded.width > decoded.height), pageWidth = landscape ? A4.height : A4.width, pageHeight = landscape ? A4.width : A4.height;
    const cw = Math.max(1, pageWidth - margin * 2), ch = Math.max(1, pageHeight - margin * 2), ratio = decoded.width / decoded.height, box = cw / ch; let width = cw, height = ch;
    if (fit === 'contain') { if (ratio > box) height = width / ratio; else width = height * ratio; } else if (fit === 'cover') { if (ratio > box) width = height * ratio; else height = width / ratio; }
    const canvas = createCanvas(Math.ceil(width), Math.ceil(height), scope), context = canvas.getContext('2d'); if (!context) throw new Error('No se pudo crear el contexto Canvas.'); context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height); decoded.draw(context);
    const encoded = await canvasToJpeg(canvas, quality), embedded = await document.embedJpg(new Uint8Array(await encoded.arrayBuffer())), page = document.addPage([pageWidth, pageHeight]); page.drawImage(embedded, { x: margin + (cw - width) / 2, y: margin + (ch - height) / 2, width, height });
  } finally { decoded.close(); } }
    const bytes = await document.save(), stem = (options.filename ?? first.file.name).replace(/\.jpe?g$/i, '') || 'documento';
    return { kind: 'pdf', blob: new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }), filename: normalizeDownloadFilename(`${stem}.pdf`), mimeType: 'application/pdf' };
  } finally { await scope.cleanup(); }
}
