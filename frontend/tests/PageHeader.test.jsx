import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import PageHeader from '../src/components/PageHeader';
import { renderWithProviders } from './renderWithProviders';

describe('PageHeader', () => {
  it('renders the title, subtitle and both kinds of actions', () => {
    renderWithProviders(
      <PageHeader title="Leads" subtitle="All of them" actions={<button>Export</button>} primaryAction={<button>Add lead</button>} />,
    );
    expect(screen.getByRole('heading', { name: 'Leads' })).toBeInTheDocument();
    expect(screen.getByText('All of them')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add lead' })).toBeInTheDocument();
  });

  it('renders a back link when given a target', () => {
    renderWithProviders(<PageHeader title="Detail" backTo="/leads" />);
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/leads');
  });
});
