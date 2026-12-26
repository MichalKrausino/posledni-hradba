// Times of day and characters of landscapes, and smooth changes between them.
import type { Env } from './renderer.js';
const n3 = (v: number[]): number[] => { const l = Math.hypot(v[0], v[1], v[2]); return v.map(q => q / l); };
const mk = (e: Partial<Env>): Env => ({ sun: n3(e.sun!), sunC: e.sunC!, sky: e.sky!, gnd: e.gnd!, rim: e.rim ?? [0.2, 0.24, 0.3], fog: e.fog!, fogP: e.fogP ?? [30, 0.012, 1.2, 0], exp: e.exp ?? 1.3, cloud: e.cloud ?? 0.45, vig: e.vig ?? [0, 0, 0, 0.28], grade: e.grade ?? [1.08, 0.12, 0], bloom: e.bloom ?? 0.55, wind: e.wind ?? [0.8, 0.35, 0, 0], amb: e.amb ?? [0.9, 0.9, 0.9] });
export const TIMES: Record<string, Env> = {
  rano: mk({ sun: [0.78, 0.50, 0.36], sunC: [1.42, 0.98, 0.64], sky: [0.40, 0.46, 0.62], gnd: [0.24, 0.20, 0.17], fog: [0.72, 0.62, 0.56], fogP: [24, 0.016, 1.0, 0.10], exp: 1.32, cloud: 0.35, amb: [0.92, 0.84, 0.80] }),
  den: mk({ sun: [-0.52, 0.76, 0.40], sunC: [1.44, 1.28, 1.00], sky: [0.40, 0.49, 0.68], gnd: [0.27, 0.23, 0.17], fog: [0.56, 0.68, 0.78], exp: 1.30, cloud: 0.55 }),
  zlato: mk({ sun: [-0.72, 0.54, 0.36], sunC: [1.72, 1.16, 0.62], sky: [0.40, 0.42, 0.56], gnd: [0.27, 0.20, 0.14], fog: [0.80, 0.62, 0.44], fogP: [26, 0.014, 1.0, 0.04], exp: 1.30, cloud: 0.4, amb: [0.95, 0.85, 0.75] }),
  soumrak: mk({ sun: [-0.86, 0.34, 0.26], sunC: [1.30, 0.56, 0.28], sky: [0.30, 0.27, 0.46], gnd: [0.15, 0.11, 0.14], rim: [0.36, 0.24, 0.26], fog: [0.44, 0.27, 0.32], fogP: [22, 0.018, 1.0, 0.10], exp: 1.40, cloud: 0.2, bloom: 0.7, amb: [0.62, 0.50, 0.56], vig: [0, 0, 0, 0.36] }),
  noc: mk({ sun: [0.42, 0.78, 0.34], sunC: [0.125, 0.19, 0.36], sky: [0.040, 0.062, 0.145], gnd: [0.014, 0.018, 0.04], rim: [0.10, 0.16, 0.30], fog: [0.012, 0.022, 0.06], fogP: [20, 0.03, 1.0, 0.06], exp: 1.65, cloud: 0.4, bloom: 1.0, amb: [0.16, 0.21, 0.36], vig: [0, 0, 0.02, 0.5], grade: [1.10, 0.10, 0] }),
  jeskyne: mk({ sun: [0.20, 0.92, 0.32], sunC: [0.40, 0.44, 0.66], sky: [0.17, 0.17, 0.30], gnd: [0.09, 0.07, 0.12], rim: [0.26, 0.26, 0.46], fog: [0.06, 0.055, 0.12], fogP: [20, 0.026, 0.8, 0.12], exp: 1.70, cloud: 0, bloom: 0.95, amb: [0.36, 0.36, 0.50], vig: [0, 0, 0, 0.46], wind: [0.1, 0.05, 0, 0], grade: [1.14, 0.12, 0] }),
};
export function blend(a: Env, b: Env, k: number): Env { const o: Record<string, unknown> = {}; for (const q of Object.keys(a) as (keyof Env)[]) { const x = a[q], y = b[q]; o[q] = typeof x === 'number' ? x + ((y as number) - x) * k : x.map((v, i) => v + ((y as number[])[i] - v) * k); } const e = o as unknown as Env; e.sun = n3(e.sun); return e; }
/** Position on the day's path: 0 dawn, 1 noon, 2 golden hour, 3 dusk, 4 night, 5 dawn again. The sun sets before the moon rises, so shadows never jump. */
export function timeOf(t: number, cave = false): Env {
  if (cave) { const e = { ...TIMES.jeskyne }; const k = t > 2.5 && t < 4.6 ? 1 : 0; if (k) { e.sunC = e.sunC.map(v => v * 0.75); } return e; }
  const L = [TIMES.rano, TIMES.den, TIMES.zlato, TIMES.soumrak, TIMES.noc, TIMES.rano], q = Math.min(4.999, Math.max(0, t)), i = Math.floor(q), k = q - i; if (i < 3) return blend(L[i], L[i + 1], k);
  const e = blend(L[i], L[i + 1], k), dim = Math.abs(k - 0.5) * 2; e.sun = k < 0.5 ? L[i].sun : L[i + 1].sun; e.sunC = (k < 0.5 ? L[i].sunC : L[i + 1].sunC).map(v => v * dim); return e;
}
/** Landscapes: colours of the ground and of the water, how much grass. */
export interface Biome { lay: number[]; tint: number[]; water: number; wa: number[]; wb: number[]; grass: number[]; lava?: boolean; glow?: number; cave?: boolean; snow?: boolean; tone?: number[] }
export const BIOMES: Record<string, Biome> = {
  udoli: { lay: [0, 1, 3, 4, 6, 5], tint: [1, 1, 1, 1], water: -0.42, wa: [0.36, 0.62, 0.62], wb: [0.10, 0.30, 0.42], grass: [0.22, 1, 1] },
  hvozd: { lay: [2, 0, 3, 4, 6, 5], tint: [1, 1, 1, 0.7], water: -0.42, wa: [0.34, 0.55, 0.52], wb: [0.08, 0.24, 0.32], grass: [0.26, 1.05, 0.8] },
  podzim: { lay: [1, 0, 3, 4, 6, 5], tint: [1.08, 0.98, 0.84, 1], water: -0.42, wa: [0.36, 0.56, 0.58], wb: [0.10, 0.27, 0.38], grass: [0.24, 1, 1] },
  snih: { lay: [7, 7, 3, 4, 6, 5], tint: [1, 1, 1, 0], water: -0.42, wa: [0.55, 0.75, 0.82], wb: [0.20, 0.40, 0.55], grass: [0.9, 0, 0], snow: true, tone: [0.94, 0.98, 1.06] },
  jeskyne: { lay: [10, 12, 3, 11, 11, 5], tint: [1, 1, 1, 0], water: -0.42, wa: [0.30, 0.62, 0.72], wb: [0.08, 0.22, 0.42], grass: [0.9, 0, 0], cave: true },
  popel: { lay: [8, 12, 3, 4, 9, 5], tint: [1, 0.96, 0.92, 0], water: -0.42, wa: [1, 0.4, 0.1], wb: [0.4, 0.1, 0.02], grass: [0.9, 0, 0], lava: true, glow: 1, tone: [1.05, 0.96, 0.9] },
};
