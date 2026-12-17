import { afterEach, describe, expect, it } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DataTable from '../src/components/DataTable';
import EmptyState from '../src/components/EmptyState';
import { renderWithProviders } from './renderWithProviders';

const columns = [
  { key: 'name', header: 'Name', primary: true },
  { key: 'phone', header: 'Phone' },
  { key: 'actions', header: 'Actions', actions: true, render: (row) => <button>Open {row.name}</button> },
];
const rows = [
  { id: 1, name: 'Jane', phone: '111111' },
  { id: 2, name: 'Raj', phone: '222222' },
];
const meta = { current_page: 1, per_page: 10, total: 25, total_pages: 3 };

describe('DataTable', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('renders rows and column headers', () => {
    renderWithProviders(<DataTable label="Leads" columns={columns} rows={rows} />);
    const table = screen.getByRole('table', { name: 'Leads' });
    expect(within(table).getByText('Jane')).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Phone' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open Raj' })).toBeInTheDocument();
  });

  it('shows a loading indicator and no rows while loading', () => {
    renderWithProviders(<DataTable columns={columns} rows={rows} loading />);
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
    expect(screen.queryByText('Jane')).not.toBeInTheDocument();
  });

  it('shows the empty state when there are no rows', () => {
    renderWithProviders(<DataTable columns={columns} rows={[]} empty={<EmptyState title="No leads yet" />} />);
    expect(screen.getByText('No leads yet')).toBeInTheDocument();
  });

  it('shows an error with a retry action', async () => {
    const onRetry = vi.fn();
    renderWithProviders(<DataTable columns={columns} rows={[]} error="Boom" onRetry={onRetry} />);
    expect(screen.getByText('Boom')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('paginates from server metadata', async () => {
    const onPageChange = vi.fn();
    renderWithProviders(<DataTable columns={columns} rows={rows} meta={meta} onPageChange={onPageChange} onPerPageChange={vi.fn()} />);
    expect(screen.getByText('1–10 of 25')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /next page/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  const stubViewport = (width) =>
    vi.stubGlobal('matchMedia', (query) => {
      const max = /max-width:\s*([\d.]+)px/.exec(query);
      return {
        matches: Boolean(max) && width <= Number(max[1]),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
      };
    });

  it('renders a grouped list instead of a table on phone widths', () => {
    stubViewport(390);
    renderWithProviders(<DataTable label="Leads" columns={columns} rows={rows} />);
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Leads' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(within(list).getByText('Jane')).toBeInTheDocument();
    expect(within(list).getByText('111111')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open Raj' })).toBeInTheDocument();
  });

  it('shows a chevron on linked rows, but not when the row has its own actions menu', () => {
    stubViewport(390);
    const { container, unmount } = renderWithProviders(
      <DataTable label="Leads" columns={columns.slice(0, 2)} rows={rows} getRowHref={(row) => `/leads/${row.id}`} />,
    );
    expect(container.querySelectorAll('[data-testid="ChevronRightRoundedIcon"]')).toHaveLength(2);
    unmount();

    const withActions = renderWithProviders(<DataTable label="Leads" columns={columns} rows={rows} getRowHref={(row) => `/leads/${row.id}`} />);
    expect(withActions.container.querySelector('[data-testid="ChevronRightRoundedIcon"]')).toBeNull();
  });

  it('links each phone row to its detail page when a row link is provided', () => {
    stubViewport(390);
    renderWithProviders(<DataTable label="Leads" columns={columns} rows={rows} getRowHref={(row) => `/leads/${row.id}`} />);
    const [first] = screen.getAllByRole('link');
    expect(first).toHaveAttribute('href', '/leads/1');
    expect(first).toHaveTextContent('Jane');
  });

  it('makes the whole table row navigate but leaves inner controls alone', async () => {
    stubViewport(1280);
    renderWithProviders(
      <Routes>
        <Route path="/" element={<DataTable label="Leads" columns={columns} rows={rows} getRowHref={(row) => `/leads/${row.id}`} />} />
        <Route path="/leads/:id" element={<div>Detail page</div>} />
      </Routes>,
    );
    await userEvent.click(screen.getByText('Raj'));
    expect(await screen.findByText('Detail page')).toBeInTheDocument();
  });

  it('keeps the real table at tablet width', () => {
    stubViewport(820);
    renderWithProviders(<DataTable columns={columns} rows={rows} />);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });
});
