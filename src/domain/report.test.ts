import { describe, expect, it } from 'vitest';
import { filingsFile } from '../data/source';
import { getObservations, getYears, toCrore } from './report';

describe('report', () => {
  const years = getYears(filingsFile.filings);
  const byYear = (year: string) => years.find((y) => y.year === year)!;

  it('converts units to crores', () => {
    expect(toCrore(1840000, 'rupees')).toBeCloseTo(0.184);
    expect(toCrore(214.7, 'lakhs')).toBeCloseTo(2.147);
  });
  it('uses the revision, keeps the gap and flags the odd unit', () => {
    expect(byYear('2021-22').filing?.id).toBe('S1171');
    expect(byYear('2020-21').revenue).toBeNull();
    expect(years.filter((y) => y.suspect).map((y) => y.year)).toEqual(['2023-24']);
  });
  it('raises four observations', () => {
    expect(getObservations(filingsFile)).toHaveLength(4);
  });
});
