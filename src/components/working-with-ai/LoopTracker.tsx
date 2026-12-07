'use client';

// A small loop pinned to the screen while you read the cards. It lights up the
// stage you're on and links to every stage. It shows only once the big loop
// diagram has scrolled away, and hides again at "What's next", so there are never
// two loops on screen. When hidden it is inert: no focus, no clicks.
//
// Below 2xl it is a thin bar across the top. From 2xl up there's room in the left
// margin, so it stands there as a short list.

import { Link } from '../aria';
import { MiniRing, focusRing } from './StageCard';
import { CARDS, STAGES } from './content';

export function LoopTracker({ current, visible }: { current: number; visible: boolean }) {
  const stage = current >= 0 ? STAGES[current] : undefined;
  const card = stage ? CARDS.find((c) => c.stage === stage.id) : undefined;

  return (
    <nav
      aria-label="Where you are in the loop"
      data-loop-tracker=""
      inert={!visible}
      className={`fixed inset-x-0 top-0 z-30 border-b border-line-subtle bg-background/95 backdrop-blur transition-[opacity,transform] duration-300 motion-reduce:transition-none 2xl:inset-x-auto 2xl:left-8 2xl:top-24 2xl:w-48 2xl:border-0 2xl:bg-transparent 2xl:backdrop-blur-none ${
        visible ? 'opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-1.5 sm:px-6 2xl:flex-col 2xl:items-start 2xl:px-0">
        <div className="flex min-w-0 flex-1 items-center gap-2 2xl:w-full" aria-hidden="true">
          <MiniRing stage={stage?.id ?? STAGES[0].id} className={stage ? '' : 'opacity-50'} />
          <p className="truncate font-mono text-xs text-foreground">
            {stage ? (
              <>
                <span className="text-primary-strong">
                  {stage.n} · {stage.label}
                </span>
                <span className="hidden sm:inline 2xl:hidden"> · {card?.heading}</span>
              </>
            ) : (
              'The loop'
            )}
          </p>
        </div>
        <ol className="flex shrink-0 gap-1 2xl:flex-col 2xl:gap-0.5">
          {STAGES.map((s, i) => {
            const on = i === current;
            return (
              <li key={s.id}>
                <Link
                  href={`#${s.slug}`}
                  aria-current={on ? 'location' : undefined}
                  className={`flex min-h-6 min-w-7 items-center justify-center gap-2 rounded-full px-1.5 font-mono text-2xs transition-colors 2xl:justify-start 2xl:px-2 2xl:py-1 ${focusRing} ${
                    on
                      ? 'bg-primary-strong text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <span>{s.n}</span>{' '}
                  <span className="sr-only 2xl:not-sr-only">{s.label}</span>
                  <span className="sr-only">: {CARDS.find((c) => c.stage === s.id)?.heading}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
