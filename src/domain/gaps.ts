import { fullRupees, toRupees } from '../lib/money';
import { filingLabel } from './labels';
import type { Year } from './report';

export interface Gap {
  title: string;
  reason: string;
}

/** Why a year has no bar, using only what the filings show. null when the year is plotted. */
export function explainGap({ year, filing, suspect }: Year): Gap | null {
  if (!filing) {
    return {
      title: `${year}: no accounts`,
      reason:
        'The records we were given have no accounts for this year, so there is no revenue or profit to show. They do not say why.',
    };
  }
  if (suspect) {
    const full = fullRupees(toRupees(filing.revenue, filing.unit));
    return {
      title: `${year}: figures need checking`,
      reason: `Accounts were filed (${filingLabel(filing)}), but the unit looks wrong. They show revenue of ${filing.revenue} ${filing.unit} (${full}), far below the years on either side. The figures are left off the chart until checked.`,
    };
  }
  return null;
}
