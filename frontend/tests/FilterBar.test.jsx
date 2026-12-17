import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FilterBar from '../src/components/FilterBar';
import { renderWithProviders } from './renderWithProviders';

const statuses = [
  { id: 1, name: 'New' },
  { id: 2, name: 'Converted' },
];

const setup = (values = { search: '', status_id: '' }, list = statuses) => {
  const onChange = vi.fn();
  const onReset = vi.fn();
  renderWithProviders(<FilterBar values={values} statuses={list} onChange={onChange} onReset={onReset} />);
  return { onChange, onReset };
};

describe('FilterBar', () => {
  it('debounces search input into a single change', async () => {
    const { onChange } = setup();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search leads' }), 'jane');

    expect(onChange).not.toHaveBeenCalled();
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange).toHaveBeenCalledWith({ search: 'jane' });
  });

  it('reserves the status row with a placeholder while statuses load', () => {
    renderWithProviders(<FilterBar values={{ search: '', status_id: '' }} statuses={[]} statusesLoading onChange={vi.fn()} onReset={vi.fn()} />);
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  });

  it('offers every status as a segment, with All selected by default', () => {
    setup();
    const group = screen.getByRole('radiogroup', { name: 'Filter by status' });
    expect(group).toBeInTheDocument();
    expect(screen.getAllByRole('radio').map((radio) => radio.textContent)).toEqual(['All', 'New', 'Converted']);
    expect(screen.getByRole('radio', { name: 'All' })).toBeChecked();
  });

  it('applies the status filter immediately when a segment is chosen', async () => {
    const { onChange } = setup();
    await userEvent.click(screen.getByRole('radio', { name: 'Converted' }));

    expect(onChange).toHaveBeenCalledWith({ status_id: '2' });
  });

  it('marks the segment matching the current status as selected', () => {
    setup({ search: '', status_id: '2' });
    expect(screen.getByRole('radio', { name: 'Converted' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'All' })).not.toBeChecked();
  });

  it('returns to every status when All is chosen', async () => {
    const { onChange } = setup({ search: '', status_id: '2' });
    await userEvent.click(screen.getByRole('radio', { name: 'All' }));

    expect(onChange).toHaveBeenCalledWith({ status_id: '' });
  });

  it('moves the selection and focus with the arrow keys, wrapping at the ends', async () => {
    const { onChange } = setup({ search: '', status_id: '1' });
    screen.getByRole('radio', { name: 'New' }).focus();

    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith({ status_id: '2' });
    expect(screen.getByRole('radio', { name: 'Converted' })).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith({ status_id: '' });
    expect(screen.getByRole('radio', { name: 'All' })).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenLastCalledWith({ status_id: '2' });

    await userEvent.keyboard('{Home}');
    expect(onChange).toHaveBeenLastCalledWith({ status_id: '' });
  });

  it('keeps only the selected segment in the tab order', () => {
    setup({ search: '', status_id: '2' });
    expect(screen.getByRole('radio', { name: 'Converted' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('radio', { name: 'New' })).toHaveAttribute('tabindex', '-1');
  });

  it('does not select any segment for an unknown status id', () => {
    setup({ search: '', status_id: '99' }, []);
    expect(screen.getByRole('radio', { name: 'All' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'All' })).toHaveAttribute('tabindex', '0');
  });

  it('hides the clear link until a filter is applied', () => {
    setup();
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });

  it('offers clear for a status-only filter', () => {
    setup({ search: '', status_id: '2' });
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  });

  it('clears the search box and calls onReset', async () => {
    const { onReset, onChange } = setup({ search: 'jane', status_id: '2' });
    const input = screen.getByRole('searchbox', { name: 'Search leads' });
    expect(input).toHaveValue('jane');

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(onReset).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('clears only the search term from the field button', async () => {
    const { onChange, onReset } = setup({ search: 'jane', status_id: '2' });
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(screen.getByRole('searchbox', { name: 'Search leads' })).toHaveValue('');
    expect(onChange).toHaveBeenCalledWith({ search: '' });
    expect(onReset).not.toHaveBeenCalled();
  });
});
