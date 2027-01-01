import { CalendarRange, FlaskConical, TriangleAlert } from 'lucide-react';
import type { CompanyOverview } from '../../domain/company';
import { formatDate } from '../../lib/format';
import { SourceLinks, type OpenSources } from '../report/Sources';
import { Badge } from '../ui/Badge';

export function CompanyHeader({ overview, open }: { overview: CompanyOverview; open: OpenSources }) {
  const { name, dataNote, incorporation, directors, firstYear, lastYear, missingYears } = overview;

  const facts: { label: string; value: string; sourceId?: string }[] = [];
  if (incorporation) {
    facts.push({ label: 'Incorporation filed', value: formatDate(incorporation.date), sourceId: incorporation.sourceId });
  }
  if (directors.length > 0) facts.push({ label: 'Directors on record', value: directors.join(', ') });

  return (
    <div className="py-8 sm:py-10">
      <div className="flex flex-wrap gap-2">
        {firstYear && lastYear && (
          <Badge icon={CalendarRange}>
            Accounts FY {firstYear} to {lastYear}
          </Badge>
        )}
        {missingYears.length > 0 && (
          <Badge icon={TriangleAlert} tone="warning">
            No accounts for {missingYears.join(', ')}
          </Badge>
        )}
        <Badge icon={FlaskConical}>Fictional data</Badge>
      </div>
      <h1 className="mt-4 text-3xl sm:text-4xl">{name}</h1>
      <dl className="mt-4 flex flex-col gap-3 text-sm sm:flex-row sm:gap-10">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-muted">{fact.label}</dt>
            <dd className="mt-0.5 font-medium">
              {fact.value}
              {fact.sourceId && <SourceLinks ids={[fact.sourceId]} open={open} caption="kind" />}
            </dd>
          </div>
        ))}
      </dl>
      <p className="sr-only">{dataNote}</p>
    </div>
  );
}
