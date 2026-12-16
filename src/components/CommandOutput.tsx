'use client';

import { Button } from './Button';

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
            <Button variant="secondary" size="sm" onPress={onClose}>
              Close
            </Button>
          )}
        </div>
        <div className="pl-4 border-l-2 border-output-rule">{children}</div>
      </div>
    </div>
  );
}
