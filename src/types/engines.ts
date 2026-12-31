import type { PageRange, PageRotation } from './domain';
import type { ProcessingScope } from './services';

export interface PdfEngine {
  getPageCount(input: Uint8Array, scope: ProcessingScope): Promise<number>;
  merge(inputs: readonly Uint8Array[], scope: ProcessingScope): Promise<Uint8Array>;
  extract(input: Uint8Array, ranges: readonly PageRange[], scope: ProcessingScope): Promise<readonly Uint8Array[]>;
  reorder(input: Uint8Array, pages: readonly number[], scope: ProcessingScope): Promise<Uint8Array>;
  rotate(input: Uint8Array, rotations: readonly PageRotation[], scope: ProcessingScope): Promise<Uint8Array>;
  annotate(input: Uint8Array, annotations: readonly PdfAnnotation[], scope: ProcessingScope): Promise<Uint8Array>;
}

export interface PdfAnnotation {
  readonly page: number;
  readonly kind: 'watermark' | 'page-number' | 'signature';
  readonly data: Readonly<Record<string, string | number | boolean>>;
}

export interface PdfDocumentHandle {
  readonly pageCount: number;
  readonly destroy: () => Promise<void> | void;
}

export interface RenderOptions {
  readonly scale: number;
  readonly maxPixels: number;
}

export interface PdfRenderEngine {
  load(input: Uint8Array, scope: ProcessingScope): Promise<PdfDocumentHandle>;
  renderPage(document: PdfDocumentHandle, page: number, options: RenderOptions, scope: ProcessingScope): Promise<ImageBitmap | HTMLCanvasElement>;
}
