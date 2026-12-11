"use client";

import { CustomerB } from "./CustomerB";
import { easeInOut, easeOut, lerp, seg } from "./SceneTimeline";

interface SceneProps {
  p: number; // 0..1
}

export function PolicyMisuseEnvironment({ p }: SceneProps) {
  // 0.00-0.22: Open newly delivered parcel, remove garment
  // 0.22-0.58: Transition to event/occasion scene wearing garment
  // 0.58-0.78: Return home, fold garment, pack into original parcel
  // 0.78-1.00: Submit "Claimed: Unused, tags intact", parcel moves to return-ready

  const eventMix =
    p < 0.22
      ? 0
      : p < 0.34
      ? easeInOut(seg(p, 0.22, 0.34))
      : p < 0.52
      ? 1
      : p < 0.64
      ? 1 - easeInOut(seg(p, 0.52, 0.64))
      : 0;

  const foldP = easeInOut(seg(p, 0.58, 0.78));
  const claimP = easeOut(seg(p, 0.78, 0.96));

  const charState =
    p < 0.22
      ? "OPENING_PACKAGE"
      : p < 0.58
      ? "USING_PRODUCT"
      : p < 0.72
      ? "FOLDING_PRODUCT"
      : p < 0.82
      ? "PACKING_RETURN"
      : "SUBMITTING_REQUEST";

  const charX = lerp(114, 178, eventMix);
  const parcelReadyX = lerp(186, 232, claimP);

  return (
    <g>
      {/* Home Backdrop */}
      <rect x="24" y="24" width="472" height="232" rx="14" fill="#F8F6F0" stroke="#E5E0D5" strokeWidth="1.2" />

      {/* Occasion / Event Environment Overlay (warm evening architectural arches & soft chandelier glow) */}
      <g opacity={eventMix}>
        <rect x="24" y="24" width="472" height="232" rx="14" fill="#202724" fillOpacity="0.92" />
        <path d="M70 212 L70 96 A48 48 0 0 1 166 96 L166 212" fill="none" stroke="#D9B061" strokeWidth="1.2" strokeOpacity="0.45" />
        <path d="M192 212 L192 96 A48 48 0 0 1 288 96 L288 212" fill="none" stroke="#D9B061" strokeWidth="1.2" strokeOpacity="0.45" />
        <circle cx="178" cy="54" r="24" fill="#D9B061" fillOpacity="0.14" />
        <circle cx="178" cy="54" r="7" fill="#D9B061" fillOpacity="0.65" />
        <rect x="34" y="36" width="126" height="22" rx="6" fill="#3A3028" stroke="#D9B061" strokeWidth="0.9" />
        <text x="97" y="50" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#F4D9A0">
          EVENING OCCASION
        </text>
      </g>

      <line x1="40" y1="212" x2="480" y2="212" stroke={eventMix > 0.5 ? "#B88A44" : "#E5E0D5"} strokeWidth="1.5" />

      {/* Customer B (deliberate, neutral expression — no stereotypes) */}
      <CustomerB
        x={charX}
        y={144}
        scale={0.98}
        state={charState}
        actionPhase={(p * 3) % 1}
        expression="neutral"
        badge="CUSTOMER B"
      />

      {/* Home Parcel */}
      <g transform={`translate(${parcelReadyX}, 158)`} opacity={1 - eventMix * 0.85}>
        <rect x="0" y="0" width="48" height="26" rx="2.5" fill="#E5E0D5" stroke="#3A3028" strokeWidth="1.4" />
        <rect x="0" y="10" width="48" height="3.5" fill={claimP > 0.3 ? "#D9B061" : "#B4A58F"} />
        {p > 0.58 && p < 0.78 && (
          <rect
            x="10"
            y={lerp(-22, 2, foldP)}
            width="28"
            height={lerp(18, 8, foldP)}
            rx="2"
            fill="#B4A58F"
            stroke="#202724"
            strokeWidth="1"
          />
        )}
      </g>

      {/* Claim Interface Card */}
      <g transform="translate(296, 46)">
        <rect x="0" y="0" width="176" height="148" rx="10" fill="#FFFFFF" stroke="#E5E0D5" strokeWidth="1.4" />
        <text x="14" y="20" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill="#202724">
          RETURN REQUEST // CLAIM
        </text>
        <line x1="14" y1="27" x2="162" y2="27" stroke="#E5E0D5" />

        <rect x="14" y="38" width="148" height="44" rx="6" fill="#F8F6F0" stroke="#B88A44" strokeWidth="1.2" />
        <text x="22" y="54" fontSize="8.5" fontWeight="600" fill="#202724">
          &quot;Claimed: Unused, tags intact&quot;
        </text>
        <text x="22" y="70" fontSize="7.5" fontFamily="monospace" fill="#C18A35">
          Context: Post-event return
        </text>

        {/* Return-ready status */}
        <rect x="14" y="92" width="148" height="22" rx="5" fill="#F1F6F4" stroke="#E5E0D5" />
        <text x="22" y="106" fontSize="7.5" fontFamily="monospace" fill="#69716D">
          {claimP > 0.35 ? "PARCEL RETURN-READY" : "PREPARING CLAIM..."}
        </text>

        <rect x="14" y="120" width="148" height="20" rx="5" fill={claimP > 0.65 ? "#C18A35" : "#202724"} />
        <text x="88" y="133" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#F8F6F0">
          {claimP > 0.65 ? "REQUEST SUBMITTED" : "SUBMIT CLAIM"}
        </text>
      </g>
    </g>
  );
}
