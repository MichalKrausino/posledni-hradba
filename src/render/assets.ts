// Loads the baked world: geometry, painted atlas, ground, sprites. Everything arrives in a handful of files.
import type { JointDef } from './anim.js';
export interface ModelInfo { n: string; v: number; c: number; s: number; f: number; lo: number[]; hi: number[]; l: [number, number][]; j?: JointDef[] }
export interface Assets { models: ModelInfo[]; ix: Record<string, number>; verts: ArrayBuffer; idx: Uint32Array; col: ImageBitmap; nrm: ImageBitmap; ground: ImageBitmap; groundH: ImageBitmap; fx: ImageBitmap }
export const LAYERS = ['trava', 'louka', 'hvozd', 'hlina', 'cesta', 'skala', 'dlazba', 'snih', 'popel', 'lava', 'jeskyne', 'mozaika', 'pisek'] as const;
const V = 24;
/** Fetches with patience: a phone on the move loses a request now and then. */
export async function get(u: string): Promise<Response> { for (let i = 0; ; i++) try { const r = await fetch(u); if (!r.ok) throw new Error(`${r.status} ${u}`); return r; } catch (e) { if (i > 4) throw e; await new Promise(f => setTimeout(f, 350 * 2 ** i)); } }
/** The same, telling how many bytes have come, so that the bar moves smoothly even on a slow net. */
async function bytes(u: string, on: (n: number) => void): Promise<Blob> { for (let i = 0; ; i++) { let got = 0; try { const r = await get(u); if (!r.body) return await r.blob(); const p: Uint8Array<ArrayBuffer>[] = [], d = r.body.getReader(); for (;;) { const { done, value } = await d.read(); if (done) break; p.push(value as Uint8Array<ArrayBuffer>); got += value.length; on(value.length); } return new Blob(p, { type: r.headers.get('content-type') ?? '' }); } catch (e) { on(-got); if (i > 3) throw e; await new Promise(f => setTimeout(f, 500 * 2 ** i)); } } }
/** How big the files are, roughly: only the bar cares. */
const SIZE: Record<string, number> = { 'svet.json': 32e3, 'svet.bin': 3.7e6, 'barva.webp': 3.27e6, 'normala.webp': 2.98e6, 'zem.webp': 0.53e6, 'zem_h.webp': 0.35e6, 'fx.webp': 22e3 };
export async function load(base: string, step: (k: number) => void): Promise<Assets> {
  const all = Object.values(SIZE).reduce((a, b) => a + b, 0); let sum = 0; const f = (n: string): Promise<Blob> => bytes(base + n, d => { sum += d; step(Math.min(1, sum / all)); });
  const pic = async (n: string): Promise<ImageBitmap> => createImageBitmap(await f(n), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const [js, raw, col, nrm, ground, groundH, fx] = await Promise.all([f('svet.json').then(async b => JSON.parse(await b.text()) as { models: ModelInfo[]; vertices: number; indices: number }), f('svet.bin').then(async b => new Uint8Array(await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())), pic('barva.webp'), pic('normala.webp'), pic('zem.webp'), pic('zem_h.webp'), pic('fx.webp')]);
  const n = js.vertices, m = js.indices, verts = new Uint8Array(n * V);
  for (let b = 0; b < V; b++) { let c = 0; const o = b * n; for (let i = 0, q = b; i < n; i++, q += V) { c = (c + raw[o + i]) & 255; verts[q] = c; } }
  const o = V * n, i16 = new Uint16Array(m); let c = 0; for (let i = 0; i < m; i++) { const z = raw[o + i] | (raw[o + m + i] << 8); c = (c + ((z >>> 1) ^ -(z & 1))) & 65535; i16[i] = c; }
  const idx = new Uint32Array(m), ix: Record<string, number> = {}; js.models.forEach((q, k) => { ix[q.n] = k; for (const [a, l] of q.l) for (let i = a; i < a + l; i++) idx[i] = i16[i] + q.v; });
  return { models: js.models, ix, verts: verts.buffer, idx, col, nrm, ground, groundH, fx };
}
