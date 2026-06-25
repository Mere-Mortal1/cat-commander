import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AddMock from './AddMock';

describe('AddMock', () => {
  it('renders the form with all required fields', () => {
    render(<AddMock onAdd={vi.fn()} />);

    expect(screen.getByRole('heading', { name: /Add Mock Test/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g., 45')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g., 52')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g., 38')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g., 135')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g., 95.5')).toBeInTheDocument();
  });

  it('renders Full Mock and Sectional Mock toggle buttons', () => {
    render(<AddMock onAdd={vi.fn()} />);
    expect(screen.getByText('Full Mock')).toBeInTheDocument();
    expect(screen.getByText('Sectional Mock')).toBeInTheDocument();
  });

  it('calls onAdd with form data on submit', () => {
    const onAdd = vi.fn();
    render(<AddMock onAdd={onAdd} />);

    const dateInput = screen.getByDisplayValue(/\d{4}-\d{2}-\d{2}/);
    fireEvent.change(dateInput, { target: { value: '2024-03-01', name: 'date' } });

    fireEvent.change(screen.getByPlaceholderText('e.g., 45'), { target: { value: '45', name: 'varcScore' } });
    fireEvent.change(screen.getByPlaceholderText('e.g., 52'), { target: { value: '52', name: 'dilrScore' } });
    fireEvent.change(screen.getByPlaceholderText('e.g., 38'), { target: { value: '38', name: 'qaScore' } });
    fireEvent.change(screen.getByPlaceholderText('e.g., 135'), { target: { value: '135', name: 'overallScore' } });
    fireEvent.change(screen.getByPlaceholderText('e.g., 95.5'), { target: { value: '95.5', name: 'percentile' } });

    fireEvent.click(screen.getByRole('button', { name: /Add Mock Test/i }));

    expect(onAdd).toHaveBeenCalledWith({
      date: '2024-03-01',
      varcScore: 45,
      dilrScore: 52,
      qaScore: 38,
      overallScore: 135,
      percentile: 95.5,
    });
  });

  it('resets form after submission', () => {
    const onAdd = vi.fn();
    render(<AddMock onAdd={onAdd} />);

    const varcInput = screen.getByPlaceholderText('e.g., 45') as HTMLInputElement;
    fireEvent.change(varcInput, { target: { value: '45', name: 'varcScore' } });
    fireEvent.change(screen.getByPlaceholderText('e.g., 52'), { target: { value: '52', name: 'dilrScore' } });
    fireEvent.change(screen.getByPlaceholderText('e.g., 38'), { target: { value: '38', name: 'qaScore' } });
    fireEvent.change(screen.getByPlaceholderText('e.g., 135'), { target: { value: '135', name: 'overallScore' } });
    fireEvent.change(screen.getByPlaceholderText('e.g., 95.5'), { target: { value: '95.5', name: 'percentile' } });

    fireEvent.submit(screen.getByRole('button', { name: /Add Mock Test/i }));

    expect(varcInput.value).toBe('');
  });

  it('toggles between Full Mock and Sectional Mock modes', () => {
    render(<AddMock onAdd={vi.fn()} />);

    const sectionalBtn = screen.getByText('Sectional Mock');
    fireEvent.click(sectionalBtn);

    expect(sectionalBtn.className).toContain('bg-blue-600');
  });

  it('renders tips section', () => {
    render(<AddMock onAdd={vi.fn()} />);
    expect(screen.getByText(/Tips for accurate tracking/i)).toBeInTheDocument();
  });
});
