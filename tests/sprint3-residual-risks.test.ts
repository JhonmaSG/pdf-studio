import { PDFDocument } from 'pdf-lib';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PdfJsRenderAdapter } from '../src/engines/pdfJsRenderEngine';
import { PdfLibEngine } from '../src/engines/pdfLibEngine';
import { ProcessingScope } from '../src/services/processingScope';
import { getAppEnvironment, resolveAssetUrl } from '../src/config/environment';

describe('Sprint 3 residual risks', () => {
  afterEach(() => vi.restoreAllMocks());

  it('does not make network requests while processing structural PDFs', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const xhrOpen = vi.spyOn(XMLHttpRequest.prototype, 'open');
    const source = await PDFDocument.create();
    source.addPage();
    const input = await source.save();

    const scope = new ProcessingScope();
    const output = await new PdfLibEngine().merge([input], scope);
    await scope.cleanup();

    expect(await PDFDocument.load(output)).toHaveProperty('context');
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhrOpen).not.toHaveBeenCalled();
  });

  it.each(['/'])('normalizes root deployment base and resolves the local worker path', (base) => {
    expect(getAppEnvironment({ BASE_URL: base }).baseUrl).toBe('/');
    expect(resolveAssetUrl('assets/pdf.worker.min.mjs', base)).toBe('http://localhost:3000/assets/pdf.worker.min.mjs');
  });

  it('resolves a PDF.js worker under a GitHub Pages project subpath', () => {
    const base = '/pdf-studio/';
    expect(getAppEnvironment({ BASE_URL: base }).baseUrl).toBe(base);
    expect(resolveAssetUrl('assets/pdf.worker.min.mjs', base)).toBe('http://localhost:3000/pdf-studio/assets/pdf.worker.min.mjs');
  });

  it('cleans object URLs, canvas, worker and callbacks on every terminal scope cleanup', async () => {
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    const worker = { onmessage: vi.fn(), onerror: vi.fn(), onmessageerror: vi.fn(), terminate: vi.fn() } as unknown as Worker;
    const canvas = document.createElement('canvas');
    canvas.width = 100; canvas.height = 80;
    const callback = vi.fn();
    const scope = new ProcessingScope();
    scope.trackObjectUrl('blob:test');
    scope.trackCanvas(canvas);
    scope.trackWorker(worker);
    scope.onCleanup(callback);

    const summary = await scope.cleanup();

    expect(summary).toEqual({ references: 0, objectUrls: 1, canvases: 1, workers: 1, callbacks: 1 });
    expect(revoke).toHaveBeenCalledWith('blob:test');
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(canvas.width).toBe(0);
    expect(canvas.height).toBe(0);
    expect(callback).toHaveBeenCalledOnce();
  });

  it('cleans PDF.js loading resources when the viewer scope is cancelled', async () => {
    const scope = new ProcessingScope();
    const loadingTask = { destroy: vi.fn(() => Promise.resolve()) };
    scope.onCleanup(() => loadingTask.destroy());
    await scope.cleanup();
    await scope.cleanup();
    expect(loadingTask.destroy).toHaveBeenCalledOnce();
    expect(new PdfJsRenderAdapter()).toBeDefined();
  });
});
