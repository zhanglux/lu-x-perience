'use client';

import { useRef } from 'react';
import { Button, Tooltip, TooltipTrigger } from 'react-aria-components';
import { RocketIcon } from '@/components/ui/rocket';
import { BrainIcon } from '@/components/ui/brain';
import { SendIcon } from '@/components/ui/send';
import { CoffeeIcon } from '@/components/ui/coffee';
import { TerminalIcon } from '@/components/ui/terminal';

interface CommandPromptProps {
  /** Runs a command; its output appears in the page. */
  onCommand?: (command: string) => void;
}

/**
 * The look of a dock command button: outlined, with an icon before its name.
 * Shared with other sets of command buttons. A selected one fills slate.
 * It has no size: use COMMAND_BUTTON or COMMAND_BUTTON_COMPACT.
 */
export const COMMAND_BUTTON_BASE =
  'inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-control border border-line-strong bg-background font-mono font-medium text-foreground outline-none transition-colors duration-150 data-hovered:border-tint data-hovered:bg-tint data-selected:border-primary data-selected:bg-primary data-selected:text-primary-foreground data-pressed:translate-y-px data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary motion-reduce:transition-none';

/** The small size: 14px type with 6/10 padding. */
const COMMAND_SMALL = 'px-2.5 py-1.5 text-xs';

/** A dock button: small on phones, full size (16px type, 8/12 padding) from 640px. */
export const COMMAND_BUTTON = `${COMMAND_BUTTON_BASE} ${COMMAND_SMALL} sm:px-3 sm:py-2 sm:text-sm`;

/** For a row of command buttons inside a page column: small until 1024px, so the row fits on one line. */
export const COMMAND_BUTTON_COMPACT = `${COMMAND_BUTTON_BASE} ${COMMAND_SMALL} lg:px-3 lg:py-2 lg:text-sm`;

type AnimatedIconHandle = {
  startAnimation: () => void;
  stopAnimation: () => void;
};

interface Shortcut {
  cmd: string;
  label: string;
  Icon: React.ForwardRefExoticComponent<
    { size?: number; className?: string } & React.RefAttributes<AnimatedIconHandle>
  >;
}

const SHORTCUTS: Shortcut[] = [
  { cmd: 'projects', label: 'List my work', Icon: RocketIcon as Shortcut['Icon'] },
  { cmd: 'expertise', label: 'Skills and experience', Icon: BrainIcon as Shortcut['Icon'] },
  { cmd: 'about', label: 'How I work', Icon: TerminalIcon as Shortcut['Icon'] },
  { cmd: 'contact', label: 'Get in touch', Icon: SendIcon as Shortcut['Icon'] },
  { cmd: 'interview', label: 'A design challenge', Icon: CoffeeIcon as Shortcut['Icon'] },
];

/**
 * Command button (React Aria Button) that plays its animated icon while hovered/focused. The icon
 * is driven through its imperative handle so pointing anywhere on the button —
 * not just the small glyph — starts the animation. Styled to match the
 * outlined `IconLink` buttons used across the site.
 */
function ShortcutButton({
  cmd,
  label,
  Icon,
  onRun,
}: Shortcut & { onRun?: (cmd: string) => void }) {
  const iconRef = useRef<AnimatedIconHandle>(null);

  return (
    <TooltipTrigger delay={600}>
      <Button
        onPress={() => onRun?.(cmd)}
        onHoverStart={() => iconRef.current?.startAnimation()}
        onHoverEnd={() => iconRef.current?.stopAnimation()}
        onFocus={() => iconRef.current?.startAnimation()}
        onBlur={() => iconRef.current?.stopAnimation()}
        aria-label={label}
        className={COMMAND_BUTTON}
      >
        <Icon ref={iconRef} size={16} className="shrink-0" />
        <span className="capitalize">{cmd}</span>
      </Button>
      {/* Replaces the old title attribute: shows on hover and on keyboard focus. */}
      <Tooltip
        placement="top"
        offset={8}
        className="rounded-control bg-foreground px-2.5 py-1.5 text-xs font-medium text-background"
      >
        {label}
      </Tooltip>
    </TooltipTrigger>
  );
}

/**
 * A floating bar at the bottom centre of the page holding the five command
 * buttons. Pressing one runs its command; output appears in the page.
 */
export function CommandPrompt({ onCommand }: CommandPromptProps) {
  return (
    <nav
      aria-label="Sections"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-20 px-4"
    >
      <div className="pointer-events-auto mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-1.5 rounded-panel sm:gap-2 bg-dock p-2 backdrop-blur-md">
        {SHORTCUTS.map((s) => (
          <ShortcutButton key={s.cmd} {...s} onRun={onCommand} />
        ))}
      </div>
    </nav>
  );
}
