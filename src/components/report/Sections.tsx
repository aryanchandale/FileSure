import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { filingsFile } from '../../data/source';
import { cleanFilings } from '../../domain/filings';
import { describeFiling, getObservations, getYears, type Year } from '../../domain/report';
import { formatDate } from '../../lib/format';
import { Card } from '../ui/Card';
import { SourceLinks, type OpenSources } from './Sources';

const years = getYears(filingsFile.filings);
const usable = years.filter((y) => y.filing && !y.suspect);
const first = usable[0];
const latest = usable[usable.length - 1];
const observations = getObservations(filingsFile);

const crore = (n: number) => `₹${n.toFixed(2)} crore`;
const result = (y: Year) => (
  <span className={y.profit! < 0 ? 'text-loss' : undefined}>
    {y.profit! < 0 ? 'loss' : 'profit'} of {crore(Math.abs(y.profit!))}
  </span>
);

export function Summary({ open }: { open: OpenSources }) {
  if (!first || !latest) return <Card>No usable accounts.</Card>;
  return (
    <Card>
      <p className="max-w-prose">
        Revenue was {crore(first.revenue!)} in {first.year}, with a {result(first)}. By {latest.year} it was {crore(latest.revenue!)}, with a {result(latest)}.
        {observations.length > 0 && ` Read the ${observations.length} observations below before relying on the history.`}
      </p>
      <SourceLinks ids={[first.filing!.id, latest.filing!.id]} open={open} />
    </Card>
  );
}

export function Highlights({ open }: { open: OpenSources }) {
  if (!latest) return <Card>No usable accounts.</Card>;
  const items = [
    { label: 'Revenue', value: latest.revenue! },
    { label: latest.profit! < 0 ? 'Loss' : 'Profit', value: Math.abs(latest.profit!) },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map(({ label, value }) => (
        <Card key={label}>
          <p className="text-sm text-muted">{label}, {latest.year}</p>
          <p className={`text-2xl font-semibold ${label === 'Loss' ? 'text-loss' : ''}`}>{crore(value)}</p>
          <SourceLinks ids={[latest.filing!.id]} open={open} />
        </Card>
      ))}
    </div>
  );
}

export function Performance({ open }: { open: OpenSources }) {
  const data = years.map((y) => ({ year: y.year, Revenue: y.suspect ? null : y.revenue, Profit: y.suspect ? null : y.profit }));
  return (
    <Card>
      <p className="text-sm text-muted">₹ crore. Losses are shown in red. A gap means no accounts, or figures that look wrong.</p>
      <div className="h-72" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            <XAxis dataKey="year" fontSize={12} />
            <YAxis width={36} fontSize={12} />
            <Tooltip formatter={(v) => crore(Number(v))} />
            <Legend />
            <Bar dataKey="Revenue" fill="var(--color-accent)" />
            <Bar dataKey="Profit" fill="var(--color-profit)">
              {data.map((d) => (
                <Cell key={d.year} fill={(d.Profit ?? 0) < 0 ? 'var(--color-loss)' : 'var(--color-profit)'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer text-accent">Show as table</summary>
        <div className="overflow-x-auto">
          <table className="mt-2 w-full text-left">
            <thead><tr><th>Year</th><th>Revenue</th><th>Profit or loss</th><th>Source</th></tr></thead>
            <tbody>
              {years.map((y) => (
                <tr key={y.year} className="border-t border-line">
                  <td>{y.year}</td>
                  <td>{!y.filing ? 'Not filed' : y.suspect ? 'Unit in doubt' : crore(y.revenue!)}</td>
                  <td className={(y.profit ?? 0) < 0 ? 'text-loss' : ''}>{!y.filing || y.suspect ? '–' : crore(y.profit!)}</td>
                  <td>{y.filing && <SourceLinks ids={[y.filing.id]} open={open} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Card>
  );
}

export function Timeline({ open }: { open: OpenSources }) {
  return (
    <ol className="border-l border-line pl-4">
      {cleanFilings(filingsFile.filings).map((f) => (
        <li key={f.id} className="pb-4">
          <p className="text-xs text-muted">Filed {formatDate(f.filed)}</p>
          <p className="text-sm">{describeFiling(f)}</p>
          <SourceLinks ids={[f.id]} open={open} />
        </li>
      ))}
    </ol>
  );
}

export function Observations({ open }: { open: OpenSources }) {
  return (
    <div className="space-y-3">
      {observations.map((o) => (
        <Card key={o.title} tone="warning">
          <h3 className="text-base">{o.title}</h3>
          <p className="max-w-prose text-sm">{o.detail}</p>
          <SourceLinks ids={o.sources} open={open} />
        </Card>
      ))}
    </div>
  );
}
