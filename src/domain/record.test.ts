import { describe, expect, it } from 'vitest';
import { filingsFile } from '../data/source';
import { viewRecord } from './record';

const view = (id: string) => viewRecord(filingsFile.filings.find((f) => f.id === id)!);
const values = (id: string) => Object.fromEntries(view(id).sections.flatMap((s) => s.rows));

describe('viewRecord', () => {
  it('keeps each amount in its filed unit', () => {
    expect(values('S1014')).toMatchObject({ Revenue: '₹18,40,000', Loss: '₹3,10,000' });
    expect(values('S1239').Revenue).toBe('₹8.91 lakh');
    expect(values('S1204').Revenue).toBe('₹6.38 crore');
  });

  it('can present every record', () => {
    for (const filing of filingsFile.filings) expect(viewRecord(filing).title).toBeTruthy();
  });
});
