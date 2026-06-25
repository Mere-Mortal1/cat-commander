import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import Insights from './Insights';
import { MockTest } from '../types';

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
  {
    id: '3',
    date: '2024-01-29',
    varcScore: 50,
    dilrScore: 58,
    qaScore: 44,
    overallScore: 152,
    percentile: 98.0,
  },
];

describe('Insights', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows empty state when no mocks', () => {
    render(<Insights mocks={[]} goal={99.9} />);
    expect(screen.getByText(/No insights yet/i)).toBeInTheDocument();
  });

  it('displays goal progress section', () => {
    render(<Insights mocks={mockTests} goal={99.9} />);
    expect(screen.getByText(/Goal Progress/i)).toBeInTheDocument();
  });

  it('displays strongest and weakest sections', () => {
    render(<Insights mocks={mockTests} goal={99.9} />);
    expect(screen.getByText(/Strongest Section/i)).toBeInTheDocument();
    expect(screen.getByText(/Weakest Section/i)).toBeInTheDocument();
  });

  it('shows section identifiers based on performance', () => {
    render(<Insights mocks={mockTests} goal={99.9} />);
    // DILR has highest average (52+55+58)/3 = 55, QA has lowest (38+42+44)/3 = 41.3
    expect(screen.getByText('DILR')).toBeInTheDocument();
    expect(screen.getByText('QA')).toBeInTheDocument();
  });

  it('displays improvement messages', () => {
    render(<Insights mocks={mockTests} goal={99.9} />);
    // Should show recommendations section
    expect(screen.getByText(/Recommendations/i)).toBeInTheDocument();
  });
});
