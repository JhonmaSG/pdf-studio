import { loadPdfLib } from './pdfLib';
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
    const { PDFDocument } = await loadPdfLib();
    return (await PDFDocument.load(input)).getPageCount();
  }

  async merge(inputs: readonly Uint8Array[], scope: ProcessingScope): Promise<Uint8Array> {
    requireScope(scope);
    const { PDFDocument } = await loadPdfLib();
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
    const { PDFDocument } = await loadPdfLib();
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
    const { PDFDocument } = await loadPdfLib();
    const source = await PDFDocument.load(input);
    const output = await PDFDocument.create();
    const copied = await output.copyPages(source, [...pages]);
    copied.forEach((page) => output.addPage(page));
    return output.save();
  }

  async rotate(input: Uint8Array, rotations: readonly PageRotation[], scope: ProcessingScope): Promise<Uint8Array> {
    requireScope(scope);
    const { PDFDocument, StandardFonts, degrees, rgb } = await loadPdfLib();
    const document = await PDFDocument.load(input);
    for (const rotation of rotations) {
      const page = document.getPage(rotation.page);
      page.setRotation(degrees(page.getRotation().angle + rotation.degrees));
    }
    return document.save();
  }

  async annotate(input: Uint8Array, annotations: readonly PdfAnnotation[], scope: ProcessingScope): Promise<Uint8Array> {
    requireScope(scope);
    const { PDFDocument, StandardFonts, degrees, rgb } = await loadPdfLib();
    const document = await PDFDocument.load(input);
    for (const annotation of annotations) {
      if (annotation.kind === 'page-number') {
        const { size, color, position, number, font } = annotation.data;
        if (typeof size !== 'number' || size <= 0 || typeof number !== 'number' || !Number.isInteger(number)) throw new Error('Invalid page number options');
        if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) throw new Error('Invalid page number color');
        if (typeof position !== 'string' || !['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'].includes(position)) throw new Error('Invalid page number position');
        const fontMap: Record<string, string> = { Helvetica: StandardFonts.Helvetica, 'Times Roman': StandardFonts.TimesRoman, Courier: StandardFonts.Courier };
        const fontName = typeof font === 'string' ? fontMap[font] : undefined;
        if (!fontName) throw new Error('Invalid page number font');
        const page = document.getPage(annotation.page); const pageNumber = String(number); const embeddedFont = await document.embedFont(fontName);
        const [red = 0, green = 0, blue = 0] = color.slice(1).match(/.{2}/g)?.map((part) => parseInt(part, 16) / 255) ?? [];
        const { width, height } = page.getSize(); const textWidth = embeddedFont.widthOfTextAtSize(pageNumber, size); const margin = size;
        const x = position.endsWith('left') ? margin : position.endsWith('right') ? Math.max(margin, width - textWidth - margin) : Math.max(margin, (width - textWidth) / 2);
        const y = position.startsWith('top') ? height - size - margin : margin;
        page.drawText(pageNumber, { x, y, size, font: embeddedFont, color: rgb(red, green, blue) });
        continue;
      }
      if (annotation.kind === 'signature') {
        const { dataUrl, x, y, width, height } = annotation.data;
        if (!dataUrl.startsWith('data:image/png;base64,') || ![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) throw new Error('Invalid graphical signature options');
        const page = document.getPage(annotation.page);
        const image = await document.embedPng(dataUrl);
        page.drawImage(image, { x, y, width, height });
        continue;
      }
      const page = document.getPage(annotation.page);
      const { text, size, color, opacity, rotation, position } = annotation.data;
      const [red = 0, green = 0, blue = 0] = color.replace('#', '').match(/.{2}/g)?.map((part) => parseInt(part, 16) / 255) ?? [];
      if (![red, green, blue].every((value) => Number.isFinite(value))) throw new Error('Invalid watermark color');
      if (!text.trim() || size <= 0 || opacity < 0 || opacity > 1) throw new Error('Invalid watermark options');
      const { width, height } = page.getSize();
      const textWidth = text.length * size * 0.55;
      const margin = size;
      const x = position.endsWith('left') ? margin : position.endsWith('right') ? Math.max(margin, width - textWidth - margin) : Math.max(margin, (width - textWidth) / 2);
      const y = position.startsWith('top') ? height - size - margin : position.startsWith('bottom') ? margin : Math.max(margin, (height - size) / 2);
      page.drawText(text, { x, y, size, color: rgb(red, green, blue), opacity, rotate: degrees(rotation) });
    }
    return document.save();
  }
}

export const pdfLibEngine = new PdfLibEngine();
