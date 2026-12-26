// Small helpers for building the interface: elements, signs, portraits, Czech typography.
import { ICON } from './icons.js';
import { FACES } from './faces.js';
export type Kid = Node | string | number | null | undefined | false;
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', ...kids: Kid[]): HTMLElementTagNameMap[K] { const e = document.createElement(tag); if (cls) e.className = cls; if (tag === 'button') (e as HTMLButtonElement).type = 'button'; add(e, ...kids); return e; }
export function add(e: Element, ...kids: Kid[]): void { for (const k of kids) if (k !== null && k !== undefined && k !== false) e.append(typeof k === 'number' ? String(k) : typeof k === 'string' ? cz(k) : k); }
/** Write only what changed: the interface refreshes many times a second. */
export function put(e: Node, t: string | number): void { const s = String(t); if (e.textContent !== s) e.textContent = s; }
export function flag(e: Element, cls: string, on: boolean): void { if (e.classList.contains(cls) !== on) e.classList.toggle(cls, on); }
export function vary(e: HTMLElement, k: string, v: string): void { const c = e as HTMLElement & { _v?: Record<string, string> }; const m = (c._v ??= {}); if (m[k] !== v) { m[k] = v; e.style.setProperty(k, v); } }
export function attr(e: Element, k: string, v: string | null): void { if (v === null) { if (e.hasAttribute(k)) e.removeAttribute(k); } else if (e.getAttribute(k) !== v) e.setAttribute(k, v); }
const N = '\u00a0';
/** Hard spaces where Czech needs them. */
export function cz(t: string): string { return t.replace(/(?<=^|[\s(„‚])([ksvzouaiKSVZOUAI]) (?=\S)/gu, '$1' + N).replace(/(\d) (?=\d{3}(?!\d))/g, '$1' + N).replace(/(\d) (?=(?:%|s|min|m|×)(?![\p{L}\d]))/gu, '$1' + N); }
const NF = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 0 }), NF1 = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 1 });
export const num = (v: number): string => NF.format(Math.floor(v + 1e-6)), num1 = (v: number): string => NF1.format(v);
export const clock = (s: number): string => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
export const plural = (n: number, one: string, few: string, many: string): string => num(n) + N + (n === 1 ? one : n >= 2 && n <= 4 ? few : many);

/* Signs of the system: pause, close and so on, drawn on a 24 grid with the same chiselled cut as the tiles. */
const SYS: Record<string, string> = {
  pauza: 'M5 3h5v18H5zM14 3h5v18h-5z', hrat: 'M6 3l14 9-14 9z', zavrit: 'M5.5 3 12 9.5 18.5 3 21 5.5 14.5 12 21 18.5 18.5 21 12 14.5 5.500 21 3 18.500 9.500 12 3 5.500z', zpet: 'M11 3 2 12l9 9v-6h11V9H11z', dal: 'M13 3l9 9-9 9v-6H2V9h11z', ano: 'M9.500 20 2 12.500 5 9.500l4.500 4.500L19 4.500l3 3z', vratit: 'M9 2v4h5.500a7 7 0 0 1 0 14H6v-3h8.500a4 4 0 0 0 0-8H9v4L2 7.500z', nastaveni: 'M10 2h4l.600 3 2 .900 2.600-1.700 2.800 2.800-1.700 2.600.900 2 3 .600v4l-3 .600-.900 2 1.700 2.600-2.800 2.800-2.600-1.700-2 .900-.600 3h-4l-.600-3-2-.900-2.600 1.700L2 19.400l1.700-2.600-.900-2-3-.600v-4l3-.600.900-2L2 5l2.800-2.800 2.600 1.700 2-.900zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z', zamek: 'M6 10V7.500a6 6 0 0 1 12 0V10h2v12H4V10zm3 0h6V7.500a3 3 0 0 0-6 0z', nahoru: 'M12 2l9 9h-5v5H8v-5H3zM8 18.500h8V22H8z', sdilet: 'M12 1.500 17.200 6.700l-1.900 1.900-2-2V15h-2.600V6.600l-2 2-1.900-1.900zM4 10h4v2.600H6.600V20h10.800v-7.400H16V10h4v12.600H4z', plocha: 'M3 3h18v18H3zM5.600 5.600v12.800h12.800V5.600zM10.700 8h2.600v2.700H16v2.600h-2.700V16h-2.600v-2.700H8v-2.600h2.700z', tecky: 'M3 10h4v4H3zM10 10h4v4h-4zM17 10h4v4h-4z', telefon: 'M2 6h20v12H2zM5 8v8h11V8zM18.500 11v2h1.500v-2z', hvezda: 'M12 1.500l3.200 6.900 7.500.900-5.500 5.200 1.400 7.500L12 18.300 5.400 22l1.400-7.500L1.300 9.300l7.500-.900z', plus: 'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z',
};
export function ico(name: string, cls = ''): SVGSVGElement { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), sys = SYS[name]; s.setAttribute('viewBox', sys ? '0 0 24 24' : '0 0 512 512'); s.setAttribute('class', 'ic' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', sys ?? ICON[name] ?? ICON.hvezda); if (sys) p.setAttribute('fill-rule', 'evenodd'); s.append(p); return s; }
const FN = FACES.length, FR = Math.ceil(FN / 10);
/** A portrait cut from the sheet. */
export function face(name: string, cls = ''): HTMLElement { const i = Math.max(0, FACES.indexOf(name)), e = h('i', 'face ' + cls); e.style.backgroundPosition = `${((i % 10) / 9) * 100}% ${(Math.floor(i / 10) / (FR - 1)) * 100}%`; return e; }
export function btn(cls: string, f: (e: MouseEvent) => void, ...kids: Kid[]): HTMLButtonElement { const b = h('button', cls, ...kids); b.addEventListener('click', e => { f(e); }); return b; }
export const label = (e: Element, t: string): void => { e.setAttribute('aria-label', cz(t)); };
export const RES_I = ['drevo', 'kamen', 'zlato', 'zelezo', 'krystal', 'zar'], RES_N = ['dřevo', 'kámen', 'zlato', 'železo', 'krystal', 'žár'];
/** Price or gain as a row of signs with numbers. `have` marks what is missing. */
export function cost(c: readonly number[], have?: readonly number[], plus = false): HTMLElement { const e = h('span', 'cost'); c.forEach((v, i) => { if (v) { const q = h('span', 'c r' + i + (have && have[i] < v ? ' no' : ''), ico(RES_I[i]), (plus ? '+' : '') + num(v)); q.setAttribute('aria-label', `${v} ${RES_N[i]}`); e.append(q); } }); if (!e.childElementCount) e.append(h('span', 'c free', 'zdarma')); return e; }
