/**
 * The homepage hero's entrance plays once per browser tab. This key marks it as
 * played, both in sessionStorage and as a class on <html> (see globals.css).
 */
export const HERO_ENTERED = 'hero-entered';

/** Runs before the first paint, so a return visit shows the hero in place at once. */
export const heroEnteredScript = `try{if(sessionStorage.getItem('${HERO_ENTERED}'))document.documentElement.classList.add('${HERO_ENTERED}')}catch(e){}`;

type Side = 'left' | 'right' | 'top' | 'bottom';

/** How far off its place a piece starts: one `space-24` step, towards each side. */
const START: Record<Side, [x: string, y: string]> = {
  left: ['calc(var(--space-24) * -1)', '0px'],
  right: ['var(--space-24)', '0px'],
  top: ['0px', 'calc(var(--space-24) * -1)'],
  bottom: ['0px', 'var(--space-24)'],
};

/**
 * The CSS variables for a piece of the entrance: `n` is its place in the order,
 * `from` the side it slides in from, and `twist` how far it is turned as it comes
 * in, as a multiple of the `tilt-enter` token (negative turns it the other way).
 * Without `from`, it comes in where it stands.
 */
export const step = (n: number, from?: Side, twist = 0) =>
  ({
    '--step': n,
    ...(from ? { '--from-x': START[from][0], '--from-y': START[from][1] } : {}),
    ...(twist ? { '--twist': twist } : {}),
  }) as React.CSSProperties;
