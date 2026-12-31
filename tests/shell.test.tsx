import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HashRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppShell } from '../src/components';

afterEach(() => cleanup());

const renderShell = () => render(<HashRouter><AppShell><p>Contenido de prueba</p></AppShell></HashRouter>);

describe('AppShell', () => {
  it('renders branded navigation, content, and privacy footer', () => {
    renderShell();
    expect(screen.getByRole('link', { name: /PDF Studio, inicio/i })).toBeInTheDocument();
    expect(screen.getByText('Contenido de prueba')).toBeInTheDocument();
    expect(screen.getByText(/procesamiento local/i)).toBeInTheDocument();
  });

  it('toggles the document theme accessibly', async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(screen.getByRole('button', { name: /tema oscuro/i }));
    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByRole('button', { name: /tema claro/i })).toBeInTheDocument();
  });
});
