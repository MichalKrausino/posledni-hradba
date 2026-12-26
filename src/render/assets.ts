// Loads the baked world: geometry, painted atlas, ground, sprites. Everything arrives in a handful of files.
import type { JointDef } from './anim.js';
export interface ModelInfo { n: string; v: number; c: number; s: number; f: number; lo: number[]; hi: number[]; l: [number, number][]; j?: JointDef[] }
export interface Assets { models: ModelInfo[]; ix: Record<string, number>; verts: ArrayBuffer; idx: Uint32Array; col: ImageBitmap; nrm: ImageBitmap; ground: ImageBitmap; groundH: ImageBitmap; fx: ImageBitmap }
export const LAYERS = ['trava', 'louka', 'hvozd', 'hlina', 'cesta', 'skala', 'dlazba', 'snih', 'popel', 'lava', 'jeskyne', 'mozaika', 'pisek'] as const;
const V = 24;
/** Fetches with patience: a phone on the move loses a request now and then. */
export async function get(u: string): Promise<Response> { for (let i = 0; ; i++) try { const r = await fetch(u); if (!r.ok) throw new Error(`${r.status} ${u}`); return r; } catch (e) { if (i > 4) throw e; await new Promise(f => setTimeout(f, 350 * 2 ** i)); } }
async function pic(u: string): Promise<ImageBitmap> { const b = await (await get(u)).blob(); return createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }
async function gz(u: string): Promise<Uint8Array> { const r = await get(u); return new Uint8Array(await new Response(r.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
export async function load(base: string, step: (k: number) => void): Promise<Assets> {
  let done = 0; const t = <T>(p: Promise<T>): Promise<T> => p.then(v => { step(++done / 7); return v; });
  const [js, raw, col, nrm, ground, groundH, fx] = await Promise.all([t(get(base + 'svet.json').then(r => r.json() as Promise<{ models: ModelInfo[]; vertices: number; indices: number }>)), t(gz(base + 'svet.bin')), t(pic(base + 'barva.webp')), t(pic(base + 'normala.webp')), t(pic(base + 'zem.webp')), t(pic(base + 'zem_h.webp')), t(pic(base + 'fx.webp'))]);
  const n = js.vertices, m = js.indices, verts = new Uint8Array(n * V);
  for (let b = 0; b < V; b++) { let c = 0; const o = b * n; for (let i = 0, q = b; i < n; i++, q += V) { c = (c + raw[o + i]) & 255; verts[q] = c; } }
  const o = V * n, i16 = new Uint16Array(m); let c = 0; for (let i = 0; i < m; i++) { const z = raw[o + i] | (raw[o + m + i] << 8); c = (c + ((z >>> 1) ^ -(z & 1))) & 65535; i16[i] = c; }
  const idx = new Uint32Array(m), ix: Record<string, number> = {}; js.models.forEach((q, k) => { ix[q.n] = k; for (const [a, l] of q.l) for (let i = a; i < a + l; i++) idx[i] = i16[i] + q.v; });
  return { models: js.models, ix, verts: verts.buffer, idx, col, nrm, ground, groundH, fx };
}
