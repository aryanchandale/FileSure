import { describe, expect, it } from 'vitest';
import { filingsFile } from '../data/source';
import { explainGap } from './gaps';
import { getYears } from './report';

describe('explainGap', () => {
  const gaps = getYears(filingsFile.filings).flatMap((year) => explainGap(year) ?? []);

  it('explains only the two years without bars', () => {
    expect(gaps.map((gap) => gap.title)).toEqual(['2020-21: no accounts', '2023-24: figures need checking']);
  });

  it('quotes the filed figure for the doubtful year', () => {
    expect(gaps[1]!.reason).toContain('8.91 lakhs (₹8,91,000)');
    expect(gaps[1]!.reason).toContain('Annual accounts 2023-24');
  });
});
