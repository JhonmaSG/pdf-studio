import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { jpgToPdf } from '../src/features/jpgToPdf';
import { pdfToJpg } from '../src/features/pdfToJpg';
import { pdfJsRenderEngine } from '../src/engines/pdfJsRenderEngine';
import { validatePdf, FileValidationError } from '../src/services/fileValidation';
import { ProcessingScope } from '../src/services/processingScope';
import { withResourceLimits } from '../src/config/limits';
import { singlePagePdfFixture, multiPagePdfFixture, smallJpgFixture } from './fixtures/document-fixtures';

const originalBitmap = globalThis.createImageBitmap;
const originalCreateElement = document.createElement.bind(document);
const originalToBlob = HTMLCanvasElement.prototype.toBlob;
const originalBlobArrayBuffer = Blob.prototype.arrayBuffer;
if (!originalBlobArrayBuffer) Object.defineProperty(Blob.prototype, 'arrayBuffer', { configurable: true, value: function(this: Blob) { return new Promise<ArrayBuffer>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result as ArrayBuffer); reader.onerror = () => reject(reader.error); reader.readAsArrayBuffer(this); }); } });

function file(bytes: Uint8Array, name: string, type: string): File {
  const result = new File([bytes.buffer as ArrayBuffer], name, { type });
  Object.defineProperty(result, 'arrayBuffer', { value: async () => bytes });
  Object.defineProperty(result, 'slice', { value: (start?: number, end?: number) => ({ arrayBuffer: async () => bytes.slice(start, end) }) });
  return result;
}

function instrumentCanvas() {
  const canvases: HTMLCanvasElement[] = [];
  const createCanvas = (width: number, height: number) => {
    const canvas = originalCreateElement('canvas');
    Object.defineProperty(canvas, 'getContext', { value: () => ({
      canvas, fillStyle: '', fillRect: vi.fn(), drawImage: vi.fn(),
    }) });
    Object.defineProperty(canvas, 'toBlob', { value: (callback: BlobCallback) => callback(new Blob([smallJpgFixture.bytes.buffer as ArrayBuffer], { type: 'image/jpeg' })) });
    canvas.width = width; canvas.height = height;
    canvases.push(canvas);
    return canvas;
  };
  vi.spyOn(document, 'createElement').mockImplementation(((tag: string) => tag === 'canvas' ? createCanvas(1, 1) : originalCreateElement(tag)) as typeof document.createElement);
  return canvases;
}

function installBitmap(width: number, height: number) {
  globalThis.createImageBitmap = vi.fn(async () => ({ width, height, close: vi.fn() })) as typeof createImageBitmap;
}

afterEach(() => {
  vi.restoreAllMocks();
  if (originalBitmap) globalThis.createImageBitmap = originalBitmap;
  else delete (globalThis as { createImageBitmap?: typeof createImageBitmap }).createImageBitmap;
  HTMLCanvasElement.prototype.toBlob = originalToBlob;
});

describe('image conversion integration', () => {
  it('converts oriented JPGs in order, preserves a reopenable PDF, and releases canvases', async () => {
    const canvases = instrumentCanvas();
    installBitmap(1200, 600);
    const result = await jpgToPdf([
      file(smallJpgFixture.bytes, 'landscape.jpg', 'image/jpeg'),
      file(smallJpgFixture.bytes, 'blank-page.jpg', 'image/jpeg'),
    ], { orientation: 'auto', filename: 'oriented' });
    const reopened = await PDFDocument.load(await result.blob.arrayBuffer());
    expect(reopened.getPageCount()).toBe(2);
    expect(reopened.getPage(0).getWidth()).toBeGreaterThan(reopened.getPage(0).getHeight());
    expect(canvases).toHaveLength(2);
    expect(canvases.every((canvas) => canvas.width === 0 && canvas.height === 0)).toBe(true);
  });

  it('rejects PDF input that exceeds the configured byte limit before rendering', async () => {
    const oversized = file(singlePagePdfFixture.bytes, 'large.pdf', 'application/pdf');
    await expect(validatePdf(oversized, withResourceLimits({ maxFileBytes: oversized.size - 1 })))
      .rejects.toMatchObject({ code: 'too-large' } satisfies Partial<FileValidationError>);
  });

  it('rejects PDF-to-JPG when the loaded document exceeds the page limit', async () => {
    vi.spyOn(pdfJsRenderEngine, 'load').mockResolvedValue({ pageCount: 3, destroy: async () => undefined });
    await expect(pdfToJpg(file(multiPagePdfFixture.bytes, 'multi.pdf', 'application/pdf'), {}, withResourceLimits({ maxPages: 2 })))
      .rejects.toThrow('límite de páginas');
  });

  it('clamps excessive DPI to the configured render scale and forwards the pixel budget', async () => {
    const renderOptions: Array<{ scale: number; maxPixels: number }> = [];
    instrumentCanvas();
    vi.spyOn(pdfJsRenderEngine, 'load').mockResolvedValue({ pageCount: 1, destroy: async () => undefined });
    vi.spyOn(pdfJsRenderEngine, 'renderPage').mockImplementation(async (_document, _page, options, scope) => {
      renderOptions.push(options);
      const canvas = document.createElement('canvas');
      canvas.width = 10; canvas.height = 10;
      return scope.trackCanvas(canvas);
    });
    await pdfToJpg(file(singlePagePdfFixture.bytes, 'single.pdf', 'application/pdf'), { dpi: 300 }, withResourceLimits({ maxRenderScale: 1.25, maxPixels: 1234 }));
    expect(renderOptions).toEqual([{ scale: 1.25, maxPixels: 1234 }]);
  });

  it('cleans canvases and document resources when PDF-to-JPG rendering fails', async () => {
    const canvas = originalCreateElement('canvas');
    canvas.width = 640; canvas.height = 480;
    const destroy = vi.fn(async () => undefined);
    vi.spyOn(pdfJsRenderEngine, 'load').mockResolvedValue({ pageCount: 1, destroy });
    vi.spyOn(pdfJsRenderEngine, 'renderPage').mockImplementation(async (_document, _page, _options, scope) => {
      scope.trackCanvas(canvas);
      throw new Error('La página excede el límite de píxeles configurado.');
    });
    await expect(pdfToJpg(file(singlePagePdfFixture.bytes, 'single.pdf', 'application/pdf')))
      .rejects.toThrow('límite de píxeles');
    expect(canvas.width).toBe(0);
    expect(canvas.height).toBe(0);
  });

  it('releases tracked resources exactly once after success and failure', async () => {
    const scope = new ProcessingScope();
    const canvas = originalCreateElement('canvas');
    canvas.width = 12; canvas.height = 8;
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    scope.trackCanvas(canvas);
    scope.trackObjectUrl('blob:controlled');
    scope.onCleanup(vi.fn());
    const first = await scope.cleanup();
    const second = await scope.cleanup();
    expect(first).toMatchObject({ canvases: 1, objectUrls: 1, callbacks: 1 });
    expect(second).toEqual(first);
    expect(revoke).toHaveBeenCalledOnce();
    expect(canvas.width).toBe(0);
    expect(canvas.height).toBe(0);
  });

  it('converts a multipage PDF to reopenable JPG entries and a local ZIP', async () => {
    const canvases = instrumentCanvas();
    const revoked: string[] = [];
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation((url) => revoked.push(url));
    const originalLoad = pdfJsRenderEngine.load;
    const originalRender = pdfJsRenderEngine.renderPage;
    vi.spyOn(pdfJsRenderEngine, 'load').mockResolvedValue({ pageCount: 3, destroy: async () => undefined });
    vi.spyOn(pdfJsRenderEngine, 'renderPage').mockImplementation(async (_document, page, _options, scope) => {
      const canvas = originalCreateElement('canvas');
      Object.defineProperty(canvas, 'getContext', { value: () => ({ canvas }) });
      canvas.width = 100 + page; canvas.height = 100;
      const tracked = scope.trackCanvas(canvas);
      Object.defineProperty(tracked, 'toBlob', { value: (callback: BlobCallback) => callback(new Blob([smallJpgFixture.bytes.buffer as ArrayBuffer], { type: 'image/jpeg' })) });
      canvases.push(tracked);
      return tracked;
    });
    const result = await pdfToJpg(file(multiPagePdfFixture.bytes, 'multi.pdf', 'application/pdf'), { dpi: 150, zip: true });
    expect(result.pageCount).toBe(3);
    expect(result.entries).toHaveLength(3);
    expect(result.entries.every((entry) => entry.mimeType === 'image/jpeg')).toBe(true);
    for (const entry of result.entries) {
      const bytes = new Uint8Array(await entry.blob.arrayBuffer());
      expect(bytes.slice(0, 2)).toEqual(new Uint8Array([0xff, 0xd8]));
      expect(bytes.slice(-2)).toEqual(new Uint8Array([0xff, 0xd9]));
    }
    const zip = await JSZip.loadAsync(await result.zip!.blob.arrayBuffer());
    expect(Object.keys(zip.files).sort()).toEqual(['multi-1.jpg', 'multi-2.jpg', 'multi-3.jpg']);
    expect(canvases.every((canvas) => canvas.width === 0 && canvas.height === 0)).toBe(true);
    expect(revoked).toHaveLength(0);
    void originalLoad; void originalRender;
  });
});
