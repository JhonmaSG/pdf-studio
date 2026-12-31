import type { ResourceLimits, ValidatedImageFile, ValidatedPdfFile } from '../types/resources';

export type FileValidationCode = 'unsupported-type' | 'empty-file' | 'too-large' | 'invalid-signature';

export class FileValidationError extends Error {
  constructor(readonly code: FileValidationCode, message: string) {
    super(message);
    this.name = 'FileValidationError';
  }
}

const PDF_SIGNATURE = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
const JPEG_SIGNATURE = new Uint8Array([0xff, 0xd8, 0xff]);

async function startsWith(file: File, signature: Uint8Array): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, signature.length).arrayBuffer());
  return signature.every((value, index) => bytes[index] === value);
}

function checkSize(file: File, limits: ResourceLimits): void {
  if (file.size === 0) throw new FileValidationError('empty-file', 'El archivo está vacío.');
  if (file.size > limits.maxFileBytes) throw new FileValidationError('too-large', 'El archivo supera el límite configurado.');
}

export async function validatePdf(file: File, limits: ResourceLimits): Promise<ValidatedPdfFile> {
  checkSize(file, limits);
  if (file.type && file.type !== 'application/pdf') throw new FileValidationError('unsupported-type', 'Selecciona un archivo PDF.');
  if (!(await startsWith(file, PDF_SIGNATURE))) throw new FileValidationError('invalid-signature', 'El archivo no contiene una firma PDF válida.');
  return { file, byteLength: file.size, mimeType: 'application/pdf', kind: 'pdf' };
}

export async function validateImage(file: File, limits: ResourceLimits): Promise<ValidatedImageFile> {
  checkSize(file, limits);
  const isJpegType = file.type === 'image/jpeg' || file.type === 'image/jpg';
  if (file.type && !isJpegType) throw new FileValidationError('unsupported-type', 'Selecciona una imagen JPG o JPEG.');
  if (!(await startsWith(file, JPEG_SIGNATURE))) throw new FileValidationError('invalid-signature', 'La imagen no contiene una firma JPEG válida.');
  return { file, byteLength: file.size, mimeType: 'image/jpeg', kind: 'image' };
}
