// Tilted view from above. Closer means lower and more dramatic, farther means steeper and clearer.
import { M4, invert, lookAt, m4, mul, perspective } from './gl.js';
export class Camera {
  x = 0; y = 0; z = 0; dist = 17; yaw = 0; fov = 0.62; w = 1; h = 1; pitch = 0; pitchFix = 0; shake = 0; roll = 0;
  eye = [0, 0, 0]; right = [1, 0, 0]; up = [0, 1, 0]; fwd = [0, 0, -1]; vp: M4 = m4(); inv: M4 = m4(); private v: M4 = m4(); private p: M4 = m4();
  /** Pixels per cell in the middle of the picture. */
  get scale(): number { return this.h / (2 * this.dist * Math.tan(this.fov / 2)); }
  update(t: number): void {
    const k = Math.min(1, Math.max(0, (this.dist - 12) / 22)), p = (this.pitch = this.pitchFix || 0.86 + 0.22 * k), c = Math.cos(p), s = Math.sin(p), cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    let tx = this.x, ty = this.y, tz = this.z; if (this.shake > 0.001) { const a = this.shake * 0.35; tx += Math.sin(t * 63) * a; ty += Math.sin(t * 49 + 1) * a * 0.6; tz += Math.cos(t * 55) * a; }
    this.eye = [tx - sy * c * this.dist, ty + s * this.dist, tz + cy * c * this.dist];
    perspective(this.p, this.fov, this.w / this.h, Math.max(0.4, this.dist * 0.15), this.dist * 3.2 + 60); lookAt(this.v, this.eye, [tx, ty, tz], [0, 1, 0]);
    this.right = [this.v[0], this.v[4], this.v[8]]; this.up = [this.v[1], this.v[5], this.v[9]]; this.fwd = [-this.v[2], -this.v[6], -this.v[10]]; mul(this.vp, this.p, this.v); invert(this.inv, this.vp);
  }
  /** Ground point under a pixel. */
  ground(px: number, py: number, h: (x: number, z: number) => number): { x: number; y: number } {
    const X = (px / this.w) * 2 - 1, Y = 1 - (py / this.h) * 2, m = this.inv, f = (z: number): number[] => { const w = m[3] * X + m[7] * Y + m[11] * z + m[15]; return [(m[0] * X + m[4] * Y + m[8] * z + m[12]) / w, (m[1] * X + m[5] * Y + m[9] * z + m[13]) / w, (m[2] * X + m[6] * Y + m[10] * z + m[14]) / w]; };
    const a = f(-1), b = f(1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; if (d[1] > -1e-3) return { x: this.x, y: this.z }; let y = this.y, x = 0, z = 0; for (let i = 0; i < 6; i++) { const t = (y - a[1]) / d[1]; x = a[0] + d[0] * t; z = a[2] + d[2] * t; y = y * 0.35 + h(x, z) * 0.65; } return { x, y: z };
  }
  project(x: number, h: number, z: number): [number, number, number] { const m = this.vp, w = m[3] * x + m[7] * h + m[11] * z + m[15]; return [((m[0] * x + m[4] * h + m[8] * z + m[12]) / w * 0.5 + 0.5) * this.w, (0.5 - ((m[1] * x + m[5] * h + m[9] * z + m[13]) / w) * 0.5) * this.h, w]; }
  /** Rectangle of ground that can be seen, with a margin. */
  bounds(y: number, pad: number): [number, number, number, number] { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; const h = (): number => y; for (const [a, b] of [[0, 0], [this.w, 0], [0, this.h], [this.w, this.h]]) { const g = this.ground(a, b, h), far = this.dist * 2.6, dx = g.x - this.x, dz = g.y - this.z, l = Math.hypot(dx, dz), k = l > far ? far / l : 1; x0 = Math.min(x0, this.x + dx * k); x1 = Math.max(x1, this.x + dx * k); z0 = Math.min(z0, this.z + dz * k); z1 = Math.max(z1, this.z + dz * k); } return [x0 - pad, z0 - pad, x1 + pad, z1 + pad]; }
}
