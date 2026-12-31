import { render, screen } from '@testing-library/react';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { OrganizePdf } from '../src/components';
import { PdfLibEngine } from '../src/engines';
import { ProcessingScope } from '../src/services/processingScope';

describe('Organize PDF', () => {
  it('reorders real PDF pages without changing the source bytes', async () => {
    const document = await PDFDocument.create(); document.addPage([100, 100]); document.addPage([200, 200]);
    const source = await document.save(); const original = source.slice();
    const result = await new PdfLibEngine().reorder(source, [1, 0], new ProcessingScope());
    const reopened = await PDFDocument.load(result);
    expect(reopened.getPageCount()).toBe(2); expect(reopened.getPage(0).getWidth()).toBe(200); expect(Array.from(source)).toEqual(Array.from(original));
  });

  it('renders the organize workflow and preserves the local-only message', () => {
    render(<OrganizePdf />);
    expect(screen.getByRole('heading', { name: 'Organizar PDF' })).toBeInTheDocument();
    expect(screen.getByText(/original permanece intacto/)).toBeInTheDocument();
  });
});
