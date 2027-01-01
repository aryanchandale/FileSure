import type { Filing } from '../data/types';
import { formatDate } from '../lib/format';
import { toIsoDate } from './filings';

/** The kind of document in plain words. */
export const FILING_KINDS: Record<Filing['form'], string> = {
  Incorporation: 'Incorporation record',
  Accounts: 'Annual accounts',
  'Annual return': 'Annual return',
  'Share allotment': 'Share allotment',
  'Loan registered': 'Loan registration',
  'Loan repaid': 'Loan repayment',
  'Director joined': 'Director appointment',
  'Director left': 'Director departure',
};

/** A readable name built only from what the filing states. IDs stay internal. */
export function filingLabel(filing: Filing): string {
  const kind = FILING_KINDS[filing.form];
  switch (filing.form) {
    case 'Incorporation':
      return kind;
    case 'Accounts':
      return `${kind} ${filing.financial_year}${filing.note ? ` (${filing.note.toLowerCase()})` : ''}`;
    case 'Annual return':
      return `${kind} ${filing.financial_year}`;
    case 'Director joined':
    case 'Director left':
      return `${kind}: ${filing.name}`;
    default:
      return `${kind}, ${formatDate(toIsoDate(filing.filed))}`;
  }
}
