// One battle on the screen: the clock of the rules, the camera, and the bridge between fingers, picture and sound.
import { roams, stride } from '../sim/hero.js';
import type { Renderer } from '../render/renderer.js';
import type { Camera } from '../render/camera.js';
import { Scene } from '../render/scene.js';
import { audio } from '../audio/audio.js';
import { BKey, BUILD, HKey, TPS } from '../sim/defs.js';
import { Act, Bld, Ev, Save, World } from '../sim/world.js';
import { clamp, dist } from '../core/math.js';
import { P } from './store.js';

export interface View { frame(dt: number): void; leave?(): void; name: string }
export class Battle implements View {
  name = 'battle'; w: World; sc: Scene; speed = 1; paused = 0; slow = 1; private acc = 0; private hold = 0; k = 0; mode: 'hraj' | 'stav' = 'hraj'; tool: BKey | null = null; rot = 0; camX = 0; camZ = 0; dist = 19; private vx = 0; private vz = 0; onEvent: (e: Ev) => void = () => {}; onFrame: (dt: number) => void = () => {}; intro = 0; focus: { x: number; y: number; t: number } | null = null; night0 = 1;
  constructor(readonly r: Renderer, readonly cam: Camera, region: string, hero: HKey, diff: number, endless: boolean, save?: Save) {
    r.tilt = [0.55, 0.85, 0.4, 0.09]; this.w = new World(save?.region ?? region, save?.hero ?? hero, save?.diff ?? diff, new Set(save?.tal ?? P.tal[hero]), save?.endless ?? endless, save?.seed ?? (endless ? 1 + Math.floor(Math.random() * 90000) : undefined), save); this.sc = new Scene(r, this.w); this.sc.fx.numbers = P.set.numbers; this.sc.fx.calm = !P.set.shake; this.camX = this.w.me.x; this.camZ = this.w.me.y - 1; this.intro = save ? 0 : 1; cam.yaw = 0; cam.pitchFix = 0; cam.fov = 0.62; cam.shake = 0;
  }
  act(a: Act): boolean { return this.w.act(a); }
  ground(x: number, y: number): { x: number; y: number } { return this.cam.ground(x, y, (a, b) => this.sc.yAt(a, b)); }
  /** Building under the finger; tall ones can be touched by their walls too. */
  pick(px: number, py: number): Bld | null { const g = this.ground(px, py), w = this.w; let b = w.at(g.x, g.y) ?? null, bd = 1e9; if (b && b.d.k !== 'pasti') return b; for (const q of w.builds) { const [x, y] = w.mid(q), h = this.sc.yAt(x, y), a = this.cam.project(x, h, y + q.h * 0.4), t = this.cam.project(x, h + q.d.hgt, y - q.h * 0.2), R = Math.max(18, (q.w / 2) * this.cam.scale); if (px > a[0] - R && px < a[0] + R && py > t[1] - 6 && py < a[1] + 10) { const d = Math.abs(px - a[0]) + Math.abs(py - (a[1] + t[1]) / 2) * 0.6; if (d < bd) { bd = d; b = q; } } } return b; }
  zoom(k: number): void { this.dist = clamp(this.dist * k, 12, this.mode === 'stav' ? 36 : 27); }
  pan(dx: number, dy: number): void { const s = 1 / this.cam.scale; this.camX = clamp(this.camX - dx * s, 4, this.w.M.w - 4); this.camZ = clamp(this.camZ - dy * s * 1.25, 4, this.w.M.h - 2); }
  look(x: number, y: number): void { this.focus = { x, y, t: 1.6 }; }
  /** Where the hero is drawn. Others lag one step of the rules behind, he runs the next one ahead of it: the thumb feels no delay. */
  private lead(dt: number): { x: number; y: number } { const w = this.w, m = w.me, k = this.k, v = this.sc.lead; let x = m.px + (m.x - m.px) * k, y = m.py + (m.y - m.py) * k; if (roams(w)) { const [nx, ny] = stride(w); x = m.x + (nx - m.x) * k; y = m.y + (ny - m.y) * k; } const e = Math.hypot(x - v.x, y - v.y) > 1.6 ? 1 : 1 - Math.exp(-dt * 42); v.x += (x - v.x) * e; v.y += (y - v.y) * e; return v; }
  frame(dt: number): void {
    const w = this.w, fx = this.sc.fx; if (fx.stop > 0 && !this.paused) { this.hold = Math.max(this.hold, fx.stop); fx.stop = 0; } let run = this.paused ? 0 : dt * this.speed * this.slow; if (this.hold > 0) { this.hold -= dt; run = 0; }
    this.acc += run; let n = 0; while (this.acc >= 1 / TPS && n < 6) { this.acc -= 1 / TPS; w.step(); n++; for (const e of w.ev) { fx.event(e); audio.event(e, w); this.onEvent(e); } w.ev.length = 0; if (fx.stop > 0) break; } if (n >= 6) this.acc = 0; if (w.ev.length) { for (const e of w.ev) { fx.event(e); audio.event(e, w); this.onEvent(e); } w.ev.length = 0; } this.k = clamp(this.acc * TPS, 0, 1);
    /* camera */
    const k = this.k, { x: hx, y: hz } = this.lead(dt), cam = this.cam; if (this.mode === 'hraj') { let tx = hx + clamp(w.mx, -1, 1) * 1.6, tz = hz + clamp(w.my, -1, 1) * 1.2 + 0.5; if (this.focus) { this.focus.t -= dt; tx = this.focus.x; tz = this.focus.y + 1; if (this.focus.t <= 0) this.focus = null; } const e = 1 - Math.exp(-dt * (this.focus ? 3 : 5)); this.camX += (tx - this.camX) * e; this.camZ += (tz - this.camZ) * e; } void this.vx; void this.vz;
    const want = this.dist * (this.intro > 0 ? 1 + this.intro * 0.55 : 1) * (this.mode === 'stav' ? 1.22 : 1); if (this.intro > 0 && !this.paused) this.intro = Math.max(0, this.intro - dt * 0.55); cam.dist += (want - cam.dist) * (1 - Math.exp(-dt * 5)); cam.x = this.camX; cam.z = this.camZ; const gy = this.sc.yAt(this.camX, this.camZ); cam.y += (gy - cam.y) * (1 - Math.exp(-dt * 4)); cam.shake = fx.shake; this.r.time += this.paused ? dt * 0.15 : dt * (0.4 + 0.6 * this.slow); cam.update(this.r.time); this.sc.frame(k, this.paused ? 0 : dt * this.slow, cam); this.onFrame(dt); audio.frame(dt, w, this.paused ? 'ticho' : 'boj');
  }
  leave(): void { /* nothing to free: the renderer keeps its buffers */ }
}
void BUILD; void dist;
