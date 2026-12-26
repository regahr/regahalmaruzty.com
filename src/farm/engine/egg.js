// One egg that rolls. Where it is depends only on how far it has rolled, so scrolling back rolls it back.
import * as T from "three"; import { eggGeo, eggMat, stampTex } from "./props.js"; import { groundY } from "./hill.js";
const Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), a = new T.Quaternion, b = new T.Quaternion, c = new T.Quaternion; let G = null;
export const createEgg = (W, scale = 1.5, stamp = "k-42") => { G ||= eggGeo(); const m = new T.Mesh(G, eggMat(W)); m.renderOrder = 5; m.scale.setScalar(scale); m.frustumCulled = false; W.land.scene.add(m); m.material.uniforms.tStamp.value = stampTex(stamp); const R = .146 * scale;
  return { m, U: m.material.uniforms, R, scale, x: 0, z: 0, y: 0, off: false,
    // lying on its side and rolling along h; l = way rolled, hop = height above the ground, extra = slip to line up the stamp
    roll(x, z, h, l, hop = 0, extra = 0, gy = null) { this.x = x; this.z = z; const g = gy ?? groundY(x, z); this.y = g + hop; a.setFromAxisAngle(Y, h + .07 * Math.sin(l * 1.9)); b.setFromAxisAngle(Z, Math.PI / 2 + .07 + .045 * Math.sin(l / R)); c.setFromAxisAngle(Y, -(l / R) - extra); m.quaternion.copy(a).multiply(b).multiply(c); m.position.set(x, g + R * .97 + hop, z) },
    // from lying to standing: k 0..1
    stand(x, z, y, k, turn, rock = 0) { this.x = x; this.z = z; a.setFromAxisAngle(Y, turn); b.setFromAxisAngle(Z, (1 - k) * (Math.PI / 2 + .07) + rock); m.quaternion.copy(a).multiply(b); m.position.set(x, y + m.scale.x * (.146 * (1 - k) + .2 * k), z) },
    mark(stampFn, k = 1) { if (!m.visible) return; const s = scale; stampFn(this.x - .08 * s, this.z + .05 * s, .34 * s, .22 * s, .2, .85 * k, 0); stampFn(this.x, this.z, .19 * s, .17 * s, 0, .5 * k, .8 * k) } } };
