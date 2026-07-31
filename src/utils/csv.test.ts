import { describe, it, expect, vi } from 'vitest';
import { csv } from './csv';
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
];

describe('csv.export', () => {
  it('generates correct CSV headers', () => {
    const result = csv.export(mockTests);
    const lines = result.split('\n');
    expect(lines[0]).toBe('Date,VARC Score,DILR Score,QA Score,Overall Score,Percentile');
  });

  it('generates correct CSV rows', () => {
    const result = csv.export(mockTests);
    const lines = result.split('\n');
    expect(lines[1]).toBe('2024-01-15,45,52,38,135,95.5');
    expect(lines[2]).toBe('2024-01-22,48,55,42,145,97.2');
  });

  it('returns only headers for empty array', () => {
    const result = csv.export([]);
    const lines = result.split('\n');
    expect(lines.length).toBe(1);
    expect(lines[0]).toBe('Date,VARC Score,DILR Score,QA Score,Overall Score,Percentile');
  });
});

describe('csv.import', () => {
  it('parses valid CSV content', () => {
    const csvContent = `Date,VARC Score,DILR Score,QA Score,Overall Score,Percentile
2024-01-15,45,52,38,135,95.5
2024-01-22,48,55,42,145,97.2`;

    const result = csv.import(csvContent);
    expect(result.length).toBe(2);
    expect(result[0].date).toBe('2024-01-15');
    expect(result[0].varcScore).toBe(45);
    expect(result[0].dilrScore).toBe(52);
    expect(result[0].qaScore).toBe(38);
    expect(result[0].overallScore).toBe(135);
    expect(result[0].percentile).toBe(95.5);
  });

  it('returns empty array for content with only headers', () => {
    const csvContent = 'Date,VARC Score,DILR Score,QA Score,Overall Score,Percentile';
    const result = csv.import(csvContent);
    expect(result).toEqual([]);
  });

  it('returns empty array for empty string', () => {
    const result = csv.import('');
    expect(result).toEqual([]);
  });

  it('skips rows with incorrect number of columns', () => {
    const csvContent = `Date,VARC Score,DILR Score,QA Score,Overall Score,Percentile
2024-01-15,45,52,38,135,95.5
2024-01-22,48,55`;

    const result = csv.import(csvContent);
    expect(result.length).toBe(1);
  });

  it('skips rows with non-numeric values', () => {
    const csvContent = `Date,VARC Score,DILR Score,QA Score,Overall Score,Percentile
2024-01-15,abc,52,38,135,95.5
2024-01-22,48,55,42,145,97.2`;

    const result = csv.import(csvContent);
    expect(result.length).toBe(1);
    expect(result[0].date).toBe('2024-01-22');
  });

  it('assigns unique IDs to imported mocks', () => {
    const csvContent = `Date,VARC Score,DILR Score,QA Score,Overall Score,Percentile
2024-01-15,45,52,38,135,95.5
2024-01-22,48,55,42,145,97.2`;

    const result = csv.import(csvContent);
    expect(result[0].id).toBeDefined();
    expect(result[1].id).toBeDefined();
    expect(result[0].id).not.toBe(result[1].id);
  });

  it('trims whitespace from date field', () => {
    const csvContent = `Date,VARC Score,DILR Score,QA Score,Overall Score,Percentile
 2024-01-15 ,45,52,38,135,95.5`;

    const result = csv.import(csvContent);
    expect(result[0].date).toBe('2024-01-15');
  });
});

describe('csv.download', () => {
  it('creates a blob and triggers download', () => {
    const createElementSpy = vi.spyOn(document, 'createElement');
    const revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test');

    const mockAnchor = {
      href: '',
      download: '',
      click: vi.fn(),
    };
    createElementSpy.mockReturnValue(mockAnchor as unknown as HTMLElement);

    csv.download(mockTests);

    expect(mockAnchor.href).toBe('blob:test');
    expect(mockAnchor.download).toMatch(/^cat-mocks-\d{4}-\d{2}-\d{2}\.csv$/);
    expect(mockAnchor.click).toHaveBeenCalled();
    expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:test');

    createElementSpy.mockRestore();
    revokeObjectURLSpy.mockRestore();
  });
});
