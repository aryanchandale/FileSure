import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  DefaultTooltipContent,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts';
import { TriangleAlert } from 'lucide-react';
import { filingsFile } from '../../data/source';
import { cleanFilings } from '../../domain/filings';
import { explainGap } from '../../domain/gaps';
import { groupByYear } from '../../domain/timeline';
import { describeFiling, getObservations, getYears, type Year } from '../../domain/report';
import { formatDate } from '../../lib/format';
import { fullRupees, toRupees } from '../../lib/money';
import { Card } from '../ui/Card';
import { Money } from '../ui/Money';
import { SourceLinks, type OpenSources } from './Sources';

const years = getYears(filingsFile.filings);
const usable = years.filter((y) => y.filing && !y.suspect);
const first = usable[0];
const latest = usable[usable.length - 1];
const observations = getObservations(filingsFile);

const crore = (n: number) => `${n < 0 ? '−\u2060' : ''}₹${Math.abs(n).toFixed(2)} crore`;
/** The rounded crore text, with the exact rupee amount on hover. */
const Crore = ({ n }: { n: number }) => <Money rupees={toRupees(n, 'crores')}>{crore(n)}</Money>;
const inChart = (n: number) => (
  <>
    {crore(n)}
    <br />
    {fullRupees(toRupees(n, 'crores'))}
  </>
);

/** Axis amounts are in crores; the browser shows the title on hover. */
function CroreTick({ x, y, payload }: { x?: number | string; y?: number | string; payload?: { value: number } }) {
  const value = payload?.value ?? 0;
  return (
    <text x={x} y={y} textAnchor="end" dominantBaseline="middle" fontSize={12} fill="var(--color-muted)" style={{ cursor: 'help' }}>
      <title>{fullRupees(toRupees(value, 'crores'))}</title>
      {value}
    </text>
  );
}
const result = (y: Year) => (
  <span className={y.profit! < 0 ? 'text-loss' : undefined}>
    {y.profit! < 0 ? 'loss' : 'profit'} of <Crore n={Math.abs(y.profit!)} />
  </span>
);

/** Years with no bar explain why; other years keep the usual tooltip. */
function ChartTooltip(props: TooltipContentProps) {
  const year = years.find((y) => y.year === props.label);
  const gap = year && explainGap(year);
  if (!gap) return <DefaultTooltipContent {...props} />;
  if (!props.active) return null;
  return (
    <div className="w-52 rounded-md border border-line bg-surface p-3 text-xs whitespace-normal shadow-sm">
      <p className="font-semibold">{gap.title}</p>
      <p className="mt-1 text-muted">{gap.reason}</p>
    </div>
  );
}

export function Summary({ open }: { open: OpenSources }) {
  if (!first || !latest) return <Card>No usable accounts.</Card>;
  return (
    <Card>
      <p className="max-w-prose text-base leading-7 sm:text-lg sm:leading-8">
        Revenue was <Crore n={first.revenue!} /> in {first.year}, with a {result(first)}. By {latest.year} it was <Crore n={latest.revenue!} />, with a {result(latest)}.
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
    <div className="grid grid-cols-2 gap-3">
      {items.map(({ label, value }) => (
        <Card key={label}>
          <p className="text-sm text-muted">{label}, {latest.year}</p>
          <p className={`mt-1 text-xl font-semibold tracking-tight tabular-nums sm:text-3xl ${label === 'Loss' ? 'text-loss' : ''}`}><Crore n={value} /></p>
          <SourceLinks ids={[latest.filing!.id]} open={open} />
        </Card>
      ))}
    </div>
  );
}

export function Performance({ open }: { open: OpenSources }) {
  const data = years.map((y) => ({ year: y.year, Revenue: y.suspect ? null : y.revenue, Result: y.suspect ? null : y.profit }));
  return (
    <Card>
      <div className="mb-5 rounded-lg border border-line bg-accent-pale px-3 py-2.5 sm:px-4">
        <p className="text-sm font-medium">₹ crore</p>
        <p className="mt-1 text-sm text-muted">
          A gap means no accounts, or figures that look wrong. Hover or tap a gap to see why.{' '}
          <a href="#observations" className="inline-block py-1 font-medium text-accent-strong underline underline-offset-2">
            View observations
          </a>
        </p>
      </div>
      <h3 className="text-base">Revenue</h3>
      <div className="h-56" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            <XAxis dataKey="year" interval={0} fontSize={10} angle={-45} textAnchor="end" height={44} tickFormatter={(y: string) => y.slice(2)} />
            <YAxis width={40} tick={(props) => <CroreTick {...props} />} />
            <Tooltip filterNull={false} content={ChartTooltip} formatter={(v) => inChart(Number(v))} />
            <Bar dataKey="Revenue" fill="var(--color-accent)" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <h3 className="mt-6 text-base">Profit and loss</h3>
      <ul className="mt-1 mb-2 flex gap-4 text-sm">
        <li className="flex items-center gap-1.5"><span className="size-3 bg-profit" aria-hidden="true" />Profit (above zero)</li>
        <li className="flex items-center gap-1.5"><span className="size-3 bg-loss" aria-hidden="true" />Loss (below zero)</li>
      </ul>
      <div className="h-56" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            <XAxis dataKey="year" interval={0} fontSize={10} angle={-45} textAnchor="end" height={44} tickFormatter={(y: string) => y.slice(2)} />
            <YAxis width={40} tick={(props) => <CroreTick {...props} />} />
            <ReferenceLine y={0} stroke="var(--color-muted)" />
            <Tooltip
              filterNull={false}
              content={ChartTooltip}
              formatter={(v) => [inChart(Math.abs(Number(v))), Number(v) < 0 ? 'Loss' : 'Profit']}
            />
            <Bar dataKey="Result" isAnimationActive={false}>
              {data.map((d) => (
                <Cell key={d.year} fill={(d.Result ?? 0) < 0 ? 'var(--color-loss)' : 'var(--color-profit)'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer text-accent-strong">Show as table</summary>
        <div className="overflow-x-auto">
          <table className="mt-3 w-full text-left text-xs tabular-nums sm:text-sm [&_td]:py-2.5 [&_td]:pr-1.5 [&_td]:align-middle sm:[&_td]:pr-3 [&_th]:pr-1.5 sm:[&_th]:pr-3 [&_th]:pb-2 [&_th]:text-xs [&_th]:font-medium [&_th]:text-muted">
            <thead><tr><th>Year</th><th>Revenue</th><th>Profit or loss</th><th>Source</th></tr></thead>
            <tbody>
              {years.map((y) => (
                <tr key={y.year} className="border-t border-line">
                  <td className="whitespace-nowrap">{y.year}</td>
                  <td>{!y.filing ? 'Not filed' : y.suspect ? 'Unit in doubt' : <Crore n={y.revenue!} />}</td>
                  <td className={(y.profit ?? 0) < 0 ? 'text-loss' : ''}>{!y.filing || y.suspect ? '–' : <Crore n={y.profit!} />}</td>
                  <td>{y.filing && <SourceLinks ids={[y.filing.id]} open={open} caption="view" />}</td>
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
    <>
      <p className="mb-4 text-xs text-muted">
        Newest first. Records without a stated financial year are placed by filing date (April to March).
      </p>
      <ol className="space-y-6">
        {groupByYear(cleanFilings(filingsFile.filings)).map(({ year, filings }) => (
          <li key={year}>
            <h3 className="text-base">{year}</h3>
            <ol className="mt-2 border-l border-line pl-4">
              {filings.map((f) => (
                <li key={f.id} className="pb-4 last:pb-0">
                  <p className="text-xs text-muted">Filed {formatDate(f.filed)}</p>
                  <p className="text-sm">{describeFiling(f)}</p>
                  <SourceLinks ids={[f.id]} open={open} caption="kind" />
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </>
  );
}

export function Observations({ open }: { open: OpenSources }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {observations.map((o) => (
        <Card key={o.title}>
          <h3 className="flex items-start gap-2 text-base">
            <TriangleAlert aria-hidden="true" className="mt-1 size-4 shrink-0 text-warning" />
            {o.title}
          </h3>
          <p className="mt-2 max-w-prose text-sm text-muted">
            {o.amount ? (
              <>
                {o.detail.split(o.amount.text)[0]}
                <Money rupees={o.amount.rupees}>{o.amount.text}</Money>
                {o.detail.split(o.amount.text)[1]}
              </>
            ) : (
              o.detail
            )}
          </p>
          <SourceLinks ids={o.sources} open={open} />
        </Card>
      ))}
    </div>
  );
}
