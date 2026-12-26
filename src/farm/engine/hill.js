// The hill photo as a real place. The photo was "taken" by a camera at the origin, as low as a chick; the hill's edge in the
// photo (traced by prep/crest.mjs) becomes a real ridge at a real distance, so the ground has a height everywhere.
//   x right, y up, z towards you (the hill is at negative z). One chick is about 0.45 high.
import crest from "../pics/crest.json"; import { clamp, mix, ss } from "./util.js";
export const PH = { W: 1912, H: 1080, f: 540 / Math.tan(17.5 * Math.PI / 180), cx: 956, cy: 540, y: .62 }; PH.pitch = Math.atan((831 - 540) / PH.f);
const co = Math.cos(PH.pitch), si = Math.sin(PH.pitch);
// a point of the photo -> direction into the world, and back
export const rayOf = (u, v) => { const r = (u - PH.cx) / PH.f, q = (PH.cy - v) / PH.f; return [r, si + co * q, -co + si * q] };
export const photoOf = (x, y, z) => { const Y = y - PH.y, w = Y * si - z * co; return [PH.cx + PH.f * x / w, PH.cy - PH.f * (Y * co + z * si) / w, w] };
// ridge tables over a = x / -z (a "column" of the photo): e = how steep you look up to the ridge, d = how far it is, w = is there a hill at all
export const N = 512, A0 = -1.4, A1 = 1.8, S0 = 4.1; const E = new Float32Array(N), D = new Float32Array(N), W = new Float32Array(N), L = new Float32Array(N); // L = how low the land goes behind the ridge
{ const pts = crest.map((v, i) => { const [x, y, z] = rayOf(640 + i, v + .6); return [x / -z, y / -z] }); let j = 0; const last = pts.at(-1); // right of the photo the hill is mirrored, land and picture alike
  for (let i = 0; i < N; i++) { const a = mix(A0, A1, i / (N - 1)); if (a <= pts[0][0]) E[i] = pts[0][1]; else if (a >= last[0]) { const m = Math.max(.06, 2 * last[0] - a); let k = 0; while (pts[k + 1][0] < m) k++; E[i] = pts[k][1] } else { while (pts[j + 1][0] < a) j++; const [p, q] = [pts[j], pts[j + 1]]; E[i] = mix(p[1], q[1], (a - p[0]) / (q[0] - p[0])) }
    { const m = a > last[0] ? Math.max(.06, 2 * last[0] - a) : a; D[i] = 12.4 + 2.6 * ss(m, 0, .6) - 1.6 * ss(-m, .02, .16) } W[i] = ss(a, -.2, -.085); L[i] = -1.6 * ss(a, -.05, .09) } }
export const tables = { E, D, W, L };
const look = (T, a) => { const f = clamp((a - A0) / (A1 - A0)) * (N - 1), i = Math.min(N - 2, f | 0); return T[i] + (T[i + 1] - T[i]) * (f - i) };
export const ridge = a => ({ e: look(E, a), d: look(D, a), w: look(W, a) }); export const ridgeDist = a => look(D, a);
export const K2 = .13; // how fast the ground falls behind the ridge
export const groundY = (x, z) => { const s = -z; if (s <= S0) return 0; const a = x / s, w = look(W, a); if (w <= 0) return 0; const e = look(E, a), d = look(D, a); let y; if (s <= d) { const q = (s - S0) / (d - S0); y = PH.y + e * s - (PH.y + e * S0) * (1 - q * q * (3 - 2 * q)) } else { const o = s - d; y = PH.y + e * s - K2 * o * o; const l = look(L, a); if (y < l) y = l } return y * w };
// the same in GLSL; tR holds e, d, w over a
export const GLSL_GROUND = `uniform sampler2D tR; float groundY(vec2 p){ float s=-p.y; if(s<=${S0.toFixed(3)}) return 0.; vec4 r=texture(tR,vec2((p.x/s-(${A0.toFixed(3)}))/${(A1 - A0).toFixed(3)}*${((N - 1) / N).toFixed(6)}+${(.5 / N).toFixed(6)},.5)); if(r.z<=0.) return 0.; float y; if(s<=r.y){ float q=(s-${S0.toFixed(3)})/(r.y-${S0.toFixed(3)}); y=${PH.y.toFixed(3)}+r.x*s-(${PH.y.toFixed(3)}+r.x*${S0.toFixed(3)})*(1.-q*q*(3.-2.*q)); } else { float o=s-r.y; y=max(r.w,${PH.y.toFixed(3)}+r.x*s-${K2.toFixed(3)}*o*o); } return y*r.z; }\n`;
export const GLSL_PHOTO = `vec3 photo(vec3 p){ vec3 q=p-vec3(0.,${PH.y.toFixed(3)},0.); float w=q.y*${si.toFixed(6)}-q.z*${co.toFixed(6)}; return vec3(${PH.cx.toFixed(1)}+${PH.f.toFixed(3)}*q.x/w, ${PH.cy.toFixed(1)}-${PH.f.toFixed(3)}*(q.y*${co.toFixed(6)}+q.z*${si.toFixed(6)})/w, w); }\n`;
// where does a ray meet the ground? walks along it, then halves the last step. Returns distance or -1
export const hitGround = (ox, oy, oz, dx, dy, dz, far = 60) => { let t = .05, pt = 0, step = .12; const gap = t => oy + dy * t - groundY(ox + dx * t, oz + dz * t); let g = gap(t); if (g < 0) return -1; while (t < far) { pt = t; step = Math.max(.08, Math.min(1.2, g * .6)); t += step; const n = gap(t); if (n < 0) { let a = pt, b = t; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; gap(m) < 0 ? b = m : a = m } return (a + b) / 2 } g = n } return -1 };
// up to four small lamps, and how much daylight is left (1 = morning). Off unless an idea uses them
export const GLSL_LAMP = `uniform vec4 uL[4]; uniform vec3 uLC[4]; uniform float uDim; vec3 lamps(vec3 p){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ vec3 d=p-uL[i].xyz; s+=uLC[i]*(uL[i].w/(1.+dot(d,d)*1.5)); } return s; }\n`;
