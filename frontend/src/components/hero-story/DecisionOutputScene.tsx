"use client";

export function DecisionOutputScene({ p }: { p: number }) {
  const reveal = Math.min(1, p * 1.4);

  const cards = [
    { x: 65, title: "AUTO-APPROVE", desc: "Frictionless genuine return", color: "#278768" },
    { x: 235, title: "INSPECT", desc: "Targeted human verification", color: "#C18A35" },
    { x: 405, title: "ESCALATE", desc: "Specialist review (10:1 guard)", color: "#C34D4D" },
  ];

  return (
    <g>
      {/* Top RETURNIQ Brand */}
      <g transform="translate(320, 68)" opacity={reveal}>
        <text x="0" y="0" textAnchor="middle" fill="#202724" fontSize="20" fontFamily="Georgia, serif" fontWeight="700" letterSpacing="3">
          RETURNIQ
        </text>
        <text x="0" y="18" textAnchor="middle" fill="#B88A44" fontSize="9" fontFamily="monospace" letterSpacing="2">
          INTELLIGENCE BEHIND EVERY RETURN.
        </text>
      </g>

      {/* Three Decision Cards */}
      {cards.map((c, idx) => {
        const cardOpacity = Math.max(0, Math.min(1, (p - idx * 0.14) * 2.5));
        const yOffset = (1 - cardOpacity) * 14;
        return (
          <g key={c.title} transform={`translate(${c.x}, ${112 + yOffset})`} opacity={cardOpacity}>
            <rect x="0" y="0" width="170" height="106" rx="10" fill="#FFFFFF" stroke="#E5E0D5" strokeWidth="1.8" />
            <rect x="0" y="0" width="170" height="4" rx="2" fill={c.color} />
            <text x="16" y="34" fill={c.color} fontSize="11" fontFamily="monospace" fontWeight="700">
              {c.title}
            </text>
            <text x="16" y="54" fill="#20211F" fontSize="9.5" fontWeight="500">
              {c.desc}
            </text>
            <text x="16" y="84" fill="#69716D" fontSize="8" fontFamily="monospace">
              Evidence-calibrated routing
            </text>
          </g>
        );
      })}

      {/* Responsible AI Note */}
      <text x="320" y="246" textAnchor="middle" fill="#69716D" fontSize="8.5" fontFamily="monospace">
        Final routing depends on calibrated P(abusive) &amp; 10:1 asymmetric cost policy
      </text>
    </g>
  );
}
