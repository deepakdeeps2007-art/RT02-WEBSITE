"use client";

import { easeOut, easeOutSoftSpring, seg } from "./SceneTimeline";

interface SceneProps {
  p: number; // 0..1
}

export function DecisionOutputEnvironment({ p }: SceneProps) {
  const intakeP = easeOut(seg(p, 0, 0.3));
  const c1 = easeOutSoftSpring(seg(p, 0.28, 0.5));
  const c2 = easeOutSoftSpring(seg(p, 0.44, 0.66));
  const c3 = easeOutSoftSpring(seg(p, 0.6, 0.82));
  const brandP = easeOut(seg(p, 0.78, 0.96));

  const decisions = [
    {
      label: "AUTO-APPROVE",
      desc: "Low calibrated risk · Protect genuine shopper",
      color: "#278768",
      progress: c1,
      x: 42,
    },
    {
      label: "INSPECT",
      desc: "Mixed evidence · Targeted verification",
      color: "#C18A35",
      progress: c2,
      x: 192,
    },
    {
      label: "ESCALATE",
      desc: "High-risk pattern · Specialist review",
      color: "#C34D4D",
      progress: c3,
      x: 342,
    },
  ];

  return (
    <g>
      {/* Luxury Deep Charcoal Intelligence Stage */}
      <rect x="24" y="24" width="472" height="232" rx="14" fill="#202724" stroke="#D9B061" strokeWidth="1.2" />

      {/* Top Processing Pipeline */}
      <g opacity={intakeP}>
        <rect x="44" y="40" width="128" height="38" rx="7" fill="#2A322F" stroke="#B88A44" strokeWidth="1" />
        <text x="108" y="56" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fontWeight="700" fill="#F4D9A0">
          STRUCTURED SIGNALS
        </text>
        <text x="108" y="69" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#E5E0D5">
          Order · Tenure · Rate
        </text>

        <rect x="196" y="40" width="128" height="38" rx="7" fill="#2A322F" stroke="#D9B061" strokeWidth="1.2" />
        <text x="260" y="56" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fontWeight="700" fill="#D9B061">
          PLATT CALIBRATION
        </text>
        <text x="260" y="69" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#F8F6F0">
          10:1 Cost-Sensitive Policy
        </text>

        <rect x="348" y="40" width="128" height="38" rx="7" fill="#2A322F" stroke="#B88A44" strokeWidth="1" />
        <text x="412" y="56" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fontWeight="700" fill="#F4D9A0">
          MULTILINGUAL NLP
        </text>
        <text x="412" y="69" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#E5E0D5">
          EN · Hinglish · Hindi
        </text>
      </g>

      {/* Gold Evidence Pathways down to 3 Operational Outcomes */}
      <path d="M260 78 L260 100" stroke="#D9B061" strokeWidth="1.6" />
      <path d="M110 100 L410 100" stroke="#D9B061" strokeWidth="1.3" strokeOpacity="0.85" />
      <path d="M110 100 L110 116" stroke="#278768" strokeWidth="1.6" />
      <path d="M260 100 L260 116" stroke="#C18A35" strokeWidth="1.6" />
      <path d="M410 100 L410 116" stroke="#C34D4D" strokeWidth="1.6" />

      {/* Three Possible Operational Outcomes (staggered reveal) */}
      {decisions.map((d) => (
        <g
          key={d.label}
          transform={`translate(${d.x}, ${118 + (1 - d.progress) * 14})`}
          opacity={d.progress}
        >
          <rect x="0" y="0" width="136" height="72" rx="9" fill="#F8F6F0" stroke={d.color} strokeWidth="1.6" />
          <rect x="10" y="10" width="116" height="20" rx="5" fill={d.color} />
          <text x="68" y="23" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill="#FFFFFF">
            {d.label}
          </text>
          <text x="68" y="46" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#202724">
            {d.desc.split("·")[0].trim()}
          </text>
          <text x="68" y="59" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#69716D">
            {d.desc.split("·")[1].trim()}
          </text>
        </g>
      ))}

      {/* Closing Brand Lockup */}
      <g opacity={brandP}>
        <rect x="94" y="206" width="332" height="32" rx="8" fill="#171C1A" stroke="#D9B061" strokeWidth="1.2" />
        <text x="260" y="225.5" textAnchor="middle" fontSize="9.5" fontFamily="serif" fontWeight="700" letterSpacing="1.5" fill="#F8F6F0">
          RETURNIQ  ·  INTELLIGENCE BEHIND EVERY RETURN
        </text>
      </g>
    </g>
  );
}
