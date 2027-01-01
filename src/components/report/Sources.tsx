import { FileText } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { filingsFile } from '../../data/source';
import { cleanFilings } from '../../domain/filings';
import { FILING_KINDS, filingLabel } from '../../domain/labels';
import { viewRecord } from '../../domain/record';
import { Money } from '../ui/Money';

export type OpenSources = (ids: string[]) => void;

const filings = cleanFilings(filingsFile.filings);

/** Shows the document's name, or a shorter caption where its year and details are already visible. */
interface SourceLinksProps {
  ids: string[];
  open: OpenSources;
  /** 'kind' reads "View annual return"; 'view' reads "View". The full name stays available to screen readers. */
  caption?: 'name' | 'kind' | 'view';
}

export function SourceLinks({ ids, open, caption = 'name' }: SourceLinksProps) {
  return (
    <span className="mt-2 flex flex-wrap gap-2">
      {ids.map((id) => {
        const filing = filings.find((f) => f.id === id);
        if (!filing) return null;
        const label = filingLabel(filing);
        return (
          <button
            key={id}
            type="button"
            title="View source record"
            aria-label={`View source record: ${label}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-2.5 py-1.5 text-left text-xs font-medium text-accent-strong hover:border-accent hover:bg-accent-light"
            onClick={() => open([id])}
          >
            <FileText aria-hidden="true" className="size-3.5 shrink-0" />
            {caption === 'name' ? label : caption === 'view' ? 'View' : `View ${FILING_KINDS[filing.form].toLowerCase()}`}
          </button>
        );
      })}
    </span>
  );
}

/** Shows the records as filed, in plain language. A native dialog handles focus and Escape. */
export function SourceDrawer({ ids, onClose }: { ids: string[] | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ids) ref.current?.showModal();
    else ref.current?.close();
  }, [ids]);
  const records = filingsFile.filings.filter((f) => ids?.includes(f.id));

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="source-title" className="my-0 mr-0 ml-auto h-dvh max-h-none w-full max-w-md overscroll-contain bg-surface p-5 text-ink backdrop:bg-ink/30">
      <button type="button" className="py-1 text-sm text-accent-strong underline" onClick={onClose}>Close</button>
      <h2 id="source-title" className="mt-3 text-lg">{records.length > 1 ? 'Source records' : 'Source record'}</h2>
      <p className="mt-1 text-sm text-muted">What each filing says, with amounts in the unit it was filed in.</p>
      {records.map((record, i) => {
        const { title, reference, sections } = viewRecord(record);
        const copies = records.filter((r) => r.id === record.id);
        return (
          <article key={`${record.id}-${i}`} className="mt-4 rounded-card border border-line p-4">
            <h3 className="text-base">{title}</h3>
            {copies.length > 1 && (
              <p className="mt-1 text-xs text-warning">
                This record appears {copies.length === 2 ? 'twice' : `${copies.length} times`} in the file. This is copy {copies.indexOf(record) + 1}.
              </p>
            )}
            {sections.map((section) => (
              <section key={section.heading} className="mt-3">
                <h4 className="text-xs font-semibold text-muted">{section.heading}</h4>
                <dl className="mt-1 divide-y divide-line text-sm">
                  {section.rows.map(([label, value, rupees]) => (
                    <div key={label} className="flex justify-between gap-4 py-2">
                      <dt className="text-muted">{label}</dt>
                      <dd className="text-right font-medium tabular-nums">
                        {rupees === undefined ? value : <Money rupees={rupees}>{value}</Money>}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
            <p className="mt-3 text-xs text-muted">Filing reference: {reference}</p>
          </article>
        );
      })}
    </dialog>
  );
}
