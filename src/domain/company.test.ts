import { describe, expect, it } from 'vitest';
import { filingsFile } from '../data/source';
import { getCompanyOverview } from './company';
import { cleanFilings, toIsoDate } from './filings';

describe('cleanFilings', () => {
  it('normalises the DD/MM/YYYY date', () => {
    expect(toIsoDate('29/10/2019')).toBe('2019-10-29');
  });

  it('counts the duplicated S1081 record once', () => {
    const cleaned = cleanFilings(filingsFile.filings);
    expect(cleaned).toHaveLength(18);
    expect(cleaned.filter((f) => f.id === 'S1081')).toHaveLength(1);
  });
});

describe('getCompanyOverview', () => {
  const overview = getCompanyOverview(filingsFile);

  it('derives the reporting period and the gap', () => {
    expect(overview.firstYear).toBe('2016-17');
    expect(overview.lastYear).toBe('2024-25');
    expect(overview.missingYears).toEqual(['2020-21']);
  });

  it('applies director changes', () => {
    expect(overview.directors).toEqual(['Meera Joshi', 'Farah Khan']);
  });
});
