import { describe, expect, it } from 'vitest';
import { validatePdfToJpgDpi, validatePdfToJpgPages } from '../src/features/pdfToJpg';

describe('PDF to JPG validation', () => {
  it('rejects empty, duplicate, and out-of-range page selections', () => {
    expect(() => validatePdfToJpgPages([], 2)).toThrow('Selecciona páginas válidas');
    expect(() => validatePdfToJpgPages([0, 0], 2)).toThrow('Selecciona páginas válidas');
    expect(() => validatePdfToJpgPages([2], 2)).toThrow('Selecciona páginas válidas');
  });
  it('enforces a bounded resolution', () => {
    expect(() => validatePdfToJpgDpi(35)).toThrow('36 y 300 DPI');
    expect(() => validatePdfToJpgDpi(301)).toThrow('36 y 300 DPI');
    expect(() => validatePdfToJpgDpi(150)).not.toThrow();
  });
});
