// A two-legged body with a skeleton. Right side is -X, left side +X, front is +Z.
#pragma once
#include "sdf.h"
enum { B_ROOT, B_HIPS, B_CHEST, B_HEAD, B_ARMR, B_FORER, B_HANDR, B_ARML, B_FOREL, B_HANDL, B_THIGHR, B_SHINR, B_FOOTR, B_THIGHL, B_SHINL, B_FOOTL, B_X1, B_X2 };
struct Hum { V hips, chest, neck, head; V sh[2], el[2], wr[2], hd[2], th[2], kn[2], an[2]; float hr; };
struct HP { float hip = 0.70f, waist = 0.82f, shY = 1.17f, shX = 0.26f, neck = 1.24f, headY = 1.40f, headR = 0.165f, ua = 0.28f, fa = 0.26f, stance = 0.115f, out = 0.42f, headZ = 0.02f, chestZ = 0; };
struct BP { float chest = 0.15f, belly = 0.13f, arm = 0.072f, fore = 0.06f, hand = 0.066f, thigh = 0.095f, shin = 0.068f, foot = 0.075f; Kind tk = CLOTH, ak = CLOTH, fk = SKIN, lk = CLOTH, bk = LEATHER; uint32_t tc = 0x3f5f8f, ac = 0x3f5f8f, fc = 0xd9a27e, lc = 0x5b4a3a, bc = 0x4a3423; };
inline int side(int b, int s) { return s ? b + (b >= B_THIGHR ? 3 : 3) : b; } // s: 0 right, 1 left
inline Hum rig(Model& m, const HP& p, V x1 = V(0, 1, 0.1f), int x1p = B_HEAD, V x2 = V(0, 1, -0.1f), int x2p = B_CHEST) {
  Hum h; m.skin = true; h.hips = V(0, p.hip, 0); h.chest = V(0, p.waist, 0); h.neck = V(0, p.neck, p.chestZ); h.head = V(0, p.headY, p.headZ + p.chestZ); h.hr = p.headR;
  for (int s = 0; s < 2; s++) { float k = s ? 1 : -1; V d = norm(V(k * p.out, -1, 0.06f)); h.sh[s] = V(k * p.shX, p.shY, p.chestZ); h.el[s] = h.sh[s] + d * p.ua; h.wr[s] = h.el[s] + norm(d + V(0, 0, 0.12f)) * p.fa; h.hd[s] = h.wr[s] + norm(d + V(0, 0, 0.12f)) * 0.06f; h.th[s] = V(k * p.stance, p.hip - 0.02f, 0); h.kn[s] = V(k * p.stance * 1.1f, p.hip * 0.53f, 0.02f); h.an[s] = V(k * p.stance * 1.15f, 0.10f, -0.01f); }
  m.J = {{"root", -1, V()}, {"hips", 0, h.hips}, {"chest", 1, h.chest}, {"head", 2, h.neck}, {"armR", 2, h.sh[0]}, {"foreR", 4, h.el[0]}, {"handR", 5, h.wr[0]}, {"armL", 2, h.sh[1]}, {"foreL", 7, h.el[1]}, {"handL", 8, h.wr[1]}, {"thighR", 1, h.th[0]}, {"shinR", 10, h.kn[0]}, {"footR", 11, h.an[0]}, {"thighL", 1, h.th[1]}, {"shinL", 13, h.kn[1]}, {"footL", 14, h.an[1]}, {"x1", x1p, x1}, {"x2", x2p, x2}};
  return h;
}
/** Trunk, arms and legs that melt into each other. */
inline void body(Model& m, const Hum& h, const BP& b) {
  m.group(0.09f); m.mat(b.tk, b.tc); m.bone = B_HIPS; m.ell(h.hips, h.sh[1].x * 0.72f, 0.12f, b.belly * 0.92f); m.ell(mix(h.hips, h.chest, 0.7f) + V(0, 0, 0.01f), h.sh[1].x * 0.74f, 0.14f, b.belly); m.bone = B_CHEST; float cy = mixf(h.chest.y, h.sh[1].y, 0.62f); m.ell(V(0, cy, h.sh[1].z * 0.8f), h.sh[1].x * 0.98f, (h.sh[1].y - h.chest.y) * 0.62f, b.chest); m.cap(V(0, h.sh[1].y - 0.03f, h.sh[1].z), h.neck + V(0, 0.03f, 0.01f), 0.085f, 0.07f);
  for (int s = 0; s < 2; s++) { m.group(0.05f); m.bone = side(B_ARMR, s); m.mat(b.ak, b.ac); m.sph(h.sh[s] + V(0, -0.01f, 0), b.arm * 1.32f); m.cap(h.sh[s], h.el[s], b.arm * 1.08f, b.arm * 0.92f); m.bone = side(B_FORER, s); m.mat(b.fk, b.fc); m.cap(h.el[s], h.wr[s], b.fore * 1.12f, b.fore * 0.84f);
    m.bone = side(B_HANDR, s); m.ell(h.hd[s], b.hand * 0.85f, b.hand * 1.15f, b.hand); m.cap(h.hd[s] + V(0, 0.01f, b.hand * 0.5f), h.hd[s] + V(s ? -0.02f : 0.02f, -b.hand * 0.6f, b.hand * 1.1f), b.hand * 0.42f, b.hand * 0.32f); // thumb
    m.group(0.05f); m.bone = side(B_THIGHR, s); m.mat(b.lk, b.lc); m.cap(h.th[s], h.kn[s], b.thigh, b.shin * 1.12f); m.bone = side(B_SHINR, s); m.cap(h.kn[s], h.an[s] + V(0, 0.03f, 0), b.shin * 1.12f, b.shin * 0.86f); }
}
/** Boots with a turned top. */
inline void boots(Model& m, const Hum& h, float r, float top, uint32_t c, uint32_t trim, float size = 1) {
  for (int s = 0; s < 2; s++) { float k = s ? 1 : -1; V a = h.an[s]; m.group(0.045f); m.mat(LEATHER, c); m.bone = side(B_SHINR, s); V t = mix(a, h.kn[s], top); m.cyl(a + V(0, 0.0f, 0), t, r * 0.98f, r * 1.16f, 0.012f); m.bone = side(B_FOOTR, s); m.ell(a + V(k * 0.004f, -0.035f, 0.055f * size), r * 1.02f, 0.066f, 0.115f * size); m.box(a + V(k * 0.004f, -0.082f, 0.045f * size), r * 0.98f, 0.018f, 0.115f * size, 0.017f).c(0x2a1c12);
    m.group(); m.bone = side(B_SHINR, s); m.mat(LEATHER, trim); m.cyl(t + V(0, -0.025f, 0), t + V(0, 0.022f, 0), r * 1.25f, r * 1.3f, 0.016f); }
}
inline void belt(Model& m, const Hum& h, float rx, float rz, float y, uint32_t c, uint32_t buckle, float hgt = 0.032f) { m.group(); m.bone = B_HIPS; m.mat(LEATHER, c); m.cyl(V(0, y - hgt, 0), V(0, y + hgt, 0), rx, rx, 0.012f).scale(1, 1, rz / rx); m.group(); m.mat(METAL, buckle); m.box(V(0, y, rz + 0.004f), 0.045f, 0.036f, 0.014f, 0.008f); m.group(); m.mat(LEATHER, c); m.box(V(0, y, rz + 0.012f), 0.022f, 0.016f, 0.012f, 0.004f).c(0x1d1410); }
/** Simple readable face: nose, brow, eyes. */
inline void face(Model& m, const Hum& h, uint32_t skin, uint32_t brow, float nose = 1, uint32_t eye = 0x14100e, float glow = 0, float jaw = 1) {
  float r = h.hr; V c = h.head; m.group(0.05f); m.bone = B_HEAD; m.mat(SKIN, skin); m.ell(c + V(0, r * 0.08f, -r * 0.05f), r * 0.90f, r * 1.0f, r * 0.96f); m.ell(c + V(0, -r * 0.42f, r * 0.16f), r * 0.66f * jaw, r * 0.56f, r * 0.66f); m.cap(c + V(0, r * 0.08f, r * 0.84f), c + V(0, -r * 0.18f, r * (0.92f + 0.22f * nose)), r * 0.10f, r * 0.17f * nose).soft(0.03f);
  for (int s = -1; s < 2; s += 2) { m.ell(c + V(s * r * 0.92f, -r * 0.02f, -r * 0.06f), r * 0.10f, r * 0.24f, r * 0.17f).soft(0.02f); m.sph(c + V(s * r * 0.36f, -r * 0.18f, r * 0.62f), r * 0.24f).soft(0.05f); }
  m.group(); m.mat(glow > 0 ? GLOW : PLAIN, eye); for (int s = -1; s < 2; s += 2) m.ell(c + V(s * r * 0.34f, r * 0.08f, r * 0.80f), r * 0.13f, r * 0.10f, r * 0.10f).lit(glow);
  if (brow) { m.group(); m.mat(HAIR, brow); for (int s = -1; s < 2; s += 2) m.cap(c + V(s * r * 0.12f, r * 0.24f, r * 0.90f), c + V(s * r * 0.56f, r * 0.32f, r * 0.72f), r * 0.10f, r * 0.07f); }
}
/** Long handle through the right hand, pointing forward in the resting pose. Returns the direction frame. */
inline V grip(const Hum& h, int s = 0) { return h.hd[s] + V(0, -0.005f, 0.02f); }
