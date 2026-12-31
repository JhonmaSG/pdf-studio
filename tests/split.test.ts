import { describe, expect, it } from 'vitest';
import { splitPdf } from '../src/features/split';
import { multiPagePdfFixture } from './fixtures/document-fixtures';

function fixtureFile(): File {
  const bytes = multiPagePdfFixture.bytes;
  return { name: multiPagePdfFixture.name, size: bytes.byteLength, type: 'application/pdf', arrayBuffer: async () => bytes.buffer, slice: () => ({ arrayBuffer: async () => bytes.slice(0, 5).buffer }) } as unknown as File;
}

describe('splitPdf', () => {
  it('extracts every page as an independently reopenable PDF', async () => {
    const file = fixtureFile();
    const result = await splitPdf(file);
    expect(result.entries).toHaveLength(3);
    for (const entry of result.entries) expect(entry.blob.size).toBeGreaterThan(0);
  });

  it('extracts requested ranges and creates a local ZIP', async () => {
    const file = fixtureFile();
    const result = await splitPdf(file, { ranges: [{ start: 0, end: 1 }], zip: true });
    expect(result.entries).toHaveLength(1);
    expect(result.zip).toBeUndefined();
    const individual = await splitPdf(file, { pages: [0, 2], zip: true });
    expect(individual.zip?.mimeType).toBe('application/zip');
    expect(individual.zip?.blob.size).toBeGreaterThan(0);
  });
});
