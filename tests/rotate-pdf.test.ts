import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { PdfLibEngine } from '../src/engines/pdfLibEngine';
import { ProcessingScope } from '../src/services/processingScope';

describe('Rotate PDF structural engine', () => {
  it('reopens output and applies selected rotations without changing page count', async () => {
    const source = await PDFDocument.create();
    source.addPage([400, 300]);
    source.addPage([300, 400]);
    const input = await source.save();
    const scope = new ProcessingScope();
    const output = await new PdfLibEngine().rotate(input, [{ page: 0, degrees: 90 }, { page: 1, degrees: 270 }], scope);
    await scope.cleanup();
    const reopened = await PDFDocument.load(output);
    expect(reopened.getPageCount()).toBe(2);
    expect(reopened.getPage(0).getRotation().angle).toBe(90);
    expect(reopened.getPage(1).getRotation().angle).toBe(270);
    expect(input).not.toEqual(output);
  });

  it('supports rotating every page by the same quarter turn', async () => {
    const source = await PDFDocument.create();
    source.addPage(); source.addPage(); source.addPage();
    const input = await source.save();
    const scope = new ProcessingScope();
    const output = await new PdfLibEngine().rotate(input, [0, 1, 2].map((page) => ({ page, degrees: 180 as const })), scope);
    await scope.cleanup();
    const reopened = await PDFDocument.load(output);
    expect(reopened.getPages().map((page) => page.getRotation().angle)).toEqual([180, 180, 180]);
  });
});
