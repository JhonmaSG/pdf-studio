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

export interface WatermarkAnnotation {
  readonly page: number;
  readonly kind: 'watermark';
  readonly data: {
    readonly text: string;
    readonly size: number;
    readonly color: string;
    readonly opacity: number;
    readonly rotation: number;
    readonly position: 'top-left' | 'top-center' | 'top-right' | 'center' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  };
}

export interface PageNumberAnnotation {
  readonly page: number;
  readonly kind: 'page-number';
  readonly data: {
    readonly size: number;
    readonly color: string;
    readonly position: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
    readonly number: number;
    readonly font: 'Helvetica' | 'Times Roman' | 'Courier';
  };
}

export interface SignatureAnnotation {
  readonly page: number;
  readonly kind: 'signature';
  readonly data: {
    readonly dataUrl: string;
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
}

export type PdfAnnotation = WatermarkAnnotation | PageNumberAnnotation | SignatureAnnotation;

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
