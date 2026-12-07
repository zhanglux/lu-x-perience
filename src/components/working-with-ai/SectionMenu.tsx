'use client';

// A sticky list of the page's four sections, shown beside them on wide screens. It marks
// the section in view in the page's stage colour.

import { useEffect, useState } from 'react';

export function SectionMenu({ sections }: { sections: readonly { id: string; heading: string }[] }) {
  const [active, setActive] = useState<string>(sections[0]?.id ?? '');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav aria-label="On this page" className="sticky top-8">
      <p className="font-mono text-2xs uppercase tracking-eyebrow text-muted-foreground">On this page</p>
      <ol className="mt-3 space-y-1 border-l border-line-subtle">
        {sections.map((s, i) => {
          const on = s.id === active;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={on ? 'location' : undefined}
                className={`-ml-px flex gap-2 border-l-2 py-1.5 pl-3 text-sm leading-5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--stage)] ${
                  on
                    ? 'border-[color:var(--stage)] font-medium text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <span className="font-mono text-2xs leading-5 text-[color:var(--stage)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {s.heading}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
