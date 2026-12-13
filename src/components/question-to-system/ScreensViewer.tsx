'use client';

// Key screens as one card: the screen on one side, the setup steps on the other.
//
// Each step is a plain button, so the Tab key reaches every one of them and
// Enter or Space shows its screen. The card never changes size: all screens and
// all captions are stacked in the same grid cell, and only the selected one is
// visible. Switching steps fades between them instead of moving anything.

import { useState } from 'react';
import { Button } from 'react-aria-components';
import { BUTTON_VARIANTS } from '../Button';
import type { Screen } from './content';

const focusRing =
  'outline-none data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary';

const fade = 'transition-opacity duration-300 ease-out motion-reduce:transition-none';

export function ScreensViewer({ screens, basePath }: { screens: Screen[]; basePath: string }) {
  const [index, setIndex] = useState(0);
  const current = screens[index];

  return (
    <div className="flex flex-col overflow-hidden rounded-card border border-line-subtle bg-card md:flex-row">
      {/* Every screen sits in the same cell; only the selected one shows. */}
      <div className="grid border-b border-line-subtle bg-background md:w-3/5 md:border-b-0 md:border-r">
        {screens.map((screen, i) => (
          <img
            key={screen.file}
            src={`${basePath}/search-2.0/screens/${screen.file}`}
            alt={i === index ? screen.alt : ''}
            aria-hidden={i !== index}
            width={1440}
            height={1024}
            draggable={false}
            className={`col-start-1 row-start-1 block h-auto w-full ${fade} ${i === index ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <ul aria-label="Setup steps" className="flex flex-col gap-1.5">
          {screens.map((screen, i) => {
            const selected = i === index;
            return (
              <li key={screen.file}>
                <Button
                  onPress={() => setIndex(i)}
                  aria-pressed={selected}
                  className={`flex w-full cursor-pointer items-start gap-3 rounded-control px-3 py-1.5 text-left transition-colors duration-150 data-pressed:translate-y-px ${BUTTON_VARIANTS.secondary} ${selected ? 'border-tint bg-tint' : ''} ${focusRing}`}
                >
                  <span
                    aria-hidden="true"
                    className={`font-mono text-xs leading-5 ${selected ? 'text-primary-strong' : 'text-muted-foreground'}`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-semibold leading-5 text-foreground">
                    {screen.title}
                    {screen.status === 'early-idea' && (
                      <span className="ml-2 inline-block whitespace-nowrap rounded-full border border-line-strong px-2 py-px align-[1px] font-mono text-2xs font-normal text-muted-foreground">
                        Early idea
                      </span>
                    )}
                  </span>
                </Button>
              </li>
            );
          })}
        </ul>

        {/* All captions share one cell, so the area is as tall as the longest
            caption and nothing around it moves. */}
        <div className="grid">
          {screens.map((screen, i) => (
            <p
              key={screen.file}
              aria-hidden={i !== index}
              className={`col-start-1 row-start-1 text-sm leading-6 text-foreground/85 ${fade} ${i === index ? 'opacity-100' : 'opacity-0'}`}
            >
              {screen.caption}
            </p>
          ))}
        </div>

        {/* Tells screen reader users which screen is showing after they press a step. */}
        <p className="sr-only" aria-live="polite">
          Showing step {index + 1} of {screens.length}: {current.title}
        </p>
      </div>
    </div>
  );
}
