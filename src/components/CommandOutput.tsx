'use client';

import { X } from 'lucide-react';
import { Button } from 'react-aria-components';

interface CommandOutputProps {
  command: string;
  children: React.ReactNode;
  onClose?: () => void;
}

export function CommandOutput({ command, children, onClose }: CommandOutputProps) {
  return (
    <div data-tiles-quiet className="px-6 py-4 border-t border-border bg-secondary/20">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 font-mono text-sm">
            <span className="text-primary-strong">❯</span>
            <span className="text-foreground">{command}</span>
          </div>
          {onClose && (
            <Button
              onPress={onClose}
              className="-m-3.5 flex size-11 items-center justify-center rounded-control text-muted-foreground outline-none transition-colors data-hovered:text-foreground data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:-outline-offset-4 data-focus-visible:outline-primary"
              aria-label="Close"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          )}
        </div>
        <div className="pl-4 border-l-2 border-output-rule">{children}</div>
      </div>
    </div>
  );
}
