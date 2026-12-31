import type { FilingsFile } from '../data/types';
import { cleanFilings } from './filings';

export interface CompanyOverview {
  name: string;
  dataNote: string;
  incorporation: { date: string; sourceId: string } | null;
  directors: string[];
  firstYear: string | null;
  lastYear: string | null;
  missingYears: string[];
}

const startYear = (financialYear: string) => Number(financialYear.slice(0, 4));

const toFinancialYear = (start: number) => `${start}-${String((start + 1) % 100).padStart(2, '0')}`;

export function getCompanyOverview(file: FilingsFile): CompanyOverview {
  const filings = cleanFilings(file.filings);
  let incorporation: CompanyOverview['incorporation'] = null;
  const directors = new Set<string>();
  const accountYears = new Set<number>();

  for (const filing of filings) {
    switch (filing.form) {
      case 'Incorporation':
        incorporation = { date: filing.filed, sourceId: filing.id };
        filing.directors.forEach((name) => directors.add(name));
        break;
      case 'Director joined':
        directors.add(filing.name);
        break;
      case 'Director left':
        directors.delete(filing.name);
        break;
      case 'Accounts':
        if (filing.financial_year) accountYears.add(startYear(filing.financial_year));
        break;
    }
  }

  const years = [...accountYears].sort((a, b) => a - b);
  const first = years[0];
  const last = years[years.length - 1];
  const missingYears: string[] = [];
  for (let year = first ?? 0; year < (last ?? 0); year++) {
    if (!accountYears.has(year)) missingYears.push(toFinancialYear(year));
  }

  return {
    name: file.company,
    dataNote: file.note,
    incorporation,
    directors: [...directors],
    firstYear: first === undefined ? null : toFinancialYear(first),
    lastYear: last === undefined ? null : toFinancialYear(last),
    missingYears,
  };
}
