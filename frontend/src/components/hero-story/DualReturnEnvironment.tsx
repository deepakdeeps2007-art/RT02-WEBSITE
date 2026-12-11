"use client";

import { CustomerA } from "./CustomerA";
import { CustomerB } from "./CustomerB";
import { easeInOut, easeOut, lerp, seg } from "./SceneTimeline";

interface SceneProps {
  p: number; // 0..1
}

export function DualReturnEnvironment({ p }: SceneProps) {
  const enterP = easeOut(seg(p, 0, 0.35));
  const flowP = easeInOut(seg(p, 0.3, 0.95));

  const leftParcelX = lerp(92, 224, flowP);
  const rightParcelX = lerp(388, 268, flowP);

  return (
    <g>
      {/* Split-screen stage */}
      <rect x="24" y="24" width="472" height="232" rx="14" fill="#F8F6F0" stroke="#E5E0D5" strokeWidth="1.2" />
      <line x1="260" y1="34" x2="260" y2="246" stroke="#D9B061" strokeWidth="1.2" strokeDasharray="4 4" />

      {/* Left: Customer A Genuine Grievance */}
      <g opacity={enterP}>
        <rect x="36" y="36" width="212" height="58" rx="8" fill="#FFFFFF" stroke="#278768" strokeWidth="1.2" />
        <text x="48" y="53" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#278768">
          REQUEST A // GENUINE GRIEVANCE
        </text>
        <text x="48" y="67" fontSize="8" fill="#202724">
          Structured: 24m tenure · 4% return rate
        </text>
        <text x="48" y="80" fontSize="7.5" fontFamily="monospace" fill="#69716D">
          Text: &quot;Size M sleeve short&quot;
        </text>
        <CustomerA x={74} y={146} scale={0.78} state="IDLE" expression="concerned" />
      </g>

      {/* Right: Customer B Potential Policy Misuse */}
      <g opacity={enterP}>
        <rect x="272" y="36" width="212" height="58" rx="8" fill="#FFFFFF" stroke="#C18A35" strokeWidth="1.2" />
        <text x="284" y="53" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#C18A35">
          REQUEST B // POLICY SIGNAL
        </text>
        <text x="284" y="67" fontSize="8" fill="#202724">
          Structured: High-value · 42% return rate
        </text>
        <text x="284" y="80" fontSize="7.5" fontFamily="monospace" fill="#69716D">
          Text: &quot;Unused, tags intact&quot;
        </text>
        <CustomerB x={446} y={146} scale={0.78} facing={-1} state="IDLE" expression="neutral" />
      </g>

      {/* Gold Data Flow Pathways into Central Intake */}
      <path d="M126 172 Q192 172 246 172" fill="none" stroke="#D9B061" strokeWidth="2" strokeDasharray="5 4" />
      <path d="M394 172 Q328 172 274 172" fill="none" stroke="#D9B061" strokeWidth="2" strokeDasharray="5 4" />

      {/* Travelling Parcels */}
      <g transform={`translate(${leftParcelX}, 158)`}>
        <rect x="0" y="0" width="28" height="20" rx="2.5" fill="#E5E0D5" stroke="#278768" strokeWidth="1.4" />
        <rect x="0" y="8" width="28" height="3" fill="#D9B061" />
      </g>
      <g transform={`translate(${rightParcelX}, 158)`}>
        <rect x="0" y="0" width="28" height="20" rx="2.5" fill="#E5E0D5" stroke="#C18A35" strokeWidth="1.4" />
        <rect x="0" y="8" width="28" height="3" fill="#D9B061" />
      </g>

      {/* Central RETURNIQ Intake Node */}
      <g transform="translate(260, 172)">
        <circle cx="0" cy="0" r={22 + Math.sin(p * Math.PI * 4) * 2} fill="#202724" stroke="#D9B061" strokeWidth="2" />
        <text x="0" y="-2" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fontWeight="700" fill="#D9B061">
          RETURN
        </text>
        <text x="0" y="8" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fontWeight="700" fill="#F8F6F0">
          IQ
        </text>
      </g>

      {/* Input Taxonomy Bar */}
      <rect x="76" y="216" width="368" height="26" rx="7" fill="#FFFFFF" stroke="#E5E0D5" />
      <text x="260" y="232" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="600" fill="#202724">
        STRUCTURED DATA (History · Order · Product · Delivery)  +  MULTILINGUAL TEXT INPUT
      </text>
    </g>
  );
}
