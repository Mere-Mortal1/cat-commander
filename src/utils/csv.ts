import { MockTest } from '../types';

export const csv = {
  export: (mocks: MockTest[]): string => {
    const headers = ['Date', 'VARC Score', 'DILR Score', 'QA Score', 'Overall Score', 'Percentile'];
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

  import: (csvContent: string): MockTest[] => {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) return [];

    const mocks: MockTest[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      if (values.length !== 6) continue;

      const mock: MockTest = {
        id: crypto.randomUUID(),
        date: values[0].trim(),
        varcScore: parseFloat(values[1]),
        dilrScore: parseFloat(values[2]),
        qaScore: parseFloat(values[3]),
        overallScore: parseFloat(values[4]),
        percentile: parseFloat(values[5]),
      };

      const isValidNumber = (n: number) => !isNaN(n) && isFinite(n);
      if (isValidNumber(mock.varcScore) && isValidNumber(mock.dilrScore) &&
          isValidNumber(mock.qaScore) && isValidNumber(mock.overallScore) &&
          isValidNumber(mock.percentile) && mock.date.length > 0) {
        mock.varcScore = Math.max(0, Math.min(100, mock.varcScore));
        mock.dilrScore = Math.max(0, Math.min(100, mock.dilrScore));
        mock.qaScore = Math.max(0, Math.min(100, mock.qaScore));
        mock.overallScore = Math.max(0, Math.min(300, mock.overallScore));
        mock.percentile = Math.max(0, Math.min(100, mock.percentile));
        mocks.push(mock);
      }
    }

    return mocks;
  },

  download: (mocks: MockTest[]): void => {
    const csvContent = csv.export(mocks);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cat-mocks-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
