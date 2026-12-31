export type ToolId =
  | 'merge'
  | 'split'
  | 'organize'
  | 'rotate'
  | 'delete-pages'
  | 'jpg-to-pdf'
  | 'pdf-to-jpg'
  | 'watermark'
  | 'page-numbers'
  | 'sign';

export type ResultKind = 'pdf' | 'image' | 'zip';
export type PageIndex = number;
export type QuarterTurn = 90 | 180 | 270;

export interface PageRange {
  readonly start: PageIndex;
  readonly end: PageIndex;
}

export interface PageRotation {
  readonly page: PageIndex;
  readonly degrees: QuarterTurn;
}

export interface PageSelection {
  readonly pages: readonly PageIndex[];
}

export interface ResourceLimits {
  readonly maxFileBytes: number;
  readonly maxPages: number;
  readonly maxPixels: number;
  readonly maxRenderScale: number;
  readonly maxConcurrentRenders: number;
  readonly operationTimeoutMs: number;
}

export interface ValidatedPdfFile {
  readonly file: File;
  readonly byteLength: number;
  readonly pageCount: number;
  readonly mimeType: 'application/pdf';
}

export interface ValidatedImageFile {
  readonly file: File;
  readonly byteLength: number;
  readonly mimeType: 'image/jpeg';
  readonly width?: number;
  readonly height?: number;
}

export interface DownloadEntry {
  readonly blob: Blob;
  readonly filename: string;
  readonly mimeType: string;
}

export interface OperationResult {
  readonly kind: ResultKind;
  readonly blob: Blob;
  readonly filename: string;
  readonly mimeType: string;
  readonly entries?: readonly DownloadEntry[];
}
