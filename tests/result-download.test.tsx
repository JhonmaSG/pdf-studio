import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ResultDownload } from '../src/components/ResultDownload';
import { ResetWorkflow } from '../src/components/ResetWorkflow';
import { normalizeDownloadFilename } from '../src/services/download';

const pdf = new Blob(['pdf'], { type: 'application/pdf' });

describe('ResultDownload', () => {
  it('normalizes unsafe and empty filenames', () => {
    expect(normalizeDownloadFilename(' report:/final.pdf ')).toBe('report--final.pdf');
    expect(normalizeDownloadFilename('   ')).toBe('pdf-studio-result');
  });

  it('shows MIME-aware single and multiple result entries', () => {
    render(<ResultDownload entries={[
      { blob: pdf, filename: 'one.pdf', mimeType: 'application/pdf' },
      { blob: new Blob(['jpg'], { type: 'image/jpeg' }), filename: 'two.jpg', mimeType: 'image/jpeg' },
    ]} />);
    expect(screen.getByRole('button', { name: 'Descargar one.pdf' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Descargar two.jpg' })).toBeInTheDocument();
  });

  it('delegates local download with the original MIME type', () => {
    const onDownload = vi.fn();
    render(<ResultDownload result={{ kind: 'pdf', blob: pdf, filename: 'result.pdf', mimeType: 'application/pdf' }} onDownload={onDownload} />);
    fireEvent.click(screen.getByRole('button', { name: 'Descargar result.pdf' }));
    expect(onDownload).toHaveBeenCalledWith({ blob: pdf, filename: 'result.pdf', mimeType: 'application/pdf' });
  });
});

describe('ResetWorkflow', () => {
  it('calls the reset callback', () => {
    const onReset = vi.fn();
    render(<ResetWorkflow onReset={onReset} />);
    fireEvent.click(screen.getByRole('button', { name: 'Restablecer flujo' }));
    expect(onReset).toHaveBeenCalledOnce();
  });
});
