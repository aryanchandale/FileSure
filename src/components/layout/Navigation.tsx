import { FileCheck2, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { SECTIONS } from './sections';
import { useActiveSection } from './useActiveSection';

const IDS = SECTIONS.map((section) => section.id);

export function Navigation() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(IDS);

  const links = SECTIONS.map(({ id, label }) => (
    <li key={id}>
      <a
        href={`#${id}`}
        onClick={() => setOpen(false)}
        aria-current={active === id ? 'location' : undefined}
        className="block rounded-md px-3 py-2.5 text-sm text-muted hover:text-ink aria-[current]:bg-accent-light aria-[current]:font-medium aria-[current]:text-accent-strong md:py-1.5"
      >
        {label}
      </a>
    </li>
  ));

  return (
    <header
      className="sticky top-0 z-20 border-b border-line bg-canvas"
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
    >
      <nav aria-label="Sections" className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between">
          <a href="#top" onClick={() => setOpen(false)} className="flex items-center gap-2 font-semibold">
            <FileCheck2 aria-hidden="true" className="size-5 text-accent" />
            FileSure
          </a>
          <ul className="hidden gap-1 md:-mr-3 md:flex">{links}</ul>
          <button
            type="button"
            className="-mr-2 grid size-11 place-items-center md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
        {open && (
          <ul id="mobile-menu" className="border-t border-line py-2 md:hidden">
            {links}
          </ul>
        )}
      </nav>
    </header>
  );
}
