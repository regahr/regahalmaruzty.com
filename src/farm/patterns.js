// The four payment patterns as timelines. Reads the data of the live site (stations, packets, what stands there after each step) and works out once
// which light runs when, which lantern burns and which tag hangs where. Nothing in here knows the page or the 3D. Times are shares of one step.
import { clamp, ss } from "./engine/util.js";
export const TONE = ["ok", "fg", "warn", "bad"], VERSION = ["naive", "right"], FROM = .14, TO = .98, GAP = .03;
// pattern 1 keeps the times it always had: light from, light to, when its tag changes. The light waits at the start in the steps marked 1
const TIMES = { idempotency: [[.1, .9, .85, 0], [.1, .72, .76, 1], [.02, .44, .44, 1], [.08, .9, .85, 0], [.08, .62, .65, 1]] };
// a station's own lantern burns while it takes part in a step or has something to say. These words mean: it is done, light out
const OUT = new Set(["skipped", "free", "dropped"]);
// where that rule is not enough: the client waits in half light after the lost answer; the app goes on writing while the tables are compared
const OWN = { idempotency: { naive: { client: [1, 1, .25, .25, .25], api: [1, 1, .3, 1, 1] }, right: { client: [1, 1, .25, .25, 1], api: [1, 1, .3, 1, 1] } }, migration: { right: { app: [1, 1, 1, 1] } } };
const START = { idempotency: { client: 1 }, migration: { app: 1 } };
// the key the client sends is written on the light, as before
const RIDE = { idempotency: { right: { 0: "k-42", 3: "k-42" } } };
export const compile = P => { const at = new Map(P.stations.map((s, i) => [s.id, i])), n = P.stations.length, slots = P.stations.map(s => Math.max(0, ...VERSION.flatMap(v => P[v].steps.map(q => q.after.stacks?.[s.id]?.length || 0))));
  const total = P.naive.steps.length + P.right.steps.length, span = TO - FROM - GAP, cutAt = FROM + span * P.naive.steps.length / total, spans = [[FROM, cutAt], [cutAt + GAP, TO]], pairs = new Map;
  const runs = VERSION.map(v => { const steps = P[v].steps, own = OWN[P.id]?.[v] || {}, first = START[P.id] || {}, lamps = [], tags = P.stations.map(() => []), S = [];
    // ---- lights
    steps.forEach((q, j) => { const K = q.packets, lost = K.some(k => k.lost), fix = TIMES[P.id]?.[j], late = Math.max(0, ...K.map(k => k.delay || 0)); let D = .6, was = 0; for (const d of K.map(k => k.delay || 0).sort((a, b) => a - b)) { if (d - was >= .3) D = Math.min(D, d - was); was = d } const A = lost ? .02 : .08, B = lost ? .44 : .74, u = (B - A) / (late + D), L = [];
      K.forEach((k, i) => { const a = at.get(k.from), b = at.get(k.to), c = k.count || 1, key = Math.min(a, b) + "-" + Math.max(a, b); pairs.set(key, [Math.min(a, b), Math.max(a, b)]); const t0 = fix ? fix[0] : A + (k.delay || 0) * u, t1 = fix ? fix[1] : t0 + D * u, len = c > 1 ? (t1 - t0) * (lost ? .5 : .36) : t1 - t0; for (let m = 0; m < c; m++) { const s = t0 + (c > 1 ? (t1 - t0 - len) * m / (c - 1) : 0); L.push({ a, b, pair: key, back: a > b, tone: TONE.indexOf(k.tone), lost: !!k.lost, small: c > 1, wait: fix ? !!fix[3] : false, t0: s, t1: s + len, label: m ? "" : k.label || RIDE[P.id]?.[v]?.[j] || "" }) } });
      const end = Math.max(0, ...L.map(l => l.t1)); S.push({ caption: q.caption, lights: L, lost: L.find(l => l.lost) || null, lostLabel: L.find(l => l.lost && l.label)?.label || "", end, fix }) });
    const into = (j, i) => S[j].lights.filter(l => l.b === i), outOf = (j, i) => S[j].lights.filter(l => l.a === i), latest = L => Math.max(...L.map(l => l.t1)), turn = (j, i) => { const T = S[j].lights.filter(l => l.a === i || l.b === i); return S[j].fix ? S[j].fix[2] : T.length && !(steps[j].after.chips?.[P.stations[i].id] && !T.some(l => l.b === i)) ? latest(T) : S[j].lights.length ? S[j].end : .35 };
    // ---- lanterns: one for each thing that stands in a station, or its own
    P.stations.forEach((s, i) => { if (slots[i]) for (let k = 0; k < slots[i]; k++) { let v0 = 0; const T = { i, slot: k, own: false, from: 0, v: [], tone: [], w: [] }; steps.forEach((q, j) => { const st = q.after.stacks?.[s.id] || [], v1 = st.length > k ? 1 : 0, I = into(j, i); let w; if (v1 !== v0) w = v1 && !I.length && outOf(j, i).length ? [0, .1] : I.length ? [I[Math.min(k, I.length - 1)].t1 - .06, I[Math.min(k, I.length - 1)].t1 + .14] : [turn(j, i) - .06, turn(j, i) + .14]; else w = [turn(j, i) - .02, turn(j, i) + .14]; T.v.push(v1); T.tone.push(st.length > k ? TONE.indexOf(st[k]) : T.tone.at(-1) ?? 0); T.w.push(w); v0 = v1 }); lamps.push(T) }
      else { const T = { i, slot: 0, own: true, from: first[s.id] || 0, v: [], tone: [], w: [] }; let v0 = T.from; steps.forEach((q, j) => { const A = q.after, note = A.notes?.[s.id], chip = A.chips?.[s.id], al = A.alert?.[s.id], I = into(j, i), O = outOf(j, i), v1 = own[s.id] ? own[s.id][j] : al ? 1 : note && OUT.has(note.text) ? 0 : I.length || O.length || note || chip ? 1 : 0, t = turn(j, i); let w = [t - .02, t + .14]; if (v1 !== v0) { if (S[j].lost && own[s.id]) w = [.4, .5]; else if (v1 > v0) { if (O.length && !(I.length && I[0].t0 < O[0].t0)) w = [0, .1]; else if (I.length) w = [I[0].t1 - .1, I[0].t1 + .1] } else if (!I.length && !O.length) w = [0, .12] } T.v.push(v1); T.tone.push(al ? TONE.indexOf(al) : 0); T.w.push(w); v0 = v1 }); lamps.push(T) }
      steps.forEach((q, j) => { const c = q.after.chips?.[s.id], m = q.after.notes?.[s.id], x = c || m; tags[i].push({ text: x ? x.text : "", kind: c ? "chip" : "note", tone: x ? x.tone : "", w: turn(j, i) }) }) });
    return { v, label: P[v].label, steps: S, lamps, tags } });
  return { id: P.id, kicker: P.kicker, title: P.title, names: P.stations.map(s => s.label), ids: P.stations.map(s => s.id), n, slots, spans, runs, pairs: [...pairs.values()] } };
// how bright a lantern is, and between which two colours, at share f of step j. Writes into o, makes nothing new
export const lampAt = (T, j, f, o) => { const k = ss(f, T.w[j][0], Math.min(1, T.w[j][1])), a = j ? T.v[j - 1] : T.from, b = T.v[j]; o.v = a + (b - a) * k; o.t1 = T.tone[j]; o.t0 = a > 0 ? j ? T.tone[j - 1] : 0 : o.t1; o.k = k; return o };
export const NO = { text: "", kind: "", tone: "", w: 0 };
// the tag of a station: the old one until w, then the new one. o.o = how visible
export const tagAt = (L, j, f, o) => { const b = L[j], a = j ? L[j - 1] : NO, k = clamp((f - b.w) / .05); if (a.text && b.text) { o.t = k > 0 ? b : a; o.o = 1 } else if (b.text) { o.t = b; o.o = k } else { o.t = a; o.o = a.text ? 1 - k : 0 } return o };
