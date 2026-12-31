import type { Filing } from '../data/types';

/** Converts DD/MM/YYYY to YYYY-MM-DD. ISO dates pass through unchanged. */
export function toIsoDate(value: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (match) return `${match[3]}-${match[2]}-${match[1]}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  throw new Error(`Unrecognised date: ${value}`);
}

/**
 * Normalises dates, removes exact duplicates and sorts by filing date.
 * Records sharing an ID but differing in content are all kept.
 */
export function cleanFilings(filings: Filing[]): Filing[] {
  const unique = new Map<string, Filing>();
  for (const filing of filings) {
    const normalised = { ...filing, filed: toIsoDate(filing.filed) };
    const key = JSON.stringify(Object.entries(normalised).sort(([a], [b]) => a.localeCompare(b)));
    unique.set(key, normalised);
  }
  return [...unique.values()].sort((a, b) => a.filed.localeCompare(b.filed));
}
