import type { Filing } from '../data/types';

/** The stated financial year, otherwise the April to March year of the filing date (YYYY-MM-DD). */
function financialYear(filing: Filing): string {
  if (filing.financial_year) return filing.financial_year;
  const [year = 0, month = 0] = filing.filed.split('-').map(Number);
  const start = month >= 4 ? year : year - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

/** Newest year first, and newest filing first within a year. Expects cleaned filings. */
export function groupByYear(filings: Filing[]) {
  const groups = new Map<string, Filing[]>();
  for (const filing of [...filings].sort((a, b) => b.filed.localeCompare(a.filed))) {
    const year = financialYear(filing);
    groups.set(year, [...(groups.get(year) ?? []), filing]);
  }
  return [...groups]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([year, items]) => ({ year, filings: items }));
}
