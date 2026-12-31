import type { DownloadEntry, OperationResult, PageRange, PageRotation, ResourceLimits, ValidatedImageFile, ValidatedPdfFile } from './domain';

export interface ProcessingScope {
  readonly signal: AbortSignal;
  track<T extends object>(resource: T): T;
  trackObjectUrl(url: string): string;
  trackCanvas(canvas: HTMLCanvasElement | OffscreenCanvas): void;
  trackCleanup(cleanup: () => void | Promise<void>): void;
  cleanup(): Promise<void>;
}

export interface FileValidationService {
  validatePdf(file: File, limits: ResourceLimits): Promise<ValidatedPdfFile>;
  validateImage(file: File, limits: ResourceLimits): Promise<ValidatedImageFile>;
}

export interface DownloadService {
  download(blob: Blob, filename: string, mimeType?: string): void;
  zip(files: readonly DownloadEntry[], filename: string, scope: ProcessingScope): Promise<OperationResult>;
}
