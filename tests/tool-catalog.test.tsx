import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, afterEach } from 'vitest';

 afterEach(() => cleanup());
import { ToolCatalog } from '../src/components/ToolCatalog';

describe('ToolCatalog', () => {
  it('shows the ten tools and filters by search', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><ToolCatalog /></MemoryRouter>);
    expect(screen.getByText('Unir PDF')).toBeInTheDocument();
    expect(screen.getByText('Firmar PDF')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Buscar herramientas' }), 'rotar');
    expect(screen.getByText('Rotar PDF')).toBeInTheDocument();
    expect(screen.queryByText('Unir PDF')).not.toBeInTheDocument();
  });

  it('filters tools by category and keeps cards navigable', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><ToolCatalog /></MemoryRouter>);
    await user.click(screen.getByRole('button', { name: 'Convertir' }));
    expect(screen.getByText('JPG a PDF')).toBeInTheDocument();
    expect(screen.queryByText('Unir PDF')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /JPG a PDF/ })).toHaveAttribute('href', '/tools/jpg-to-pdf');
  });
});
