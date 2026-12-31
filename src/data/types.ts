export type MoneyUnit = 'rupees' | 'lakhs' | 'crores';

interface BaseFiling {
  id: string;
  filed: string;
  financial_year: string | null;
}

export type Filing = BaseFiling &
  (
    | { form: 'Incorporation'; directors: string[]; capital_inr: number }
    | {
        form: 'Accounts';
        unit: MoneyUnit;
        revenue: number;
        profit: number;
        note?: string;
      }
    | { form: 'Annual return'; shareholders: number }
    | { form: 'Share allotment'; shares: number; raised_inr: number }
    | { form: 'Loan registered' | 'Loan repaid'; lender: string; amount_inr: number }
    | { form: 'Director joined' | 'Director left'; name: string }
  );

export interface FilingsFile {
  note: string;
  company: string;
  filings: Filing[];
}
