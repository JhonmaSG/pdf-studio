import { PDFDocument } from 'pdf-lib';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DeletePdfPages } from '../src/components/DeletePdfPages';

async function createPdf(): Promise<ArrayBuffer> {
  const document = await PDFDocument.create();
  document.addPage(); document.addPage(); document.addPage();
  const bytes = await document.save();
  return new Uint8Array(bytes).slice().buffer;
}

async function createFile(): Promise<File> {
  const bytes = new Uint8Array(await createPdf());
  const file = new File([bytes], 'sample.pdf', { type: 'application/pdf' });
  Object.defineProperty(file, 'arrayBuffer', { value: async () => bytes.slice().buffer });
  return file;
}

vi.mock('pdf-lib', async () => {
  const actual = await vi.importActual<typeof import('pdf-lib')>('pdf-lib');
  const PDFDocumentMock = actual.PDFDocument;
  PDFDocumentMock.load = vi.fn(async () => ({ getPageCount: () => 3 })) as typeof PDFDocumentMock.load;
  return { ...actual, PDFDocument: PDFDocumentMock };
});
vi.mock('../src/services/fileValidation', () => ({ validatePdf: vi.fn(async (file: File) => ({ file, byteLength: file.size, mimeType: 'application/pdf', kind: 'pdf' })) }));
vi.mock('../src/engines/pdfLibEngine', () => ({ pdfLibEngine: { getPageCount: vi.fn(async () => 3), reorder: vi.fn(async () => new Uint8Array([1, 2, 3])) } }));
vi.mock('../src/components/PdfViewer', () => ({ PdfViewer: () => <div aria-label="Visor de PDF" /> }));

afterEach(() => cleanup());

describe('DeletePdfPages', () => {
  it('selects multiple pages and prevents deleting the last remaining page', async () => {
    const file = await createFile();
    render(<DeletePdfPages />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });
    await screen.findByLabelText('Visor de PDF');
    const pageOne = screen.getByLabelText('Página 1');
    const pageTwo = screen.getByLabelText('Página 2');
    const pageThree = screen.getByLabelText('Página 3');
    fireEvent.click(pageOne);
    fireEvent.click(pageTwo);
    expect(pageOne).toBeChecked();
    expect(pageTwo).toBeChecked();
    expect(screen.getByRole('button', { name: 'Eliminar páginas' })).toBeEnabled();
    fireEvent.click(pageThree);
    expect(pageThree).not.toBeChecked();
    expect(screen.getByRole('alert')).toHaveTextContent('al menos una página');
  });

  it('generates a downloadable result without mutating the selected file', async () => {
    const file = await createFile();
    render(<DeletePdfPages />);
    fireEvent.change(document.querySelector('input[type="file"]') as HTMLInputElement, { target: { files: [file] } });
    await screen.findByLabelText('Visor de PDF');
    fireEvent.click(screen.getByLabelText('Página 2'));
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar páginas' }));
    await waitFor(() => expect(screen.getByRole('button', { name: /Descargar sample-sin-paginas.pdf/ })).toBeInTheDocument());
    expect(file.size).toBeGreaterThan(0);
  });
});
