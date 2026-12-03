'use client';

import { useEffect, useRef } from 'react';

/** Grid pitch and tile size in CSS pixels. */
const CELL = 12;
const TILE = 10;
/** How far from the pointer tiles light up, in CSS pixels. */
const REACH = 96;
/** Per-frame ease of a tile back to its resting level. */
const DECAY = 0.92;
const MAX_ALPHA = 0.6;
/** Tiles behind text are dimmed, and none rest there, so the copy stays easy to read. */
const TEXT_DIM = 0.5;
/** The opening wave: how fast its front travels and how deep the lit band is. */
const WAVE_SPEED = 750; // CSS pixels per second
const WAVE_BAND = 90;
/** The pattern the wave leaves behind: how many tiles stay, and how faint they are. */
const REST_DENSITY = 0.035;
const REST_MIN = 0.1;
const REST_MAX = 0.28;
/** Share of tiles drawn in the pink accent instead of the blue one. */
const PINK_SHARE = 0.3;

/** A colour token from :root as "r, g, b", so the canvas follows tokens.json and the theme. */
function tokenRgb(name: string, fallback: string): string {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) {
    return fallback;
  }
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

/** A stable 0–1 value per cell, so the resting pattern survives a resize. */
function hash(col: number, row: number, salt: number): number {
  let h = Math.imul(col + 1, 374761393) ^ Math.imul(row + 1, 668265263) ^ Math.imul(salt, 362437);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * A layer of square tiles behind the whole page. When `play` turns true, one
 * wave of tiles spreads out from the portrait (`[data-hero-portrait]`) and runs
 * down the page, leaving a faint scatter of tiles behind it. The front waits at
 * the bottom of the window and carries on as the page is scrolled. After that,
 * tiles only tint near the pointer inside `[data-tiles-hover]` (the hero) and fade back. With reduced motion on, the
 * resting pattern is simply there.
 *
 * Mount it as the first child of a `relative isolate` container. Elements marked
 * `data-tiles-quiet` (blocks of text) keep the pattern off and the wave dim.
 */
export function PageTiles({ play = false }: { play?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startWaveRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (play) {
      startWaveRef.current?.();
    }
  }, [play]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) {
      return;
    }

    const canHover = window.matchMedia('(hover: hover)');
    const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)');

    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let levels = new Float32Array(0);
    let rest = new Float32Array(0);
    let dim = new Float32Array(0);
    let pink = new Uint8Array(0);
    // off-system: fallbacks only, used if the tokens can't be read; the canvas needs plain rgb numbers.
    let blueRgb = '74, 89, 133';
    let pinkRgb = '190, 112, 165';
    let raf = 0;
    let last = 0;
    // The wave: where it started, how far its front has travelled, and how far it has to go.
    let wave: { x: number; y: number; front: number; reach: number } | null = null;
    // Before the wave there is no pattern; once it has passed, the whole pattern rests.
    let settled = !motionOk.matches;

    const layout = () => {
      const hostRect = host.getBoundingClientRect();
      dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      const nextCols = Math.ceil(hostRect.width / CELL);
      const nextRows = Math.ceil(hostRect.height / CELL);
      const previous = levels;
      const previousCols = cols;
      const previousRows = rows;
      cols = nextCols;
      rows = nextRows;
      levels = new Float32Array(cols * rows);
      rest = new Float32Array(cols * rows);
      dim = new Float32Array(cols * rows).fill(1);
      pink = new Uint8Array(cols * rows);
      blueRgb = tokenRgb('--primary', blueRgb);
      pinkRgb = tokenRgb('--pink', pinkRgb);

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const i = r * cols + c;
          pink[i] = hash(c, r, 3) < PINK_SHARE ? 1 : 0;
          if (hash(c, r, 1) < REST_DENSITY) {
            rest[i] = REST_MIN + hash(c, r, 2) * (REST_MAX - REST_MIN);
          }
          // Keep what is on screen through a resize (new terminal output grows the page).
          if (previousCols === cols && r < previousRows) {
            levels[i] = previous[r * previousCols + c];
          }
        }
      }

      // Text blocks: no resting tiles, and a dimmer wave.
      host.querySelectorAll('[data-tiles-quiet]').forEach((el) => {
        const rect = el.getBoundingClientRect();
        const c0 = Math.floor((rect.left - hostRect.left) / CELL);
        const c1 = Math.ceil((rect.right - hostRect.left) / CELL);
        const r0 = Math.floor((rect.top - hostRect.top) / CELL);
        const r1 = Math.ceil((rect.bottom - hostRect.top) / CELL);
        for (let r = Math.max(0, r0); r < Math.min(rows, r1); r += 1) {
          for (let c = Math.max(0, c0); c < Math.min(cols, c1); c += 1) {
            dim[r * cols + c] = TEXT_DIM;
            rest[r * cols + c] = 0;
          }
        }
      });

      if (wave) {
        wave.reach = Math.hypot(
          Math.max(wave.x, hostRect.width - wave.x),
          Math.max(wave.y, hostRect.height - wave.y),
        );
      }
    };

    const draw = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const hostRect = host.getBoundingClientRect();
      // Only the rows in the window are drawn, so a long page costs no more than a short one.
      const r0 = Math.max(0, Math.floor(-hostRect.top / CELL));
      const r1 = Math.min(rows, Math.ceil((window.innerHeight - hostRect.top) / CELL));

      let alive = false;
      if (wave) {
        // The front waits just past the bottom of the window until the page is scrolled.
        const limit = Math.hypot(Math.max(wave.x, hostRect.width - wave.x), r1 * CELL - wave.y) + WAVE_BAND;
        const next = Math.min(wave.front + WAVE_SPEED * dt, Math.max(wave.front, limit));
        alive = next > wave.front;
        wave.front = next;
        if (wave.front - WAVE_BAND > wave.reach) {
          wave = null;
          settled = true;
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const gap = (CELL - TILE) / 2;
      const size = Math.round(TILE * dpr);
      for (let r = r0; r < r1; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const i = r * cols + c;
          let target = settled ? rest[i] : 0;
          if (wave) {
            const behind = wave.front - Math.hypot((c + 0.5) * CELL - wave.x, (r + 0.5) * CELL - wave.y);
            if (behind >= 0) {
              target = rest[i];
              // Sparse on purpose, so it reads as scattered tiles and not a solid sweep.
              if (alive && behind <= WAVE_BAND && Math.random() < 0.1) {
                const lit = (1 - behind / WAVE_BAND) * (0.4 + Math.random() * 0.6);
                if (lit > levels[i]) {
                  levels[i] = lit;
                }
              }
            }
          }
          let level = levels[i];
          if (Math.abs(level - target) < 0.01) {
            level = target;
          } else {
            level = target + (level - target) * DECAY;
            alive = true;
          }
          levels[i] = level;
          if (level <= 0) {
            continue;
          }
          ctx.fillStyle = `rgba(${pink[i] ? pinkRgb : blueRgb}, ${level * MAX_ALPHA * dim[i]})`;
          ctx.fillRect(
            Math.round((hostRect.left + c * CELL + gap) * dpr),
            Math.round((hostRect.top + r * CELL + gap) * dpr),
            size,
            size,
          );
        }
      }
      raf = alive ? requestAnimationFrame(draw) : 0;
      if (!raf) {
        last = 0;
      }
    };

    const wake = () => {
      if (!raf) {
        raf = requestAnimationFrame(draw);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!canHover.matches || !motionOk.matches) {
        return;
      }
      // The pointer only stirs tiles inside the hero; the rest of the page stays still.
      const zone = host.querySelector('[data-tiles-hover]')?.getBoundingClientRect();
      if (!zone || event.clientY < zone.top || event.clientY > zone.bottom) {
        return;
      }
      const rect = host.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const span = Math.ceil(REACH / CELL);
      const pc = Math.floor(x / CELL);
      const pr = Math.floor(y / CELL);
      const lastRow = Math.min(rows - 1, Math.floor((zone.bottom - rect.top) / CELL) - 1);
      for (let r = Math.max(0, pr - span); r <= Math.min(lastRow, pr + span); r += 1) {
        for (let c = Math.max(0, pc - span); c <= Math.min(cols - 1, pc + span); c += 1) {
          const dist = Math.hypot((c + 0.5) * CELL - x, (r + 0.5) * CELL - y);
          if (dist >= REACH) {
            continue;
          }
          // Uneven on purpose: a scatter of tiles, not a solid spotlight.
          const level = Math.pow(1 - dist / REACH, 2) * (0.35 + Math.random() * 0.65);
          const i = r * cols + c;
          if (level > levels[i]) {
            levels[i] = level;
          }
        }
      }
      wake();
    };

    startWaveRef.current = () => {
      if (!motionOk.matches) {
        return;
      }
      const hostRect = host.getBoundingClientRect();
      const portrait = host.querySelector('[data-hero-portrait]')?.getBoundingClientRect();
      const x = portrait ? portrait.left + portrait.width / 2 - hostRect.left : hostRect.width;
      const y = portrait ? portrait.top + portrait.height / 2 - hostRect.top : 0;
      // Far enough to reach the furthest corner of the page.
      const reach = Math.hypot(Math.max(x, hostRect.width - x), Math.max(y, hostRect.height - y));
      wave = { x, y, front: 0, reach };
      wake();
    };

    const onLayoutChange = () => {
      layout();
      wake();
    };

    layout();
    wake();
    const resizeObserver = new ResizeObserver(onLayoutChange);
    resizeObserver.observe(host);
    window.addEventListener('resize', onLayoutChange);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('pointermove', onPointerMove);

    return () => {
      cancelAnimationFrame(raf);
      startWaveRef.current = null;
      resizeObserver.disconnect();
      window.removeEventListener('resize', onLayoutChange);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 size-full"
    />
  );
}
