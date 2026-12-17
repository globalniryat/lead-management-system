import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import StatusDistribution, { DonutChart } from '../src/components/StatusDistribution';
import { renderWithProviders } from './renderWithProviders';

const counts = [
  { status_id: 1, status_name: 'New', count: 6 },
  { status_id: 4, status_name: 'Follow-up', count: 3 },
  { status_id: 5, status_name: 'Converted', count: 1 },
  { status_id: 6, status_name: 'Not Interested', count: 0 },
];

describe('StatusDistribution', () => {
  it('describes the whole ring in its accessible label', () => {
    renderWithProviders(<StatusDistribution statusCounts={counts} total={10} />);
    expect(screen.getByRole('img', { name: 'Leads by status: New 6, Follow-up 3, Converted 1, Not Interested 0' })).toBeInTheDocument();
  });

  it('draws one arc per status that has leads, plus the track', () => {
    const { container } = renderWithProviders(<StatusDistribution statusCounts={counts} total={10} />);
    expect(container.querySelectorAll('svg circle')).toHaveLength(1 + 3);
  });

  it('lists every status with its count and share as the text alternative', () => {
    renderWithProviders(<StatusDistribution statusCounts={counts} total={10} />);
    const legend = screen.getByRole('list', { name: 'Leads by status' });
    const items = within(legend).getAllByRole('listitem');
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveTextContent('New');
    expect(items[0]).toHaveTextContent('6');
    expect(items[0]).toHaveTextContent('60%');
    expect(items[3]).toHaveTextContent('0%');
  });

  it('links each legend row to the leads list filtered by that status', () => {
    renderWithProviders(<StatusDistribution statusCounts={counts} total={10} />);
    expect(screen.getByRole('link', { name: /Follow-up/ })).toHaveAttribute('href', '/leads?status_id=4');
    expect(screen.getByRole('link', { name: /Converted/ })).toHaveAttribute('href', '/leads?status_id=5');
  });

  it('shows the total in the centre of the ring', () => {
    const { container } = renderWithProviders(<StatusDistribution statusCounts={counts} total={10} />);
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('10');
  });

  it('renders an empty ring with a clear label when there are no leads', () => {
    const { container } = renderWithProviders(<DonutChart segments={[{ id: 1, label: 'New', value: 0, color: '#007aff' }]} total={0} />);
    expect(screen.getByRole('img', { name: 'No leads yet' })).toBeInTheDocument();
    expect(container.querySelectorAll('svg circle')).toHaveLength(1);
  });

  it('draws a single status as a full ring without gaps', () => {
    const { container } = renderWithProviders(
      <DonutChart segments={[{ id: 1, label: 'New', value: 4, color: '#007aff' }, { id: 2, label: 'Converted', value: 0, color: '#34c759' }]} total={4} />,
    );
    const arcs = container.querySelectorAll('svg circle');
    expect(arcs).toHaveLength(2);
    const [dash, rest] = arcs[1].getAttribute('stroke-dasharray').split(' ').map(Number);
    expect(rest).toBeCloseTo(0, 5);
    expect(dash).toBeGreaterThan(400);
  });
});
