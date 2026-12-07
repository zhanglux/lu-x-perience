import type { CSSProperties } from 'react';

/** Animation delay in seconds, plus any other custom properties a keyframe reads. */
export const at = (d: number, extra: Record<string, string> = {}) =>
  ({ '--d': `${d}s`, ...extra }) as CSSProperties;

/** Small text inside a scene, in the site's mono face. */
export const mono: CSSProperties = { fontFamily: 'var(--font-mono)' };
