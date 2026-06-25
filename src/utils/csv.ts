import { MockTest } from '../types';

export interface CsvImportResult {
  mocks: MockTest[];
  totalRows: number;
  skippedRows: number;
  errors: string[];
}

const EXPECTED_HEADERS = ['Date', 'VARC Score', 'DILR Score', 'QA Score', 'Overall Score', 'Percentile'];

export const csv = {
  export: (mocks: MockTest[]): string => {
    const headers = EXPECTED_HEADERS;
    const rows = mocks.map(m => [
      m.date,
      m.varcScore,
      m.dilrScore,
      m.qaScore,
      m.overallScore,
      m.percentile,
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(',')),
    ].join('\n');
    
    return csvContent;
  },

  import: (csvContent: string): CsvImportResult => {
    const errors: string[] = [];
    const lines = csvContent.trim().split('\n');

    if (lines.length < 2) {
      return { mocks: [], totalRows: 0, skippedRows: 0, errors: ['CSV file is empty or has no data rows.'] };
    }

    const headerLine = lines[0].split(',').map(h => h.trim());
    if (headerLine.length !== 6) {
      errors.push(`Expected 6 columns but found ${headerLine.length} in header.`);
    }

    const mocks: MockTest[] = [];
    const totalRows = lines.length - 1;
    let skippedRows = 0;

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      if (values.length !== 6) {
        skippedRows++;
        errors.push(`Row ${i}: expected 6 columns but found ${values.length}.`);
        continue;
      }

      const mock: MockTest = {
        id: crypto.randomUUID(),
        date: values[0].trim(),
        varcScore: parseFloat(values[1]),
        dilrScore: parseFloat(values[2]),
        qaScore: parseFloat(values[3]),
        overallScore: parseFloat(values[4]),
        percentile: parseFloat(values[5]),
      };

      if (!isNaN(mock.varcScore) && !isNaN(mock.dilrScore) && !isNaN(mock.qaScore) && 
          !isNaN(mock.overallScore) && !isNaN(mock.percentile)) {
        mocks.push(mock);
      } else {
        skippedRows++;
        errors.push(`Row ${i}: contains non-numeric score values.`);
      }
    }

    return { mocks, totalRows, skippedRows, errors };
  },

  download: (mocks: MockTest[]): void => {
    try {
      const csvContent = csv.export(mocks);
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cat-mocks-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Failed to download CSV:', e);
      alert('Failed to export CSV file. Please try again.');
    }
  },
};
