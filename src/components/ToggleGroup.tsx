'use client';

import type { ReactNode } from 'react';
import { ToggleButton, ToggleButtonGroup, type Key } from 'react-aria-components';

export interface ToggleOption<K extends string> {
  id: K;
  /** One or two words. */
  label: string;
  icon?: ReactNode;
}

/**
 * One of two to four short options that changes a view in place, such as
 * Before / After. The site's copy of the design system's ToggleGroup: same
 * React Aria group, same look, in Tailwind classes on the site's tokens.
 *
 * Exactly one option is always selected. Screen readers hear a radio group;
 * arrow keys move between options, so don't use it where arrow keys already do
 * something else (the search case study's book turns pages with them).
 */
export function ToggleGroup<K extends string>({
  options,
  selectedKey,
  onSelectionChange,
  size = 'md',
  className = '',
  'aria-label': ariaLabel,
}: {
  options: ToggleOption<K>[];
  selectedKey: K;
  onSelectionChange: (id: K) => void;
  /** md: 36px options, 14px label. sm: 28px options, 13px label, beside a heading or caption. */
  size?: 'md' | 'sm';
  className?: string;
  'aria-label': string;
}) {
  return (
    <ToggleButtonGroup
      aria-label={ariaLabel}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[selectedKey]}
      onSelectionChange={(keys: Set<Key>) => {
        const [next] = keys;
        if (next !== undefined) onSelectionChange(String(next) as K);
      }}
      className={`inline-flex w-fit items-center gap-0.5 rounded-full border border-line-strong bg-background p-0.5 ${className}`}
    >
      {options.map((option) => (
        <ToggleButton
          key={option.id}
          id={option.id}
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-mono font-medium text-muted-foreground outline-none transition-colors data-hovered:text-foreground data-selected:bg-foreground data-selected:text-background data-disabled:cursor-not-allowed data-disabled:opacity-50 data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary motion-reduce:transition-none ${
            size === 'sm' ? 'min-h-7 px-3 py-1 text-2xs' : 'min-h-9 px-4 py-1.5 text-xs'
          }`}
        >
          {option.icon}
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
