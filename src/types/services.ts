import type { DownloadEntry, OperationResult, PageRange, PageRotation, ResourceLimits, ValidatedImageFile, ValidatedPdfFile } from './domain';

export interface ProcessingScope {
  readonly isDisposed: boolean;
  trackReference<T extends object>(reference: T): T;
  trackObjectUrl(url: string): string;
  trackCanvas<T extends HTMLCanvasElement>(canvas: T): T;
  trackWorker<T extends Worker>(worker: T): T;
  onCleanup(cleanup: () => void | Promise<void>): void;
  cleanup(): Promise<unknown>;
}

export interface FileValidationService {
  validatePdf(file: File, limits: ResourceLimits): Promise<ValidatedPdfFile>;
  validateImage(file: File, limits: ResourceLimits): Promise<ValidatedImageFile>;
}

export interface DownloadService {
  download(blob: Blob, filename: string, mimeType?: string): void;
  zip(files: readonly DownloadEntry[], filename: string, scope: ProcessingScope): Promise<OperationResult>;
}
