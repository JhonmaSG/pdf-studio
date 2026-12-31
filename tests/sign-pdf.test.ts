import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { pdfLibEngine } from '../src/engines';
import { ProcessingScope } from '../src/services/processingScope';

describe('Sign PDF graphical annotation', () => {
  it('embeds a PNG signature and produces a reopenable PDF', async () => {
    const inputDocument = await PDFDocument.create();
    inputDocument.addPage([300, 200]);
    const input = await inputDocument.save();
    const scope = new ProcessingScope();
    const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/Sc0V6QAAAABJRU5ErkJggg==';
    const output = await pdfLibEngine.annotate(input, [{ page: 0, kind: 'signature', data: { dataUrl: png, x: 10, y: 10, width: 100, height: 40 } }], scope);
    expect((await PDFDocument.load(output)).getPageCount()).toBe(1);
    await scope.cleanup();
  });

  it('cleans operation resources after signature processing', async () => {
    const scope = new ProcessingScope();
    const canvas = document.createElement('canvas');
    scope.trackCanvas(canvas);
    const summary = await scope.cleanup();
    expect(summary.canvases).toBe(1);
    expect(canvas.width).toBe(0);
  });
});
