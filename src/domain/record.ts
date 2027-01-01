import type { Filing } from '../data/types';
import { formatDate } from '../lib/format';
import { toRupees } from '../lib/money';
import { toIsoDate } from './filings';

/** rupees is set only where the value is shown abbreviated. */
export type Row = [label: string, value: string, rupees?: number];

export interface RecordView {
  title: string;
  sections: { heading: string; rows: Row[] }[];
}

const inr = (amount: number) => `${amount < 0 ? '−' : ''}₹${Math.abs(amount).toLocaleString('en-IN')}`;

/** Amounts stay in the unit they were filed in. Nothing is converted or corrected. */
function details(filing: Filing): Row[] {
  switch (filing.form) {
    case 'Accounts': {
      const money = (value: number) =>
        filing.unit === 'rupees' ? inr(value) : `${inr(value)} ${filing.unit === 'lakhs' ? 'lakh' : 'crore'}`;
      const full = (value: number) => (filing.unit === 'rupees' ? undefined : toRupees(value, filing.unit));
      return [
        ['Revenue', money(filing.revenue), full(filing.revenue)],
        [filing.profit < 0 ? 'Loss' : 'Profit', money(Math.abs(filing.profit)), full(Math.abs(filing.profit))],
        ['Unit stated in the filing', filing.unit],
        ...(filing.note ? [['Note on the filing', filing.note] as Row] : []),
      ];
    }
    case 'Incorporation':
      return [['Directors', filing.directors.join(', ')], ['Capital', inr(filing.capital_inr)]];
    case 'Annual return':
      return [['Shareholders', String(filing.shareholders)]];
    case 'Share allotment':
      return [['Shares allotted', filing.shares.toLocaleString('en-IN')], ['Amount raised', inr(filing.raised_inr)]];
    case 'Loan registered':
    case 'Loan repaid':
      return [['Lender', filing.lender], ['Amount', inr(filing.amount_inr)]];
    case 'Director joined':
    case 'Director left':
      return [['Director', filing.name]];
  }
}

const TITLES: Record<Filing['form'], string> = {
  Incorporation: 'Company incorporation',
  Accounts: 'Annual accounts',
  'Annual return': 'Annual return',
  'Share allotment': 'Share allotment',
  'Loan registered': 'Loan registration',
  'Loan repaid': 'Loan repayment',
  'Director joined': 'Director appointment',
  'Director left': 'Director departure',
};

export function viewRecord(filing: Filing): RecordView {
  return {
    title: TITLES[filing.form],
    sections: [
      {
        heading: 'Filing',
        rows: [
          ['Reference number', filing.id],
          ['Date filed', formatDate(toIsoDate(filing.filed))],
          ...(filing.financial_year ? [['Financial year', filing.financial_year] as Row] : []),
        ],
      },
      { heading: 'What was filed', rows: details(filing) },
    ],
  };
}
