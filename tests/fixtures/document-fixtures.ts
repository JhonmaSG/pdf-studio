/** Local, deterministic fixtures. No fixture is fetched from a network or persisted by the app. */

export interface LocalFixture {
  readonly name: string;
  readonly mimeType: string;
  readonly bytes: Uint8Array;
  readonly expectedPages?: number;
  readonly protectedFixture?: boolean;
}

const PDF_HEADER = '%PDF-1.4\n';
const PDF_EOF = '\n%%EOF\n';

function ascii(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

/** Builds a small PDF with a predictable number of blank pages for integration tests. */
function createBlankPdf(pageCount: number): Uint8Array {
  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    `2 0 obj\n<< /Type /Pages /Kids [${Array.from({ length: pageCount }, (_, index) => `${3 + index} 0 R`).join(' ')}] /Count ${pageCount} >>\nendobj\n`,
  ];
  for (let index = 0; index < pageCount; index += 1) {
    objects.push(`${3 + index} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>\nendobj\n`);
  }

  let body = PDF_HEADER;
  const offsets = [0];
  for (const object of objects) {
    offsets.push(body.length);
    body += object;
  }
  const xrefOffset = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  body += offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n${PDF_EOF}`;
  return ascii(body);
}

function fromBase64(value: string): Uint8Array {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

// A 1x1 white JPEG, embedded so tests remain offline and deterministic.
const ONE_BY_ONE_JPEG = fromBase64(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/AP/EABQQAQAAAAAAAAAAAAAAAAAAABD/2gAIAQEAAT8Af//EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQIBAT8Af//EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQMBAT8Af//Z',
);

export const singlePagePdfFixture: LocalFixture = {
  name: 'single-page.pdf', mimeType: 'application/pdf', bytes: createBlankPdf(1), expectedPages: 1,
};
export const multiPagePdfFixture: LocalFixture = {
  name: 'multi-page-3.pdf', mimeType: 'application/pdf', bytes: createBlankPdf(3), expectedPages: 3,
};
export const smallJpgFixture: LocalFixture = {
  name: 'one-by-one.jpg', mimeType: 'image/jpeg', bytes: ONE_BY_ONE_JPEG,
};
export const corruptPdfFixture: LocalFixture = {
  name: 'corrupt.pdf', mimeType: 'application/pdf', bytes: ascii('%PDF-1.4\nnot a complete document'),
};

/** Encryption is intentionally represented as unavailable until an approved PDF engine is installed. */
export const protectedPdfFixture: LocalFixture = {
  name: 'protected-unavailable.pdf', mimeType: 'application/pdf', bytes: ascii('%PDF-1.4\n% protected fixture unavailable in the built-in generator\n'), protectedFixture: true,
};

export const allLocalFixtures = [singlePagePdfFixture, multiPagePdfFixture, smallJpgFixture, corruptPdfFixture, protectedPdfFixture] as const;
