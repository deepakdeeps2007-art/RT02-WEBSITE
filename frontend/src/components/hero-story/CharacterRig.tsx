"use client";

import type { CharacterActionState } from "./SceneTimeline";

export type CharacterExpression = "neutral" | "pleased" | "focused" | "concerned" | "welcoming";

export interface CharacterPose {
  /** Hip / thigh rotation in degrees */
  leftThighDeg: number;
  leftKneeDeg: number;
  rightThighDeg: number;
  rightKneeDeg: number;
  /** Shoulder & elbow rotation in degrees (0 = straight down) */
  backShoulderDeg: number;
  backElbowDeg: number;
  frontShoulderDeg: number;
  frontElbowDeg: number;
  /** Head tilt & gaze offset */
  headTiltDeg: number;
  torsoLeanDeg: number;
  eyeOffsetX: number;
  eyeOffsetY: number;
  /** Vertical bobbing from walk or breathing */
  bobY: number;
}

export interface CharacterStyle {
  skin: string;
  hair: string;
  hairStyle: "bob" | "short" | "cap";
  jacket: string;
  innerShirt: string;
  trousers: string;
  shoes: string;
  accent?: string;
}

export interface CharacterRigProps {
  x?: number;
  y?: number;
  scale?: number;
  facing?: 1 | -1;
  state?: CharacterActionState;
  /** 0..1 continuous phase within the current action or walk cycle */
  actionPhase?: number;
  expression?: CharacterExpression;
  sitting?: boolean;
  blink?: boolean;
  style: CharacterStyle;
  /** Optional custom pose overrides */
  poseOverride?: Partial<CharacterPose>;
  /** Optional label tag underneath shadow */
  badge?: string;
}

/** Computes articulated 2-joint pose from semantic CharacterActionState + phase */
export function computeCharacterPose(
  state: CharacterActionState,
  phase: number,
  sitting: boolean
): CharacterPose {
  const breathe = Math.sin(phase * Math.PI * 2) * 0.8;
  const base: CharacterPose = {
    leftThighDeg: sitting ? -78 : 0,
    leftKneeDeg: sitting ? 78 : 0,
    rightThighDeg: sitting ? -74 : 0,
    rightKneeDeg: sitting ? 74 : 0,
    backShoulderDeg: 8,
    backElbowDeg: -14,
    frontShoulderDeg: -8,
    frontElbowDeg: -16,
    headTiltDeg: 0,
    torsoLeanDeg: 0,
    eyeOffsetX: 1,
    eyeOffsetY: 0,
    bobY: sitting ? 0 : breathe,
  };

  const w = phase * Math.PI * 2;

  switch (state) {
    case "WALKING":
    case "EXITING_SCENE": {
      const stride = Math.sin(w);
      const liftL = Math.max(0, -Math.cos(w));
      const liftR = Math.max(0, Math.cos(w));
      return {
        ...base,
        leftThighDeg: stride * 26,
        leftKneeDeg: liftL * 32,
        rightThighDeg: -stride * 26,
        rightKneeDeg: liftR * 32,
        backShoulderDeg: -stride * 22,
        backElbowDeg: -22,
        frontShoulderDeg: stride * 22,
        frontElbowDeg: -24,
        torsoLeanDeg: 4,
        headTiltDeg: Math.sin(w * 2) * 1.5,
        bobY: Math.abs(Math.sin(w)) * -3.5,
      };
    }
    case "STOPPING": {
      const settle = 1 - phase;
      return {
        ...base,
        leftThighDeg: settle * 10,
        rightThighDeg: -settle * 8,
        frontShoulderDeg: settle * 10,
        frontElbowDeg: -18,
        torsoLeanDeg: settle * 3,
        bobY: settle * -1.5,
      };
    }
    case "KNOCKING": {
      // Raised forearm taps door twice smoothly
      const knockPulse = Math.sin(phase * Math.PI * 4) * 14;
      return {
        ...base,
        frontShoulderDeg: -72,
        frontElbowDeg: -58 + knockPulse,
        backShoulderDeg: 10,
        backElbowDeg: -18,
        torsoLeanDeg: 4,
        headTiltDeg: -4,
        eyeOffsetX: 2,
      };
    }
    case "OPENING_DOOR": {
      return {
        ...base,
        frontShoulderDeg: -52 - phase * 18,
        frontElbowDeg: -28,
        torsoLeanDeg: 3,
        headTiltDeg: -3,
        eyeOffsetX: 2,
      };
    }
    case "HANDING_OVER_PACKAGE": {
      return {
        ...base,
        frontShoulderDeg: -56 - phase * 14,
        frontElbowDeg: -24 + phase * 10,
        backShoulderDeg: -40,
        backElbowDeg: -36,
        torsoLeanDeg: 5,
        headTiltDeg: -3,
        eyeOffsetX: 2,
      };
    }
    case "REACHING": {
      return {
        ...base,
        frontShoulderDeg: -52 - phase * 22,
        frontElbowDeg: -22,
        backShoulderDeg: -32,
        backElbowDeg: -28,
        torsoLeanDeg: 4,
        eyeOffsetX: 2,
      };
    }
    case "HOLDING_PACKAGE": {
      return {
        ...base,
        frontShoulderDeg: -38,
        frontElbowDeg: -58,
        backShoulderDeg: -28,
        backElbowDeg: -52,
        torsoLeanDeg: -2,
        headTiltDeg: 3,
        eyeOffsetY: 1,
      };
    }
    case "OPENING_PACKAGE":
    case "PACKING_RETURN":
    case "FOLDING_PRODUCT": {
      const motion = Math.sin(phase * Math.PI * 2);
      return {
        ...base,
        frontShoulderDeg: -46 + motion * 12,
        frontElbowDeg: -42 - motion * 10,
        backShoulderDeg: -36 - motion * 10,
        backElbowDeg: -44,
        torsoLeanDeg: 7,
        headTiltDeg: 10,
        eyeOffsetX: 1.5,
        eyeOffsetY: 1.8,
      };
    }
    case "INSPECTING_PRODUCT": {
      return {
        ...base,
        frontShoulderDeg: -68,
        frontElbowDeg: -44,
        backShoulderDeg: -46,
        backElbowDeg: -48,
        headTiltDeg: -6 + Math.sin(phase * Math.PI) * 5,
        torsoLeanDeg: -2,
        eyeOffsetX: 2,
        eyeOffsetY: -0.5,
      };
    }
    case "TRYING_PRODUCT":
    case "USING_PRODUCT": {
      const sway = Math.sin(phase * Math.PI * 2) * 8;
      return {
        ...base,
        frontShoulderDeg: -26 + sway,
        frontElbowDeg: -38,
        backShoulderDeg: 18 - sway,
        backElbowDeg: -24,
        headTiltDeg: sway * 0.4,
        torsoLeanDeg: -1,
      };
    }
    case "SHOWING_DISAPPOINTMENT": {
      return {
        ...base,
        frontShoulderDeg: -34,
        frontElbowDeg: -68,
        backShoulderDeg: 14,
        backElbowDeg: -18,
        headTiltDeg: 11,
        torsoLeanDeg: 3,
        eyeOffsetY: 1.8,
      };
    }
    case "LOOKING":
    case "SUBMITTING_REQUEST": {
      const tap = Math.sin(phase * Math.PI * 4) * 5;
      return {
        ...base,
        frontShoulderDeg: -46 + tap,
        frontElbowDeg: -64 - tap,
        backShoulderDeg: -26,
        backElbowDeg: -50,
        headTiltDeg: 9,
        eyeOffsetX: 1.8,
        eyeOffsetY: 1.8,
      };
    }
    case "TURNING": {
      return {
        ...base,
        headTiltDeg: -4,
        torsoLeanDeg: 2,
        eyeOffsetX: -1.5,
      };
    }
    case "IDLE":
    default:
      return base;
  }
}

export function CharacterRig({
  x = 0,
  y = 0,
  scale = 1,
  facing = 1,
  state = "IDLE",
  actionPhase = 0,
  expression = "neutral",
  sitting = false,
  blink = false,
  style,
  poseOverride,
  badge,
}: CharacterRigProps) {
  const computed = computeCharacterPose(state, actionPhase, sitting);
  const p: CharacterPose = { ...computed, ...poseOverride };

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale})`}>
      {/* Soft grounded shadow */}
      <ellipse cx="0" cy="69" rx="22" ry="5.5" fill="#202724" fillOpacity="0.11" />

      <g transform={`translate(0, ${p.bobY})`}>
        {/* Back Leg (Hip -> Knee -> Foot) */}
        <g transform={`translate(-6, 32) rotate(${p.leftThighDeg})`}>
          <line x1="0" y1="0" x2="0" y2="17" stroke={style.trousers} strokeWidth="7.5" strokeLinecap="round" />
          <g transform={`translate(0, 17) rotate(${p.leftKneeDeg})`}>
            <line x1="0" y1="0" x2="0" y2="16" stroke={style.trousers} strokeWidth="6.8" strokeLinecap="round" />
            <ellipse cx="3" cy="17.5" rx="6" ry="3.2" fill={style.shoes} />
          </g>
        </g>

        {/* Front Leg (Hip -> Knee -> Foot) */}
        <g transform={`translate(6, 32) rotate(${p.rightThighDeg})`}>
          <line x1="0" y1="0" x2="0" y2="17" stroke={style.trousers} strokeWidth="7.5" strokeLinecap="round" />
          <g transform={`translate(0, 17) rotate(${p.rightKneeDeg})`}>
            <line x1="0" y1="0" x2="0" y2="16" stroke={style.trousers} strokeWidth="6.8" strokeLinecap="round" />
            <ellipse cx="3" cy="17.5" rx="6" ry="3.2" fill={style.shoes} />
          </g>
        </g>

        {/* Upper Body Group (Torso + Arms + Neck + Head) */}
        <g transform={`translate(0, 28) rotate(${p.torsoLeanDeg}) translate(0, -28)`}>
          {/* Back Arm (Shoulder -> Elbow -> Hand) */}
          <g transform={`translate(-12, 5) rotate(${p.backShoulderDeg})`}>
            <line x1="0" y1="0" x2="0" y2="14" stroke={style.jacket} strokeWidth="6" strokeLinecap="round" />
            <g transform={`translate(0, 14) rotate(${p.backElbowDeg})`}>
              <line x1="0" y1="0" x2="0" y2="12" stroke={style.jacket} strokeWidth="5.4" strokeLinecap="round" />
              <circle cx="0" cy="13.5" r="3.4" fill={style.skin} stroke="#202724" strokeWidth="1" />
            </g>
          </g>

          {/* Torso & Clothing Layer */}
          <path
            d="M-14 -1 C-14 -7 14 -7 14 -1 L12 33 L-12 33 Z"
            fill={style.jacket}
            stroke="#202724"
            strokeWidth="1.5"
          />
          <path d="M-5 -4 L0 11 L5 -4 Z" fill={style.innerShirt} />
          {style.accent && (
            <line x1="0" y1="11" x2="0" y2="32" stroke={style.accent} strokeWidth="1.2" strokeOpacity="0.85" />
          )}

          {/* Neck */}
          <rect x="-3.8" y="-10" width="7.6" height="7" rx="3" fill={style.skin} />

          {/* Head & Expressive Face */}
          <g transform={`translate(0, -21) rotate(${p.headTiltDeg})`}>
            <circle cx="0" cy="0" r="13.5" fill={style.skin} stroke="#202724" strokeWidth="1.5" />

            {/* Hair / Cap */}
            {style.hairStyle === "bob" && (
              <>
                <path
                  d="M-13.5 -2 C-14 -16 14 -16 13.5 -2 C9 -8 -9 -8 -13.5 -2 Z"
                  fill={style.hair}
                />
                <path d="M-13.5 -2 C-15 6 -12 10 -9 10" fill="none" stroke={style.hair} strokeWidth="3.2" strokeLinecap="round" />
              </>
            )}
            {style.hairStyle === "short" && (
              <path
                d="M-13 -3 C-13 -15.5 13 -15.5 13 -3 C8 -9 -8 -9 -13 -3 Z"
                fill={style.hair}
              />
            )}
            {style.hairStyle === "cap" && (
              <>
                <path d="M-13.5 -4 C-13.5 -15 13.5 -15 13.5 -4 Z" fill="#202724" />
                <path d="M-2 -4.5 L18 -3.5 L16 -1 L-2 -2 Z" fill="#D9B061" stroke="#202724" strokeWidth="1" />
              </>
            )}

            {/* Eyes with gaze tracking & blink */}
            {blink ? (
              <>
                <line x1="-6" y1="-1" x2="-2.5" y2="-1" stroke="#202724" strokeWidth="1.4" strokeLinecap="round" />
                <line x1="2.5" y1="-1" x2="6" y2="-1" stroke="#202724" strokeWidth="1.4" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx={-4.2 + p.eyeOffsetX * 0.45} cy={-1 + p.eyeOffsetY * 0.45} r="1.4" fill="#202724" />
                <circle cx={4.2 + p.eyeOffsetX * 0.45} cy={-1 + p.eyeOffsetY * 0.45} r="1.4" fill="#202724" />
              </>
            )}

            {/* Subtle Eyebrows */}
            {expression === "concerned" ? (
              <>
                <line x1="-6.5" y1="-4.2" x2="-2.2" y2="-5.2" stroke="#202724" strokeWidth="1.1" strokeLinecap="round" />
                <line x1="2.2" y1="-5.2" x2="6.5" y2="-4.2" stroke="#202724" strokeWidth="1.1" strokeLinecap="round" />
              </>
            ) : (
              <>
                <line x1="-6.2" y1="-4.6" x2="-2.2" y2="-4.6" stroke="#202724" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.65" />
                <line x1="2.2" y1="-4.6" x2="6.2" y2="-4.6" stroke="#202724" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.65" />
              </>
            )}

            {/* Restrained Mouth */}
            {(expression === "pleased" || expression === "welcoming") && (
              <path d="M-3.8 4.5 Q0 8 3.8 4.5" fill="none" stroke="#202724" strokeWidth="1.4" strokeLinecap="round" />
            )}
            {expression === "concerned" && (
              <path d="M-3.5 6.8 Q0 4.2 3.5 6.8" fill="none" stroke="#202724" strokeWidth="1.4" strokeLinecap="round" />
            )}
            {(expression === "neutral" || expression === "focused") && (
              <line x1="-3.2" y1="5.2" x2="3.2" y2="5.2" stroke="#202724" strokeWidth="1.4" strokeLinecap="round" />
            )}
          </g>

          {/* Front Articulated Arm (Shoulder -> Elbow -> Hand) */}
          <g transform={`translate(11, 5) rotate(${p.frontShoulderDeg})`}>
            <line x1="0" y1="0" x2="0" y2="14" stroke={style.jacket} strokeWidth="6" strokeLinecap="round" />
            <g transform={`translate(0, 14) rotate(${p.frontElbowDeg})`}>
              <line x1="0" y1="0" x2="0" y2="12" stroke={style.jacket} strokeWidth="5.4" strokeLinecap="round" />
              <circle cx="0" cy="13.5" r="3.6" fill={style.skin} stroke="#202724" strokeWidth="1.1" />
            </g>
          </g>
        </g>
      </g>

      {badge && (
        <g transform={`scale(${facing}, 1) translate(0, 82)`}>
          <rect x="-36" y="-8" width="72" height="15" rx="7.5" fill="#F8F6F0" stroke="#E5E0D5" strokeWidth="1" />
          <text x="0" y="2.5" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fontWeight="600" fill="#202724">
            {badge}
          </text>
        </g>
      )}
    </g>
  );
}
