import { describe, expect, it } from 'vitest';
import { filingsFile } from '../data/source';
import { cleanFilings } from './filings';
import { groupByYear } from './timeline';

describe('groupByYear', () => {
  const groups = groupByYear(cleanFilings(filingsFile.filings));

  it('lists the newest financial year first', () => {
    expect(groups.map((g) => g.year)).toEqual([
      '2024-25', '2023-24', '2022-23', '2021-22', '2020-21', '2019-20', '2018-19', '2017-18', '2016-17',
    ]);
  });

  it('keeps every record', () => {
    expect(groups.flatMap((g) => g.filings)).toHaveLength(18);
  });
});
