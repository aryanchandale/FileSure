import type { Filing } from '../data/types';
import { formatDate } from '../lib/format';
import { toIsoDate } from './filings';

export interface RecordView {
  title: string;
  sections: { heading: string; rows: [label: string, value: string][] }[];
}

const inr = (amount: number) => `${amount < 0 ? '−' : ''}₹${Math.abs(amount).toLocaleString('en-IN')}`;

/** Amounts stay in the unit they were filed in. Nothing is converted or corrected. */
function details(filing: Filing): [string, string][] {
  switch (filing.form) {
    case 'Accounts': {
      const money = (value: number) =>
        filing.unit === 'rupees' ? inr(value) : `${inr(value)} ${filing.unit === 'lakhs' ? 'lakh' : 'crore'}`;
      return [
        ['Revenue', money(filing.revenue)],
        [filing.profit < 0 ? 'Loss' : 'Profit', money(Math.abs(filing.profit))],
        ['Unit stated in the filing', filing.unit],
        ...(filing.note ? [['Note on the filing', filing.note] as [string, string]] : []),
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
          ...(filing.financial_year ? [['Financial year', filing.financial_year] as [string, string]] : []),
        ],
      },
      { heading: 'What was filed', rows: details(filing) },
    ],
  };
}
