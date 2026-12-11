"use client";

import { CustomerA } from "./CustomerA";
import { easeInOut, easeOut, lerp, seg } from "./SceneTimeline";

interface SceneProps {
  p: number; // 0..1
}

export function GenuineReturnEnvironment({ p }: SceneProps) {
  // 0.00-0.22: Open parcel on table
  // 0.22-0.46: Lift & unfold garment
  // 0.46-0.68: Check sleeve/fit -> disappointed expression + size tag check
  // 0.68-0.88: Open return UI -> select "Size too small" -> submit
  // 0.88-1.00: Place garment back into box

  const openP = easeOut(seg(p, 0, 0.22));
  const unfoldP = easeInOut(seg(p, 0.22, 0.46));
  const checkP = seg(p, 0.46, 0.68);
  const formP = easeOut(seg(p, 0.68, 0.88));
  const repackP = easeInOut(seg(p, 0.88, 1.0));

  const charState =
    p < 0.22
      ? "OPENING_PACKAGE"
      : p < 0.46
      ? "INSPECTING_PRODUCT"
      : p < 0.58
      ? "TRYING_PRODUCT"
      : p < 0.68
      ? "SHOWING_DISAPPOINTMENT"
      : p < 0.88
      ? "SUBMITTING_REQUEST"
      : "PACKING_RETURN";

  const expression = p >= 0.5 && p < 0.88 ? "concerned" : "neutral";
  const garmentY = p < 0.88 ? lerp(150, 108, unfoldP) : lerp(108, 152, repackP);
  const garmentScale = p < 0.88 ? lerp(0.45, 1, unfoldP) : lerp(1, 0.48, repackP);

  return (
    <g>
      {/* Home Interior Backdrop */}
      <rect x="24" y="24" width="472" height="232" rx="14" fill="#F8F6F0" stroke="#E5E0D5" strokeWidth="1.2" />
      <line x1="40" y1="212" x2="480" y2="212" stroke="#E5E0D5" strokeWidth="1.5" />

      {/* Home Table */}
      <rect x="148" y="168" width="124" height="7" rx="3" fill="#B4A58F" />
      <line x1="164" y1="175" x2="164" y2="212" stroke="#3A3028" strokeWidth="4" />
      <line x1="256" y1="175" x2="256" y2="212" stroke="#3A3028" strokeWidth="4" />

      {/* Customer A */}
      <CustomerA
        x={108}
        y={144}
        scale={0.98}
        state={charState}
        actionPhase={(p * 3) % 1}
        expression={expression}
        badge="GENUINE"
      />

      {/* Cardboard Parcel on Table */}
      <g transform="translate(178, 144)">
        <rect x="0" y="0" width="46" height="24" rx="2.5" fill="#E5E0D5" stroke="#3A3028" strokeWidth="1.4" />
        {/* Flaps open outward */}
        <line
          x1="0"
          y1="0"
          x2={lerp(20, -10, openP * (1 - repackP * 0.8))}
          y2={lerp(0, -11, openP * (1 - repackP * 0.8))}
          stroke="#3A3028"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <line
          x1="46"
          y1="0"
          x2={lerp(26, 56, openP * (1 - repackP * 0.8))}
          y2={lerp(0, -11, openP * (1 - repackP * 0.8))}
          stroke="#3A3028"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>

      {/* Unfolding Garment in Customer's Hands */}
      <g transform={`translate(201, ${garmentY}) scale(${garmentScale})`}>
        <path
          d="M-18 -14 L0 -18 L18 -14 L25 4 L15 8 L12 -3 L12 24 L-12 24 L-12 -3 L-15 8 L-25 4 Z"
          fill="#87968A"
          stroke="#202724"
          strokeWidth="1.4"
        />
        {/* Short sleeve indicator */}
        {checkP > 0.1 && (
          <circle cx="20" cy="4" r="6" fill="none" stroke="#C34D4D" strokeWidth="1.5" strokeDasharray="2 2" />
        )}
      </g>

      {/* Size Tag & Return Interface Card */}
      <g transform="translate(292, 46)">
        <rect x="0" y="0" width="180" height="148" rx="10" fill="#FFFFFF" stroke="#E5E0D5" strokeWidth="1.4" />
        <text x="14" y="20" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill="#202724">
          RETURN REQUEST // GENUINE
        </text>
        <line x1="14" y1="27" x2="166" y2="27" stroke="#E5E0D5" />

        {/* Size Tag Check */}
        <rect x="14" y="36" width="152" height="28" rx="6" fill="#F1F6F4" stroke="#E5E0D5" />
        <text x="22" y="49" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#202724">
          TAG CHECK: SIZE M
        </text>
        <text x="22" y="59" fontSize="7.5" fontFamily="monospace" fill="#C34D4D">
          Issue: Sleeve cut too short
        </text>

        {/* Return Form Selection */}
        <g opacity={0.35 + formP * 0.65}>
          <rect
            x="14"
            y="72"
            width="152"
            height="34"
            rx="6"
            fill="#F8F6F0"
            stroke={formP > 0.35 ? "#278768" : "#E5E0D5"}
            strokeWidth="1.3"
          />
          <circle cx="26" cy="89" r="4" fill={formP > 0.35 ? "#278768" : "#E5E0D5"} />
          <text x="36" y="87" fontSize="8.5" fontWeight="600" fill="#202724">
            Size too small
          </text>
          <text x="36" y="98" fontSize="7.5" fontFamily="monospace" fill="#69716D">
            &quot;Arm length tight on M&quot;
          </text>
        </g>

        {/* Submit CTA */}
        <rect x="14" y="114" width="152" height="22" rx="6" fill={formP > 0.7 ? "#278768" : "#202724"} />
        <text x="90" y="128" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#F8F6F0">
          {formP > 0.7 ? "RETURN LOGGED" : "SUBMITTING REQUEST..."}
        </text>
      </g>
    </g>
  );
}
