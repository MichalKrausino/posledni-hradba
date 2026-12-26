// What the game needs when it runs as its own page: offline copy, updates, home screen, a lit display.
import { btn, h, ico } from '../ui/dom.js';
const nav = navigator as Navigator & { standalone?: boolean; wakeLock?: { request(k: 'screen'): Promise<{ release(): Promise<void> }> } };
export const IOS = /iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
/** Started from its icon, without the bars of a browser. */
export const APP = nav.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
export const canFull = !IOS && document.fullscreenEnabled === true;
export const full = (): void => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); };
/** How to put the game on the home screen. */
export function homeGuide(close: () => void): HTMLElement { const li = (ic: string, a: string, b: string): HTMLElement => h('li', '', ico(ic), h('span', '', h('b', '', a), h('br'), h('span', 'sub', b))); const e = h('div', 'over', h('div', 'set tile', h('h2', '', 'Přidej si hru na plochu'), h('p', '', 'Z ikony se otevře bez lišt prohlížeče a poběží i bez internetu.'), h('ol', 'hg', li('tecky', 'Klepni na tři tečky', 'V Safari jsou vedle adresy. Když je nevidíš, pokračuj dalším krokem.'), li('sdilet', 'Klepni na Sdílet', 'Čtverec se šipkou nahoru.'), li('plocha', 'Vyber Přidat na plochu', 'Potvrď a příště hru spouštěj odtud.')), (b => { b.dataset.esc = '1'; return b; })(btn('b hl', close, 'Rozumím')))); return e; }
let lock: { release(): Promise<void> } | null = null;
export function awake(on: boolean): void { if (!on) { void lock?.release().catch(() => {}); lock = null; return; } if (lock || document.hidden) return; void nav.wakeLock?.request('screen').then(l => { lock = l; (l as unknown as EventTarget).addEventListener?.('release', () => { if (lock === l) lock = null; }); }).catch(() => {}); }
let ready = false, had = false, reg: ServiceWorkerRegistration | null = null, asked = 0;
/** A new version waits: take it as soon as nothing is being played. */
export function renew(idle: boolean): void { if (ready && idle) { ready = false; location.reload(); } }
export function serve(idle: () => boolean): void { if (!('serviceWorker' in nav) || !document.querySelector('meta[name=sw]') || (location.hostname === 'localhost' && !/[?&]sw/.test(location.search))) return; had = !!nav.serviceWorker.controller; nav.serviceWorker.addEventListener('controllerchange', () => { if (had) { ready = true; renew(idle()); } had = true; }); void nav.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; asked = Date.now(); }).catch(() => { /* plays without the offline copy */ }); document.addEventListener('visibilitychange', () => { if (!document.hidden && reg && Date.now() - asked > 60000) { asked = Date.now(); void reg.update().catch(() => {}); } }); }
