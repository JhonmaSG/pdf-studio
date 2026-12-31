import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PdfToJpg } from '../src/features/pdfToJpgView';

describe('PdfToJpg', () => {
  it('exposes the local conversion workflow controls', () => {
    render(<PdfToJpg />);
    expect(screen.getByRole('heading', { name: 'PDF a JPG' })).toBeInTheDocument();
    expect(screen.getByText('Selecciona un PDF')).toBeInTheDocument();
  });
});
