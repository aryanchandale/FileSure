import { describe, expect, it } from 'vitest';
import { filingsFile } from '../data/source';
import { fullRupees, toRupees } from './money';

describe('full rupee amounts', () => {
  it('converts lakhs and crores with Indian grouping', () => {
    expect(fullRupees(toRupees(5.25, 'lakhs'))).toBe('₹5,25,000');
    expect(fullRupees(toRupees(2.4, 'crores'))).toBe('₹2,40,00,000');
    expect(fullRupees(toRupees(-22.6, 'lakhs'))).toBe('−₹22,60,000');
  });

  it('gives a whole number of rupees for every filed account', () => {
    for (const filing of filingsFile.filings) {
      if (filing.form !== 'Accounts') continue;
      expect(Number.isInteger(toRupees(filing.revenue, filing.unit))).toBe(true);
      expect(Number.isInteger(toRupees(filing.profit, filing.unit))).toBe(true);
    }
  });
});
