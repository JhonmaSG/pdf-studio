import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { PdfLibEngine } from '../src/engines/pdfLibEngine';
import { ProcessingScope } from '../src/services/processingScope';

describe('Page numbers', () => {
  it('reopens output and preserves pages while applying configured options', async () => {
    const document = await PDFDocument.create(); document.addPage(); document.addPage(); document.addPage();
    const input = await document.save(); const original = input.slice(); const scope = new ProcessingScope();
    const output = await new PdfLibEngine().annotate(input, [
      { page: 0, kind: 'page-number', data: { size: 18, color: '#ff0000', position: 'top-right', number: 7, font: 'Times Roman' } },
      { page: 2, kind: 'page-number', data: { size: 10, color: '#0000ff', position: 'bottom-left', number: 9, font: 'Courier' } },
    ], scope);
    await scope.cleanup();
    expect([...input]).toEqual([...original]);
    expect((await PDFDocument.load(output)).getPageCount()).toBe(3);
    expect(output).not.toEqual(input);
  });

  it('rejects invalid number options', async () => {
    const document = await PDFDocument.create(); document.addPage(); const input = await document.save(); const scope = new ProcessingScope();
    await expect(new PdfLibEngine().annotate(input, [{ page: 0, kind: 'page-number', data: { size: 0, color: '#000000', position: 'bottom-center', number: 1, font: 'Helvetica' } }], scope)).rejects.toThrow('Invalid page number options');
    await scope.cleanup();
  });
});
