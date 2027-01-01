import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Appears once the reader is more than about one screen down. */
export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight * 0.8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  if (!visible) return null;

  const toTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      aria-label="Scroll to top"
      onClick={toTop}
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 grid size-11 place-items-center rounded-full border border-line bg-canvas text-accent-strong shadow-md hover:border-accent hover:bg-accent-light sm:right-6"
    >
      <ArrowUp aria-hidden="true" className="size-5" />
    </button>
  );
}
