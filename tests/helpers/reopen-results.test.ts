import { describe, expect, it } from 'vitest';
import {
  corruptPdfFixture,
  multiPagePdfFixture,
  protectedPdfFixture,
  singlePagePdfFixture,
  smallJpgFixture,
} from '../fixtures/document-fixtures';
import { assertFixtureReopens, reopenJpeg, reopenPdf } from './reopen-results';

describe('local document fixtures', () => {
  it('reopens the single-page and multipage PDFs', () => {
    expect(reopenPdf(singlePagePdfFixture.bytes).pageCount).toBe(1);
    expect(reopenPdf(multiPagePdfFixture.bytes).pageCount).toBe(3);
  });

  it('reopens the local JPEG fixture', () => {
    expect(() => reopenJpeg(smallJpgFixture.bytes)).not.toThrow();
  });

  it('rejects the corrupt PDF fixture', () => {
    expect(() => reopenPdf(corruptPdfFixture.bytes)).toThrow();
  });

  it('does not pretend the unavailable protected fixture is encrypted', () => {
    expect(protectedPdfFixture.protectedFixture).toBe(true);
    expect(() => assertFixtureReopens(protectedPdfFixture)).not.toThrow();
  });
});
