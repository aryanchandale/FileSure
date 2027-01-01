import type { Filing, FilingsFile, MoneyUnit } from '../data/types';
import { toRupees } from '../lib/money';
import { cleanFilings } from './filings';

type Accounts = Extract<Filing, { form: 'Accounts' }>;

const PER_CRORE: Record<MoneyUnit, number> = { rupees: 1e7, lakhs: 100, crores: 1 };
export const toCrore = (value: number, unit: MoneyUnit) => value / PER_CRORE[unit];

export interface Year {
  year: string;
  /** null when no accounts were filed. Values are in crores. */
  revenue: number | null;
  profit: number | null;
  filing: Accounts | null;
  superseded: Accounts[];
  /** True when the stated unit looks wrong. */
  suspect: boolean;
}

export function getYears(filings: Filing[]): Year[] {
  const accounts = cleanFilings(filings).filter((f): f is Accounts => f.form === 'Accounts' && !!f.financial_year);
  if (accounts.length === 0) return [];
  const starts = accounts.map((f) => Number(f.financial_year!.slice(0, 4)));
  const years: Year[] = [];
  for (let start = Math.min(...starts); start <= Math.max(...starts); start++) {
    const year = `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
    // cleanFilings sorts by date, so the last one is the latest revision.
    const matches = accounts.filter((f) => f.financial_year === year);
    const filing = matches.pop() ?? null;
    years.push({
      year,
      revenue: filing && toCrore(filing.revenue, filing.unit),
      profit: filing && toCrore(filing.profit, filing.unit),
      filing,
      superseded: matches,
      suspect: false,
    });
  }
  // Suspect: revenue under a tenth of both neighbouring years.
  return years.map((y, i) => {
    const near = [years[i - 1]?.revenue, years[i + 1]?.revenue];
    const suspect = y.revenue !== null && near.every((n) => n != null && y.revenue! < n / 10);
    return { ...y, suspect };
  });
}

export interface Observation {
  title: string;
  detail: string;
  sources: string[];
  /** An abbreviated amount quoted in the detail, with its full value. */
  amount?: { text: string; rupees: number };
}

export function getObservations(file: FilingsFile): Observation[] {
  const filings = cleanFilings(file.filings);
  const years = getYears(file.filings);
  const out: Observation[] = [];
  years.forEach((y, i) => {
    if (!y.filing) {
      const near = [years[i - 1], years[i + 1]].flatMap((n) => (n?.filing ? [n.filing.id] : []));
      out.push({ title: `No accounts for ${y.year}`, detail: 'The data has no accounts filing for this year.', sources: near });
      return;
    }
    if (y.suspect) {
      out.push({
        title: `${y.year} figures look mislabelled`,
        detail: `Filed as ${y.filing.revenue} ${y.filing.unit} of revenue, far below the years on either side. The unit may be wrong. These figures are left out of the chart and totals.`,
        sources: [y.filing.id],
        amount: {
          text: `${y.filing.revenue} ${y.filing.unit}`,
          rupees: toRupees(y.filing.revenue, y.filing.unit),
        },
      });
    }
    if (y.superseded.length > 0) {
      out.push({
        title: `${y.year} accounts were revised`,
        detail: 'The latest filing is used. Earlier figures remain in the source records.',
        sources: [...y.superseded.map((f) => f.id), y.filing.id],
      });
    }
  });
  for (const repaid of filings) {
    if (repaid.form !== 'Loan repaid') continue;
    const loan = filings.find((f) => f.form === 'Loan registered' && f.lender === repaid.lender && f.amount_inr === repaid.amount_inr);
    if (loan && repaid.filed < loan.filed) {
      out.push({
        title: 'Loan repayment is dated before the loan',
        detail: `The ${repaid.lender} repayment is filed earlier than the loan registration. Check the dates before relying on the loan's status.`,
        sources: [repaid.id, loan.id],
      });
    }
  }
  return out;
}

export function describeFiling(f: Filing): string {
  const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
  switch (f.form) {
    case 'Incorporation': return `Incorporated with capital of ${inr(f.capital_inr)}`;
    case 'Accounts': return `Accounts for ${f.financial_year}${f.note ? ` (${f.note.toLowerCase()})` : ''}`;
    case 'Annual return': return `Annual return: ${f.shareholders} shareholders`;
    case 'Share allotment': return `${f.shares.toLocaleString('en-IN')} shares allotted, raising ${inr(f.raised_inr)}`;
    case 'Loan registered': return `Loan of ${inr(f.amount_inr)} from ${f.lender} registered`;
    case 'Loan repaid': return `Loan of ${inr(f.amount_inr)} from ${f.lender} repaid`;
    case 'Director joined': return `${f.name} joined as director`;
    case 'Director left': return `${f.name} left as director`;
  }
}
