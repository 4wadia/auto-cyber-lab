/**
 * ECU Stack: three rounded isometric layers of an automotive ECU.
 * The layer under the pointer lifts and highlights; neighbours shift away
 * staggered outward on the 700ms lift curve. Built strictly on HL (kernel.js).
 */
export const ECU_LAYERS = [
  { id: "hil", name: "Real-Time HIL / I/O & FIU", spec: "SCALEXIO, NI, Fault Injection" },
  { id: "veos", name: "VEOS / Virtual ECU (SiL)", spec: "FMU/FMI, vECU, AUTOSAR" },
  { id: "test", name: "CAN FD / CAPL / UDS Test", spec: "ISO 14229, pytest automation" },
] as const;

const ECU_TOUR: Array<[number, number] | null> = [
  [200, 108],
  [200, 162],
  [200, 212],
  null,
];

interface HLInstance {
  Cam: (az: number, k: number, s: number) => unknown;
  fit: (c: unknown, pts: number[][], cx: number, cy: number) => void;
  proj: (c: unknown) => (x: number, y: number, z: number) => [number, number];
  unproj: (c: unknown, sx: number, sy: number, z: number) => [number, number];
  facing: (c: unknown) => (q: { nu: number; nv: number }) => boolean;
  rings: (x0: number, y0: number, x1: number, y1: number, r: number, b: number) => [unknown, unknown];
  prism: (p: unknown, front: unknown, ring: unknown, inner: unknown, z0: number, z1: number) => { sil: string; crease: string };
  ringAt: (p: unknown, ring: unknown, z: number) => Array<[number, number]>;
  poly: (pts: Array<[number, number]>) => string;
  open: (pts: Array<[number, number]>) => string;
  seg: (a: [number, number], b: [number, number]) => string;
  tween: (v: number, dur?: number) => { t: number };
  tset: (tw: { t: number }, to: number, now: number, delay?: number) => void;
  tval: (tw: { t: number }, now: number) => number;
  tdone: (tw: { t: number }, now: number) => boolean;
  spring: (x: number, opts?: { k?: number; c?: number; m?: number }) => { x: number; t: number; v: number };
  stepS: (sp: { x: number; t: number; v: number }, dt: number) => boolean;
  mk: (tag: string, attrs: Record<string, string | number>, parent?: Element) => SVGElement;
  solid: (parent: Element) => { g: SVGGElement; sil: SVGPathElement; cr: SVGPathElement };
  put: (s: { sil: SVGPathElement; cr: SVGPathElement }, paths: { sil: string; crease: string }) => void;
  place: (el: Element, pt: [number, number]) => void;
  reflect: (svg: SVGSVGElement, parent: Element, p: unknown, front: unknown, ring: unknown, z0: number, depth: number) => void;
  register: (stage: HTMLElement, tick: (dt: number, now: number) => boolean) => { wake: () => void; unregister: () => void };
  pointer: (stage: HTMLElement, handlers: { move?: (p: [number, number]) => void; down?: (p: [number, number]) => void; leave?: () => void }) => () => void;
  disposer: () => { add: (fn: () => void) => void; dispose: () => void };
  inject: (root: Document | ShadowRoot) => void;
  tour: (stage: HTMLElement, stops: Array<[number, number] | null>, onStop?: (i: number) => void) => { stop: () => void };
}

declare global {
  interface Window {
    HL?: HLInstance;
  }
}

export interface MountedEcu {
  selectLayer: (idx: number) => void;
  startTour: () => void;
  stopTour: () => void;
  destroy: () => void;
}

const W = 54;
const D = 38;
const T = 8.5;
const R = 8;
const B = 1.6;
const LIFT = 15;
const DROP = 7;
const SPREAD = 26;

export function mountHairlineEcu(
  stage: HTMLElement,
  svg: SVGSVGElement,
  onReadout: (label: string, spec: string) => void
): MountedEcu | null {
  const hl = window.HL;
  if (!hl) return null;
  const HL: HLInstance = hl;

  HL.inject(document);
  const bag = HL.disposer();
  svg.replaceChildren();
  svg.setAttribute("viewBox", "0 0 400 320");

  const restZ = (i: number) => i * SPREAD;

  // Camera fitted cleanly inside 400x320 matching aspectRatio 5/4 (zero cropping).
  const C = HL.Cam(45, 0.5, 2.04);
  HL.fit(
    C,
    [
      [-W, -D, -10],
      [W, -D, 0],
      [-W, D, 0],
      [W, D, 0],
      [-W, -D, 2 * SPREAD + T + LIFT],
      [W, D, 2 * SPREAD + T + LIFT],
    ],
    200,
    162
  );
  const P = HL.proj(C);
  const front = HL.facing(C);
  const [outer, inner] = HL.rings(-W, -D, W, D, R, B);
  const [fmuLOut, fmuLIn] = HL.rings(-34, -14, -4, 14, 3.5, 1.0);
  const [fmuROut, fmuRIn] = HL.rings(4, -14, 34, 14, 3.5, 1.0);
  const [dieOuter, dieInner] = HL.rings(-26, -16, 26, 16, 4.5, 1.1);

  const root = HL.mk("g", {}, svg);
  HL.reflect(svg, root, P, front, outer, 0, 12);

  // Subtle vertical dashed rack rails along rear/side corners (painted behind plates)
  const guideCorners: Array<[number, number]> = [
    [-W + 10, -D + 10],
    [W - 10, -D + 10],
    [-W + 10, D - 10],
  ];
  const guides = guideCorners.map(() => HL.mk("path", { class: "nf lo dash" }, root));

  const slabs = ECU_LAYERS.map((layer, i) => {
    const grp = HL.mk("g", {}, root);
    const body = HL.solid(grp);
    const modA = HL.solid(grp);
    const modB = i === 1 ? HL.solid(grp) : null;
    const extraPath = HL.mk("path", { class: i === 2 ? "nf sil" : "nf lo" }, grp);
    const zTw = HL.tween(restZ(i));
    return { layer, grp, body, modA, modB, extraPath, zTw, lastZ: NaN, lastActive: false };
  });

  let activeIdx = -1;
  let tourHandle: { stop: () => void } | null = null;

  function drawLayer(i: number, z: number, isHi: boolean) {
    const s = slabs[i];
    HL.put(s.body, HL.prism(P, front, outer, inner, z, z + T));
    s.body.sil.classList.toggle("hi", isHi);
    s.body.cr.classList.toggle("lo", true);

    if (i === 0) {
      // Real-Time HIL / I/O & FIU: load block + 6 I/O terminal pins + FIU relay break gap
      HL.put(s.modA, HL.prism(P, front, dieOuter, dieInner, z + T, z + T + 1.8));
      s.modA.sil.classList.toggle("hi", isHi);
      s.modA.sil.classList.toggle("lo", !isHi);
      const pins = [-35, -21, -7, 7, 21, 35]
        .map((x) => HL.seg(P(x, D, z + T * 0.55), P(x, D + 7, z + T * 0.55)))
        .join("");
      const fiuBreak =
        HL.seg(P(-20, 4, z + T + 1.8), P(-5, 4, z + T + 1.8)) +
        HL.seg(P(-5, 4, z + T + 1.8), P(4, -3, z + T + 1.8)) +
        HL.seg(P(6, 4, z + T + 1.8), P(20, 4, z + T + 1.8));
      s.extraPath.setAttribute("d", pins + fiuBreak);
      s.extraPath.classList.toggle("hi", isHi);
      s.extraPath.classList.toggle("lo", !isHi);
    } else if (i === 1) {
      // VEOS / Virtual ECU (SiL): twin FMU containers bridged by parallel virtual bus rails
      HL.put(s.modA, HL.prism(P, front, fmuLOut, fmuLIn, z + T, z + T + 2.0));
      s.modA.sil.classList.toggle("hi", isHi);
      s.modA.sil.classList.toggle("lo", !isHi);
      if (s.modB) {
        HL.put(s.modB, HL.prism(P, front, fmuROut, fmuRIn, z + T, z + T + 2.0));
        s.modB.sil.classList.toggle("hi", isHi);
        s.modB.sil.classList.toggle("lo", !isHi);
      }
      const busRails =
        HL.seg(P(-4, -3, z + T + 2.0), P(4, -3, z + T + 2.0)) +
        HL.seg(P(-4, 3, z + T + 2.0), P(4, 3, z + T + 2.0)) +
        [-18, 18].map((x) => HL.seg(P(x, 14, z + T), P(x, D - 2, z + T))).join("");
      s.extraPath.setAttribute("d", busRails);
      s.extraPath.classList.toggle("hi", isHi);
      s.extraPath.classList.toggle("lo", !isHi);
    } else {
      // CAN FD / CAPL / UDS Test: differential bus pair + CAN test pulse + 5 harness pins
      const dieH = 1.4;
      HL.put(s.modA, HL.prism(P, front, dieOuter, dieInner, z + T, z + T + dieH));
      s.modA.sil.classList.toggle("hi", isHi);
      s.modA.sil.classList.toggle("lo", !isHi);
      const pins = [-36, -18, 0, 18, 36]
        .map((x) => HL.seg(P(x, D, z + T * 0.55), P(x, D + 9, z + T * 0.55)))
        .join("");
      const pulsePts: Array<[number, number]> = [
        P(-18, 0, z + T + dieH),
        P(-7, 0, z + T + dieH),
        P(-2, -9, z + T + dieH),
        P(4, 9, z + T + dieH),
        P(9, 0, z + T + dieH),
        P(18, 0, z + T + dieH),
      ];
      const railH = HL.seg(P(-W + 10, -24, z + T), P(W - 10, -24, z + T));
      s.extraPath.setAttribute("d", pins + railH + HL.open(pulsePts));
      s.extraPath.classList.toggle("hi", isHi);
      s.extraPath.classList.toggle("sil", !isHi);
    }
    s.lastZ = z;
    s.lastActive = isHi;
  }

  function updateGuides(topZ: number) {
    guideCorners.forEach(([x, y], idx) => {
      guides[idx].setAttribute("d", HL.seg(P(x, y, 0), P(x, y, topZ)));
    });
  }

  // Hit-test strictly against each layer's REST top plane
  function hit([sx, sy]: [number, number]): number {
    let best = -1;
    let bestDist = Infinity;
    for (let i = slabs.length - 1; i >= 0; i--) {
      const [wx, wy] = HL.unproj(C, sx, sy, restZ(i) + T);
      if (Math.abs(wx) <= W + 10 && Math.abs(wy) <= D + 10) {
        const d = Math.hypot(wx / W, wy / D);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
    }
    return best;
  }

  const loop = HL.register(stage, (_dt, now) => {
    let moving = false;
    const hiIdx = activeIdx >= 0 ? activeIdx : 2;
    let topZ = 0;

    for (let i = 0; i < slabs.length; i++) {
      const s = slabs[i];
      const z = HL.tval(s.zTw, now);
      const isHi = i === hiIdx;
      if (Math.abs(z - s.lastZ) > 0.01 || isHi !== s.lastActive) {
        drawLayer(i, z, isHi);
      }
      if (!HL.tdone(s.zTw, now)) moving = true;
      topZ = Math.max(topZ, z + T);
    }
    updateGuides(topZ);
    return moving;
  });
  bag.add(loop.unregister);

  function setActive(a: number) {
    if (a === activeIdx) return;
    const now = performance.now();
    const from = a >= 0 ? a : activeIdx >= 0 ? activeIdx : 2;
    activeIdx = a;

    slabs.forEach((s, i) => {
      const delay = Math.abs(i - from) * 45;
      let target = restZ(i);
      if (a >= 0) {
        if (i === a) target += LIFT * 0.65;
        else if (i > a) target += LIFT;
        else target -= DROP * 0.4;
      }
      HL.tset(s.zTw, target, now, delay);
    });

    if (a >= 0) onReadout(ECU_LAYERS[a].name, ECU_LAYERS[a].spec);
    else onReadout("Inspect the HIL stack", "HIL / VEOS / ISO 14229");
    loop.wake();
  }

  // Initial rest paint
  slabs.forEach((_, i) => drawLayer(i, restZ(i), i === 2));
  updateGuides(restZ(2) + T);

  bag.add(
    HL.pointer(stage, {
      move: (pt) => {
        setActive(hit(pt));
      },
      down: (pt) => {
        const next = hit(pt);
        setActive(next === activeIdx ? -1 : next);
      },
      leave: () => {
        setActive(-1);
      },
    })
  );

  bag.add(() => {
    tourHandle?.stop();
    svg.replaceChildren();
  });

  return {
    selectLayer: (idx: number) => setActive(idx),
    startTour: () => {
      tourHandle?.stop();
      tourHandle = HL.tour(stage, ECU_TOUR);
    },
    stopTour: () => {
      tourHandle?.stop();
      tourHandle = null;
      setActive(-1);
    },
    destroy: bag.dispose,
  };
}
