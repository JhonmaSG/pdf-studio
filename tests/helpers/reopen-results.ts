import type { LocalFixture } from '../fixtures/document-fixtures';

export interface ReopenedPdf {
  readonly pageCount: number;
}

const decoder = new TextDecoder();

/** Reopens enough of a PDF to verify its header, trailer, and page tree without network access. */
export function reopenPdf(bytes: Uint8Array): ReopenedPdf {
  const text = decoder.decode(bytes);
  if (!text.startsWith('%PDF-') || !text.includes('%%EOF') || !/\btrailer\b/.test(text)) {
    throw new Error('Invalid or incomplete PDF fixture/result');
  }
  const count = text.match(/\/Type \/Pages[\s\S]*?\/Count (\d+)/)?.[1];
  if (!count || Number(count) < 1) throw new Error('PDF has no readable page tree');
  return { pageCount: Number(count) };
}

export function reopenJpeg(bytes: Uint8Array): void {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[bytes.length - 2] !== 0xff || bytes[bytes.length - 1] !== 0xd9) {
    throw new Error('Invalid JPEG fixture/result');
  }
}

export function assertFixtureReopens(fixture: LocalFixture): void {
  if (fixture.mimeType === 'application/pdf' && !fixture.protectedFixture) {
    const result = reopenPdf(fixture.bytes);
    if (fixture.expectedPages !== undefined && result.pageCount !== fixture.expectedPages) {
      throw new Error(`${fixture.name}: expected ${fixture.expectedPages} pages, got ${result.pageCount}`);
    }
  } else if (fixture.mimeType === 'image/jpeg') {
    reopenJpeg(fixture.bytes);
  }
}
