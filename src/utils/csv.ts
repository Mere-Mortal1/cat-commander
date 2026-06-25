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

      if (!isNaN(mock.varcScore) && !isNaN(mock.dilrScore) && !isNaN(mock.qaScore) && 
          !isNaN(mock.overallScore) && !isNaN(mock.percentile)) {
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
