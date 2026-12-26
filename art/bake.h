// From soft shapes to a game model: surface, simplification, unwrapping and painting.
#pragma once
#include "sdf.h"
#include "../../lib/meshoptimizer/src/meshoptimizer.h"
#include "../../lib/xatlas/source/xatlas/xatlas.h"
#include <unordered_map>

struct Mesh { vector<V> v; vector<uint32_t> i; };

inline Mesh polygonize(const Model& m) {
  V ext = m.hi - m.lo; float h = std::max(ext.x, std::max(ext.y, ext.z)) / m.detail; const int B = 8;
  int nx = ((int)ceilf(ext.x / h) + 2 + B) / B * B, ny = ((int)ceilf(ext.y / h) + 2 + B) / B * B, nz = ((int)ceilf(ext.z / h) + 2 + B) / B * B;
  auto id = [&](int x, int y, int z) { return ((size_t)z * ny + y) * nx + x; }; vector<float> D((size_t)nx * ny * nz, 1e3f);
  auto at = [&](int x, int y, int z) { return m.lo + V(x, y, z) * h; };
#pragma omp parallel for schedule(dynamic, 2) collapse(3)
  for (int bz = 0; bz < nz; bz += B) for (int by = 0; by < ny; by += B) for (int bx = 0; bx < nx; bx += B) {
    float dc = m.d(at(bx, by, bz) + V((B - 1) * h / 2)), rad = 1.733f * B * h / 2; bool far = fabsf(dc) > rad * 1.5f + h;
    for (int z = bz; z < bz + B; z++) for (int y = by; y < by + B; y++) for (int x = bx; x < bx + B; x++) D[id(x, y, z)] = far ? (dc < 0 ? -1e3f : 1e3f) : m.d(at(x, y, z)); }
  Mesh o; vector<int> vid(D.size(), -1);
  static const int E[12][2] = {{0, 1}, {2, 3}, {4, 5}, {6, 7}, {0, 2}, {1, 3}, {4, 6}, {5, 7}, {0, 4}, {1, 5}, {2, 6}, {3, 7}};
  for (int z = 0; z + 1 < nz; z++) for (int y = 0; y + 1 < ny; y++) for (int x = 0; x + 1 < nx; x++) { float c[8]; int s = 0;
    for (int k = 0; k < 8; k++) { c[k] = D[id(x + (k & 1), y + (k >> 1 & 1), z + (k >> 2))]; s |= (c[k] < 0) << k; }
    if (s == 0 || s == 255) continue; V a; int n = 0;
    for (auto& e : E) { float p = c[e[0]], q = c[e[1]]; if ((p < 0) == (q < 0)) continue; float t = p / (p - q); V u(e[0] & 1, e[0] >> 1 & 1, e[0] >> 2), w(e[1] & 1, e[1] >> 1 & 1, e[1] >> 2); a += mix(u, w, t); n++; }
    vid[id(x, y, z)] = (int)o.v.size(); o.v.push_back(m.lo + (V(x, y, z) + a * (1.f / n)) * h); }
  for (int z = 1; z + 1 < nz; z++) for (int y = 1; y + 1 < ny; y++) for (int x = 1; x + 1 < nx; x++) { float c = D[id(x, y, z)];
    for (int ax = 0; ax < 3; ax++) { int X = x + (ax == 0), Y = y + (ax == 1), Z = z + (ax == 2); float e = D[id(X, Y, Z)]; if ((c < 0) == (e < 0)) continue;
      int u = (ax + 1) % 3, w = (ax + 2) % 3, du[3] = {0, 0, 0}, dw[3] = {0, 0, 0}; du[u] = 1; dw[w] = 1;
      int q[4] = {vid[id(x - du[0] - dw[0], y - du[1] - dw[1], z - du[2] - dw[2])], vid[id(x - dw[0], y - dw[1], z - dw[2])], vid[id(x, y, z)], vid[id(x - du[0], y - du[1], z - du[2])]};
      if (q[0] < 0 || q[1] < 0 || q[2] < 0 || q[3] < 0) continue; if (c >= 0) std::swap(q[1], q[3]);
      for (int k : {0, 1, 2, 0, 2, 3}) o.i.push_back(q[k]); } }
#pragma omp parallel for schedule(static, 512)
  for (int i = 0; i < (int)o.v.size(); i++) for (int k = 0; k < 2; k++) { V g = m.grad(o.v[i], h * 0.4f); float l = std::max(0.2f, dot(g, g)), d = m.d(o.v[i]); V s = g * (-d / l); float L = len(s); if (L > h) s = s * (h / L); o.v[i] += s; }
  return o;
}

/* ── painting ── */
struct Texel { V c, n; float gloss, glow; };
inline V warm(V c, float k) { return V(c.x * (1 + 0.10f * k), c.y * (1 + 0.02f * k), c.z * (1 - 0.12f * k)); }
/** Coordinates along a shape: y runs along its length. */
inline V grainOf(const Part& a, V q) { if (a.t == BOX) { if (a.s.x >= a.s.y && a.s.x >= a.s.z) return V(q.y, q.x, q.z); if (a.s.z >= a.s.y && a.s.z >= a.s.x) return V(q.x, q.z, q.y); } if (a.t == GAB) return V(q.x, q.z, q.y); return q; }
inline float rings(float u, float v, float s, float& id) { v /= s; int r = (int)floorf(v); u = u / s + (r & 1) * 0.5f; int c = (int)floorf(u); id = h1(r, c, 3); float x = u - c - 0.5f, y = v - r - 0.5f; float d = fabsf(sqrtf(x * x + y * y) - 0.36f); return 1 - sstep(0.05f, 0.2f, d); }
inline float relief(const Part& a, V q, V p) {
  V g = grainOf(a, q) + V(a.seed * 31, a.seed * 17, a.seed * 7);
  switch (a.kind) {
    case STONE: return (fbm(p * 5.5f + V(a.seed * 40), 3) * 0.035f + (vnoise(p * 26) - 0.5f) * 0.008f) * a.bump;
    case ICE: return fbm(p * 4 + V(a.seed * 40), 2) * 0.03f * a.bump;
    case EARTH: return fbm(p * 7, 4) * 0.05f * a.bump;
    case WOOD: return ((vnoise(g * V(26, 2.2f, 26)) - 0.5f) * 0.016f + (vnoise(g * V(60, 4, 60)) - 0.5f) * 0.007f) * a.bump;
    case THATCH: return ((vnoise(g * V(36, 3, 36)) - 0.5f) * 0.05f) * a.bump;
    case CLOTH: return (vnoise(p * V(7, 2.2f, 7) + V(a.seed * 9)) - 0.5f) * 0.03f * a.bump;
    case LEATHER: return (vnoise(p * 18) - 0.5f) * 0.008f * a.bump;
    case SKIN: return (vnoise(p * 9) - 0.5f) * 0.012f * a.bump;
    case METAL: return (vnoise(p * 13 + V(a.seed * 9)) - 0.5f) * 0.006f * a.bump;
    case HAIR: return ((vnoise(g * V(34, 4, 34)) - 0.5f) * 0.03f) * a.bump;
    case FUR: return ((vnoise(p * V(24, 9, 24)) - 0.5f) * 0.035f + (vnoise(p * V(50, 16, 50)) - 0.5f) * 0.012f) * a.bump;
    case ROPE: return sinf((g.y * 60 + atan2f(q.z, q.x)) * 1.0f) * 0.006f * a.bump;
    case CHAIN: { float id, u = atan2f(p.x, p.z) * 0.24f; return rings(u, p.y, 0.05f, id) * 0.010f * a.bump; }
    case SCALE: { float s = 0.075f * a.bump, u = atan2f(q.z, q.x) * std::max(0.1f, a.r > 0 ? a.r : 0.2f), v = g.y; int r = (int)floorf(v / s); float x = u / s + (r & 1) * 0.5f, fy = v / s - r, fx = x - floorf(x) - 0.5f; return (0.5f - fy * 0.5f - fx * fx * 1.4f) * 0.02f; }
    default: return 0;
  }
}
inline float occlusion(const Model& m, V p, V n) {
  float o = 0, w = 0; for (float h : {0.035f, 0.09f, 0.2f, 0.42f}) { V q = p + n * h; float d = m.d(q); if (m.ground) d = std::min(d, q.y + 0.02f); o += clampf(1 - d / h) * 0.8f; w += 1; }
  static const float A[10][3] = {{0.82f, 0, 0.57f}, {0.25f, 0.78f, 0.57f}, {-0.66f, 0.48f, 0.57f}, {-0.66f, -0.48f, 0.57f}, {0.25f, -0.78f, 0.57f}, {0.36f, 0.26f, 0.9f}, {-0.14f, 0.43f, 0.9f}, {-0.45f, 0, 0.9f}, {-0.14f, -0.43f, 0.9f}, {0.36f, -0.26f, 0.9f}};
  M3 f = along(n); float s = 0; for (auto& a : A) { V d = f.x * a[0] + f.z * a[1] + f.y * a[2]; for (float r : {0.16f, 0.5f}) { V q = p + d * r; float e = m.d(q); if (m.ground) e = std::min(e, q.y + 0.02f); s += clampf(1 - e / (r * 0.85f)) * 0.5f; } }
  return clampf(1 - (o / w * 0.55f + s / 10 * 0.75f));
}
inline Texel paint(const Model& m, V p, V n0) {
  Hit hit = m.eval(p); const Part& a = m.P[std::max(0, hit.part)]; V q = localOf(a, p), g = grainOf(a, q) + V(a.seed * 31, a.seed * 17, a.seed * 7);
  const float e = 0.004f; float h0 = relief(a, q, p); V gh(relief(a, localOf(a, p + V(e, 0, 0)), p + V(e, 0, 0)) - h0, relief(a, localOf(a, p + V(0, e, 0)), p + V(0, e, 0)) - h0, relief(a, localOf(a, p + V(0, 0, e)), p + V(0, 0, e)) - h0); gh = gh * (1 / e);
  V n = norm(n0 - (gh - n0 * dot(gh, n0)));
  auto lap = [&](float w) { float s = 0, c = hit.d; for (int ax = 0; ax < 3; ax++) for (int k = -1; k < 2; k += 2) { V o; (&o.x)[ax] = k * w; s += m.d(p + o); } return (s - 6 * c) / w; };
  float L1 = lap(0.018f), L2 = lap(0.05f), edge = sstep(0.12f, 0.75f, L1) * 0.75f + sstep(0.25f, 1.1f, L2) * 0.35f, cav = sstep(0.1f, 0.8f, -L1) * 0.7f + sstep(0.1f, 1.0f, -L2) * 0.5f;
  float ao = occlusion(m, p, n0), up = n.y * 0.5f + 0.5f; V c = a.col; float tone = 1 + (a.seed - 0.5f) * 2 * a.var;
  V o; Texel t; t.gloss = 0; t.glow = 0; float big = fbm(p * 2.3f + V(3), 2), fine = vnoise(p * 34);
  float strokes = vnoise(g * V(17, 4.5f, 17)) * 0.6f + vnoise(g * V(38, 9, 38)) * 0.4f; // brush marks run along the shape
  c = c * tone; float hue = (h1((int)(a.seed * 1e5f), 7) - 0.5f) * a.var * 2.2f; c = warm(c, hue);
  float ek = 0.55f * a.wear, ck = 0.5f; V ec = mix(c * 1.55f, V(1, 0.95f, 0.82f), 0.22f);
  switch (a.kind) {
    case STONE: { V k = cellular(p * 3.1f + V(a.seed * 20)); c = c * (0.80f + 0.42f * big) * (0.90f + 0.2f * strokes); c = mix(c, c * V(0.86f, 0.9f, 1.02f), sstep(0.35f, 0.7f, vnoise(p * 1.7f + V(9)))); float crack = 1 - sstep(0.0f, 0.045f, k.y - k.x); c = c * (1 - 0.22f * crack * sstep(0.45f, 0.6f, vnoise(p * 2.2f)));
      float moss = sstep(0.62f, 0.9f, up) * sstep(0.56f, 0.72f, fbm(p * 2.8f + V(20), 3)) * a.wear; c = mix(c, V(0.36f, 0.43f, 0.18f) * (0.8f + fine * 0.5f), moss * 0.55f); ek = 0.62f; ec = mix(c * 1.5f, V(0.98f, 0.93f, 0.82f), 0.25f); break; }
    case ICE: { c = c * (0.82f + 0.34f * big); c = mix(c, V(0.88f, 0.97f, 1), sstep(0.55f, 0.95f, up) * 0.6f); ek = 0.8f; ec = V(0.93f, 0.99f, 1); t.gloss = 0.7f; break; }
    case EARTH: c = c * (0.7f + 0.55f * big) * (0.85f + 0.3f * fine); ek = 0.35f; break;
    case WOOD: { float r = vnoise(g * V(24, 1.6f, 24)); c = c * (0.72f + 0.42f * r) * (0.9f + 0.18f * strokes); c = c * (1 - 0.35f * sstep(0.62f, 0.8f, vnoise(g * V(44, 1.3f, 44)))); ek = 0.7f; ec = mix(c * 1.6f, V(0.98f, 0.82f, 0.58f), 0.25f); break; }
    case THATCH: c = c * (0.66f + 0.62f * vnoise(g * V(30, 2.4f, 30))); ek = 0.5f; break;
    case ROOF: c = c * (0.84f + 0.3f * strokes) * (0.86f + 0.25f * big); ek = 0.65f; break;
    case CLOTH: c = c * (0.80f + 0.36f * vnoise(p * V(8, 2.4f, 8) + V(a.seed * 9))) * (0.93f + 0.14f * strokes); ek = 0.45f; break;
    case LEATHER: c = c * (0.78f + 0.4f * big) * (0.92f + 0.16f * fine); ek = 0.6f; ec = mix(c * 1.6f, V(0.95f, 0.75f, 0.5f), 0.2f); t.gloss = 0.12f; break;
    case SKIN: c = c * (0.9f + 0.2f * big); c = mix(c, c * V(1.12f, 0.86f, 0.80f), cav * 0.6f + sstep(0.55f, 0.8f, vnoise(p * 7)) * 0.25f); ek = 0.30f; ck = 0.42f; t.gloss = 0.08f; break;
    case METAL: { float r = up + (vnoise(p * 6 + V(a.seed * 5)) - 0.5f) * 0.22f; float k = 0.50f + 0.62f * sstep(0.30f, 0.56f, r) - 0.26f * sstep(0.58f, 0.70f, r) + 0.26f * sstep(0.76f, 1.0f, r); c = c * k; c = mix(c, c * V(1.1f, 0.94f, 0.8f), sstep(0.35f, 0.1f, r) * 0.6f); c = c * (0.94f + 0.12f * vnoise(g * V(60, 5, 60))); ek = 0.8f; ec = mix(a.col * 1.6f, V(1, 0.98f, 0.92f), 0.32f); t.gloss = 0.85f; break; }
    case CHAIN: { float id, u = atan2f(p.x, p.z) * 0.24f, k = rings(u, p.y, 0.05f, id); c = c * (0.45f + 0.95f * k) * (0.85f + 0.3f * id); ek = 0.4f; t.gloss = 0.5f; break; }
    case HAIR: c = c * (0.66f + 0.62f * vnoise(g * V(30, 3.4f, 30))); c = c * (0.9f + 0.2f * up); ek = 0.5f; break;
    case FUR: c = c * (0.68f + 0.6f * vnoise(p * V(24, 8, 24))); c = mix(c, c * 1.25f, sstep(0.6f, 0.95f, up) * 0.4f); ek = 0.4f; break;
    case BONE: c = c * (0.8f + 0.3f * big) * (0.92f + 0.14f * strokes); ek = 0.45f; break;
    case SCALE: { c = c * (0.72f + 0.5f * clampf(h0 * 45 + 0.45f)) * (0.85f + 0.3f * big); ek = 0.55f; t.gloss = 0.35f; break; }
    case ROPE: c = c * (0.75f + 12.f * h0 * 2) ; break;
    case CRYSTAL: { float f = clampf(q.y / std::max(0.05f, a.h + a.r2)); c = mix(c * 0.62f, mix(c, V(1), 0.35f), f * 0.8f + 0.2f * strokes); ek = 1; ec = mix(c, V(1), 0.7f); t.gloss = 0.9f; break; }
    case GLOW: c = mix(c, V(1, 1, 1), edge * 0.3f); ck = 0; ek = 0; break;
    default: c = c * (0.92f + 0.16f * strokes); break;
  }
  bool lamp = a.kind == GLOW; if (!lamp) {
    c = mix(c, ec, clampf(edge * ek) * (0.6f + 0.5f * fine)); c = c * (1 - clampf(cav) * ck);
    // shade is painted in: cool and violet in the corners, warmer and lighter towards the sky
    c = c * mix(V(0.42f, 0.38f, 0.50f), V(1, 1, 1), ao); c = c * mix(V(0.80f, 0.80f, 0.90f), V(1.10f, 1.08f, 1.02f), up);
    float hy = clampf((p.y - m.lo.y) / (m.hi.y - m.lo.y)); c = c * mixf(m.gradLo, m.gradHi, sstep(0, 0.8f, hy)); }
  c = c * m.tint; t.glow = a.glow; t.c = V(clampf(c.x), clampf(c.y), clampf(c.z)); t.n = n; return t;
}

/* ── output ── */
struct OutV { V p, n; float u, v; uint8_t col[4]; uint8_t bi[2], bw[2]; };
struct Lod { vector<uint32_t> i; };
struct Baked { string name; int tile = 0; vector<OutV> v; vector<Lod> lod; vector<Joint> J; V lo, hi; vector<uint8_t> rgb, nrm; bool skin = false, foliage = false; float err[3] = {0, 0, 0}; };

inline void weights(const Model& m, V p, uint8_t* bi, uint8_t* bw) {
  Hit h = m.eval(p); int g = m.P[std::max(0, h.part)].grp; float w[64] = {0}; const float tau = std::max(0.012f, m.P[std::max(0, h.part)].k * 0.45f); float dm = 1e9f;
  for (int i : m.near(p)) if (m.P[i].grp == g && m.P[i].op == 0) dm = std::min(dm, prim(m.P[i], p));
  for (int i : m.near(p)) if (m.P[i].grp == g && m.P[i].op == 0) w[m.P[i].bone] += expf(-(prim(m.P[i], p) - dm) / tau);
  int a = 0; for (int i = 1; i < 64; i++) if (w[i] > w[a]) a = i; int b = a ? 0 : 1; for (int i = 0; i < 64; i++) if (i != a && w[i] > w[b]) b = i;
  float s = w[a] + w[b]; if (s <= 0) { bi[0] = m.P[std::max(0, h.part)].bone; bi[1] = 0; bw[0] = 255; bw[1] = 0; return; } bi[0] = a; bi[1] = b; bw[0] = (uint8_t)(255 * w[a] / s + 0.5f); bw[1] = 255 - bw[0];
}

inline Baked bake(Model& m) {
  Baked B; B.name = m.name; B.J = m.J; B.skin = m.skin; B.foliage = m.foliage;
  if (m.foliage) { V lo(1e9f), hi(-1e9f); for (auto& q : m.lv) { OutV o{}; o.p = q.p; o.n = q.n; V c = q.c * m.tint; o.col[0] = 255 * clampf(c.x); o.col[1] = 255 * clampf(c.y); o.col[2] = 255 * clampf(c.z); o.col[3] = 255 * clampf(q.sway); B.v.push_back(o); lo = V(std::min(lo.x, q.p.x), std::min(lo.y, q.p.y), std::min(lo.z, q.p.z)); hi = V(std::max(hi.x, q.p.x), std::max(hi.y, q.p.y), std::max(hi.z, q.p.z)); }
    B.lo = lo; B.hi = hi; Lod l; l.i = m.li; B.lod.push_back(l); return B; }
  m.bounds(); Mesh s = polygonize(m); vector<uint32_t> ix(s.i.size()); float err = 0;
  size_t n = meshopt_simplify(ix.data(), s.i.data(), s.i.size(), &s.v[0].x, s.v.size(), sizeof(V), m.tris * 3, 1.0f, meshopt_SimplifyPrune, &err); ix.resize(n); B.err[0] = err;
  vector<unsigned> rm(s.v.size()); size_t nv = meshopt_optimizeVertexFetchRemap(rm.data(), ix.data(), ix.size(), s.v.size()); vector<V> pv(nv); for (size_t i = 0; i < s.v.size(); i++) if (rm[i] != ~0u) pv[rm[i]] = s.v[i]; for (auto& i : ix) i = rm[i];
  /* unwrap */
  xatlas::Atlas* at = nullptr; const int T = m.tile; float area = 0; for (size_t i = 0; i < ix.size(); i += 3) area += len(cross(pv[ix[i + 1]] - pv[ix[i]], pv[ix[i + 2]] - pv[ix[i]])) / 2;
  float tpu = sqrtf(T * T * 0.80f / area); for (int tr = 0; tr < 40; tr++) { if (at) xatlas::Destroy(at); at = xatlas::Create(); xatlas::MeshDecl d; d.vertexCount = pv.size(); d.vertexPositionData = pv.data(); d.vertexPositionStride = sizeof(V); d.indexCount = ix.size(); d.indexData = ix.data(); d.indexFormat = xatlas::IndexFormat::UInt32;
    if (xatlas::AddMesh(at, d) != xatlas::AddMeshError::Success) { fprintf(stderr, "xatlas %s\n", m.name.c_str()); break; }
    xatlas::ChartOptions co; co.maxCost = 3.5f; co.normalDeviationWeight = 1.2f; co.normalSeamWeight = 1; co.maxIterations = 2; xatlas::PackOptions po; po.padding = T >= 512 ? 4 : 3; po.resolution = T; po.texelsPerUnit = tpu; po.bilinear = true; po.rotateCharts = true;
    xatlas::Generate(at, co, po); if (at->atlasCount == 1 && (int)at->width <= T && (int)at->height <= T) break; tpu *= 0.95f; }
  const xatlas::Mesh& x = at->meshes[0]; vector<V> vp(x.vertexCount); vector<V> uv(x.vertexCount); for (uint32_t i = 0; i < x.vertexCount; i++) { vp[i] = pv[x.vertexArray[i].xref]; uv[i] = V(x.vertexArray[i].uv[0], x.vertexArray[i].uv[1], 0); }
  vector<uint32_t> xi(x.indexArray, x.indexArray + x.indexCount); xatlas::Destroy(at);
  meshopt_optimizeVertexCache(xi.data(), xi.data(), xi.size(), vp.size()); rm.assign(vp.size(), 0); nv = meshopt_optimizeVertexFetchRemap(rm.data(), xi.data(), xi.size(), vp.size()); { vector<V> a(nv), b(nv); for (size_t i = 0; i < vp.size(); i++) if (rm[i] != ~0u) { a[rm[i]] = vp[i]; b[rm[i]] = uv[i]; } vp = a; uv = b; for (auto& i : xi) i = rm[i]; }
  /* paint */
  B.tile = T; B.rgb.assign(T * T * 3, 0); B.nrm.assign(T * T * 3, 128); vector<uint8_t> done(T * T, 0); struct Job { int px; V p, n; }; vector<Job> jobs;
  for (size_t i = 0; i < xi.size(); i += 3) { V a = uv[xi[i]], b = uv[xi[i + 1]], c = uv[xi[i + 2]], A = vp[xi[i]], Bp = vp[xi[i + 1]], C = vp[xi[i + 2]], fn = norm(cross(Bp - A, C - A)); float det = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y); if (fabsf(det) < 1e-9f) continue;
    int x0 = std::max(0, (int)floorf(std::min(a.x, std::min(b.x, c.x)) - 1)), x1 = std::min(T - 1, (int)ceilf(std::max(a.x, std::max(b.x, c.x)) + 1)), y0 = std::max(0, (int)floorf(std::min(a.y, std::min(b.y, c.y)) - 1)), y1 = std::min(T - 1, (int)ceilf(std::max(a.y, std::max(b.y, c.y)) + 1));
    for (int y = y0; y <= y1; y++) for (int X = x0; X <= x1; X++) { float px = X + 0.5f, py = y + 0.5f, w1 = ((px - a.x) * (c.y - a.y) - (c.x - a.x) * (py - a.y)) / det, w2 = ((b.x - a.x) * (py - a.y) - (px - a.x) * (b.y - a.y)) / det, w0 = 1 - w1 - w2; bool in = w0 >= 0 && w1 >= 0 && w2 >= 0; float lim = 0.75f * (fabsf(b.x - a.x) + fabsf(b.y - a.y) + fabsf(c.x - a.x) + fabsf(c.y - a.y)) / std::max(1e-6f, fabsf(det)); if (!in && (w0 < -lim || w1 < -lim || w2 < -lim)) continue; int k = y * T + X; if (done[k] == 2 || (done[k] == 1 && !in)) continue; done[k] = in ? 2 : 1; jobs.push_back({k, A * w0 + Bp * w1 + C * w2, fn}); } }
#pragma omp parallel for schedule(dynamic, 256)
  for (int j = 0; j < (int)jobs.size(); j++) { V p = jobs[j].p; V p0 = p; for (int k = 0; k < 5; k++) { float d = m.d(p); if (fabsf(d) < 2e-4f) break; V g = m.grad(p, 0.003f); V s = g * (-d / std::max(0.15f, dot(g, g))); p += s; } if (len(p - p0) > 0.12f) p = p0; V n = norm(m.grad(p, 0.0045f)); if (dot(n, jobs[j].n) < -0.35f) { n = jobs[j].n; p = p0; }
    Texel t = paint(m, p, n); int k = jobs[j].px; B.rgb[k * 3] = 255 * t.c.x + 0.5f; B.rgb[k * 3 + 1] = 255 * t.c.y + 0.5f; B.rgb[k * 3 + 2] = 255 * t.c.z + 0.5f;
    V q = t.n * (1 / (fabsf(t.n.x) + fabsf(t.n.y) + fabsf(t.n.z))); float ox = q.x, oy = q.z; if (q.y < 0) { ox = (1 - fabsf(q.z)) * (q.x < 0 ? -1 : 1); oy = (1 - fabsf(q.x)) * (q.z < 0 ? -1 : 1); }
    B.nrm[k * 3] = 127.5f + 127 * ox; B.nrm[k * 3 + 1] = 127.5f + 127 * oy; B.nrm[k * 3 + 2] = t.glow > 0 ? 128 + 127 * clampf(t.glow) : 127 * clampf(t.gloss); }
  for (auto& d : done) d = d ? 1 : 0;
  for (int it = 0; it < (T >= 512 ? 12 : 8); it++) { vector<uint8_t> nd = done; for (int y = 0; y < T; y++) for (int X = 0; X < T; X++) if (!done[y * T + X]) { int s[6] = {0}, c = 0; for (int dy = -1; dy < 2; dy++) for (int dx = -1; dx < 2; dx++) { int a = X + dx, b = y + dy; if (a < 0 || b < 0 || a >= T || b >= T || !done[b * T + a]) continue; for (int q = 0; q < 3; q++) { s[q] += B.rgb[(b * T + a) * 3 + q]; s[q + 3] += B.nrm[(b * T + a) * 3 + q]; } c++; } if (c) { for (int q = 0; q < 3; q++) { B.rgb[(y * T + X) * 3 + q] = s[q] / c; B.nrm[(y * T + X) * 3 + q] = s[q + 3] / c; } nd[y * T + X] = 1; } } done = nd; }
  { long s[3] = {0}, c = 0; for (int i = 0; i < T * T; i++) if (done[i]) { for (int q = 0; q < 3; q++) s[q] += B.rgb[i * 3 + q]; c++; } for (int i = 0; i < T * T; i++) if (!done[i]) for (int q = 0; q < 3; q++) B.rgb[i * 3 + q] = s[q] / std::max(1L, c); }
  /* vertices */
  B.lo = V(1e9f); B.hi = V(-1e9f); vector<V> vn(vp.size()); for (size_t i = 0; i < vp.size(); i++) { OutV o{}; o.p = vp[i]; o.n = vn[i] = norm(m.grad(vp[i], 0.01f)); o.u = uv[i].x / T; o.v = uv[i].y / T; for (int k = 0; k < 4; k++) o.col[k] = k < 3 ? 255 : 0; if (m.skin) weights(m, vp[i], o.bi, o.bw); else o.bw[0] = 255; B.v.push_back(o); for (int k = 0; k < 3; k++) { (&B.lo.x)[k] = std::min((&B.lo.x)[k], (&vp[i].x)[k]); (&B.hi.x)[k] = std::max((&B.hi.x)[k], (&vp[i].x)[k]); } }
  Lod l0; l0.i = xi; B.lod.push_back(l0);
  for (int k = 1; k < 3; k++) { Lod l; l.i.resize(xi.size()); size_t want = (size_t)(xi.size() / 3 * (k == 1 ? 0.42f : 0.15f)) * 3; float w[3] = {0.3f, 0.3f, 0.3f}; size_t c = meshopt_simplifyWithAttributes(l.i.data(), xi.data(), xi.size(), &vp[0].x, vp.size(), sizeof(V), &vn[0].x, sizeof(V), w, 3, nullptr, want, 1.0f, meshopt_SimplifyPermissive, &B.err[k]); l.i.resize(c); meshopt_optimizeVertexCache(l.i.data(), l.i.data(), c, vp.size()); B.lod.push_back(l); }
  return B;
}
