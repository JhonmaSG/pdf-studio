import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HashRouter } from 'react-router-dom';

function FoundationProbe() { return <span>PDF Studio</span>; }

describe('foundation', () => {
  it('renders the React foundation inside HashRouter', () => {
    render(<HashRouter><FoundationProbe /></HashRouter>);
    expect(screen.getByText('PDF Studio')).toBeInTheDocument();
  });
});
