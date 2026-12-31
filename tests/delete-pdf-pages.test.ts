import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { PdfLibEngine } from '../src/engines/pdfLibEngine';
import { ProcessingScope } from '../src/services/processingScope';

async function createPdf(): Promise<Uint8Array> {
  const document = await PDFDocument.create();
  document.addPage(); document.addPage(); document.addPage();
  return document.save();
}

describe('Delete PDF Pages integration', () => {
  it('creates a new PDF with retained pages and leaves input unchanged', async () => {
    const input = await createPdf();
    const original = input.slice();
    const scope = new ProcessingScope();
    const output = await new PdfLibEngine().reorder(input, [0, 2], scope);
    await scope.cleanup();
    expect([...input]).toEqual([...original]);
    expect((await PDFDocument.load(output)).getPageCount()).toBe(2);
    expect(output).not.toEqual(input);
  });

  it('returns a valid empty-selection output only at the engine seam', async () => {
    const scope = new ProcessingScope();
    const output = await new PdfLibEngine().reorder(await createPdf(), [], scope);
    expect((await PDFDocument.load(output)).getPageCount()).toBe(1);
    await scope.cleanup();
  });
});
