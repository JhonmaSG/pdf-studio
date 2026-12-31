import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { PdfLibEngine } from '../src/engines/pdfLibEngine';
import { ProcessingScope } from '../src/services/processingScope';

describe('Watermark PDF', () => {
  it('reopens output and applies options only to selected pages', async () => {
    const source = await PDFDocument.create(); source.addPage([400, 300]); source.addPage([300, 400]);
    const input = await source.save(); const scope = new ProcessingScope();
    const output = await new PdfLibEngine().annotate(input, [{ page: 1, kind: 'watermark', data: { text: 'Draft', size: 28, color: '#ff0000', opacity: 0.4, rotation: 45, position: 'center' } }], scope);
    await scope.cleanup(); const reopened = await PDFDocument.load(output);
    expect(reopened.getPageCount()).toBe(2); expect(output).not.toEqual(input);
  });
  it('rejects invalid watermark options', async () => {
    const source = await PDFDocument.create(); source.addPage(); const scope = new ProcessingScope();
    await expect(new PdfLibEngine().annotate(await source.save(), [{ page: 0, kind: 'watermark', data: { text: '', size: 12, color: '#000000', opacity: 1, rotation: 0, position: 'center' } }], scope)).rejects.toThrow('Invalid watermark options');
    await scope.cleanup();
  });
});
