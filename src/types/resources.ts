export interface ResourceLimits {
  maxFileBytes: number;
  maxPdfPages?: number;
  maxImagePixels?: number;
}

export interface ValidatedFile {
  readonly file: File;
  readonly byteLength: number;
  readonly mimeType: string;
}

export interface ValidatedPdfFile extends ValidatedFile {
  readonly kind: 'pdf';
}

export interface ValidatedImageFile extends ValidatedFile {
  readonly kind: 'image';
  readonly mimeType: 'image/jpeg';
}

export type CleanupCallback = () => void | Promise<void>;
