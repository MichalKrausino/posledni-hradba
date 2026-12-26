// Ways to a goal for everybody at once: one flood over the map, then each unit just walks downhill.
export class Flow {
  readonly d: Float32Array; private heap: Int32Array; private pos: Int32Array; private n = 0;
  constructor(readonly w: number, readonly h: number) { this.d = new Float32Array(w * h); this.heap = new Int32Array(w * h + 1); this.pos = new Int32Array(w * h); }
  /** `cost` per cell: 0 cannot be crossed at all, 1 free, more for walls that have to be broken first. */
  run(goals: readonly number[], cost: Float32Array): void {
    const { d, w, h, heap, pos } = this; d.fill(1e9); pos.fill(-1); this.n = 0; const up = (i: number): void => { const c = heap[i], v = d[c]; while (i > 0) { const p = (i - 1) >> 1, q = heap[p]; if (d[q] <= v) break; heap[i] = q; pos[q] = i; i = p; } heap[i] = c; pos[c] = i; };
    for (const g of goals) { if (d[g] === 0) continue; d[g] = 0; heap[this.n] = g; pos[g] = this.n; up(this.n++); }
    while (this.n > 0) {
      const c = heap[0], v = d[c]; pos[c] = -2; const last = heap[--this.n]; if (this.n > 0) { let i = 0; const dl = d[last]; for (;;) { let k = i * 2 + 1; if (k >= this.n) break; if (k + 1 < this.n && d[heap[k + 1]] < d[heap[k]]) k++; if (d[heap[k]] >= dl) break; heap[i] = heap[k]; pos[heap[i]] = i; i = k; } heap[i] = last; pos[last] = i; }
      const x = c % w, y = (c - x) / w; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { if (!a && !b) continue; const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const o = Y * w + X, k = cost[o]; if (k === 0 || pos[o] === -2) continue; if (a && b && (cost[y * w + X] !== 1 || cost[Y * w + x] !== 1)) continue; const q = v + (a && b ? 1.4142 : 1) * k; if (q < d[o]) { d[o] = q; if (pos[o] < 0) { heap[this.n] = o; pos[o] = this.n; up(this.n++); } else up(pos[o]); } }
    }
  }
  /** Best neighbouring cell to go to, or the cell itself at the goal. */
  next(c: number, cost: Float32Array): number {
    const { d, w, h } = this, x = c % w, y = (c - x) / w; let best = c, v = d[c]; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { if (!a && !b) continue; const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const o = Y * w + X; if (cost[o] === 0 || d[o] >= v) continue; if (a && b && (cost[y * w + X] !== 1 || cost[Y * w + x] !== 1)) continue; v = d[o]; best = o; } return best;
  }
}
