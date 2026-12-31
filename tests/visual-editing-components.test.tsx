import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it, beforeAll, afterEach, vi } from 'vitest';
import { PageNumbersPdf } from '../src/features/PageNumbersPdf';
import { SignPdf } from '../src/features/SignPdf';
import { WatermarkPdf } from '../src/features/WatermarkPdf';
import { multiPagePdfFixture } from './fixtures/document-fixtures';

vi.mock('../src/components/PdfViewer', () => ({ PdfViewer: () => <div data-testid="pdf-viewer">Vista previa</div> }));

let validPdf: Uint8Array;
beforeAll(async () => { const document = await PDFDocument.create(); document.addPage(); document.addPage(); document.addPage(); validPdf = await document.save(); });
afterEach(() => cleanup());
function fileWithBytes(bytes: Uint8Array, name: string, type: string) {
  const file = new File([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], name, { type });
  Object.defineProperty(file, 'arrayBuffer', { value: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });
  Object.defineProperty(file, 'slice', { value: (start?: number, end?: number) => ({ arrayBuffer: async () => bytes.slice(start, end).buffer }) });
  return file;
}
function pdfFile() { return fileWithBytes(new Uint8Array(validPdf), 'multi-page.pdf', 'application/pdf'); }
function chooseFile() { const input = document.querySelector('input[type="file"]') as HTMLInputElement; fireEvent.change(input, { target: { files: [pdfFile()] } }); }

describe('visual editing workflows', () => {
  it('exposes watermark options and validates empty text', async () => {
    render(<WatermarkPdf />); chooseFile();
    await screen.findByTestId('pdf-viewer');
    fireEvent.change(screen.getByLabelText('Texto'), { target: { value: ' ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Añadir marca de agua' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Escribe un texto');
    expect(screen.getByLabelText('Transparencia (35%)')).toBeInTheDocument();
  });

  it('supports page selection and rejects invalid numbering options', async () => {
    render(<PageNumbersPdf />); chooseFile();
    await screen.findByTestId('pdf-viewer');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Todas las páginas' }));
    fireEvent.click(screen.getAllByRole('checkbox')[2]!);
    fireEvent.change(screen.getByLabelText('Página inicial'), { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: 'Numerar páginas' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Comprueba las opciones');
  });

  it('labels the signature as graphical and provides clear, selection and processing controls', async () => {
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ clearRect: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(), stroke: vi.fn() } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,valid');
    render(<SignPdf />);
    expect(screen.getByText(/representación gráfica de tu firma/i)).toBeInTheDocument();
    expect(screen.getByText(/No es una firma digital certificada/i)).toBeInTheDocument();
    chooseFile(); await screen.findByTestId('pdf-viewer');
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar firma' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Todas las páginas' }));
    fireEvent.click(screen.getAllByRole('checkbox')[3]!);
    expect(screen.getAllByRole('checkbox')[3]).toBeChecked();
    getContext.mockRestore();
  });

  it('shows an actionable error for corrupt PDF input without processing', async () => {
    render(<WatermarkPdf />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [fileWithBytes(new TextEncoder().encode('%PDF-1.4 broken'), 'bad.pdf', 'application/pdf')] } });
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(screen.getByRole('alert')).toHaveTextContent(/PDF|válid|cargar/i);
  });
});
