import { PDFDocument, degrees } from 'pdf-lib';
import type { PdfAnnotation, PdfEngine } from '../types/engines';
import type { PageRange, PageRotation } from '../types/domain';
import { ProcessingScope } from '../services/processingScope';

function requireScope(scope: ProcessingScope): void {
  if (scope.isDisposed) throw new Error('ProcessingScope has already been cleaned up');
}

/** Structural PDF adapter. It keeps processing in memory and never mutates inputs. */
export class PdfLibEngine implements PdfEngine {
  async getPageCount(input: Uint8Array, scope: ProcessingScope): Promise<number> {
    requireScope(scope);
    return (await PDFDocument.load(input)).getPageCount();
  }

  async merge(inputs: readonly Uint8Array[], scope: ProcessingScope): Promise<Uint8Array> {
    requireScope(scope);
    const output = await PDFDocument.create();
    for (const input of inputs) {
      const source = await PDFDocument.load(input, { ignoreEncryption: false });
      const pages = await output.copyPages(source, source.getPageIndices());
      pages.forEach((page) => output.addPage(page));
    }
    return output.save();
  }

  async extract(input: Uint8Array, ranges: readonly PageRange[], scope: ProcessingScope): Promise<readonly Uint8Array[]> {
    requireScope(scope);
    const source = await PDFDocument.load(input);
    const results: Uint8Array[] = [];
    for (const range of ranges) {
      const output = await PDFDocument.create();
      const indexes = Array.from({ length: range.end - range.start + 1 }, (_, offset) => range.start + offset);
      const pages = await output.copyPages(source, indexes);
      pages.forEach((page) => output.addPage(page));
      results.push(await output.save());
    }
    return results;
  }

  async reorder(input: Uint8Array, pages: readonly number[], scope: ProcessingScope): Promise<Uint8Array> {
    requireScope(scope);
    const source = await PDFDocument.load(input);
    const output = await PDFDocument.create();
    const copied = await output.copyPages(source, [...pages]);
    copied.forEach((page) => output.addPage(page));
    return output.save();
  }

  async rotate(input: Uint8Array, rotations: readonly PageRotation[], scope: ProcessingScope): Promise<Uint8Array> {
    requireScope(scope);
    const document = await PDFDocument.load(input);
    for (const rotation of rotations) {
      const page = document.getPage(rotation.page);
      page.setRotation(degrees(page.getRotation().angle + rotation.degrees));
    }
    return document.save();
  }

  async annotate(input: Uint8Array, annotations: readonly PdfAnnotation[], scope: ProcessingScope): Promise<Uint8Array> {
    requireScope(scope);
    const document = await PDFDocument.load(input);
    // Annotation rendering belongs to later feature tasks. Preserve this typed seam for now.
    if (annotations.length > 0) throw new Error(`Unsupported annotation kind: ${annotations[0]?.kind ?? 'unknown'}`);
    return document.save();
  }
}

export const pdfLibEngine = new PdfLibEngine();
