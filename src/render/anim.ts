// Skeletons in motion. Every movement is a small function of time; at start all of them are worked out once into a texture and the graphics chip does the rest.
export type JointDef = [string, number, number, number, number];
export interface Clip { base: number; stride: number; n: number; dur: number; loop: boolean; hit: number }
export type Clips = Record<string, Clip>;
const D = Math.PI / 180, S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
/** Values at given moments joined by smooth curves: k(t, 0,a, .4,b, 1,c). */
function k(t: number, ...v: number[]): number { let i = 2; while (i < v.length - 2 && t > v[i]) i += 2; const a = v[i - 2], b = v[i]; let u = Math.min(1, Math.max(0, (t - a) / (b - a || 1))); u = u * u * (3 - 2 * u); return v[i - 1] + (v[i + 1] - v[i - 1]) * u; }
/** Like k, but the blow itself is quick: no easing out of the wind-up. */
function snap(t: number, a: number, b: number, from: number, to: number): number { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return from + (to - from) * u * u; }

class Pose {
  r: Float32Array; t: Float32Array; ix: Record<string, number> = {};
  constructor(readonly j: JointDef[]) { this.r = new Float32Array(j.length * 3); this.t = new Float32Array(j.length * 3); j.forEach((q, i) => { this.ix[q[0]] = i; }); }
  clear(): void { this.r.fill(0); this.t.fill(0); }
  a(n: string, x: number, y = 0, z = 0): void { const i = this.ix[n]; if (i === undefined) return; this.r[i * 3] += x; this.r[i * 3 + 1] += y; this.r[i * 3 + 2] += z; }
  m(n: string, x: number, y: number, z: number): void { const i = this.ix[n]; if (i === undefined) return; this.t[i * 3] += x; this.t[i * 3 + 1] += y; this.t[i * 3 + 2] += z; }
}
type Fn = (p: Pose, t: number) => void;
interface Def { f: Fn; dur: number; loop?: boolean; hit?: number }

/* ───────────── People ───────────── */
export interface Hum { w: 'mec' | 'kladivo' | 'kopi' | 'luk' | 'prak' | 'hul' | 'drap' | 'pest' | 'sekera' | 'kyj'; heavy?: number; hunch?: number; low?: number }
function stance(p: Pose, q: Hum, g = 1): void {
  const h = q.hunch ?? 0; p.a('chest', 10 * h); p.a('head', -8 * h);
  switch (q.w) {
    case 'mec': p.a('armR', -28 * g, 0, -6); p.a('foreR', -62 * g); p.a('armL', -34 * g, -42 * g, 8); p.a('foreL', -72 * g); break;
    case 'kladivo': case 'sekera': p.a('armR', -26 * g, 0, -4); p.a('foreR', -58 * g); p.a('armL', -40 * g, -38 * g, 4); p.a('foreL', -62 * g); break;
    case 'kyj': p.a('armR', -18 * g, 0, -8); p.a('foreR', -48 * g); p.a('handR', 26 * g); p.a('armL', -12 * g, 0, 10); p.a('foreL', -30 * g); break;
    case 'kopi': p.a('armR', -14 * g, 0, -8); p.a('foreR', -66 * g); p.a('handR', 40 * g); p.a('armL', -34 * g, -42 * g, 8); p.a('foreL', -72 * g); break;
    case 'luk': p.a('armL', -34 * g, -16 * g, 6); p.a('foreL', -34 * g); p.a('armR', -16 * g, 0, -4); p.a('foreR', -40 * g); break;
    case 'prak': p.a('armR', -20 * g, 0, -8); p.a('foreR', -46 * g); p.a('armL', -20 * g, 0, 6); p.a('foreL', -40 * g); break;
    case 'hul': p.a('armR', -30 * g, 0, -10); p.a('foreR', -60 * g); p.a('armL', -14 * g, 0, 10); p.a('foreL', -44 * g); break;
    case 'drap': p.a('armR', -24 * g, 0, 4); p.a('foreR', -26 * g); p.a('armL', -24 * g, 0, -4); p.a('foreL', -26 * g); break;
    case 'pest': p.a('armR', -14 * g, 0, -4); p.a('foreR', -34 * g); p.a('armL', -14 * g, 0, 4); p.a('foreL', -34 * g); break;
  }
}
function legs(p: Pose, f: number, A: number, B: number): void { const s = S(f), c = C(f); p.a('thighR', -A * s - 4); p.a('shinR', 6 + B * Math.max(0, c) ** 1.3); p.a('footR', -B * 0.32 * Math.max(0, c) + A * 0.4 * s); p.a('thighL', A * s - 4); p.a('shinL', 6 + B * Math.max(0, -c) ** 1.3); p.a('footL', -B * 0.32 * Math.max(0, -c) - A * 0.4 * s); }
function human(q: Hum): Record<string, Def> {
  const H = q.heavy ?? 0, low = q.low ?? 0, two = q.w === 'kladivo' || q.w === 'sekera' || q.w === 'kyj';
  const crouch = (p: Pose): void => { if (low) { p.m('hips', 0, -low * 0.12, 0); p.a('thighR', -28 * low); p.a('thighL', -28 * low); p.a('shinR', 46 * low); p.a('shinL', 46 * low); p.a('footR', -18 * low); p.a('footL', -18 * low); } };
  const skirt = (p: Pose, s: number, b: number): void => { p.a('x2', b + s * 5, 0, s * 4); };
  const o: Record<string, Def> = {
    klid: { dur: 2.6 + H, loop: true, f: (p, t) => { const s = S(t * TAU), c = C(t * TAU); stance(p, q); crouch(p); p.m('hips', 0, s * 0.008 - 0.006, 0); p.a('chest', 2 + s * 1.8, c * 2.2); p.a('head', -2 - s * 1.2, c * -5); p.a('armR', s * 2.5, 0, -s); p.a('armL', s * 2.5, 0, s); p.a('thighR', -3, 0, -3); p.a('thighL', -3, 0, 3); p.a('shinR', 5); p.a('shinL', 5); skirt(p, s * 0.5, 3); p.a('x1', 0, t * 360 * (q.w === 'hul' ? 1 : 0)); if (q.w !== 'hul') p.a('x1', -s * 3); } },
    jdi: { dur: 0.92 + H * 0.5, loop: true, f: (p, t) => { const f = t * TAU, s = S(f); stance(p, q, 0.92); crouch(p); legs(p, f, 27, 44); p.m('hips', s * 0.014 * (1 + H), Math.abs(C(f)) * 0.03 - 0.022, 0); p.a('hips', 0, s * 7, s * (2 + H * 4)); p.a('chest', 7, -s * 13, -s * (2 + H * 3)); p.a('head', -4, s * 7); const g = two || q.w === 'kopi' || q.w === 'hul' ? 0.4 : 1; p.a('armR', s * 20 * g); p.a('armL', -s * 20 * (q.w === 'mec' || q.w === 'kopi' ? 0.35 : 1)); skirt(p, s, 10); if (q.w === 'hul') p.a('x1', 0, t * 360); else p.a('x1', 8 + C(f * 2) * 7, 0, s * 6); } },
    bez: { dur: 0.62 + H * 0.3, loop: true, f: (p, t) => { const f = t * TAU, s = S(f); stance(p, q, 0.85); crouch(p); legs(p, f, 44, 84); p.m('hips', 0, Math.abs(C(f)) * 0.07 - 0.045, 0); p.a('hips', 5, s * 10, s * 3); p.a('chest', 15, -s * 20, 0); p.a('head', -14, s * 11); const g = two || q.w === 'hul' ? 0.45 : 1; p.a('armR', s * 32 * g + 6); p.a('armL', -s * 32 * (q.w === 'mec' || q.w === 'kopi' ? 0.4 : 1) + 6); skirt(p, s, 34); if (q.w === 'hul') p.a('x1', 0, t * 360); else p.a('x1', 26 + C(f * 2) * 10, 0, s * 9); } },
    smrt: { dur: 1.1, f: (p, t) => { const u = k(t, 0, 0, 0.55, 1, 0.68, 0.94, 0.8, 1, 1, 1); stance(p, q, 1 - u); p.a('root', -86 * u, 0, 8 * u); p.m('root', 0, k(t, 0, 0, 0.3, 0.12, 0.6, 0.12, 1, 0.10), -0.25 * u); p.a('chest', k(t, 0, 0, 0.2, 26, 0.6, -6, 1, -2)); p.a('head', k(t, 0, 0, 0.2, 24, 0.6, -14, 1, -6), 22 * u); p.a('armR', -46 * S(t * 3.1), 0, -58 * u); p.a('armL', -60 * S(t * 3.1), 0, 62 * u); p.a('thighR', -44 * S(t * 3.1) - 8 * u, 0, -10 * u); p.a('thighL', -20 * S(t * 3.1), 0, 14 * u); p.a('shinR', 60 * S(t * 3.1) + 14 * u); p.a('shinL', 34 * S(t * 3.1) + 6 * u); } },
    omdlel: { dur: 1.2, loop: true, f: (p, t) => { const s = S(t * TAU), c = C(t * TAU); stance(p, q, 0.4); p.a('chest', 18 + c * 6, 0, s * 9); p.a('head', 16 + c * 8, s * 16, s * 12); p.a('hips', 0, 0, -s * 4); p.a('thighR', -14); p.a('thighL', -14); p.a('shinR', 26); p.a('shinL', 26); p.m('hips', s * 0.03, -0.04, 0); } },
    slava: { dur: 1.0, loop: true, f: (p, t) => { const s = Math.abs(S(t * Math.PI)); p.m('hips', 0, s * 0.10 - 0.02, 0); p.a('armR', -158, 0, -10 + s * 8); p.a('foreR', -18 - s * 20); p.a('armL', -150, 0, 12 - s * 8); p.a('foreL', -20 - s * 20); p.a('head', -14); p.a('thighR', -12 * (1 - s)); p.a('thighL', -12 * (1 - s)); p.a('shinR', 24 * (1 - s)); p.a('shinL', 24 * (1 - s)); } },
    prace: { dur: 1.05, loop: true, hit: 0.52, f: (p, t) => { const a = t < 0.52 ? k(t, 0, 0, 0.4, 1, 0.42, 1) : 1; const w = t < 0.40 ? k(t, 0, 0, 0.4, 1) : t < 0.52 ? 1 - ((t - 0.4) / 0.12) ** 2 : 0; void a; p.a('armR', -50 - 118 * w); p.a('foreR', -34 - 44 * w); p.a('armL', -50 - 108 * w, -26); p.a('foreL', -40 - 44 * w); p.a('chest', 22 - 30 * w); p.a('head', -8 + 6 * w); p.a('thighR', -18); p.a('shinR', 22); p.a('thighL', 8); p.a('shinL', 8); } },
  };
  const step = (p: Pose, t: number, z = 0.12): void => { const u = k(t, 0, 0, 0.36, -0.35, 0.52, 1, 0.75, 0.9, 1, 0); p.m('hips', 0, -0.03 * Math.max(0, u), z * u); p.a('thighR', 12 * u); p.a('thighL', -26 * u); p.a('shinL', 22 * Math.max(0, u)); p.a('shinR', 10 * Math.max(0, u)); };
  if (q.w === 'mec') { o.utok = { dur: 0.7, hit: 0.46, f: (p, t) => { step(p, t); const w = t < 0.34 ? k(t, 0, 0, 0.34, 1) : 1, s = snap(t, 0.36, 0.5, 0, 1), r = k(t, 0.62, 0, 1, 1); stance(p, q); p.a('chest', 4 * s, (-34 * w * (1 - s) + 42 * s) * (1 - r)); p.a('armR', (-108 * w * (1 - s) + 6 * s) * (1 - r), (-20 * w + 74 * s) * (1 - r), (-34 * w * (1 - s) + 10 * s) * (1 - r)); p.a('foreR', (-20 * w * (1 - s) + 46 * s) * (1 - r)); p.a('head', 0, (20 * w * (1 - s) - 26 * s) * (1 - r)); } };
    o.utok2 = { dur: 0.7, hit: 0.46, f: (p, t) => { step(p, t, 0.1); const w = t < 0.34 ? k(t, 0, 0, 0.34, 1) : 1, s = snap(t, 0.36, 0.5, 0, 1), r = k(t, 0.62, 0, 1, 1); stance(p, q); p.a('chest', 6 * s, (44 * w * (1 - s) - 38 * s) * (1 - r)); p.a('armR', (-44 * w) * (1 - r), (66 * w * (1 - s) - 46 * s) * (1 - r), 0); p.a('foreR', (-18 * w * (1 - s) + 52 * s) * (1 - r)); p.a('handR', 60 * s * (1 - r)); } }; }
  if (two) { o.utok = { dur: 0.85 + H * 0.3, hit: 0.5, f: (p, t) => { step(p, t, 0.10 + H * 0.05); const w = k(t, 0, 0, 0.38, 1, 1, 1), s = snap(t, 0.40, 0.52, 0, 1), r = k(t, 0.66, 0, 1, 1), e = 1 - r; stance(p, q); p.a('chest', (-20 * w * (1 - s) + 34 * s) * e, (-22 * w * (1 - s) + 10 * s) * e); p.a('armR', (-134 * w * (1 - s) - 8 * s) * e, 14 * s * e, -12 * w * (1 - s)); p.a('foreR', (-14 * w * (1 - s) + 46 * s) * e); p.a('handR', (-20 * w * (1 - s) + 30 * s) * e); p.a('armL', (-112 * w * (1 - s) - 14 * s) * e, -14); p.a('foreL', (-14 * w * (1 - s) + 34 * s) * e); p.a('head', (12 * w * (1 - s) - 16 * s) * e); } };
    o.utok2 = { dur: 0.85 + H * 0.3, hit: 0.5, f: (p, t) => { step(p, t); const w = k(t, 0, 0, 0.38, 1, 1, 1), s = snap(t, 0.40, 0.54, 0, 1), r = k(t, 0.68, 0, 1, 1), e = 1 - r; stance(p, q); p.a('hips', 0, (-20 * w * (1 - s) + 22 * s) * e); p.a('chest', 10 * s * e, (-48 * w * (1 - s) + 56 * s) * e); p.a('armR', -46 * w * e, (-34 * w * (1 - s) + 44 * s) * e, -34 * w * (1 - s)); p.a('foreR', 34 * s * e); p.a('handR', 74 * w * e); p.a('armL', -34 * w * e, -30 * w * e); } }; }
  if (q.w === 'kopi') { o.utok = { dur: 0.72, hit: 0.48, f: (p, t) => { step(p, t, 0.14); const w = k(t, 0, 0, 0.36, 1, 1, 1), s = snap(t, 0.38, 0.5, 0, 1), r = k(t, 0.62, 0, 1, 1), e = 1 - r; stance(p, q); p.a('chest', 6 * s, (-26 * w * (1 - s) + 30 * s) * e); p.a('armR', (44 * w * (1 - s) - 58 * s) * e, 10 * s * e); p.a('foreR', (-48 * w * (1 - s) + 52 * s) * e); p.a('handR', (44 * w * (1 - s) + 38 * s) * e); } }; }
  if (q.w === 'luk') { o.utok = { dur: 0.95, hit: 0.6, f: (p, t) => { const a = k(t, 0, 0, 0.26, 1, 0.8, 1, 1, 0), d = k(t, 0.2, 0, 0.56, 1), rel = t > 0.6 ? 0 : d; stance(p, q, 1 - a); p.a('hips', 0, -46 * a); p.a('chest', 0, -22 * a); p.a('head', 0, 62 * a); p.a('armL', -88 * a, 58 * a, 0); p.a('foreL', -4 * a); p.a('armR', -78 * a, (40 + 0 * rel) * a, -8 * a); p.a('foreR', (-46 - 78 * rel) * a); p.a('thighR', 6 * a, 0, -8 * a); p.a('thighL', -8 * a, 0, 8 * a); } }; }
  if (q.w === 'prak') { o.utok = { dur: 1.0, hit: 0.58, f: (p, t) => { const a = k(t, 0, 0, 0.18, 1, 0.75, 1, 1, 0), s = snap(t, 0.48, 0.6, 0, 1); stance(p, q, 1 - a); p.a('chest', 14 * s * a, (-26 + 52 * s) * a); p.a('armR', (-168 + 92 * s) * a, 0, (S(t * 40) * 12 * (1 - s)) * a); p.a('foreR', (-30 * (1 - s) + S(t * 40) * 14 * (1 - s)) * a); p.a('handR', (1 - s) * t * 1500 * a); p.a('armL', -46 * a, -20 * a); p.a('thighL', -18 * s * a); } }; }
  if (q.w === 'hul') { o.utok = { dur: 0.7, hit: 0.45, f: (p, t) => { step(p, t, 0.05); const w = k(t, 0, 0, 0.32, 1, 1, 1), s = snap(t, 0.34, 0.48, 0, 1), r = k(t, 0.62, 0, 1, 1), e = 1 - r; stance(p, q); p.a('chest', (-6 * w * (1 - s) + 10 * s) * e, (-24 * w * (1 - s) + 24 * s) * e); p.a('armR', (-66 * w * (1 - s) - 36 * s) * e); p.a('foreR', (-10 * w * (1 - s) + 40 * s) * e); p.a('handR', 44 * s * e); p.a('armL', -40 * w * e, 0, 24 * w * e); p.a('x1', 0, t * 260); } };
    o.kouzlo = { dur: 1.0, hit: 0.5, f: (p, t) => { const w = k(t, 0, 0, 0.42, 1, 0.7, 1, 1, 0); stance(p, q, 1 - w); p.m('hips', 0, 0.10 * w, 0); p.a('chest', -14 * w); p.a('head', -18 * w); p.a('armR', -166 * w, 0, -14 * w); p.a('foreR', -8 * w); p.a('armL', -128 * w, 0, 34 * w); p.a('foreL', -20 * w); p.a('thighL', -16 * w); p.a('shinL', 34 * w); p.a('footR', 26 * w); p.a('footL', 30 * w); p.a('x1', 0, t * 720); p.m('x1', 0, 0.35 * w, 0); p.a('x2', 8 * w); } }; }
  if (q.w === 'drap' || q.w === 'pest') { o.utok = { dur: 0.62 + H * 0.5, hit: 0.48, f: (p, t) => { step(p, t, 0.16); const w = k(t, 0, 0, 0.36, 1, 1, 1), s = snap(t, 0.38, 0.5, 0, 1), r = k(t, 0.62, 0, 1, 1), e = 1 - r; stance(p, q); p.a('chest', (-16 * w * (1 - s) + 22 * s) * e, (-26 * w * (1 - s) + 26 * s) * e); p.a('armR', (-128 * w * (1 - s) - 40 * s) * e, 26 * s * e, -20 * w * (1 - s)); p.a('foreR', (-26 * w * (1 - s) + 16 * s) * e); p.a('armL', (-60 * w) * e, -20 * w * e); p.a('head', (14 * w * (1 - s) - 20 * s) * e); p.a('x1', 26 * w * e); } };
    o.utok2 = { dur: 0.9 + H * 0.4, hit: 0.5, f: (p, t) => { const w = k(t, 0, 0, 0.38, 1, 1, 1), s = snap(t, 0.40, 0.52, 0, 1), r = k(t, 0.7, 0, 1, 1), e = 1 - r; stance(p, q); p.m('hips', 0, (0.08 * w * (1 - s) - 0.12 * s) * e, 0.1 * s * e); p.a('chest', (-24 * w * (1 - s) + 44 * s) * e); p.a('armR', (-160 * w * (1 - s) - 34 * s) * e, 0, 8 * w); p.a('armL', (-160 * w * (1 - s) - 34 * s) * e, 0, -8 * w); p.a('foreR', (-20 * w * (1 - s) + 20 * s) * e); p.a('foreL', (-20 * w * (1 - s) + 20 * s) * e); p.a('thighR', -26 * s * e); p.a('thighL', -26 * s * e); p.a('shinR', 44 * s * e); p.a('shinL', 44 * s * e); p.a('head', -24 * s * e); } }; }
  /** Blow into the ground with everything one has. */
  o.zem = { dur: 0.95, hit: 0.5, f: (p, t) => { const w = k(t, 0, 0, 0.38, 1, 1, 1), s = snap(t, 0.40, 0.51, 0, 1), r = k(t, 0.74, 0, 1, 1), e = 1 - r; stance(p, q, 1); p.m('hips', 0, (0.22 * w * (1 - s) - 0.16 * s) * e, 0.06 * s * e); p.a('chest', (-26 * w * (1 - s) + 52 * s) * e); p.a('head', (8 * w * (1 - s) - 28 * s) * e); p.a('armR', (-150 * w * (1 - s) + 2 * s) * e, 10 * s * e); p.a('foreR', (-24 * w * (1 - s) + 44 * s) * e); p.a('armL', (-138 * w * (1 - s) - 6 * s) * e, -10 * e); p.a('foreL', (-24 * w * (1 - s) + 40 * s) * e); p.a('thighR', (8 * w * (1 - s) - 40 * s) * e); p.a('thighL', (-26 * w * (1 - s) - 46 * s) * e); p.a('shinR', (30 * w * (1 - s) + 62 * s) * e); p.a('shinL', (50 * w * (1 - s) + 66 * s) * e); p.a('footR', -20 * s * e); p.a('footL', -20 * s * e); p.a('x2', 30 * w * (1 - s)); } };
  /** Hand raised: shout, banner, spell. */
  o.povel = { dur: 0.85, hit: 0.4, f: (p, t) => { const w = k(t, 0, 0, 0.32, 1, 0.68, 1, 1, 0); stance(p, q, 1 - w * 0.4); p.a('chest', -8 * w, 14 * w); p.a('head', -12 * w); p.a('armR', -128 * w, 0, -16 * w); p.a('foreR', 34 * w); p.a('armL', 10 * w, 0, 18 * w); p.a('thighL', -10 * w); p.a('shinL', 10 * w); } };
  o.skok = { dur: 0.45, f: (p, t) => { stance(p, q, 0.6); p.a('chest', 30); p.a('head', -24); p.a('thighR', 34); p.a('shinR', 44); p.a('thighL', -58); p.a('shinL', 62); p.a('armR', 30 + 10 * S(t * 9)); p.a('armL', 34); p.m('hips', 0, -0.06, 0); p.a('x2', 50); p.a('x1', 46); } };
  o.toc = { dur: 0.42, loop: true, hit: 0.5, f: (p, t) => { p.a('root', 0, t * 360); p.a('chest', 10); p.a('armR', -84, 0, -46); p.a('foreR', -4); p.a('handR', 80); p.a('armL', -60, 0, 40); p.a('foreL', -30); p.a('thighR', -22, 0, -10); p.a('shinR', 26); p.a('thighL', 10, 0, 10); p.a('shinL', 26); p.m('hips', 0, -0.05, 0); p.a('x2', 34); } };
  return o;
}
/* ───────────── Four legs, with or without a rider ───────────── */
function quad(rider: boolean, bulk: number): Record<string, Def> {
  const seat = (p: Pose, a: number): void => { if (!rider) return; p.a('rarmR', -18 + a, 0, -6); p.a('rarmL', -10, 0, 6); };
  const gait = (p: Pose, f: number, A: number, B: number, off: number[]): void => { ['fr', 'fl', 'br', 'bl'].forEach((n, i) => { const g = f + off[i], s = S(g), c = C(g); p.a(n, -A * s); p.a(n + '2', (i < 2 ? 1 : -1) * B * Math.max(0, c)); }); };
  return {
    klid: { dur: 2.4, loop: true, f: (p, t) => { const s = S(t * TAU); p.a('body', s * 0.8); p.a('head', 4 + s * 4, C(t * TAU) * 7); p.a('tail', 0, S(t * TAU * 2) * 16); seat(p, s * 2); p.a('rider', -s); } },
    jdi: { dur: 0.95 + bulk * 0.2, loop: true, f: (p, t) => { const f = t * TAU; gait(p, f, 24, 34, [0, Math.PI, Math.PI * 1.35, Math.PI * 0.35]); p.m('body', 0, Math.abs(S(f)) * 0.025, 0); p.a('body', S(f * 2) * 1.5, S(f) * 3, S(f) * 2.5); p.a('head', S(f * 2) * 4 + 3, -S(f) * 5); p.a('tail', 0, S(f) * 14); seat(p, S(f) * 4); p.a('rider', -S(f * 2) * 3, -S(f) * 3); } },
    bez: { dur: 0.5 + bulk * 0.12, loop: true, f: (p, t) => { const f = t * TAU; gait(p, f, 46, 62, [0, 0.55, Math.PI + 0.2, Math.PI + 0.75]); p.m('body', 0, S(f + 0.6) * 0.09 + 0.03, 0); p.a('body', C(f + 0.6) * 9); p.a('head', -C(f + 0.6) * 9 + 6); p.a('tail', 30 + S(f) * 10); seat(p, -26 + C(f) * 6); p.a('rider', 14 - C(f + 0.6) * 9); } },
    utok: { dur: 0.75, hit: 0.46, f: (p, t) => { const w = k(t, 0, 0, 0.34, 1, 1, 1), s = snap(t, 0.36, 0.48, 0, 1), e = 1 - k(t, 0.62, 0, 1, 1); p.m('body', 0, 0.05 * w * (1 - s) * e, (-0.10 * w * (1 - s) + 0.22 * s) * e); p.a('body', (-12 * w * (1 - s) + 6 * s) * e); p.a('head', (26 * w * (1 - s) - 30 * s) * e); p.a('fr', -30 * w * (1 - s) * e); p.a('fl', -24 * w * (1 - s) * e); p.a('fr2', 40 * w * (1 - s) * e); if (rider) { p.a('rarmR', (30 * w * (1 - s) - 62 * s) * e - 18); p.a('rider', (-10 * w * (1 - s) + 16 * s) * e, (-20 * w * (1 - s) + 18 * s) * e); p.a('rarmL', -10); } } },
    smrt: { dur: 1.0, f: (p, t) => { const u = k(t, 0, 0, 0.6, 1, 0.75, 0.95, 1, 1); p.a('root', 0, 0, 84 * u); p.m('root', -0.2 * u, 0.24 * u + 0.1 * S(Math.min(1, t * 1.6) * Math.PI), 0); for (const n of ['fr', 'fl', 'br', 'bl']) { p.a(n, S(t * 9 + n.length) * 24 * (1 - u) - 10 * u); p.a(n + '2', 24 * u); } p.a('head', 20 * u); p.a('rider', 0, 0, 20 * u); seat(p, -60 * u); } },
    omdlel: { dur: 1.2, loop: true, f: (p, t) => { const s = S(t * TAU); p.a('head', 24 + s * 6, s * 14); p.a('body', 0, 0, s * 4); seat(p, 0); p.a('rider', 10, s * 10, s * 8); } },
  };
}
function crab(): Record<string, Def> {
  const leg = (p: Pose, f: number, A: number, B: number): void => { for (let i = 0; i < 6; i++) { const sd = i & 1 ? 1 : -1, g = f + ((i >> 1) + (i & 1)) % 2 * Math.PI, s = S(g), c = Math.max(0, C(g)); p.a('l' + i, 0, A * s, sd * B * c); p.a('m' + i, 0, 0, -sd * B * 0.6 * c); } };
  return {
    klid: { dur: 2.2, loop: true, f: (p, t) => { const s = S(t * TAU); p.m('body', 0, s * 0.02, 0); p.a('clawR', s * 6, 8 + s * 5); p.a('clawL', -s * 6, -8 + s * 5); } },
    jdi: { dur: 0.7, loop: true, f: (p, t) => { leg(p, t * TAU, 20, 24); p.m('body', 0, Math.abs(S(t * TAU)) * 0.03, 0); p.a('body', 0, S(t * TAU) * 3, S(t * TAU) * 2); p.a('clawR', -8, 10); p.a('clawL', -8, -10); } },
    bez: { dur: 0.45, loop: true, f: (p, t) => { leg(p, t * TAU, 26, 30); p.m('body', 0, Math.abs(S(t * TAU)) * 0.05, 0); p.a('clawR', -16, 14); p.a('clawL', -16, -14); } },
    utok: { dur: 0.85, hit: 0.48, f: (p, t) => { const w = k(t, 0, 0, 0.36, 1, 1, 1), s = snap(t, 0.38, 0.5, 0, 1), e = 1 - k(t, 0.64, 0, 1, 1); p.m('body', 0, 0.06 * w * (1 - s) * e, (-0.10 * w * (1 - s) + 0.18 * s) * e); p.a('body', (-14 * w * (1 - s) + 10 * s) * e); p.a('clawR', (-52 * w * (1 - s) + 16 * s) * e, (-26 * w * (1 - s) + 26 * s) * e); p.a('clawL', (-52 * w * (1 - s) + 16 * s) * e, (26 * w * (1 - s) - 26 * s) * e); p.a('clawR2', 0, 34 * s * e); p.a('clawL2', 0, -34 * s * e); } },
    smrt: { dur: 1.0, f: (p, t) => { const u = k(t, 0, 0, 0.6, 1, 1, 1); p.a('root', 0, 0, 172 * u); p.m('root', 0.2 * u, k(t, 0, 0, 0.35, 0.8, 0.65, 1.15, 1, 1.05), 0); for (let i = 0; i < 6; i++) p.a('m' + i, 0, 0, (i & 1 ? -1 : 1) * 60 * u); } },
    omdlel: { dur: 1.2, loop: true, f: (p, t) => { const s = S(t * TAU); p.m('body', 0, -0.12, 0); p.a('body', 0, 0, s * 5); for (let i = 0; i < 6; i++) p.a('l' + i, 0, 0, (i & 1 ? 1 : -1) * 14); } },
  };
}
function bat(): Record<string, Def> {
  const flap = (p: Pose, f: number, A: number): void => { const s = S(f), c = S(f - 0.7); p.a('wR', 0, 0, -A * s); p.a('wR2', 0, 0, -A * 0.7 * c); p.a('wL', 0, 0, A * s); p.a('wL2', 0, 0, A * 0.7 * c); p.m('body', 0, -s * 0.07, 0); };
  return { klid: { dur: 0.42, loop: true, f: (p, t) => flap(p, t * TAU, 44) }, jdi: { dur: 0.34, loop: true, f: (p, t) => { flap(p, t * TAU, 50); p.a('body', 16); } }, bez: { dur: 0.3, loop: true, f: (p, t) => { flap(p, t * TAU, 52); p.a('body', 22); } }, utok: { dur: 0.5, hit: 0.45, f: (p, t) => { flap(p, t * TAU * 2, 40); const w = S(t * Math.PI); p.a('body', 40 * w); p.m('body', 0, -0.35 * w, 0.4 * w); } }, smrt: { dur: 0.8, f: (p, t) => { p.a('root', t * 200, t * 400, 60 * t); p.a('wR', 0, 0, 60 * t); p.a('wL', 0, 0, -60 * t); } } };
}
/** Dragons: in the air by default; the great one can also land. */
function drake(big: boolean): Record<string, Def> {
  const N = ['n1', 'n2', 'n3'], T = ['t1', 't2', 't3', 't4'];
  const flap = (p: Pose, f: number, A: number, up = 8): void => { const s = S(f), c = S(f - 0.8); p.a('wR', 0, 0, -A * s - up); p.a('wR2', 0, 0, -A * 0.75 * c + up * 0.4); p.a('wL', 0, 0, A * s + up); p.a('wL2', 0, 0, A * 0.75 * c - up * 0.4); p.m('body', 0, -s * (big ? 0.55 : 0.16), 0); T.forEach((n, i) => p.a(n, S(f - 1 - i * 0.6) * 5, S(f * 0.5 - i * 0.7) * 7)); };
  const tuck = (p: Pose): void => { for (const n of ['fr', 'fl', 'br', 'bl']) { p.a(n, n[0] === 'f' ? 42 : 58); p.a(n + '2', n[0] === 'f' ? 40 : -34); } };
  const fold = (p: Pose, u: number): void => { p.a('wR', 0, 58 * u, -34 * u); p.a('wR2', 0, -118 * u, 10 * u); p.a('wL', 0, -58 * u, 34 * u); p.a('wL2', 0, 118 * u, -10 * u); };
  const walk = (p: Pose, f: number, A: number, B: number): void => { [['fr', 0], ['fl', Math.PI], ['br', Math.PI * 1.3], ['bl', Math.PI * 0.3]].forEach(([n, o]) => { const g = f + (o as number); p.a(n as string, -A * S(g)); p.a(n + '2', (String(n)[0] === 'f' ? 1 : -1) * B * Math.max(0, C(g))); }); };
  const o: Record<string, Def> = {
    klid: { dur: big ? 1.35 : 0.85, loop: true, f: (p, t) => { flap(p, t * TAU, 32); tuck(p); N.forEach((n, i) => p.a(n, S(t * TAU - i) * 3)); p.a('head', 10); } },
    jdi: { dur: big ? 1.15 : 0.75, loop: true, f: (p, t) => { flap(p, t * TAU, 34); tuck(p); p.a('body', 6); N.forEach((n, i) => p.a(n, 4 + S(t * TAU - i) * 3)); } },
    bez: { dur: big ? 1.0 : 0.62, loop: true, f: (p, t) => { flap(p, t * TAU, 38); tuck(p); p.a('body', 9); N.forEach(n => p.a(n, 6)); p.a('head', -8); } },
    utok: { dur: big ? 2.4 : 1.2, hit: 0.35, f: (p, t) => { flap(p, t * TAU * 2, 24); tuck(p); const w = k(t, 0, 0, 0.26, 1, 1, 1), s = k(t, 0.26, 0, 0.36, 1, 0.82, 1, 1, 0); p.a('body', -14 * w + 10 * s); N.forEach(n => p.a(n, -14 * w * (1 - s) + 12 * s)); p.a('head', 18 * w + 6 * s, S(t * 9) * 10 * s); p.a('jaw', 34 * s); } },
    smrt: { dur: big ? 2.6 : 1.3, f: (p, t) => { const u = k(t, 0, 0, 0.6, 1, 1, 1); p.a('body', 0, 0, 34 * u); N.forEach(n => p.a(n, 16 * u, 10 * u)); T.forEach(n => p.a(n, -6 * u, -10 * u)); p.a('head', 20 * u); p.a('jaw', 24 * u); p.a('wR', 0, 30 * u, -60 * S(t * 9) * (1 - u) + 24 * u); p.a('wL', 0, -30 * u, 60 * S(t * 9) * (1 - u) + 10 * u); p.m('body', 0, (big ? -1.6 : -0.62) * u, 0); for (const n of ['fr', 'fl', 'br', 'bl']) { p.a(n, 50 * u); p.a(n + '2', -50 * u); } } },
  };
  if (big) {
    o.zem = { dur: 3, loop: true, f: (p, t) => { const s = S(t * TAU); fold(p, 1); p.a('body', s); N.forEach((n, i) => p.a(n, -6 + S(t * TAU - i) * 3, C(t * TAU - i) * 6)); p.a('head', 14 + s * 3); T.forEach((n, i) => p.a(n, 3, S(t * TAU - i * 0.8) * 10)); } };
    o.krok = { dur: 1.5, loop: true, f: (p, t) => { const f = t * TAU; fold(p, 1); walk(p, f, 24, 34); p.m('body', 0, Math.abs(S(f)) * 0.10, 0); p.a('body', 0, S(f) * 4, S(f) * 3); N.forEach((n, i) => p.a(n, S(f * 2 - i) * 3, -S(f - i * 0.5) * 6)); p.a('head', 8); T.forEach((n, i) => p.a(n, 2, S(f - i * 0.8) * 12)); } };
    o.kousni = { dur: 1.2, hit: 0.46, f: (p, t) => { fold(p, 1); const w = k(t, 0, 0, 0.34, 1, 1, 1), s = snap(t, 0.36, 0.47, 0, 1), e = 1 - k(t, 0.62, 0, 1, 1); p.m('body', 0, 0, (-0.4 * w * (1 - s) + 0.9 * s) * e); N.forEach(n => p.a(n, (-22 * w * (1 - s) + 24 * s) * e)); p.a('head', (30 * w * (1 - s) - 16 * s) * e); p.a('jaw', (36 * w * (1 - s) + 4 * s) * e); } };
    o.ohen = { dur: 2.6, hit: 0.32, f: (p, t) => { fold(p, k(t, 0, 1, 0.25, 0.35, 0.85, 0.35, 1, 1)); const w = k(t, 0, 0, 0.24, 1, 1, 1), s = k(t, 0.24, 0, 0.33, 1, 0.85, 1, 1, 0); p.a('body', -8 * w * (1 - s)); N.forEach(n => p.a(n, -20 * w * (1 - s) + 14 * s, S(t * 7) * 12 * s)); p.a('head', 24 * w * (1 - s) + 4 * s); p.a('jaw', 38 * s); } };
    o.rev = { dur: 2.2, hit: 0.3, f: (p, t) => { const s = k(t, 0, 0, 0.25, 1, 0.75, 1, 1, 0); fold(p, 1 - s); p.a('body', -16 * s); N.forEach(n => p.a(n, -14 * s)); p.a('head', -10 * s, S(t * 30) * 3 * s); p.a('jaw', 40 * s); p.a('wR', 0, 0, -20 * s + S(t * 22) * 6 * s); p.a('wL', 0, 0, 20 * s - S(t * 22) * 6 * s); p.a('fr', -30 * s); p.a('fl', -30 * s); } };
    o.ocas = { dur: 1.2, hit: 0.5, f: (p, t) => { fold(p, 1); const w = k(t, 0, 0, 0.35, -1, 0.6, 1, 1, 0); p.a('root', 0, -70 * w); T.forEach(n => p.a(n, 0, -26 * w)); p.a('n1', 0, 24 * w); } };
  }
  return o;
}
function worm(): Record<string, Def> {
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => 's' + i);
  return {
    klid: { dur: 3.2, loop: true, f: (p, t) => { L.forEach((n, i) => { if (i) p.a(n, 5 * S(t * TAU - i * 0.5) + 2.5, 0, 6 * C(t * TAU - i * 0.45)); }); p.a('ring', 0, t * 360); } },
    utok: { dur: 1.6, hit: 0.5, f: (p, t) => { const w = k(t, 0, 0, 0.38, 1, 1, 1), s = snap(t, 0.40, 0.52, 0, 1), e = 1 - k(t, 0.72, 0, 1, 1); L.forEach((n, i) => { if (i) p.a(n, (-9 * w * (1 - s) + (i > 2 ? 21 : 6) * s) * e); }); p.a('ring', 0, t * 900); } },
    rev: { dur: 2.0, hit: 0.3, f: (p, t) => { const w = k(t, 0, 0, 0.25, 1, 0.75, 1, 1, 0); L.forEach((n, i) => { if (i) p.a(n, -5 * w + S(t * 26 + i) * 1.6 * w); }); p.a('ring', 0, t * 1400); } },
    smrt: { dur: 2.2, f: (p, t) => { const u = k(t, 0, 0, 0.6, 1, 1, 1); L.forEach((n, i) => { if (i) p.a(n, (i < 3 ? 26 : 6) * u, 0, S(t * 20 + i) * 6 * (1 - u)); }); } },
  };
}
const wheels = (p: Pose, t: number, r: number): void => { p.a('front', t * 360 * r); p.a('back', t * 360 * r); };
const ram: Record<string, Def> = { klid: { dur: 2, loop: true, f: () => {} }, jdi: { dur: 1.6, loop: true, f: (p, t) => { wheels(p, t, 1); p.m('body', 0, Math.abs(S(t * TAU * 3)) * 0.012, 0); p.m('ram', 0, 0, S(t * TAU) * 0.05); } }, utok: { dur: 1.5, hit: 0.5, f: (p, t) => { const w = k(t, 0, 0, 0.36, 1, 1, 1), s = snap(t, 0.38, 0.5, 0, 1), e = 1 - k(t, 0.62, 0, 1, 1); p.m('ram', 0, (0.06 * w * (1 - s)) * e, (-0.55 * w * (1 - s) + 0.55 * s) * e); p.m('body', 0, 0, 0.05 * s * e); } }, smrt: { dur: 0.9, f: (p, t) => { const u = k(t, 0, 0, 0.7, 1, 1, 1); p.a('body', 6 * u, 0, 12 * u); p.m('body', 0, -0.30 * u, 0); p.a('ram', 14 * u); p.a('front', 0, 0, 40 * u); p.a('back', 0, 0, -34 * u); } } };
const cat: Record<string, Def> = { klid: { dur: 2, loop: true, f: () => {} }, jdi: { dur: 1.6, loop: true, f: (p, t) => { wheels(p, t, 1); p.m('body', 0, Math.abs(S(t * TAU * 3)) * 0.012, 0); } }, utok: { dur: 2.0, hit: 0.2, f: (p, t) => { const s = snap(t, 0.1, 0.2, 0, 1), r = k(t, 0.35, 0, 0.95, 1); p.a('arm', 82 * s * (1 - r)); p.a('body', -5 * S(Math.min(1, Math.max(0, (t - 0.18) * 7)) * Math.PI)); } }, smrt: ram.smrt };
const bal: Record<string, Def> = { klid: { dur: 1, loop: true, f: () => {} }, utok: { dur: 1, hit: 0.04, f: (p, t) => { const s = k(t, 0, 1, 0.04, 0, 0.35, 0, 0.9, 1, 1, 1); p.a('limbR', 0, -30 * (1 - s) + 0); p.a('limbL', 0, 30 * (1 - s)); p.m('bolt', 0, t > 0.02 && t < 0.62 ? -9 : 0, 0.0); p.m('body', 0, 0, -0.10 * S(Math.min(1, t * 9) * Math.PI)); } } };
const treb: Record<string, Def> = { klid: { dur: 1, loop: true, f: (p) => { p.a('arm', 0); } }, utok: { dur: 1, hit: 0.14, f: (p, t) => { const s = snap(t, 0, 0.16, 0, 1), r = k(t, 0.34, 0, 0.92, 1), a = (118 * s + 8 * S(Math.min(1, Math.max(0, (t - 0.16) * 5)) * 9) * (1 - Math.min(1, Math.max(0, (t - 0.16) * 5)))) * (1 - r); p.a('arm', a); p.a('box', -a); } } };

const HUM: Record<string, Hum> = {
  kovrad: { w: 'kladivo', heavy: 0.15 }, veleda: { w: 'hul' }, ratibor: { w: 'mec', heavy: 0.1 }, tisa: { w: 'luk' },
  sutak: { w: 'kladivo', hunch: 0.8 }, stitoun: { w: 'mec', hunch: 0.6, heavy: 0.2 }, prakovnik: { w: 'prak', hunch: 0.6 }, hromotluk: { w: 'kyj', heavy: 0.6, hunch: 0.5 }, drnohryz: { w: 'kyj', heavy: 0.7, hunch: 0.3 },
  kopinik: { w: 'kopi' }, lucistnik: { w: 'luk' }, sekernik: { w: 'sekera', heavy: 0.15 }, strazce: { w: 'pest', heavy: 0.9 },
  blednik: { w: 'drap', hunch: 1.6, low: 0.5 }, rypak: { w: 'drap', heavy: 0.35, hunch: 0.8 }, plivac: { w: 'pest', hunch: 0.2 }, mechoun: { w: 'pest', heavy: 0.7, hunch: 0.8 }, obr: { w: 'kyj', heavy: 1, hunch: 0.2 },
};
const OTHER: Record<string, () => Record<string, Def>> = { kanec: () => quad(true, 0), medved: () => quad(true, 1), mlok: () => quad(false, 0.6), druzak: crab, roj: bat, san: () => drake(false), sopouch: () => drake(true), zernov: worm, beranidlo: () => ram, metac: () => cat, balista: () => bal, vrhac: () => treb };

const W = 1024, FPS = 24;
/** Works out all movements of all figures. Returns the texture data and where each clip lies in it. */
export function bakeAnims(rigs: Record<string, JointDef[]>): { data: Float32Array; h: number; clips: Record<string, Clips> } {
  const clips: Record<string, Clips> = {}; let buf = new Float32Array(W * 256 * 4), at = 0;
  for (const name in rigs) {
    const J = rigs[name], n = J.length, defs = HUM[name] ? human(HUM[name]) : OTHER[name]?.(); if (!defs) continue; const p = new Pose(J), R = new Float32Array(n * 9), T = new Float32Array(n * 3), need = n * 3; clips[name] = {};
    for (const c in defs) {
      const d = defs[c], fr = Math.max(2, Math.round(d.dur * FPS)), cnt = d.loop ? fr : fr + 1;
      // frames of one clip must follow each other at an even distance: keep each whole in a row
      const stride = need; let base = -1;
      for (let i = 0; i < cnt; i++) {
        if ((at % W) + need > W) at += W - (at % W); if (i === 0) base = at; if ((at + need) * 4 > buf.length) { const q = new Float32Array(buf.length * 2); q.set(buf); buf = q; }
        p.clear(); d.f(p, d.loop ? i / fr : i / (cnt - 1));
        for (let j = 0; j < n; j++) {
          const pa = J[j][1], x = p.r[j * 3] * D, y = p.r[j * 3 + 1] * D, z = p.r[j * 3 + 2] * D, cx = C(x), sx = S(x), cy = C(y), sy = S(y), cz = C(z), sz = S(z);
          // Ry * Rx * Rz, rows
          const m = [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx];
          const lx = J[j][2] - (pa >= 0 ? J[pa][2] : 0) + p.t[j * 3], ly = J[j][3] - (pa >= 0 ? J[pa][3] : 0) + p.t[j * 3 + 1], lz = J[j][4] - (pa >= 0 ? J[pa][4] : 0) + p.t[j * 3 + 2];
          if (pa < 0) { for (let q = 0; q < 9; q++) R[j * 9 + q] = m[q]; T[j * 3] = lx; T[j * 3 + 1] = ly; T[j * 3 + 2] = lz; } else { const a = pa * 9; for (let r = 0; r < 3; r++) { for (let q = 0; q < 3; q++) R[j * 9 + r * 3 + q] = R[a + r * 3] * m[q] + R[a + r * 3 + 1] * m[3 + q] + R[a + r * 3 + 2] * m[6 + q]; T[j * 3 + r] = R[a + r * 3] * lx + R[a + r * 3 + 1] * ly + R[a + r * 3 + 2] * lz + T[pa * 3 + r]; } }
          for (let r = 0; r < 3; r++) { const o = (at + j * 3 + r) * 4, b = j * 9 + r * 3; buf[o] = R[b]; buf[o + 1] = R[b + 1]; buf[o + 2] = R[b + 2]; buf[o + 3] = T[j * 3 + r] - (R[b] * J[j][2] + R[b + 1] * J[j][3] + R[b + 2] * J[j][4]); }
        }
        at += need;
      }
      clips[name][c] = { base, stride, n: cnt, dur: d.dur, loop: !!d.loop, hit: d.hit ?? 0.5 };
    }
  }
  const h = Math.ceil(at / W); return { data: buf.subarray(0, W * h * 4), h, clips };
}
/** Texel where frame i of a clip starts: frames never cross the edge of a row. */
export function frameAt(c: Clip, i: number): number {
  const o = c.base % W, f0 = Math.floor((W - o) / c.stride); if (i < f0) return c.base + i * c.stride;
  const per = Math.floor(W / c.stride), q = i - f0; return (Math.floor(c.base / W) + 1 + Math.floor(q / per)) * W + (q % per) * c.stride;
}
