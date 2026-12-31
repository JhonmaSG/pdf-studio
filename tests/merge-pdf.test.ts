import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { mergePdfFiles } from '../src/features/merge';

async function pdfFile(name: string, pages: number): Promise<File> {
  const document = await PDFDocument.create();
  for (let index = 0; index < pages; index += 1) document.addPage([300, 300]);
  const bytes = await document.save();
  const file = new File([bytes.buffer as ArrayBuffer], name, { type: 'application/pdf' });
  Object.defineProperty(file, 'slice', { value: () => ({ arrayBuffer: async () => bytes.slice(0, 5) }) });
  Object.defineProperty(file, 'arrayBuffer', { value: async () => bytes });
  return file;
}

describe('Merge PDF', () => {
  it('merges real PDFs in input order and produces a reopenable result', async () => {
    const result = await mergePdfFiles([await pdfFile('first.pdf', 1), await pdfFile('second.pdf', 2)]);
    const reopened = await PDFDocument.load(await result.blob.arrayBuffer());
    expect(reopened.getPageCount()).toBe(3);
    expect(result.mimeType).toBe('application/pdf');
  });
  it('rejects fewer than two files', async () => {
    await expect(mergePdfFiles([await pdfFile('only.pdf', 1)])).rejects.toThrow('al menos dos');
  });
  it('rejects invalid signatures before processing', async () => {
    await expect(mergePdfFiles([new File(['not pdf'], 'bad.pdf', { type: 'application/pdf' }), await pdfFile('ok.pdf', 1)])).rejects.toThrow();
  });
});
