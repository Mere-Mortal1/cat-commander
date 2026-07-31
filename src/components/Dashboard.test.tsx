import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Dashboard from './Dashboard';
import { MockTest } from '../types';

// Mock recharts to avoid rendering issues in jsdom
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  LineChart: ({ children }: { children: React.ReactNode }) => <div data-testid="line-chart">{children}</div>,
  Line: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
  Legend: () => <div />,
  BarChart: ({ children }: { children: React.ReactNode }) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => <div />,
}));

const mockTests: MockTest[] = [
  {
    id: '1',
    date: '2024-01-15',
    varcScore: 45,
    dilrScore: 52,
    qaScore: 38,
    overallScore: 135,
    percentile: 95.5,
  },
  {
    id: '2',
    date: '2024-01-22',
    varcScore: 48,
    dilrScore: 55,
    qaScore: 42,
    overallScore: 145,
    percentile: 97.2,
  },
];

describe('Dashboard', () => {
  it('shows empty state when no mocks', () => {
    render(<Dashboard mocks={[]} onDelete={vi.fn()} />);
    expect(screen.getByText(/No mock tests yet/i)).toBeInTheDocument();
  });

  it('renders stats when mocks are provided', () => {
    render(<Dashboard mocks={mockTests} onDelete={vi.fn()} />);
    expect(screen.getByText(/Total Mocks/i)).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('displays percentile stat headings', () => {
    render(<Dashboard mocks={mockTests} onDelete={vi.fn()} />);
    expect(screen.getByText(/Best Percentile/i)).toBeInTheDocument();
    expect(screen.getByText(/Average Percentile/i)).toBeInTheDocument();
    expect(screen.getByText(/Latest Percentile/i)).toBeInTheDocument();
  });

  it('renders recent mocks with dates', () => {
    render(<Dashboard mocks={mockTests} onDelete={vi.fn()} />);
    expect(screen.getByText('2024-01-15')).toBeInTheDocument();
    expect(screen.getByText('2024-01-22')).toBeInTheDocument();
  });

  it('renders section stats', () => {
    render(<Dashboard mocks={mockTests} onDelete={vi.fn()} />);
    expect(screen.getByText('VARC')).toBeInTheDocument();
    expect(screen.getByText('DILR')).toBeInTheDocument();
    expect(screen.getByText('QA')).toBeInTheDocument();
  });
});
