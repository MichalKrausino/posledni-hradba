// All shaders. One lighting model for everything, so that ground, stone, leaves and people belong to one painting.
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; precision highp sampler2DShadow;
`;
const VCOM = `uniform mat4 uVP; uniform float uT; uniform vec4 uWind;
`;
/** Light: sun or moon with a soft shadow, sky from above, warm pools of fire from a small map of lights on the ground. */
const LIGHT = `
uniform vec3 uEye, uSun, uSunC, uSkyC, uGndC, uFogC, uRimC; uniform vec4 uFogP, uLitB; uniform vec2 uCloud; uniform float uExp;
uniform sampler2DShadow uSh; uniform mat4 uShM; uniform float uShT;
uniform sampler2D uLit, uLitD, uNoise; uniform float uT;
float shadow(vec3 P, vec3 N){
  vec4 q = uShM * vec4(P + N * 0.06, 1.); vec3 s = q.xyz * .5 + .5; if (s.x < .002 || s.y < .002 || s.x > .998 || s.y > .998) return 1.;
  s.z -= .0009; float a = 0.; vec2 t = vec2(uShT);
  a += texture(uSh, s) * 2.; a += texture(uSh, s + vec3(t.x * 1.2, t.y * .5, 0.)); a += texture(uSh, s + vec3(-t.x * .5, t.y * 1.2, 0.)); a += texture(uSh, s + vec3(-t.x * 1.2, -t.y * .5, 0.)); a += texture(uSh, s + vec3(t.x * .5, -t.y * 1.2, 0.));
  vec2 e = smoothstep(vec2(1.), vec2(.9), abs(q.xy)); return mix(1., a / 6., e.x * e.y);
}
float clouds(vec3 P){ return mix(1., smoothstep(.30, .56, texture(uNoise, (P.xz + uT * vec2(1.1, .5)) / 74.).r), uCloud.x); }
/** a: painted colour, thin: how much light passes through (leaves, grass, cloth). */
vec3 lit(vec3 a, vec3 N, vec3 P, float gloss, float sh, float thin){
  a *= a; float nl = dot(N, uSun), w = clamp(nl * .74 + .26, 0., 1.); w = w * w * (3. - 2. * w) * .35 + w * .65;
  vec3 l = uSunC * (w * sh + thin * clamp(.35 - nl, 0., 1.) * sh) + mix(uGndC, uSkyC, N.y * .5 + .5);
  vec2 u = (P.xz - uLitB.xy) * uLitB.zw; vec3 L = texture(uLit, u).rgb; L *= 1.28 / (1. + .46 * max(L.r, max(L.g, L.b))); vec2 D = texture(uLitD, u).xy; float dl = length(D);
  vec3 ld = normalize(vec3(D.x, .22 + .42 * dl, D.y)); l += L * (.42 + .85 * max(0., dot(N, ld)));
  vec3 Vv = normalize(uEye - P); vec3 c = a * l;
  if (gloss > .02) { c += uSunC * (pow(max(dot(N, normalize(uSun + Vv)), 0.), 26.) * gloss * .85 * sh); c += L * (pow(max(dot(N, normalize(ld + Vv)), 0.), 18.) * gloss * 1.1); }
  float rim = 1. - max(dot(N, Vv), 0.); c += uRimC * (rim * rim * rim * (N.y * .45 + .55)) * (thin > .5 ? a * 1.8 : vec3(1.)); return c;
}
vec3 fin(vec3 c, vec3 P){
  float d = distance(P, uEye), f = 1. - exp(-max(0., d - uFogP.x) * uFogP.y); f = max(f, uFogP.w * exp(-max(0., P.y + .6) * uFogP.z)); c = mix(c, uFogC, clamp(f, 0., 1.));
  c = 1. - exp(-c * uExp); return sqrt(c);
}
`;
/* ───────────── People, buildings, trees ───────────── */
export const MESH = (o: { skin?: boolean; leaf?: boolean; depth?: boolean; fade?: boolean; xray?: boolean }): [string, string] => {
  const D = (o.skin ? '#define SKIN\n' : '') + (o.leaf ? '#define LEAF\n' : '') + (o.depth ? '#define DEPTH\n' : '') + (o.fade ? '#define FADE\n' : '') + (o.xray ? '#define XRAY\n' : '');
  return [HEAD + D + VCOM + `
layout(location=0) in vec3 aP; layout(location=1) in uvec2 aBi; layout(location=2) in vec2 aUV; layout(location=3) in vec4 aN; layout(location=4) in vec4 aC; layout(location=5) in vec2 aBw;
layout(location=6) in vec4 iA; layout(location=7) in vec4 iB; layout(location=8) in vec4 iC; layout(location=9) in vec4 iD;
#ifdef XRAY
uniform vec3 uEye;
#endif
#ifdef SKIN
uniform sampler2D uBones;
void pose(int b, vec4 p, out vec3 q, out mat3 r){ ivec2 c = ivec2(b & 1023, b >> 10); vec4 x = texelFetch(uBones, c, 0), y = texelFetch(uBones, c + ivec2(1, 0), 0), z = texelFetch(uBones, c + ivec2(2, 0), 0); q = vec3(dot(x, p), dot(y, p), dot(z, p)); r = transpose(mat3(x.xyz, y.xyz, z.xyz)); }
out mat3 vR;
#else
flat out vec2 vY;
#endif
out vec2 vUV; out vec3 vP; out vec4 vC; flat out vec4 vI; flat out vec4 vT;
#ifdef LEAF
out vec3 vN;
#endif
void main(){
  vec3 p = aP; float s = iB.x, c = iB.y; mat3 Y = mat3(c, 0., -s, 0., 1., 0., s, 0., c);
#ifdef SKIN
  vec4 q = vec4(aP, 1.); vec3 a0, a1, b0, b1; mat3 r0, r1, r2, r3; int f0 = int(iB.z), f1 = int(iB.w), i0 = int(aBi.x) * 3, i1 = int(aBi.y) * 3; float k = iC.x;
  pose(f0 + i0, q, a0, r0); pose(f1 + i0, q, b0, r2); vec3 u = mix(a0, b0, k); mat3 R = r0 * (1. - k) + r2 * k;
  if (aBw.y > .004) { pose(f0 + i1, q, a1, r1); pose(f1 + i1, q, b1, r3); u = u * aBw.x + mix(a1, b1, k) * aBw.y; R = R * aBw.x + (r1 * (1. - k) + r3 * k) * aBw.y; }
  p = u; p.y *= iD.w; vR = Y * R;
#else
  p.y *= iD.w; p.xz *= 2. - iD.w < .2 ? .2 : 2. - iD.w;
#endif
  vec3 w = Y * (p * iA.w) + iA.xyz;
#ifdef LEAF
  float sw = aC.a * iB.z; float g = sin(uT * 1.7 + dot(iA.xz, vec2(.37, .23))) * .6 + sin(uT * 3.9 + w.x * 1.3 + w.y) * .25 + .25; w.xz += uWind.xy * (g * sw * .22); w.y += sin(uT * 5.1 + aP.x * 9. + aP.z * 7. + iA.x) * sw * .022; vN = Y * aN.xyz;
#elif !defined(SKIN)
  vY = vec2(s, c);
#endif
  vP = w; vUV = aUV; vC = aC; vI = iC; vT = iD; gl_Position = uVP * vec4(w, 1.);
#ifdef XRAY
  vec4 n = uVP * vec4(w + normalize(uEye - w) * .7, 1.); gl_Position.z = n.z / n.w * gl_Position.w;
#endif
}`, HEAD + D + (o.depth ? `
void main(){}` : `
in vec2 vUV; in vec3 vP; in vec4 vC; flat in vec4 vI; flat in vec4 vT; out vec4 O;
#ifdef SKIN
in mat3 vR;
#else
flat in vec2 vY;
#endif
#ifdef LEAF
in vec3 vN;
#endif
uniform sampler2D uCol, uNrm;
` + LIGHT + `
void main(){
#ifdef XRAY
  vec3 q = normalize(cross(dFdx(vP), dFdy(vP))); float f = 1. - abs(dot(q, normalize(uEye - vP))); O = vec4(vT.rgb * (.75 + .6 * f), .36 + .52 * f); return;
#endif
#ifdef FADE
  if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) > vI.w) discard;
#endif
  float glow = 0., gloss = 0.; vec3 a, N;
#ifdef LEAF
  a = vC.rgb; N = normalize(vN);
#else
  a = texture(uCol, vUV).rgb; vec3 m = texture(uNrm, vUV).rgb; vec2 e = m.rg * 2. - 1.; vec3 n = vec3(e.x, 1. - abs(e.x) - abs(e.y), e.y); if (n.y < 0.) n.xz = (1. - abs(n.zx)) * vec2(n.x < 0. ? -1. : 1., n.z < 0. ? -1. : 1.);
  glow = clamp(m.b * 2. - 1., 0., 1.) * vI.z; gloss = m.b < .5 ? m.b * 2. : 0.;
#ifdef SKIN
  N = normalize(vR * n);
#else
  N = normalize(vec3(n.x * vY.y + n.z * vY.x, n.y, -n.x * vY.x + n.z * vY.y));
  if (vI.x > .01) { float q = texture(uNoise, vP.xy * .31 + vP.zz * .17).g * .6 + texture(uNoise, vP.zy * .9).b * .4; float d = smoothstep(1. - vI.x * .62, 1.12 - vI.x * .5, q); a = mix(a, a * vec3(.30, .25, .23), d); gloss *= 1. - d; }
#endif
#endif
  a *= vT.rgb; float sh = shadow(vP, N) * clouds(vP);
#ifdef LEAF
  vec3 c = lit(a, N, vP, 0., sh, .55);
#else
  vec3 c = lit(a, N, vP, gloss, sh, 0.); c = mix(c, a * a * 1.7 * max(1., vI.z), glow);
#endif
  c = mix(c, vI.y > 0. ? vec3(1.6, 1.5, 1.35) : vec3(1.5, .16, .08), min(1., abs(vI.y)));
  O = vec4(fin(c, vP), clamp(glow * .9 * max(vI.z, .6) + max(0., vI.y) * .35, 0., 1.));
}`)];
};
/* ───────────── Ground ───────────── */
export const TERRAIN_VS = HEAD + VCOM + `layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; out vec3 vP; out vec3 vN; out float vA; void main(){ vP = aP; vN = aN.xyz; vA = aN.w; gl_Position = uVP * vec4(aP, 1.); }`;
export const TERRAIN_FS = HEAD + `in vec3 vP; in vec3 vN; in float vA; out vec4 O; uniform sampler2DArray uG; uniform sampler2D uSpl, uOvl; uniform float uLay[6]; uniform vec4 uMap; uniform vec4 uTint; uniform float uWat, uGlowG;
` + LIGHT + `
void lay(inout vec3 c, inout float h, float w, float l, vec2 uv, vec2 dx, vec2 dy, float n){ if (w < .015) return; vec4 t = textureGrad(uG, vec3(uv, l), dx, dy); w = clamp(w + (n - .5) * .7 * w * (1. - w) * 4., 0., 1.); float k = smoothstep(-.16, .16, (w - .5) * 1.5 + (t.a - h) * .45); c = mix(c, t.rgb, k); h = mix(h, t.a, k); }
void main(){
  vec3 N = normalize(vN); vec2 m = (vP.xz - uMap.xy) * uMap.zw; vec4 s = texture(uSpl, m); vec4 o = texture(uOvl, m); vec2 uv = vP.xz * .19, dx = dFdx(uv), dy = dFdy(uv);
  float n = texture(uNoise, vP.xz / 9.).b, big = texture(uNoise, vP.xz / 61.).r; vec4 t = textureGrad(uG, vec3(uv, uLay[0]), dx, dy); vec3 c = t.rgb; float h = t.a;
  { vec2 u2 = mat2(.8, .6, -.6, .8) * uv * .43; vec4 q = textureGrad(uG, vec3(u2, uLay[0]), dx * .43, dy * .43); c = mix(c, q.rgb, .38); }
  lay(c, h, s.r, uLay[1], uv, dx, dy, n); lay(c, h, s.g, uLay[2], uv, dx, dy, n); lay(c, h, s.b, uLay[3], uv, dx, dy, n); lay(c, h, s.a, uLay[4], uv * 1.15, dx * 1.15, dy * 1.15, n);
  float glow = uGlowG * smoothstep(.35, .06, h) * step(.4, s.a);
  float st = smoothstep(.86, .66, N.y + (n - .5) * .16); if (st > .01) { vec2 b = abs(N.xz) + .001; b *= b; b /= b.x + b.y; vec2 u1 = vP.zy * .17, u2 = vP.xy * .17; vec4 r = texture(uG, vec3(u1, uLay[5])) * b.x + texture(uG, vec3(u2, uLay[5])) * b.y; float k = smoothstep(-.14, .14, (st - .5) * 1.5 + (r.a - h) * .4); c = mix(c, r.rgb, k); glow *= 1. - k; }
  c *= mix(.84, 1.12, big) * uTint.rgb; c = mix(c, c * vec3(1.07, 1.0, .88), smoothstep(.45, .7, texture(uNoise, vP.xz / 47. + .3).g) * uTint.w);
  float wet = smoothstep(uWat + .42, uWat + .02, vP.y); c *= 1. - .38 * wet; c *= 1. - .62 * o.r; c = mix(c, c * vec3(.24, .21, .20), o.g); c *= mix(.62, 1., vA);
  float sh = shadow(vP, N) * clouds(vP); vec3 l = lit(c, N, vP, wet * .5, sh, 0.); l = mix(l, c * c * 2.6, glow); O = vec4(fin(l, vP), glow * .85);
}`;
/** Grass: nothing is stored, every tuft follows from its number and from the map under it. */
export const GRASS_VS = HEAD + VCOM + `uniform sampler2D uSpl, uHgt, uNoise, uOvl; uniform sampler2DArray uG; uniform vec4 uMap, uGr; uniform ivec2 uGN; uniform vec4 uGC; uniform float uLay[6]; uniform vec4 uPush[12]; uniform float uWat; uniform vec4 uTint; out vec3 vP; out vec3 vC; out vec3 vN; out float vH;
float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  int i = gl_InstanceID, v = gl_VertexID; vec2 g = uGr.xy + vec2(i % uGN.x, i / uGN.x) * uGr.z; float r = h1(g), r2 = h1(g + 3.7), r3 = h1(g + 9.1); vec2 p = g + (vec2(r, r2) - .5) * uGr.z * 1.7; vec2 m = (p - uMap.xy) * uMap.zw;
  vec4 s = textureLod(uSpl, m, 0.); vec4 o = textureLod(uOvl, m, 0.); float y = textureLod(uHgt, m, 0.).r, e = 1. / 280.; float yx = textureLod(uHgt, m + vec2(e, 0.), 0.).r - textureLod(uHgt, m - vec2(e, 0.), 0.).r, yz = textureLod(uHgt, m + vec2(0., e), 0.).r - textureLod(uHgt, m - vec2(0., e), 0.).r;
  float on = 1. - clamp(max(s.g * 1.5, max(s.b * 2., s.a * 2.)) , 0., 1.); on *= smoothstep(1.35, .7, abs(yx) + abs(yz)) * smoothstep(uWat + .15, uWat + .45, y) * (1. - clamp(o.r * 1.5 + o.g, 0., 1.)); float patchy = texture(uNoise, p / 23.).g; on *= smoothstep(uGC.x, uGC.x + .22, patchy + r3 * .22);
  float big = on * mix(.62, 1.2, r2) * uGC.y * mix(1., 1.35, s.r); if (big < .16 || m.x < .01 || m.y < .01 || m.x > .99 || m.y > .99) { gl_Position = vec4(2., 2., 2., 1.); vP = vC = vN = vec3(0.); vH = 0.; return; }
  int b = v / 3, k = v - b * 3; float a = r3 * 6.28 + float(b) * 1.257, ca = cos(a), sa = sin(a), lean = .34 + .30 * h1(g + float(b)), ht = big * (.30 + .22 * h1(g - float(b))), wd = .050 * (.8 + big * .5);
  vec3 q = vec3(ca, 0., sa) * (.05 + .05 * r) * float(b > 0 ? 1 : 0); float top = k == 2 ? 1. : 0.; if (k == 2) q += vec3(ca * lean * ht, ht, sa * lean * ht); else q += vec3(-sa, 0., ca) * (k == 0 ? wd : -wd);
  float w = sin(uT * 2.1 + p.x * .5 + p.y * .32) * .5 + sin(uT * 4.7 + p.x * 1.7 - p.y) * .2 + .35; q.xz += uWind.xy * (w * .16 * top * big);
  for (int j = 0; j < 12; j++) { vec2 d = p - uPush[j].xy; float l = length(d), f = clamp(1. - l / uPush[j].z, 0., 1.) * uPush[j].w; if (f > 0.) { q.xz += d / (l + .01) * f * .34 * top; q.y *= 1. - .72 * f * top; } }
  vec3 c0 = textureLod(uG, vec3(p * .19, uLay[0]), 4.).rgb, c1 = textureLod(uG, vec3(p * .19, uLay[1]), 4.).rgb; vec3 c = mix(c0, c1, s.r) * mix(.84, 1.12, textureLod(uNoise, p / 61., 0.).r) * uTint.rgb; vC = c * mix(.78, 1.22 + .22 * (r - .5), top) + vec3(.045, .05, .0) * top * uGC.z;
  vP = vec3(p.x, y - .02, p.y) + q; vN = normalize(vec3(-yx * 1.6 + ca * .25, 1., -yz * 1.6 + sa * .25)); vH = top; gl_Position = uVP * vec4(vP, 1.);
}`;
export const GRASS_FS = HEAD + `in vec3 vP; in vec3 vC; in vec3 vN; in float vH; out vec4 O;` + LIGHT + `void main(){ vec3 N = normalize(vN); vec3 c = lit(vC, N, vP, 0., shadow(vP, N) * clouds(vP), .35); O = vec4(fin(c, vP), 0.); }`;
export const WATER_VS = HEAD + VCOM + `layout(location=0) in vec2 aP; uniform vec4 uMap; uniform float uWat; out vec3 vP; void main(){ vP = vec3(uMap.xy + aP / uMap.zw, uWat).xzy; gl_Position = uVP * vec4(vP, 1.); }`;
export const WATER_FS = HEAD + `in vec3 vP; out vec4 O; uniform sampler2D uHgt; uniform vec4 uMap; uniform float uWat; uniform vec3 uWA, uWB; uniform float uLava; uniform vec2 uFlow;` + LIGHT + `
void main(){
  vec2 m = (vP.xz - uMap.xy) * uMap.zw; float d = uWat - texture(uHgt, m).r; if (d < -.02) discard; vec2 f = uFlow * uT;
  float a = texture(uNoise, vP.xz / 7. - f * .11).b, b = texture(uNoise, vP.zx / 4.3 + f.yx * .07 + .4).b, e = texture(uNoise, vP.xz / 15. - f * .05).g; vec2 g = vec2(a - b, b - e) ;
  vec3 N = normalize(vec3(g.x * .75, 1., g.y * .75)); vec3 Vv = normalize(uEye - vP); float fr = pow(1. - max(dot(N, Vv), 0.), 3.); float dd = clamp(d / 1.5, 0., 1.);
  if (uLava > .5) { float n = a * .6 + b * .5, q = smoothstep(.44, .60, n), k = smoothstep(.05, .0, abs(a - b - .02)) * q; vec3 hot = mix(vec3(1.5, .10, .006), vec3(2.5, .34, .03), smoothstep(.50, .34, n)); vec3 c = mix(hot, vec3(.075, .032, .03) * (uSunC * .8 + .5) + vec3(.10, .008, .0), q * .95); c += vec3(1.5, .16, .01) * k; float rim = 1. - smoothstep(.0, .30, d - a * .12); c = mix(c, vec3(2.7, .55, .07), rim * .85); O = vec4(fin(c, vP), clamp((1. - q) * .5 + k * .4 + rim * .3, 0., .8)); return; }
  float sh = shadow(vP, N) * clouds(vP); vec3 c = mix(uWA, uWB, dd * (.75 + .5 * e)); c = c * c * (uSunC * (.42 * sh + .16) + mix(uGndC, uSkyC, .9)); c += uSkyC * fr * .75; c += uSunC * (pow(max(dot(N, normalize(uSun + Vv)), 0.), 90.) * 2.4 * sh);
  vec3 L = texture(uLit, (vP.xz - uLitB.xy) * uLitB.zw).rgb; c += L * (.10 + .55 * smoothstep(.60, .78, a * .5 + b * .55)); float w = sin(uT * 1.3 + e * 14. - d * 9.) * .5 + .5; float foam = smoothstep(.34, .04, d - a * .16) * smoothstep(.36, .62, b + w * .28); foam = max(foam, smoothstep(.13, .02, d)); float line = smoothstep(.035, .0, abs(a - b - .02)) * smoothstep(.1, .7, dd) * .32;
  c = mix(c, vec3(.80, .90, .95) * (uSunC * (.5 * sh + .2) + uSkyC * .8 + L), clamp(foam * .85 + line, 0., 1.)); O = vec4(fin(c, vP), clamp(smoothstep(-.02, .22, d) * (.62 + .36 * dd) + foam, 0., 1.));
}`;
/* ───────────── Marks on the ground ───────────── */
export const DECAL_VS = HEAD + VCOM + `layout(location=0) in vec2 aP; layout(location=1) in vec4 iA; layout(location=2) in vec4 iB; layout(location=3) in vec4 iC; uniform sampler2D uHgt; uniform vec4 uMap; out vec2 vU; flat out vec4 vB; flat out vec4 vC; out vec3 vP; void main(){ float s = sin(iA.w), c = cos(iA.w); vec2 q = aP * vec2(iA.z, iB.x); q = vec2(q.x * c + q.y * s, -q.x * s + q.y * c) + iA.xy; float h = textureLod(uHgt, (q - uMap.xy) * uMap.zw, 0.).r; vP = vec3(q.x, h + .05, q.y); vU = aP; vB = iB; vC = iC; gl_Position = uVP * vec4(vP, 1.); gl_Position.z -= .0009 * gl_Position.w; }`;
export const DECAL_FS = HEAD + `in vec2 vU; flat in vec4 vB; flat in vec4 vC; in vec3 vP; out vec4 O; uniform sampler2D uNoise; uniform float uT;
/* vB: length, kind, parameter, brightness (0 = darkens) */
void main(){
  int k = int(vB.y); float r = length(vU), a = 0., g = 0., an = atan(vU.x, vU.y), p = vB.z; float px = fwidth(r) * 1.5;
  if (k == 0) a = smoothstep(1., .15, r);
  else if (k == 1) { a = smoothstep(p + px, p, abs(r - 1. + p)) + .16 * step(r, 1.) * (1. - r * .5); g = 1.; }
  else if (k == 2) { float e = max(abs(vU.x), abs(vU.y)); a = step(e, 1.) * (.28 + .5 * smoothstep(.93, 1., e)) ; }
  else if (k == 3) { a = smoothstep(1., .97, r) * (.20 + .55 * smoothstep(.90, .99, r) + .35 * smoothstep(p - .03, p, r) * step(r, p + .01)); a += .30 * step(r, p); g = .5; }
  else if (k == 4) { a = smoothstep(1. + px, 1., r) * smoothstep(p + .02, p, abs(an)) * (.30 + .5 * smoothstep(.93, .99, r) + .35 * smoothstep(p - .07, p, abs(an))); }
  else if (k == 5) { float e = abs(vU.x), t = vU.y * .5 + .5; a = smoothstep(1., .9, e) * (.26 + .5 * smoothstep(.80, .95, e)) * smoothstep(0., .1, t); a = max(a, step(e, (1. - t) * 3.2) * step(.72, t) * .7); }
  else if (k == 6) { float s = fract(an / 6.2832 * p + uT * .05); float w = min(.05, .11 / vB.x); a = smoothstep(1., 1. - w * .35, r) * smoothstep(1. - w * 1.35, 1. - w, r) * step(.35, s); g = .6; }
  else if (k == 7) { float q = r * (1. + .25 * (texture(uNoise, vU * .4 + p).b - .5)), c = abs(fract(an / 6.2832 * 9. + texture(uNoise, vU * .3 + p).r * 1.4) - .5) * 2.; a = smoothstep(1., .55, q) * smoothstep(.28, .02, c * (r + .15)) * .9 + smoothstep(.45, .1, q) * .7; }
  else if (k == 8) { float s1 = abs(sin(an * 3. + uT * .6)), s2 = abs(sin(an * 4. - uT * .4 + .5)); a = smoothstep(.035, .0, abs(r - .95)) + smoothstep(.03, .0, abs(r - .68)) * .8 + smoothstep(.04, .0, abs(r - .68 - .27 * s1)) * .7 + smoothstep(.04, .0, abs(r - .34 - .34 * s2)) * .6 + .18 * smoothstep(1., .2, r); g = 1.; }
  else if (k == 9) { float q = r + (texture(uNoise, vU * .23 + p).b - .5) * .5; a = smoothstep(1., .72, q); }
  else if (k == 10) { float s = fract(vU.y * p - uT * .9), e = abs(vU.x); a = smoothstep(1., .8, e) * step(abs(s - .5 - (.5 - e) * .35), .16) * smoothstep(1., .7, abs(vU.y)); g = .5; }
  if (r > 1.42) a = 0.; a *= vC.a; if (a < .004) discard; vec3 c = vC.rgb; O = vec4(c * a, a * (1. - g * .55 * vB.w)); O.a = clamp(O.a, 0., 1.);
}`;
/* ───────────── Particles: all motion is worked out here from the moment of birth ───────────── */
export const PART_VS = HEAD + VCOM + `layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; layout(location=2) in vec4 iC; layout(location=3) in vec4 iD; layout(location=4) in vec4 iE; uniform vec3 uR, uU, uEye; out vec2 vU; out vec4 vC; flat out vec3 vK; out float vD;
/* A: place, birth  B: velocity, life  C: gravity, drag, size, growth  D: colour, alpha  E: sprite, spin, additive, glow */
void main(){
  float t = uT - iA.w, L = iB.w, k = t / L; vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; if (k < 0. || k > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float dr = iC.y, e = dr > .01 ? (1. - exp(-dr * t)) / dr : t; vec3 v = iB.xyz, p = iA.xyz + v * e; p.y -= .5 * iC.x * t * t; p.xz += uWind.xy * (dr > .5 ? t * t * .25 : 0.);
  float s = iC.z * (iC.w >= 0. ? 1. + iC.w * k : max(0., 1. + iC.w * k)); float sp = abs(iE.x - 2.) < .1 ? 1. : 0., a = iE.y >= 0. ? iE.y * t + fract(iA.w * 7.13) * 6.28 : -iE.y; vec3 X = uR, Y = uU;
  if (sp > .5) { vec3 cv = v * exp(-dr * t) - vec3(0., iC.x * t, 0.); float l = length(cv); vec3 d = cv / (l + .001); vec3 n = normalize(cross(d, uEye - p)); X = n * .35; Y = d * (1. + l * .10); } else { float c = cos(a), z = sin(a); X = uR * c + uU * z; Y = uU * c - uR * z; }
  if (iE.x > 11.5 && iE.x < 13.5) { X = vec3(cos(a), 0., sin(a)); Y = vec3(-sin(a), 0., cos(a)); }
  p += (X * q.x + Y * q.y) * s; float f = smoothstep(0., .08, k) * (1. - smoothstep(.55, 1., k)); vC = vec4(iD.rgb, iD.a * f); float id = floor(iE.x + .5); vU = (q * .48 + .5 + vec2(mod(id, 8.), floor(id / 8.))) / vec2(8., 4.); vK = vec3(iE.z, iE.w, k); vD = 0.; gl_Position = uVP * vec4(p, 1.);
}`;
export const PART_FS = HEAD + `in vec2 vU; in vec4 vC; flat in vec3 vK; out vec4 O; uniform sampler2D uFx; uniform float uExp; uniform vec3 uAmb; void main(){ vec4 t = texture(uFx, vU); float a = t.r * vC.a; if (a < .004) discard; vec3 c = vC.rgb * (.55 + t.b * .75) + vec3(1., .85, .55) * t.g * vK.x * .8; c *= mix(uAmb, vec3(1.), clamp(vK.x + vK.y, 0., 1.)); O = vec4(c * a, a * (1. - vK.x)); O.a = mix(O.a, a, 0.); }`;
/** Ribbons between two points: lightning, arcs of blades, streaks behind arrows. */
export const BEAM_VS = HEAD + VCOM + `layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; layout(location=2) in vec4 iC; uniform vec3 uEye; out vec2 vU; out vec4 vC; flat out float vK; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); vec3 a = iA.xyz, b = iB.xyz, p = mix(a, b, q.y), d = b - a; vec3 n = normalize(cross(d, uEye - p)); p += n * ((q.x - .5) * 2. * mix(iA.w, iB.w, q.y)); vU = q; vC = iC; vK = iC.a; gl_Position = uVP * vec4(p, 1.); }`;
export const BEAM_FS = HEAD + `in vec2 vU; in vec4 vC; out vec4 O; void main(){ float e = 1. - abs(vU.x * 2. - 1.), c = smoothstep(.55, 1., e); float a = smoothstep(0., .5, e) * vC.a; O = vec4((vC.rgb + c * .8) * a, a * .15); }`;
/* ───────────── Light map, bars, finishing ───────────── */
export const LITE_VS = HEAD + `layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; uniform vec4 uLitB; out vec2 vU; flat out vec3 vC; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vU = q; vC = iB.rgb * iA.w; vec2 p = (iA.xy + q * iA.z - uLitB.xy) * uLitB.zw; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
export const LITE_FS = HEAD + `in vec2 vU; flat in vec3 vC; layout(location=0) out vec4 O; layout(location=1) out vec4 P; void main(){ float d = dot(vU, vU), f = max(0., 1. - d); f *= f; O = vec4(vC * f, 1.); P = vec4(-vU * f * dot(vC, vec3(.4, .4, .2)), 0., 1.); }`;
export const OVL_VS = HEAD + `layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; uniform vec4 uMap; out vec2 vU; flat out vec4 vB; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vU = q; vB = iB; vec2 p = (iA.xy + q * iA.zw - uMap.xy) * uMap.zw; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
export const OVL_FS = HEAD + `in vec2 vU; flat in vec4 vB; out vec4 O; void main(){ float d = vB.z > .5 ? length(max(abs(vU) - .55, 0.) / .45) : length(vU); float a = smoothstep(1., vB.w, d); O = vec4(vB.x, vB.y, 0., 1.) * a; }`;
export const BAR_VS = HEAD + VCOM + `layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; layout(location=2) in vec4 iC; uniform vec2 uPx; out vec2 vU; flat out vec4 vC; flat out vec4 vB; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); vec4 p = uVP * vec4(iA.xyz, 1.); p.xy += ((q - .5) * iB.xy + vec2(0., iA.w)) * uPx * p.w; p.z -= .002 * p.w; vU = q; vC = iC; vB = iB; gl_Position = p; }`;
/* kind < 0: life bar with fill iB.z; otherwise a sign from the glyph sheet */
export const BAR_FS = HEAD + `in vec2 vU; flat in vec4 vC; flat in vec4 vB; out vec4 O; uniform sampler2D uGl; void main(){ if (vB.w < 0.) { vec2 s = vB.xy, p = (vU - .5) * s, e = s * .5 - abs(p); float r = min(e.x, e.y); if (r < 0.) discard; float in1 = smoothstep(.8, 1.6, r); float f = step(vU.x, vB.z); vec3 c = mix(vec3(.07, .05, .05), vC.rgb * (.82 + .36 * vU.y), f * in1); O = vec4(c, 1.) * vC.a * .94; O.a *= .999; } else { vec2 u = (vec2(mod(vB.w, 8.), floor(vB.w / 8.)) + vec2(vU.x, 1. - vU.y)) / 8.; float a = texture(uGl, u).r, b = texture(uGl, u).g; O = vec4(vC.rgb * a, max(a, b)) * vC.a; } }`;
export const QUAD_VS = HEAD + `out vec2 vU; void main(){ vU = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(vU * 2. - 1., 0., 1.); }`;
export const NRM_FS = HEAD + `in vec2 vU; out vec4 O; uniform sampler2D uS; void main(){ float x = vU.x, y = vU.y; O = vec4(texture(uS, vec2(x, y / 3.)).r, texture(uS, vec2(x, (y + 1.) / 3.)).r, texture(uS, vec2(x, (y + 2.) / 3.)).r, 1.); }`;
export const BRIGHT_FS = HEAD + `in vec2 vU; out vec4 O; uniform sampler2D uS; uniform vec2 uPx; void main(){ vec3 s = vec3(0.); for (int i = 0; i < 4; i++) { vec4 c = texture(uS, vU + (vec2(i & 1, i >> 1) * 2. - 1.) * uPx); float l = max(c.r, max(c.g, c.b)); s += c.rgb * c.rgb * (c.a * 1.6 + smoothstep(.93, 1., l) * .22); } O = vec4(s * .25, 1.); }`;
export const DOWN_FS = HEAD + `in vec2 vU; out vec4 O; uniform sampler2D uS; uniform vec2 uPx; void main(){ vec3 s = texture(uS, vU).rgb * 4.; s += texture(uS, vU + uPx * vec2(1.)).rgb + texture(uS, vU - uPx * vec2(1.)).rgb + texture(uS, vU + uPx * vec2(1., -1.)).rgb + texture(uS, vU + uPx * vec2(-1., 1.)).rgb; O = vec4(s / 8., 1.); }`;
export const UP_FS = HEAD + `in vec2 vU; out vec4 O; uniform sampler2D uS; uniform vec2 uPx; uniform float uK; void main(){ vec3 s = texture(uS, vU + vec2(-uPx.x * 2., 0.)).rgb + texture(uS, vU + vec2(uPx.x * 2., 0.)).rgb + texture(uS, vU + vec2(0., uPx.y * 2.)).rgb + texture(uS, vU + vec2(0., -uPx.y * 2.)).rgb; s += 2. * (texture(uS, vU + uPx).rgb + texture(uS, vU - uPx).rgb + texture(uS, vU + uPx * vec2(1., -1.)).rgb + texture(uS, vU + uPx * vec2(-1., 1.)).rgb); O = vec4(s / 12. * uK, 1.); }`;
/** Quarter-size copy of the picture for the soft far and near edges. */
export const SOFT_FS = HEAD + `in vec2 vU; out vec4 O; uniform sampler2D uS; uniform vec2 uPx; void main(){ vec3 s = vec3(0.); for (int i = 0; i < 4; i++) s += texture(uS, vU + (vec2(i & 1, i >> 1) * 2. - 1.) * uPx).rgb; O = vec4(s * .25, 1.); }`;
/** Last touch: crisp middle, soft edges as through a real lens, glow, colour of the hour, darker corners. */
export const COMP_FS = HEAD + `in vec2 vU; out vec4 O; uniform sampler2D uS, uB, uD; uniform vec4 uVig, uFlash, uTilt; uniform vec3 uGrade; uniform vec2 uPx; uniform float uBl, uSharp;
void main(){
  vec3 c = texture(uS, vU).rgb, n = texture(uS, vU + vec2(0., uPx.y)).rgb, s = texture(uS, vU - vec2(0., uPx.y)).rgb, e = texture(uS, vU + vec2(uPx.x, 0.)).rgb, w = texture(uS, vU - vec2(uPx.x, 0.)).rgb, m = n + s + e + w;
  float mn = min(c.g, min(min(n.g, s.g), min(e.g, w.g))), mx = max(c.g, max(max(n.g, s.g), max(e.g, w.g))), a = sqrt(clamp(min(mn, 1. - mx) / max(mx, .004), 0., 1.)) * uSharp; vec3 h = clamp((c - m * a) / (1. - 4. * a), 0., 1.);
  float k = uTilt.x * smoothstep(uTilt.y, 1.02, vU.y) + uTilt.z * smoothstep(uTilt.w, -.02, vU.y); c = k > .002 ? mix(mix(h, m * .25, min(1., k * 3.)), texture(uD, vU).rgb, clamp(k * 1.35 - .15, 0., 1.)) : h;
  vec3 b = texture(uB, vU).rgb; c = c * c + b * uBl; c = sqrt(c); float l = dot(c, vec3(.3, .55, .15)); c = mix(vec3(l), c, uGrade.x); c = mix(c, c * c * (3. - 2. * c), uGrade.y); vec2 q = vU * 2. - 1.; float v = dot(q * vec2(.75, .9), q * vec2(.75, .9)); c *= 1. - uVig.w * smoothstep(.35, 1.5, v); c = mix(c, uVig.rgb, smoothstep(.45, 1.35, v) * uFlash.w); c += uFlash.rgb; O = vec4(c, 1.);
}`;
