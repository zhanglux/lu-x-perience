'use client';

// The picture side of a chapter. A toggle switches between the still image and
// the animated demo. The page opens on the image, so nothing moves until you ask.

import { useState, type ReactNode } from 'react';
import { playToolSound } from '@/lib/toolSound';
import { ToggleGroup } from '../ToggleGroup';
import type { Chapter } from './content';
import { ChapterStill } from './ChapterStills';
import { CardAnimation } from './CardAnimation';
import { DefineDemo, InstructDemo, ProcessDemo } from './MiniDemos';

type View = 'image' | 'animation';

const OPTIONS: { id: View; label: string }[] = [
  { id: 'image', label: 'Image' },
  { id: 'animation', label: 'Animation' },
];

const DEMOS: Record<Chapter['id'], (className: string) => ReactNode> = {
  define: (className) => <DefineDemo className={className} />,
  instruct: (className) => <InstructDemo className={className} />,
  evolve: (className) => <CardAnimation className={className} />,
  process: (className) => <ProcessDemo className={className} />,
};

export function ChapterVisual({ id, name }: { id: Chapter['id']; name: string }) {
  const [view, setView] = useState<View>('image');
  return (
    <div className="flex min-w-0 flex-col items-center gap-4 rounded-control bg-secondary p-4 md:p-6">
      <ToggleGroup
        aria-label={`${name}: image or animation`}
        size="sm"
        options={OPTIONS}
        selectedKey={view}
        onSelectionChange={(next) => {
          // The homepage toolbar's sounds: a tick for the animation, a lower tock back to the image.
          playToolSound(next === 'animation' ? 'on' : 'off');
          setView(next);
        }}
        className="self-end"
      />
      <div className="flex w-full flex-1 items-center justify-center">
        {view === 'image' ? (
          <ChapterStill id={id} />
        ) : (
          <div className="relative aspect-[13/9] w-full overflow-hidden rounded-card">
            {DEMOS[id]('size-full')}
          </div>
        )}
      </div>
    </div>
  );
}
