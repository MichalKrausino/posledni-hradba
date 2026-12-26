// Quick look at a sculpture without building the mesh: a small ray marcher with the same paint.
#pragma once
#include "bake.h"
struct Img { int w, h; vector<uint8_t> d; Img(int W, int H) : w(W), h(H), d(W * H * 3, 0) {} };
inline void view(Img& im, int x0, int y0, int w, int h, const Model& m, float yaw, float pitch, float zoom = 1, V focus = V(-99)) {
  V c = focus.x < -90 ? (m.lo + m.hi) * 0.5f : focus; V e = m.hi - m.lo; float R = std::max(e.y, std::max(e.x, e.z)) * 0.56f / zoom; float cy = cosf(yaw), sy = sinf(yaw), cp = cosf(pitch), sp = sinf(pitch);
  V fw(-sy * cp, -sp, -cy * cp), rt(cy, 0, -sy), up = cross(rt, fw) * 1.f; if (up.y < 0) up = -up; V sun = norm(rt * -0.55f + V(0, 1, 0) * 0.95f - fw * 0.45f); float as = (float)w / h;
#pragma omp parallel for schedule(dynamic, 4)
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { V col[1]; V acc; for (int ss = 0; ss < 2; ss++) { float u = ((x + 0.25f + ss * 0.5f) / w * 2 - 1) * R * as, v = (1 - (y + 0.25f + ss * 0.5f) / h * 2) * R; V o = c + rt * u + up * v - fw * 12.f, p = o; float t = 12 - len(e) * 0.75f; bool hit = false; if (t < 0) t = 0;
      for (int i = 0; i < 320; i++) { p = o + fw * t; float d = m.d(p); if (d < 0.0012f) { hit = true; break; } t += std::max(0.001f, d * 0.85f); if (t > 12 + len(e) * 0.8f) break; }
      V bg(0.42f, 0.47f, 0.40f); bg = bg * (0.92f + 0.12f * v / R); if (m.ground || true) { float tg = fw.y < -0.05f ? (0 - o.y) / fw.y : 1e9f; if (!hit && tg < 40) { V g = o + fw * tg; float s = 1, q = 0.05f; for (int i = 0; i < 26; i++) { float d = m.d(g + sun * q); s = std::min(s, 9 * d / q); q += clampf(d, 0.02f, 0.3f); if (s < 0.02f) break; } bg = bg * mixf(0.55f, 1, clampf(s)); } }
      if (!hit) { acc += bg; continue; } V n = norm(m.grad(p, 0.0045f)); Texel q = paint(m, p, n); if (q.glow > 0) { acc += q.c * (1 + 0.3f * q.glow); continue; }
      float s = 1, tt = 0.03f; for (int i = 0; i < 24; i++) { float d = m.d(p + sun * tt); s = std::min(s, 8 * d / tt); tt += clampf(d, 0.02f, 0.25f); if (s < 0.02f || tt > 4) break; } s = clampf(s);
      float nl = clampf(dot(q.n, sun) * 0.8f + 0.2f), rim = powf(1 - clampf(-dot(q.n, fw)), 3) * clampf(q.n.y + 0.4f); V hv = norm(sun - fw); float sp2 = powf(clampf(dot(q.n, hv)), 28) * q.gloss * 0.9f * s; V a = q.c * q.c; V l = V(1.28f, 1.15f, 0.92f) * (nl * mixf(0.12f, 1, s)) + mix(V(0.24f, 0.22f, 0.20f), V(0.38f, 0.46f, 0.62f), q.n.y * 0.5f + 0.5f); a = a * l + V(1, 0.93f, 0.8f) * sp2 + V(0.5f, 0.65f, 0.85f) * rim * 0.16f; acc += V(sqrtf(clampf(a.x)), sqrtf(clampf(a.y)), sqrtf(clampf(a.z))); }
    acc = acc * 0.5f; int k = ((y0 + y) * im.w + x0 + x) * 3; for (int q = 0; q < 3; q++) im.d[k + q] = 255 * clampf((&acc.x)[q]); }
}
