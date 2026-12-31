import type { ProcessingScope } from '../services/processingScope';

export interface DecodedImage {
  readonly width: number;
  readonly height: number;
  readonly draw: (context: CanvasRenderingContext2D) => void;
  readonly close: () => void;
}

/** Browser Canvas adapter. It decodes and re-encodes images without persistence. */
export async function decodeJpeg(file: Blob, scope: ProcessingScope): Promise<DecodedImage> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return { width: bitmap.width, height: bitmap.height, draw: (context) => context.drawImage(bitmap, 0, 0, context.canvas.width, context.canvas.height), close: () => bitmap.close() };
  }
  const url = scope.trackObjectUrl(URL.createObjectURL(file));
  const image = new Image();
  image.src = url;
  await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('No se pudo decodificar la imagen JPG.')); });
  return { width: image.naturalWidth, height: image.naturalHeight, draw: (context) => context.drawImage(image, 0, 0, context.canvas.width, context.canvas.height), close: () => { image.src = ''; } };
}

export function createCanvas(width: number, height: number, scope: ProcessingScope): HTMLCanvasElement {
  if (typeof document === 'undefined') throw new Error('Canvas no disponible en este entorno.');
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return scope.trackCanvas(canvas);
}

export function canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('No se pudo codificar la imagen JPG.')), 'image/jpeg', quality));
}
