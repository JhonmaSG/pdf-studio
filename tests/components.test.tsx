import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorNotice, FileDropzone, FileList, Notification, PdfViewer, ProcessingStatus, SuccessNotice } from '../src/components';
import type { PdfRenderEngine } from '../src/types/engines';

describe('FileDropzone', () => {
  it('selects files with the keyboard-accessible file input', async () => {
    const user = userEvent.setup(); const onFilesSelected = vi.fn();
    const { container } = render(<FileDropzone onFilesSelected={onFilesSelected} />);
    await user.tab(); await user.keyboard('{Enter}');
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['pdf'], 'sample.pdf', { type: 'application/pdf' });
    await user.upload(input, file); expect(onFilesSelected).toHaveBeenCalledWith([file]);
  });
  it('exposes an actionable error and supports disabled state', () => {
    render(<FileDropzone onFilesSelected={vi.fn()} disabled error="Selecciona un PDF válido" />);
    expect(screen.getAllByRole('button')[1]).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Selecciona un PDF válido');
  });
});

describe('FileList', () => {
  it('shows file metadata and exposes remove and reorder controls', async () => {
    const user = userEvent.setup(); const onRemove = vi.fn(); const onMove = vi.fn();
    const first = new File(['a'], 'first.pdf', { type: 'application/pdf' }); const second = new File(['bb'], 'second.pdf', { type: 'application/pdf' });
    render(<FileList files={[first, second]} onRemove={onRemove} onMove={onMove} />);
    expect(screen.getByText('first.pdf')).toBeInTheDocument(); expect(screen.getByText(/2 B/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mover second.pdf arriba' })); await user.click(screen.getByRole('button', { name: 'Eliminar first.pdf' }));
    expect(onMove).toHaveBeenCalledWith(1, 0); expect(onRemove).toHaveBeenCalledWith(0);
  });
});

describe('feedback components', () => {
  it('renders loading, error, success, and dismissible notifications', async () => {
    const user = userEvent.setup(); const dismiss = vi.fn();
    render(<><ProcessingStatus /><ErrorNotice>Detalle</ErrorNotice><SuccessNotice>Listo</SuccessNotice><Notification message="Aviso" onDismiss={dismiss} /></>);
    expect(screen.getAllByRole('status')).toHaveLength(3); expect(screen.getAllByRole('alert')[1]).toHaveTextContent('Detalle'); expect(screen.getByText('Listo')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cerrar notificación' })); expect(dismiss).toHaveBeenCalledOnce();
  });
});

describe('PdfViewer', () => {
  const engine: PdfRenderEngine = {
    load: async () => ({ pageCount: 2, destroy: vi.fn() }),
    renderPage: async (_document, page) => { const canvas = document.createElement('canvas'); canvas.dataset.page = String(page); return canvas; },
  };
  it('renders navigation, thumbnails and changes page and zoom', async () => {
    const user = userEvent.setup(); render(<PdfViewer input={new Uint8Array([1])} engine={engine} />);
    expect(await screen.findByLabelText('Número de página')).toHaveValue(1);
    await waitFor(() => expect(screen.getAllByLabelText(/Miniatura de la página/)).toHaveLength(2));
    await user.click(screen.getByRole('button', { name: 'Página siguiente' })); expect(screen.getByLabelText('Número de página')).toHaveValue(2);
    await user.click(screen.getByRole('button', { name: 'Aumentar zoom' })); expect(screen.getByText('120%')).toBeInTheDocument();
  });
  it('shows an actionable error when loading fails', async () => {
    const failingEngine: PdfRenderEngine = { ...engine, load: async () => { throw new Error('invalid PDF'); } };
    render(<PdfViewer input={new Uint8Array([0])} engine={failingEngine} />);
    await waitFor(() => expect(screen.getByText('No se pudo cargar o renderizar el documento PDF. Inténtalo de nuevo.')).toBeInTheDocument());
  });
});
