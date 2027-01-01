/**
 * ECU Stack: three rounded isometric layers of an automotive ECU.
 * The layer under the pointer lifts and highlights; neighbours shift away
 * staggered outward on the 700ms lift curve. Built strictly on HL (kernel.js).
 */
export const ECU_LAYERS = [
  { id: "hil", name: "Real-Time HIL / I/O & FIU", spec: "SCALEXIO, NI, Fault Injection", zBase: 0 },
  { id: "veos", name: "VEOS / Virtual ECU (SiL)", spec: "FMU/FMI, vECU, AUTOSAR", zBase: 26 },
  { id: "test", name: "CAN FD / CAPL / UDS Test", spec: "ISO 14229, pytest automation", zBase: 54 },
] as const;

export const ECU_TOUR: Array<[number, number] | null> = [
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
  setSpread: (spread: number) => void;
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

export function mountHairlineEcu(
  stage: HTMLElement,
  svg: SVGSVGElement,
  onReadout: (label: string, spec: string) => void,
  initialSpread = 26
): MountedEcu | null {
  const hl = window.HL;
  if (!hl) return null;
  const HL: HLInstance = hl;

  HL.inject(document);
  const bag = HL.disposer();
  svg.replaceChildren();
  svg.setAttribute("viewBox", "0 0 400 320");

  let spread = initialSpread;
  const restZ = (i: number) => i * spread;

  // Camera fitted tightly inside 400x320 with generous legibility and zero dead top band.
  const C = HL.Cam(45, 0.5, 2.04);
  HL.fit(
    C,
    [
      [-W, -D, -10],
      [W, -D, 0],
      [-W, D, 0],
      [W, D, 0],
      [-W, -D, 2 * spread + T + LIFT],
      [W, D, 2 * spread + T + LIFT],
    ],
    200,
    162
  );
  const P = HL.proj(C);
  const front = HL.facing(C);
  const [outer, inner] = HL.rings(-W, -D, W, D, R, B);
  const [dieOuter, dieInner] = HL.rings(-24, -16, 24, 16, 4.5, 1.1);

  const root = HL.mk("g", {}, svg);
  HL.reflect(svg, root, P, front, outer, 0, 12);

  // Subtle vertical dashed guide pillars along the back-left & front-right corners (Rule 06: painted behind plates)
  const guideCorners: Array<[number, number]> = [
    [-W + 10, -D + 10],
    [W - 10, -D + 10],
    [-W + 10, D - 10],
  ];
  const guides = guideCorners.map(() => HL.mk("path", { class: "nf lo dash" }, root));

  const slabs = ECU_LAYERS.map((layer, i) => {
    const grp = HL.mk("g", {}, root);
    const body = HL.solid(grp);
    const die = HL.solid(grp);
    const extraPath = HL.mk("path", { class: i === 2 ? "nf sil" : "nf lo" }, grp);
    const dots: SVGElement[] = [];
    if (i === 0) {
      // Root-of-Trust status dots on HSM layer (Rule 10: dots carry identity, zero text inside SVG)
      dots.push(HL.mk("circle", { r: 1.4, class: "dot m" }, grp));
      dots.push(HL.mk("circle", { r: 1.4, class: "dot off" }, grp));
    } else if (i === 1) {
      // Three small AUTOSAR bus dots
      for (let k = 0; k < 3; k++) {
        dots.push(HL.mk("circle", { r: 1.25, class: k === 1 ? "dot m" : "dot off" }, grp));
      }
    }
    const zTw = HL.tween(restZ(i));
    return { layer, grp, body, die, extraPath, dots, zTw, lastZ: NaN, lastActive: false };
  });

  // Continuous pointer tilt spring (Rule 08: spring for continuous where, tween for discrete which)
  const tilt = HL.spring(0, { k: 100, c: 18, m: 1 });
  let activeIdx = -1; // -1 = rest (top layer subtly holds the one bright accent mark per Rule 04/05)
  let tourHandle: { stop: () => void } | null = null;

  function drawLayer(i: number, z: number, isHi: boolean) {
    const s = slabs[i];
    HL.put(s.body, HL.prism(P, front, outer, inner, z, z + T));
    s.body.sil.classList.toggle("hi", isHi);
    s.body.cr.classList.toggle("lo", true);

    // Inner silicon die relief on each slab
    const dieH = i === 0 ? 1.8 : i === 1 ? 2.2 : 1.4;
    HL.put(s.die, HL.prism(P, front, dieOuter, dieInner, z + T, z + T + dieH));
    s.die.sil.classList.toggle("hi", isHi);
    s.die.sil.classList.toggle("lo", !isHi);

    if (i === 0) {
      // Two HSM indicator dots positioned on the front edge of the secure die
      HL.place(s.dots[0], P(-8, 9, z + T + dieH));
      HL.place(s.dots[1], P(8, 9, z + T + dieH));
      s.dots[0].classList.toggle("m", !isHi);
      s.extraPath.setAttribute("d", HL.poly(HL.ringAt(P, dieInner, z + T + dieH)));
    } else if (i === 1) {
      // Four parallel AUTOSAR bus trace marks + 3 module dots
      const traces = [-18, -6, 6, 18].map((x) => HL.seg(P(x, 16, z + T), P(x, D - 2, z + T))).join("");
      s.extraPath.setAttribute("d", traces);
      s.extraPath.classList.toggle("hi", isHi);
      s.extraPath.classList.toggle("lo", !isHi);
      [-12, 0, 12].forEach((x, k) => {
        HL.place(s.dots[k], P(x, -4, z + T + dieH));
        s.dots[k].classList.toggle("m", !isHi && k === 1);
      });
    } else {
      // Five front connector pins + diagnostic CAN signal pulse across the top die
      const pins = [-36, -18, 0, 18, 36]
        .map((x) => HL.seg(P(x, D, z + T * 0.55), P(x, D + 9, z + T * 0.55)))
        .join("");
      const pulsePts: Array<[number, number]> = [
        P(-16, 0, z + T + dieH),
        P(-6, 0, z + T + dieH),
        P(-1, -9, z + T + dieH),
        P(5, 9, z + T + dieH),
        P(10, 0, z + T + dieH),
        P(16, 0, z + T + dieH),
      ];
      s.extraPath.setAttribute("d", pins + HL.open(pulsePts));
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

  // Hit-test against each layer's REST top plane (Rule 01: hit areas never move)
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

  const loop = HL.register(stage, (dt, now) => {
    const tiltMoving = HL.stepS(tilt, dt);
    let moving = tiltMoving;
    const hiIdx = activeIdx >= 0 ? activeIdx : 2;
    let topZ = 0;

    for (let i = 0; i < slabs.length; i++) {
      const s = slabs[i];
      const z = HL.tval(s.zTw, now) + (i - 1) * tilt.x;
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
    else onReadout("Move over the HIL stack", "HIL / VEOS / ISO 14229");
    loop.wake();
  }

  // Initial rest paint
  slabs.forEach((_, i) => drawLayer(i, restZ(i), i === 2));
  updateGuides(restZ(2) + T);

  bag.add(
    HL.pointer(stage, {
      move: (pt) => {
        const [, sy] = pt;
        tilt.t = ((sy - 160) / 160) * -2.5;
        setActive(hit(pt));
        loop.wake();
      },
      down: (pt) => {
        setActive(hit(pt));
      },
      leave: () => {
        tilt.t = 0;
        setActive(-1);
        loop.wake();
      },
    })
  );

  bag.add(() => {
    tourHandle?.stop();
    svg.replaceChildren();
  });

  return {
    setSpread: (next: number) => {
      spread = next;
      const now = performance.now();
      slabs.forEach((s, i) => {
        HL.tset(s.zTw, restZ(i) + (activeIdx === i ? LIFT * 0.65 : 0), now, 0);
      });
      loop.wake();
    },
    selectLayer: (idx: number) => setActive(idx),
    startTour: () => {
      tourHandle?.stop();
      tourHandle = HL.tour(stage, ECU_TOUR);
    },
    stopTour: () => {
      tourHandle?.stop();
      tourHandle = null;
    },
    destroy: bag.dispose,
  };
}
