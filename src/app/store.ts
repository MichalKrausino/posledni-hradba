// What the phone remembers: progress, settings, the battle in progress.
import { HKEYS, HKey, REGIONS } from '../sim/defs.js';
import { SV, Save } from '../sim/world.js';
export interface Settings { music: number; sound: number; numbers: boolean; shake: boolean; left: boolean; quality: 0 | 1 | 2; hints: boolean; fps: boolean }
export interface Best { r: string; h: HKey; d: number; k: number; diff: number }
export interface Prog { v: number; hero: HKey; diff: number; stars: Record<string, number>; won: Record<string, number>; tal: Record<string, string[]>; best: Best[]; save: Save | null; seen: Record<string, number>; set: Settings; last: string }
const KEY = 'hradba.v1', fresh = (): Prog => ({ v: 1, hero: 'kovrad', diff: 0, stars: {}, won: {}, tal: Object.fromEntries(HKEYS.map(k => [k, []])), best: [], save: null, seen: {}, set: { music: 0.7, sound: 0.9, numbers: true, shake: true, left: false, quality: 1, hints: true, fps: false }, last: 'brod' });
export let P: Prog = fresh();
export function read(): void { try { const s = localStorage.getItem(KEY); if (s) { const q = JSON.parse(s) as Prog, f = fresh(); P = { ...f, ...q, set: { ...f.set, ...q.set }, tal: { ...f.tal, ...q.tal } }; if (P.save && P.save.v !== SV) P.save = null; } } catch { /* starts anew */ } }
export function keep(): void { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { /* plays without memory */ } }
export const stars = (): number => Object.values(P.stars).reduce((a, b) => a + b, 0);
/** Which lands lead to which. A land opens when any of the lands before it has been held. */
export const NEED: Record<string, string[]> = { brod: [], sedlo: ['brod'], stola: ['sedlo'], schody: ['sedlo'], sine: ['stola', 'schody'], rovina: ['sine'], hnizdo: ['sine'], hradba: ['rovina', 'hnizdo'] };
export const opened = (id: string): boolean => NEED[id].length === 0 || NEED[id].some(k => P.stars[k] > 0);
export const next = (): string => REGIONS.find(r => opened(r.id) && !P.stars[r.id])?.id ?? 'hradba';
/** Rows of talents open with stars. */
export const ROWS = [2, 7, 14];
