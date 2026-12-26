// Teaches the first battle by letting the player do it. One sentence at a time, never in the way.
import type { Battle } from '../app/battle.js';
import { P, keep } from '../app/store.js';
import { dist } from '../core/math.js';
import { TPS } from '../sim/defs.js';
import type { Hud } from './hud.js';
import { btn, h, ico, label } from './dom.js';
interface Step { id: string; when: () => boolean; ic: string; t: string; s: string; ptr?: () => Element | null; done: () => boolean; on?: () => void }
export class Guide {
  target: { x: number; y: number } | null = null; private box = h('div', 'tip tile hit'); private ptr = h('div', 'ptr'); private cur: Step | null = null; private did0 = new Set<string>(); private x0: number; private y0: number; private at = 0; private steps: Step[] = []; private on: boolean;
  constructor(readonly b: Battle, readonly hud: Hud) {
    const w = b.w; this.x0 = w.me.x; this.y0 = w.me.y; this.box.hidden = this.ptr.hidden = true; hud.root.append(this.box, this.ptr); const first = w.R.id === 'brod' && !w.endless && !P.seen.pruvodce; this.on = first && P.set.hints; const fine = matchMedia('(pointer: fine)').matches, day = (): boolean => w.phase === 'den', q = (s: string): Element | null => hud.root.querySelector(s), did = (k: string): boolean => this.did0.has(k), it = (i: number): Element | null => (b.mode === 'stav' ? hud.root.querySelectorAll('.it')[i] ?? null : hud.actB), age = (s: number): boolean => w.tick - this.at > s * TPS;
    const spot = (): { x: number; y: number } => { const L = w.M.roads[0]; let r = L[0]; for (const p of L) if (dist(p.x, p.y, w.M.kx, w.M.ky) > 8.5) r = p; return { x: r.x + 2.2, y: r.y }; };
    this.steps = [
      { id: 'beh', when: day, ic: 'boty', t: fine ? 'Běhej klávesami W, A, S, D.' : 'Levým palcem běhej.', s: fine ? 'Kolečkem myši přiblížíš.' : 'Polož prst vlevo a táhni. Dvěma prsty přiblížíš.', done: () => dist(w.me.x, w.me.y, this.x0, this.y0) > 3 },
      { id: 'vez', when: day, ic: 'vez', t: b.mode === 'stav' ? '' : 'Postav první věž.', s: 'Vyber Střeleckou věž a táhni prstem po zemi. Kde pustíš, tam bude stát. Nejlíp u cesty.', ptr: () => (b.mode !== 'stav' ? hud.actB : b.tool ? null : it(2)), done: () => did('postaveno:vez'), on: () => { this.target = null; b.sc.hint.mark = spot(); } },
      { id: 'pila', when: day, ic: 'drevo', t: 'Teď něco, co vydělává.', s: 'V druhé záložce je pila. Patří k lesu a každý úsvit dá dřevo.', ptr: () => (b.mode !== 'stav' ? hud.actB : b.tool ? null : did('postaveno:pila') ? null : q('.tab:nth-child(2):not(.on)') ?? it(1)), done: () => did('postaveno:pila') || did('postaveno:dum') || (b.mode !== 'stav' && age(25)), on: () => { b.sc.hint.mark = null; } },
      { id: 'noc', when: day, ic: 'noc', t: 'Až budeš připravený, začni noc.', s: 'Čas ti nikam neutíká. Červené šipky ukazují, kudy přijdou.', ptr: () => (b.mode === 'stav' ? q('.side .hl') : hud.call), done: () => !day() },
      { id: 'boj', when: () => w.phase === 'noc' && w.left > 0, ic: 'mec', t: 'Útočíš sám. Stačí stát u nich.', s: 'Vpravo máš čtyři schopnosti. Klepnutí míří samo, tažením zamíříš ty.', ptr: () => (w.units.some(u => u.team === 1 && !u.dead && u.poi < 0 && dist(u.x, u.y, w.me.x, w.me.y) < 6) ? q('.sk.rdy') : null), done: () => w.chg.some((c, i) => c < w.maxChg(i)) || w.phase === 'usvit' },
      { id: 'dar', when: () => w.phase === 'noc' && w.offers.length > 0, ic: 'hvezda', t: 'Nová úroveň!', s: 'Vyber si dar hned, nebo až se rozední.', ptr: () => q('.lvup'), done: () => !w.offers.length },
      { id: 'uzel', when: () => day() && w.day === 2, ic: 'strom', t: 'Noc ti přinesla železo.', s: 'Za železo, krystaly a žár roste strom. Vyber, kterým směrem se dáš.', ptr: () => (b.mode === 'stav' ? null : hud.actT), done: () => did('uzel') || !day() },
      { id: 'korist', when: () => day() && w.day === 2 && w.pois.some(p => !p.done), ic: 'p_truhla', t: 'Vyraz za kořistí.', s: 'Zlatá šipka ukazuje k nejbližšímu místu. Stoupni si do kruhu a počkej.', done: () => did('korist') || !day(), on: () => { const p = w.pois.filter(z => !z.done && z.k !== 'tabor').sort((a, c) => dist(a.x, a.y, w.me.x, w.me.y) - dist(c.x, c.y, w.me.x, w.me.y))[0]; this.target = p ? { x: p.x, y: p.y } : null; } },
      { id: 'kasarny', when: () => day() && w.day === 3 && w.can([70, 34, 16, 0, 0, 0]), ic: 'vojsko', t: 'Postav kasárny.', s: 'Vojáci drží místo, kam je pošleš. Padlí se každé ráno vrátí.', ptr: () => (b.mode !== 'stav' ? hud.actB : b.tool ? null : q('.tab:nth-child(4):not(.on)') ?? it(0)), done: () => did('postaveno:kasarny') || !day(), on: () => { this.target = null; } },
      { id: 'oddil', when: () => day() && w.squads.length > 0 && b.mode !== 'stav', ic: 'vlajka', t: 'Pošli vojáky na místo.', s: 'Táhni kartu oddílu na mapu. Rohem je zavoláš, aby šli s tebou.', ptr: () => q('.sq'), done: () => did('oddil') || !day() },
    ]; if (!first) { this.steps = [{ id: 'vyber', when: () => day() && w.opts.length > 1 && w.pick < 0 && !P.seen.vyber, ic: 'mesic', t: 'Tady si noc vybíráš sám.', s: 'Podle ní přijdou jiní nepřátelé a jiná kořist: železo, krystal, nebo žár.', ptr: () => (b.mode === 'stav' ? null : hud.call), done: () => { if (w.pick >= 0 || !day()) { P.seen.vyber = 1; keep(); return true; } return false; } }]; this.on = P.set.hints; }
  }
  did(k: string): void { this.did0.add(k); }
  /** Something has to be built before the first night, so its button stays quiet. */
  get early(): boolean { return this.on && this.cur?.id !== 'noc' && this.steps.some(s => s.id === 'noc'); }
  free(): void { this.box.remove(); this.ptr.remove(); }
  private stop(): void { this.on = false; P.seen.pruvodce = 1; keep(); this.box.hidden = this.ptr.hidden = true; this.target = null; this.b.sc.hint.mark = null; }
  frame(): void {
    if (!this.on) return; while (this.steps.length && this.cur === this.steps[0] && this.cur.done()) { this.steps.shift(); this.cur = null; this.target = null; if (!this.steps.length) { this.stop(); return; } } let s: Step | null = null; for (let i = 0; i < this.steps.length; i++) if (this.steps[i].when()) { if (this.steps[i].done()) { this.steps.splice(i--, 1); continue; } s = this.steps[i]; if (i) { this.steps.splice(i, 1); this.steps.unshift(s); } break; }
    if (s !== this.cur) { this.cur = s; this.at = this.b.w.tick; if (s) { s.on?.(); this.box.textContent = ''; const x = btn('x', () => this.stop(), ico('zavrit')); label(x, 'Vypnout průvodce'); x.style.cssText = 'position:absolute;right:-9px;top:-9px;width:40px;height:40px;display:grid;place-items:center;color:var(--tlum)'; (x.firstElementChild as HTMLElement).style.width = '13px'; this.box.append(ico(s.ic), h('div', '', h('p', '', h('b', '', s.t || 'Postav první věž.')), h('p', 'sub', s.s)), x); } } this.box.hidden = !s; const e = s?.ptr?.() ?? null, r = e?.getBoundingClientRect(); this.ptr.hidden = !r || !r.width; if (r && r.width) { this.ptr.style.cssText = `left:${r.left - 5}px;top:${r.top - 5}px;width:${r.width + 10}px;height:${r.height + 10}px`; this.ptr.classList.toggle('rnd', !!e?.classList.contains('sk')); }
  }
}
