import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { fullRupees } from '../../lib/money';

/** Keeps the displayed text as it is, and shows the complete amount on hover, focus or tap. */
export function Money({ rupees, children }: { rupees: number; children: ReactNode }) {
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number; below: boolean } | null>(null);

  const show = (element: HTMLElement) => {
    const box = element.getBoundingClientRect();
    // Kept inside the screen edges, and moved underneath when the sticky header would cover it.
    const below = box.top < 100;
    setPosition({
      left: Math.min(Math.max(box.left + box.width / 2, 80), document.documentElement.clientWidth - 80),
      top: below ? box.bottom + 6 : box.top - 6,
      below,
    });
  };
  const hide = () => setPosition(null);

  useEffect(() => {
    if (!position) return;
    // Not every phone moves focus on a tap elsewhere, so that is watched directly.
    const outside = (event: PointerEvent) => {
      if (!anchor.current?.contains(event.target as Node)) hide();
    };
    window.addEventListener('scroll', hide, true);
    document.addEventListener('pointerdown', outside);
    return () => {
      window.removeEventListener('scroll', hide, true);
      document.removeEventListener('pointerdown', outside);
    };
  }, [position]);

  return (
    <span
      ref={anchor}
      tabIndex={0}
      aria-describedby={id}
      className="cursor-help underline decoration-dotted decoration-1 underline-offset-4"
      onPointerEnter={(event) => show(event.currentTarget)}
      // Touch screens report "leave" as soon as a tap ends, so only a mouse closes it this way.
      onPointerLeave={(event) => event.pointerType === 'mouse' && hide()}
      onFocus={(event) => show(event.currentTarget)}
      onClick={(event) => show(event.currentTarget)}
      onBlur={hide}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && position) {
          event.preventDefault();
          hide();
        }
      }}
    >
      {children}
      <span
        id={id}
        role="tooltip"
        hidden={!position}
        style={position ? { left: position.left, top: position.top } : undefined}
        className={`pointer-events-none fixed z-50 -translate-x-1/2 rounded-md bg-ink px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-surface tabular-nums ${position?.below ? '' : '-translate-y-full'}`}
      >
        {fullRupees(rupees)}
      </span>
    </span>
  );
}
