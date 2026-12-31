import type * as PdfLib from 'pdf-lib';

let pdfLibPromise: Promise<typeof PdfLib> | undefined;

/** Loads pdf-lib once, keeping the heavy PDF engine out of the initial bundle. */
export function loadPdfLib(): Promise<typeof PdfLib> {
  pdfLibPromise ??= import('pdf-lib');
  return pdfLibPromise;
}
