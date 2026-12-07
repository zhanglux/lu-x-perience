'use client';

// A short looping clip on a card: muted, autoplaying and looping, with a pause
// control. Under reduced motion it doesn't autoplay; the reader can still press play.

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { Button } from 'react-aria-components';

export function Clip({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (reduced) {
      el.pause();
      setPlaying(false);
    } else {
      el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }, [reduced]);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <video
        ref={video}
        src={src}
        aria-label={alt}
        muted
        loop
        playsInline
        preload="metadata"
        className="block size-full object-cover"
      />
      <Button
        onPress={toggle}
        className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-foreground outline-none data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary"
      >
        {playing ? (
          <Pause className="size-3.5" aria-hidden="true" />
        ) : (
          <Play className="size-3.5" aria-hidden="true" />
        )}
        {playing ? 'Pause clip' : 'Play clip'}
      </Button>
    </div>
  );
}
