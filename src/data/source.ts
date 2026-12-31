/** The only place the app reads the raw dataset. filings.json is never edited. */
import raw from './filings.json';
import type { FilingsFile } from './types';

const KNOWN_FORMS = new Set([
  'Incorporation',
  'Accounts',
  'Annual return',
  'Share allotment',
  'Loan registered',
  'Loan repaid',
  'Director joined',
  'Director left',
]);

const unknown = raw.filings.find((filing) => !KNOWN_FORMS.has(filing.form));
if (unknown) {
  throw new Error(`Filing ${unknown.id} has an unsupported form: ${unknown.form}`);
}

export const filingsFile = raw as unknown as FilingsFile;
