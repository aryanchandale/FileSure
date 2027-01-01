import { describe, expect, it } from 'vitest';
import { filingsFile } from '../data/source';
import { cleanFilings } from './filings';
import { filingLabel } from './labels';

describe('filingLabel', () => {
  const filings = cleanFilings(filingsFile.filings);
  const label = (id: string) => filingLabel(filings.find((f) => f.id === id)!);

  it('names documents in plain words', () => {
    expect(label('S1171')).toBe('Annual accounts 2021-22 (revised)');
    expect(label('S1190')).toBe('Loan repayment, 30 June 2019');
    expect(label('S1130')).toBe('Director departure: Arvind Rao');
  });

  it('gives every record its own name, without the ID', () => {
    const labels = filings.map(filingLabel);
    expect(new Set(labels).size).toBe(filings.length);
    expect(labels.join()).not.toMatch(/S\d{4}/);
  });
});
