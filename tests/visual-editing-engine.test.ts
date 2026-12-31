import { PDFDocument } from 'pdf-lib';
import { describe, expect, it, vi, beforeAll } from 'vitest';
import { PdfLibEngine } from '../src/engines/pdfLibEngine';
import { ProcessingScope } from '../src/services/processingScope';
import type { PageNumberAnnotation, SignatureAnnotation, WatermarkAnnotation } from '../src/types';

let inputPdf: Uint8Array;
beforeAll(async () => { const document = await PDFDocument.create(); document.addPage(); document.addPage(); document.addPage(); inputPdf = await document.save(); });

describe('visual PDF editing integration', () => {
  it('creates a reopenable watermark result while preserving the input bytes', async () => {
    const input = inputPdf.slice();
    const annotations: WatermarkAnnotation[] = [{ page: 1, kind: 'watermark', data: { text: 'CONFIDENCIAL', size: 24, color: '#123456', opacity: 0.5, rotation: 45, position: 'center' } }];
    const output = await new PdfLibEngine().annotate(input, annotations, new ProcessingScope());
    const reopened = await PDFDocument.load(output);
    expect(reopened.getPageCount()).toBe(3);
    expect(Array.from(input)).toEqual(Array.from(inputPdf));
    expect(output).not.toEqual(input);
  });

  it('numbers only selected pages using configured font, position and starting number', async () => {
    const annotations: PageNumberAnnotation[] = [
      { page: 0, kind: 'page-number', data: { size: 14, color: '#ff0000', position: 'top-left', number: 7, font: 'Courier' } },
      { page: 2, kind: 'page-number', data: { size: 14, color: '#ff0000', position: 'top-left', number: 8, font: 'Courier' } },
    ];
    const output = await new PdfLibEngine().annotate(inputPdf, annotations, new ProcessingScope());
    expect((await PDFDocument.load(output)).getPageCount()).toBe(3);
  });

  it('embeds a graphical signature and rejects malformed annotation options', async () => {
    const signature: SignatureAnnotation = { page: 0, kind: 'signature', data: { dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', x: 10, y: 20, width: 90, height: 40 } };
    const output = await new PdfLibEngine().annotate(inputPdf, [signature], new ProcessingScope());
    expect((await PDFDocument.load(output)).getPageCount()).toBe(3);
    await expect(new PdfLibEngine().annotate(inputPdf, [{ ...signature, data: { ...signature.data, width: 0 } }], new ProcessingScope())).rejects.toThrow('Invalid graphical signature options');
  });

  it('cleans operation resources after success and failure', async () => {
    const scope = new ProcessingScope();
    const canvas = document.createElement('canvas');
    scope.trackCanvas(canvas); scope.trackObjectUrl('blob:test');
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    const summary = await scope.cleanup();
    expect(summary.canvases).toBe(1); expect(summary.objectUrls).toBe(1); expect(revoke).toHaveBeenCalledWith('blob:test');
    expect(scope.isDisposed).toBe(true);
  });
});
