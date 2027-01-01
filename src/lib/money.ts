import type { MoneyUnit } from '../data/types';

const RUPEES_PER: Record<MoneyUnit, number> = { rupees: 1, lakhs: 100_000, crores: 10_000_000 };

/** Rounded to the paisa, which removes floating-point noise such as 21470000.000000004. */
export const toRupees = (value: number, unit: MoneyUnit) => Math.round(value * RUPEES_PER[unit] * 100) / 100;

/** The complete amount with Indian digit grouping, e.g. ₹2,40,00,000. */
export const fullRupees = (rupees: number) =>
  `${rupees < 0 ? '−' : ''}₹${Math.abs(rupees).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
