/**
 * The homepage toolbar's click sounds: a short "tick" when a tool turns on and
 * a lower "tock" when it turns off. The browser makes the tones itself, so
 * there is no audio file to download.
 *
 * Call it from a click or key press only. Browsers block sound until the
 * visitor has done one of those.
 */

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

/** How long one sound lasts, in seconds. */
const LENGTH = 0.06;
/** Peak volume, from 0 to 1. Low, so it reads as a detail and not an alert. */
const VOLUME = 0.08;
/** Pitch in hertz at the start and end of each sound. */
const PITCH = {
  on: { from: 880, to: 1320 },
  off: { from: 660, to: 440 },
};

let context: AudioContext | null = null;

/** One shared audio context, made on first use. Null where the browser has none. */
function getContext() {
  if (context) {
    return context;
  }
  const Ctor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
  if (!Ctor) {
    return null;
  }
  context = new Ctor();
  return context;
}

/** Play the on or off sound. Silent for visitors who ask for reduced motion. */
export function playToolSound(kind: 'on' | 'off') {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  try {
    const ctx = getContext();
    if (!ctx) {
      return;
    }
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const end = now + LENGTH;
    const { from, to } = PITCH[kind];

    const tone = ctx.createOscillator();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(from, now);
    tone.frequency.exponentialRampToValueAtTime(to, end);

    // A fast rise and a smooth fall, so the sound has no click at either end.
    const volume = ctx.createGain();
    volume.gain.setValueAtTime(0.0001, now);
    volume.gain.exponentialRampToValueAtTime(VOLUME, now + 0.005);
    volume.gain.exponentialRampToValueAtTime(0.0001, end);

    tone.connect(volume).connect(ctx.destination);
    tone.start(now);
    tone.stop(end);
  } catch {
    // Sound is a nicety. If the browser refuses, the toolbar still works.
  }
}
