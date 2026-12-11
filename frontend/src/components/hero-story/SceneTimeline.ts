/**
 * Master timeline math, easing curves, camera choreography, and scene metadata
 * for the RETURNIQ Version 2.0 7-scene cinematic customer return journey.
 */

export type CharacterActionState =
  | "IDLE"
  | "WALKING"
  | "STOPPING"
  | "TURNING"
  | "LOOKING"
  | "REACHING"
  | "KNOCKING"
  | "OPENING_DOOR"
  | "HANDING_OVER_PACKAGE"
  | "HOLDING_PACKAGE"
  | "OPENING_PACKAGE"
  | "INSPECTING_PRODUCT"
  | "TRYING_PRODUCT"
  | "SHOWING_DISAPPOINTMENT"
  | "USING_PRODUCT"
  | "FOLDING_PRODUCT"
  | "PACKING_RETURN"
  | "SUBMITTING_REQUEST"
  | "EXITING_SCENE";

export interface SceneMeta {
  id: string;
  index: number;
  caption: string;
  subtitle: string;
  durationMs: number;
  /** Start time in ms within the master loop */
  startMs: number;
  /** End time in ms within the master loop */
  endMs: number;
}

const RAW_SCENES: Omit<SceneMeta, "index" | "startMs" | "endMs">[] = [
  {
    id: "online-shopping",
    caption: "THE CUSTOMER PLACES AN ORDER",
    subtitle: "Customer A browses on mobile, selects a size, and confirms the garment order.",
    durationMs: 3000,
  },
  {
    id: "packing-dispatch",
    caption: "ORDER PACKED AND DISPATCHED",
    subtitle: "Fulfillment folds the garment, seals the parcel, applies the label, and dispatches via conveyor.",
    durationMs: 2800,
  },
  {
    id: "courier-delivery",
    caption: "PACKAGE DELIVERED",
    subtitle: "Courier walks up, knocks on the door, and hands the parcel to Customer A.",
    durationMs: 4200,
  },
  {
    id: "genuine-grievance",
    caption: "GENUINE CUSTOMER GRIEVANCE",
    subtitle: "Customer A opens and tries the garment, discovers a sizing issue, and submits a genuine return.",
    durationMs: 3800,
  },
  {
    id: "policy-misuse",
    caption: "POTENTIAL RETURN POLICY MISUSE",
    subtitle: "Illustrative scenario: Customer B wears the item at an event, repacks it, and claims it is unused.",
    durationMs: 3800,
  },
  {
    id: "dual-returns",
    caption: "TWO REQUESTS. DIFFERENT EVIDENCE.",
    subtitle: "Both parcels, structured order histories, and customer explanations enter RETURNIQ.",
    durationMs: 2600,
  },
  {
    id: "returniq-intelligence",
    caption: "INTELLIGENCE BEHIND EVERY RETURN.",
    subtitle: "Multilingual NLP, calibrated probability, and 10:1 cost-sensitive routing evaluate every case.",
    durationMs: 3300,
  },
];

let runningMs = 0;
export const MASTER_SCENES: SceneMeta[] = RAW_SCENES.map((s, index) => {
  const startMs = runningMs;
  const endMs = runningMs + s.durationMs;
  runningMs = endMs;
  return { ...s, index, startMs, endMs };
});

export const TOTAL_CYCLE_MS = runningMs; // 23,500 ms (23.5s)

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

/** Normalized sub-range [start, end] -> [0, 1] */
export function seg(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

/** Smooth ease-in-out cubic */
export function easeInOut(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** Fast start, soft landing */
export function easeOut(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

/** Slow start, accelerates away */
export function easeIn(t: number): number {
  const x = clamp01(t);
  return x * x * x;
}

/** Controlled < 8% overshoot spring settle per motion-design-craft */
export function easeOutSoftSpring(t: number): number {
  const x = clamp01(t);
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export interface CameraTransform {
  x: number;
  y: number;
  scale: number;
}

export function getSceneAtTime(elapsedMs: number): {
  sceneIdx: number;
  localP: number;
  scene: SceneMeta;
} {
  const wrapped = ((elapsedMs % TOTAL_CYCLE_MS) + TOTAL_CYCLE_MS) % TOTAL_CYCLE_MS;
  for (let i = 0; i < MASTER_SCENES.length; i++) {
    const s = MASTER_SCENES[i];
    if (wrapped < s.endMs || i === MASTER_SCENES.length - 1) {
      const localP = clamp01((wrapped - s.startMs) / s.durationMs);
      return { sceneIdx: i, localP, scene: s };
    }
  }
  return { sceneIdx: 0, localP: 0, scene: MASTER_SCENES[0] };
}

/** Gentle, purposeful camera tracking (pan + subtle zoom) per scene */
export function getCameraForScene(sceneIdx: number, p: number): CameraTransform {
  switch (sceneIdx) {
    case 0: {
      // Online shopping: subtle push-in on phone & customer
      const z = lerp(1, 1.045, easeInOut(seg(p, 0.1, 0.85)));
      const x = lerp(8, -6, easeInOut(p));
      return { x, y: lerp(2, -3, easeInOut(p)), scale: z };
    }
    case 1: {
      // Packing & dispatch: track right along the conveyor belt
      const x = lerp(14, -14, easeInOut(seg(p, 0.15, 0.9)));
      return { x, y: 0, scale: 1.02 };
    }
    case 2: {
      // Courier knocks & delivers: follow courier to door, zoom gently on handover
      const walkTrack = lerp(16, -4, easeOut(seg(p, 0, 0.32)));
      const zoomHandover = lerp(1, 1.055, easeInOut(seg(p, 0.42, 0.72)));
      const zoomOut = lerp(zoomHandover, 1.01, easeInOut(seg(p, 0.78, 0.98)));
      return { x: walkTrack, y: lerp(0, -3, easeInOut(seg(p, 0.42, 0.72))), scale: zoomOut };
    }
    case 3: {
      // Genuine grievance: focus gently on garment inspection & label check
      const z = lerp(1, 1.05, easeInOut(seg(p, 0.25, 0.65)));
      const settle = lerp(z, 1.01, easeInOut(seg(p, 0.7, 0.95)));
      return { x: lerp(-6, 4, easeInOut(p)), y: -2, scale: settle };
    }
    case 4: {
      // Policy misuse: slight pan from home -> event -> home return
      const pan = Math.sin(p * Math.PI) * -10;
      return { x: pan, y: lerp(0, -3, Math.sin(p * Math.PI)), scale: 1.02 + Math.sin(p * Math.PI) * 0.03 };
    }
    case 5: {
      // Dual returns split screen: pull back slightly for wide comparison
      return { x: 0, y: 0, scale: lerp(1.03, 1, easeOut(seg(p, 0, 0.45))) };
    }
    case 6: {
      // RETURNIQ intelligence: steady centered focus with slight lift
      return { x: 0, y: lerp(3, 0, easeOut(seg(p, 0, 0.5))), scale: lerp(0.99, 1.025, easeInOut(seg(p, 0.1, 0.85))) };
    }
    default:
      return { x: 0, y: 0, scale: 1 };
  }
}
