import { useEffect, useRef } from 'react';
import { filingsFile } from '../../data/source';
import { viewRecord } from '../../domain/record';
import { Money } from '../ui/Money';

export type OpenSources = (ids: string[]) => void;

export function SourceLinks({ ids, open }: { ids: string[]; open: OpenSources }) {
  return (
    <button type="button" className="text-xs text-accent underline" onClick={() => open(ids)}>
      Source {ids.join(', ')}
    </button>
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
    <dialog ref={ref} onClose={onClose} aria-labelledby="source-title" className="my-0 mr-0 ml-auto h-dvh max-h-none w-full max-w-md bg-surface p-5 text-ink backdrop:bg-ink/30">
      <button type="button" className="py-1 text-sm text-accent underline" onClick={onClose}>Close</button>
      <h2 id="source-title" className="mt-3 text-lg">Source records</h2>
      <p className="mt-1 text-sm text-muted">What each filing says, with amounts in the unit it was filed in.</p>
      {records.map((record, i) => {
        const { title, sections } = viewRecord(record);
        const copies = records.filter((r) => r.id === record.id);
        return (
          <article key={`${record.id}-${i}`} className="mt-4 rounded-card border border-line p-4">
            <h3 className="text-base">{title}</h3>
            {copies.length > 1 && (
              <p className="mt-1 text-xs text-warning">
                {record.id} appears {copies.length === 2 ? 'twice' : `${copies.length} times`} in the file. This is copy {copies.indexOf(record) + 1}.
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
          </article>
        );
      })}
    </dialog>
  );
}
