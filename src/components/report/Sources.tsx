import { useEffect, useRef } from 'react';
import { filingsFile } from '../../data/source';

export type OpenSources = (ids: string[]) => void;

export function SourceLinks({ ids, open }: { ids: string[]; open: OpenSources }) {
  return (
    <button type="button" className="text-xs text-accent underline" onClick={() => open(ids)}>
      Source {ids.join(', ')}
    </button>
  );
}

/** Shows the records exactly as filed. A native dialog handles focus and Escape. */
export function SourceDrawer({ ids, onClose }: { ids: string[] | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ids) ref.current?.showModal();
    else ref.current?.close();
  }, [ids]);
  const records = filingsFile.filings.filter((f) => ids?.includes(f.id));
  return (
    <dialog ref={ref} onClose={onClose} aria-label="Source records" className="my-0 mr-0 ml-auto h-dvh max-h-none w-full max-w-md bg-surface p-5 text-ink backdrop:bg-ink/30">
      <button type="button" className="text-sm text-accent underline" onClick={onClose}>Close</button>
      <h2 className="mt-3 text-lg">Source records, as filed</h2>
      {records.map((record, i) => (
        <pre key={i} className="mt-3 overflow-x-auto rounded-card border border-line p-3 text-xs">{JSON.stringify(record, null, 2)}</pre>
      ))}
    </dialog>
  );
}
