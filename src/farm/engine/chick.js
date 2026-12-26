// The chick: the same body, head, beak, eyes, wings and feet (sizes, places and colours) as the pen on today's site.
// All parts are one mesh; the pose is made on the graphics card, so 9 chicks or 200 chicks cost one draw call.
import * as T from "three"; import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js"; import { GLSL_LAMP } from "./hill.js";
const FLUFF = 0, HORN = 1, EYE = 2, SHINE = 3, RING = 4;
const geo = q => { // q 1 = close up, 0 = far away or in a crowd
  const list = [], add = (g, part, mat, m) => { g = g.index ? g : g; if (m) g.applyMatrix4(m); g.deleteAttribute("uv"); const n = g.attributes.position.count; g.setAttribute("part", new T.BufferAttribute(new Float32Array(n).fill(part), 1)); g.setAttribute("mat", new T.BufferAttribute(new Float32Array(n).fill(mat), 1)); list.push(g) };
  const M = (x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, 0)), new T.Vector3(sx, sy, sz)); const S = (r, a, b) => new T.SphereGeometry(r, a, b);
  const body = S(.15, q ? 30 : 12, q ? 22 : 9); // a little pear: fuller at the bottom, a hint of a tail
  { const p = body.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const tail = Math.max(0, -z / .15); z -= tail * tail * tail * .022; y += tail * tail * tail * .035; if (y < 0) { x *= 1.03; z *= 1.02 } p.setXYZ(i, x, y * .9, z * 1.1) } body.computeVertexNormals() } add(body, 0, FLUFF);
  add(S(.1, q ? 26 : 10, q ? 18 : 8), 1, FLUFF); add(new T.ConeGeometry(.026, .055, q ? 12 : 5), 1, HORN, M(0, -.01, .108, 1, 1, 1, Math.PI / 2));
  for (const s of [-1, 1]) { add(S(.0175, q ? 12 : 6, q ? 9 : 4), 1, EYE, M(.049 * s, .022, .08)); if (q) add(S(.0056, 8, 6), 1, SHINE, M(.049 * s + .0065, .030, .0955)) }
  for (const s of [-1, 1]) add(S(.06, q ? 16 : 7, q ? 12 : 5), s < 0 ? 2 : 3, FLUFF, M(0, -.012, -.012, .35, .7, 1));
  for (const s of [-1, 1]) { const p = s < 0 ? 4 : 5; add(new T.CylinderGeometry(.0085, .0085, .075, q ? 8 : 4), p, HORN, M(0, -.0335)); for (const [x, r] of q ? [[-.015, .5], [0, 0], [.015, -.5]] : [[0, 0]]) { const t = new T.BoxGeometry(q ? .0095 : .04, .008, q ? .046 : .05), m = new T.Matrix4().makeRotationY(-r).setPosition(x, -.07, .014); add(t, p, HORN, m) } }
  add(new T.TorusGeometry(.0155, .0062, q ? 8 : 4, q ? 18 : 8), 5, RING, M(0, -.038, 0, 1, 1, 1, Math.PI / 2));
  const g = mergeGeometries(list, false); list.forEach(x => x.dispose()); return g };
const VS = `attribute float part,mat; attribute vec4 i0,i1,i2,i3,i4; varying vec3 vN,vP,vL; varying float vM,vK,vR; varying vec3 vT;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);} mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);} mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void main(){ vec3 p=position,n=normal; float ph=i1.x,stride=i1.y,peck=i1.z,hop=i1.w,flap=i2.x,yaw=i2.y,tilt=i2.z,neck=i2.w,size=i3.x,sq=i3.y,eye=i3.z,ring=i3.w,lean=i4.x; vM=mat; vL=p; mat3 R=mat3(1.);
 float bob=.018*abs(sin(ph))*stride, sway=.10*sin(ph)*stride;
 if(part<.5){ p.y+=.2; vK=p.y; }
 else if(part<1.5){ if(mat>1.5&&mat<3.5){ vec3 c=vec3(sign(p.x)*.049,.022,.08); p=c+(p-c)*vec3(eye>1.?eye:1.,eye,eye>1.?eye:1.); } R=ry(yaw)*rz(tilt)*rx(.95*peck); p=R*p+vec3(0.,.33+neck*.045-peck*.012,.08+.045*peck-neck*.012); vK=p.y; }
 else if(part<3.5){ float s=part<2.5?-1.:1.; R=rz(s*(.25+flap))*rx(-flap*.35); p.y-=.03; p=R*p+vec3(s*.142,.235,-.005); vK=.2; }
 else { float s=part<4.5?-1.:1.; float a=s*.85*sin(ph)*stride-clamp(hop*4.,0.,.7); R=rx(a); if(mat>3.5&&ring<.5) p*=0.; p=R*p+vec3(s*.05,.075,0.); vK=p.y; }
 if(part<3.5){ mat3 L=rx(lean+peck*.42)*rz(sway*.6); vec3 h=vec3(0.,.10,-.01); p=L*(p-h)+h; p.y+=bob; R=L*R; }
 p.y=p.y*(1.-sq); p.xz*=1.+sq*.45; p.y+=hop; mat3 Y=ry(i0.w); p=Y*p*size; vN=Y*R*n; vP=p+i0.xyz; vT=i4.yzw; vR=ring; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const FS = `${GLSL_LAMP} uniform vec3 uCam,uSun,uSunC,uSkyC,uGrassC,uHaze; uniform vec2 uFog; uniform vec4 uGrade; varying vec3 vN,vP,vL; varying float vM,vK,vR; varying vec3 vT;
float h3(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); } float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
void main(){ vec3 N=normalize(vN),V=normalize(uCam-vP); float nv=max(0.,dot(N,V)), dist=distance(uCam,vP); vec3 c;
 if(vM<.5){ float f=ns(vL*150.)*.6+ns(vL*vec3(320.,130.,320.))*.4; float close=smoothstep(7.,2.,dist); N=normalize(N+(f-.5)*.22*close); float w=dot(N,uSun); float d=smoothstep(-.75,1.,w); float up=N.y*.5+.5;
  vec3 deep=vec3(.800,.545,.090), midc=vec3(.985,.835,.265), hi=vec3(1.,.955,.640); deep*=vT; midc*=vT; hi=mix(hi,vec3(1.),0.)*mix(vec3(1.),vT,.6);
  c=mix(deep,midc,smoothstep(.08,.55,d)); c=mix(c,hi,smoothstep(.55,1.,d)*.82); c*=mix(vec3(1.),uSunC,.5+.5*d); c+=uSkyC*up*up*.10; c=mix(c,c*uGrassC*1.7,(1.-up)*(1.-up)*.55); c*=mix(.70,1.,smoothstep(.035,.20,vK)); // darker near the grass
  float rim=pow(1.-nv,2.6); c+=rim*(.10+.42*smoothstep(-.2,.9,w))*vec3(1.,.93,.62)*uSunC; c*=1.+(f-.5)*.10*close; }
 else if(vM<1.5){ float d=smoothstep(-.6,1.,dot(N,uSun)); c=mix(vec3(.72,.36,.03),vec3(1.,.70,.16),d); c*=mix(.72,1.,smoothstep(.0,.08,vK)); }
 else if(vM<2.5){ float s=pow(max(0.,dot(reflect(-uSun,N),V)),24.); c=vec3(.075,.062,.060)+s*.35+uSkyC*pow(1.-nv,3.)*.25; }
 else if(vM<3.5) c=vec3(1.); else { float d=smoothstep(-.6,1.,dot(N,uSun)); c=mix(vec3(.10,.35,.30),vec3(.45,1.,.82),d)+pow(max(0.,dot(reflect(-uSun,N),V)),18.)*.5; if(vR>1.5) c=mix(vec3(.55,.12,.08),vec3(1.,.42,.30),d); }
 { vec3 L=lamps(vP); c=c*uDim+c*L*(.35+.65*uDim)+L*.03; } c=mix(c,uHaze,smoothstep(uFog.x,uFog.y,dist)*.55); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uGrade.y)*uGrade.x; gl_FragColor=vec4(c,1.); }`;
export const createChicks = (land, max, fine = 24) => {
  const U = { uL: land.U.uL, uLC: land.U.uLC, uDim: { value: 1 }, uCam: land.U.uCam, uHaze: land.U.uHaze, uGrade: { value: new T.Vector4(1, 1, 0, 0) }, uSun: { value: new T.Vector3(.72, .62, .16).normalize() }, uSunC: { value: new T.Vector3(1.03, 1.0, .93) }, uSkyC: { value: new T.Vector3(.55, .95, .85) }, uGrassC: { value: new T.Vector3(.42, .62, .16) }, uFog: { value: new T.Vector2(9, 30) } };
  const mat = new T.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS }), sets = [1, 0].map(q => { const b = geo(q), g = new T.InstancedBufferGeometry; g.index = b.index; for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); const cap = q ? fine : max, at = [0, 1, 2, 3, 4].map(i => { const a = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute("i" + i, a); return a }); g.instanceCount = 0; const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 2; land.scene.add(m); return { g, at, ar: at.map(a => a.array), rg: at.map(() => ({ start: 0, count: 0 })), cap, n: 0, m } });
  const put = (s, c) => { const i = s.n++ * 4, a = s.ar[0], b = s.ar[1], d = s.ar[2], e = s.ar[3], f = s.ar[4]; a[i] = c.x; a[i + 1] = c.y; a[i + 2] = c.z; a[i + 3] = c.hd; b[i] = c.phase; b[i + 1] = c.stride; b[i + 2] = c.peck; b[i + 3] = c.hop; d[i] = c.flap; d[i + 1] = c.yaw; d[i + 2] = c.tilt; d[i + 3] = c.neck; e[i] = c.size * c.grow; e[i + 1] = c.squash; e[i + 2] = c.eye; e[i + 3] = c.ring; f[i] = c.lean; f[i + 1] = c.tr; f[i + 2] = c.tg; f[i + 3] = c.tb };
  // shown: only what the camera can see; near ones get the detailed mesh
  return { U, draw(F) { sets[0].n = sets[1].n = 0; for (let q = 0; q < F.n; q++) { const c = F.C[F.act[q]]; if (!c.vis || c.off) continue; const s = c.sh > 46 && sets[0].n < sets[0].cap ? sets[0] : sets[1]; if (s.n < s.cap) put(s, c) } for (const s of sets) { s.g.instanceCount = s.n; s.m.visible = s.n > 0; if (s.n) for (let k = 0; k < 5; k++) { const a = s.at[k], r = s.rg[k]; r.start = 0; r.count = s.n * 4; a.updateRanges.length = 0; a.updateRanges.push(r); a.needsUpdate = true } } }, count: () => sets.map(s => s.n) };
};
