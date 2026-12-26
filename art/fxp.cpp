// Sprites for fire, smoke, sparks and spells. Red: shape, green: hot core, blue: painted light and dark.
#include "sdf.h"
static float step(float a, float b) { return b >= a ? 1.f : 0.f; }
const int T = 128; static uint8_t O[T * 4][T * 8][3];
static void cell(int id, std::function<V(float, float, float, float)> f) { int X = id % 8 * T, Y = id / 8 * T; for (int y = 0; y < T; y++) for (int x = 0; x < T; x++) { float u = (x + 0.5f) / T * 2 - 1, v = 1 - (y + 0.5f) / T * 2, r = sqrtf(u * u + v * v), a = atan2f(u, v); V c = f(u, v, r, a); float e = sstep(1.0f, 0.86f, std::max(fabsf(u), fabsf(v))); O[Y + y][X + x][0] = 255 * clampf(c.x * e); O[Y + y][X + x][1] = 255 * clampf(c.y * e); O[Y + y][X + x][2] = 255 * clampf(c.z); } }
int main() {
  auto n = [](float x, float y, float s) { return fbm(V(x + s, y + s * 1.7f, s), 4); };
  cell(0, [&](float u, float v, float r, float a) { float g = sstep(1, 0, r); return V(g * g, g * g * g * g, 0.6f); }); // soft glow
  cell(1, [&](float u, float v, float r, float a) { float q = r + (n(u * 2.4f, v * 2.4f, 3) - 0.5f) * 0.75f; float d = n(u * 3 + 0.3f, v * 3 + 0.4f, 9); return V(sstep(0.86f, 0.42f, q), 0, clampf(0.25f + 0.75f * d + v * 0.28f - u * 0.18f)); }); // puff of smoke
  cell(2, [&](float u, float v, float r, float a) { float w = 0.42f * (1 - fabsf(v)); float g = sstep(w, 0, fabsf(u)); return V(g, g * g, 0.8f); }); // streak
  cell(3, [&](float u, float v, float r, float a) { float y = v * 0.5f + 0.5f, w = 0.62f * sinf(powf(clampf(y), 0.62f) * PI) * (0.8f + 0.4f * n(u * 2, v * 2.2f, 5)), x = u + (n(v * 1.7f, 0.3f, 7) - 0.5f) * 0.7f * y; float g = sstep(w, w * 0.45f, fabsf(x)); return V(g * sstep(0, 0.12f, y), sstep(w * 0.62f, 0, fabsf(x)) * sstep(0.95f, 0.2f, y), 0.55f + 0.4f * (1 - y)); }); // tongue of flame
  cell(4, [&](float u, float v, float r, float a) { float q = r * (1.05f + 0.28f * cosf(a * 3 + 0.7f) + 0.16f * cosf(a * 5 + 2)); return V(sstep(0.80f, 0.74f, q), 0, clampf(0.45f + v * 0.5f - u * 0.35f)); }); // chip of stone or wood
  cell(5, [&](float u, float v, float r, float a) { float q = fabsf(r - 0.80f); return V(sstep(0.17f, 0.02f, q), sstep(0.06f, 0, q), 0.7f); }); // ring
  cell(6, [&](float u, float v, float r, float a) { float s = std::max(sstep(0.10f * (1 - fabsf(v)), 0, fabsf(u)), sstep(0.10f * (1 - fabsf(u)), 0, fabsf(v))), g = sstep(0.55f, 0, r); float t = clampf(s + g * g * 0.7f); return V(t, t * t, 0.8f); }); // glint
  cell(7, [&](float u, float v, float r, float a) { float x = u * 0.8f + v * 0.6f, y = -u * 0.6f + v * 0.8f, w = 0.34f * (1 - x * x * 1.2f); float g = sstep(w, w - 0.06f, fabsf(y)); return V(x * x > 0.8f ? 0 : g, 0, clampf(0.5f + y * 1.1f - (fabsf(y) < 0.03f ? 0.3f : 0))); }); // leaf
  cell(8, [&](float u, float v, float r, float a) { float t = sstep(0.75f, 0.60f, r) * sstep(0.44f, 0.60f, r); float ang = a / PI; float k = sstep(-0.7f, 0.55f, ang) * step(1, 1); return V(t * k, t * k * k, 0.8f); }); // sweep of a blade
  cell(9, [&](float u, float v, float r, float a) { float g = sstep(0.30f, 0.12f, r); for (int i = 0; i < 6; i++) { float b = i * PI / 3, x = u * cosf(b) + v * sinf(b), y = -u * sinf(b) + v * cosf(b); g = std::max(g, sstep(0.06f, 0.02f, fabsf(y)) * step(0, x) * sstep(0.85f, 0.8f, x)); } return V(g, g * 0.5f, 0.9f); }); // snowflake
  cell(10, [&](float u, float v, float r, float a) { float q = sstep(0.09f, 0.04f, fabsf(u)) * step(fabsf(v), 0.75f); float x = (u + v) * 0.707f - 0.18f, y = (v - u) * 0.707f; q = std::max(q, sstep(0.09f, 0.04f, fabsf(x)) * step(fabsf(y - 0.1f), 0.42f)); float z = (u - v) * 0.707f + 0.28f, w = (u + v) * 0.707f; q = std::max(q, sstep(0.09f, 0.04f, fabsf(z)) * step(fabsf(w + 0.1f), 0.34f)); return V(q, q, 0.8f); }); // rune
  cell(11, [&](float u, float v, float r, float a) { float q = r + (n(u * 3, v * 3, 21) - 0.5f) * 0.5f; return V(sstep(0.7f, 0.2f, q) * 0.8f, 0, clampf(0.4f + v * 0.5f)); }); // drop
  cell(12, [&](float u, float v, float r, float a) { float q = fabsf(r - 0.86f); return V(sstep(0.12f, 0.0f, q) + sstep(0.86f, 0.3f, r) * 0.12f, sstep(0.05f, 0, q), 0.8f); }); // wave on the ground
  cell(13, [&](float u, float v, float r, float a) { float q = r + (n(u * 2, v * 2, 31) - 0.5f) * 0.4f; return V(sstep(0.9f, 0.5f, q) * sstep(0.2f, 0.6f, q), 0, 0.5f + 0.4f * n(u * 4, v * 4, 33)); }); // dust ring
  cell(14, [&](float u, float v, float r, float a) { float g = sstep(0.95f, 0.0f, fabsf(u)) * sstep(1, 0.1f, fabsf(v)); return V(g * g, g * g * 0.4f, 0.6f); }); // mist
  cell(15, [&](float u, float v, float r, float a) { float t = v * 0.5f + 0.5f, w = 0.5f * (1 - t) + 0.02f; float g = sstep(w, w * 0.2f, fabsf(u)); return V(g * sstep(0, 0.1f, t) * 0.9f, g * g * (1 - t), 0.7f); }); // beam of light
  FILE* f = fopen("/tmp/fx.ppm", "wb"); fprintf(f, "P6 %d %d 255\n", T * 8, T * 4); fwrite(O, 1, sizeof O, f); fclose(f);
}
