"use client";

import { CharacterRig, type CharacterStyle } from "./CharacterRig";
import { easeInOut, easeOut, lerp, seg } from "./SceneTimeline";

interface SceneProps {
  p: number; // 0..1
}

const PACKER_STYLE: CharacterStyle = {
  skin: "#E4BC99",
  hair: "#202724",
  hairStyle: "short",
  jacket: "#F8F6F0",
  innerShirt: "#87968A",
  trousers: "#202724",
  shoes: "#3A3028",
  accent: "#B88A44",
};

export function WarehouseEnvironment({ p }: SceneProps) {
  const garmentEnter = easeOut(seg(p, 0, 0.25));
  const foldP = easeInOut(seg(p, 0.22, 0.45));
  const dropP = easeInOut(seg(p, 0.42, 0.58));
  const sealP = easeOut(seg(p, 0.56, 0.72));
  const labelP = easeOut(seg(p, 0.68, 0.8));
  const conveyP = easeInOut(seg(p, 0.75, 1.0));

  const parcelX = lerp(218, 405, conveyP);
  const parcelY = 152;
  const rollerOffset = (p * 180) % 28;

  // Garment transitions from unfolded hanger look -> folded rectangle -> drops into box
  const garmentX = lerp(110, 232, garmentEnter);
  const garmentY = lerp(112, 160, dropP);
  const garmentScaleY = lerp(1, 0.42, foldP);
  const garmentOpacity = 1 - seg(dropP, 0.75, 1.0);

  return (
    <g>
      {/* Warehouse Architectural Backdrop */}
      <rect x="24" y="24" width="472" height="232" rx="14" fill="#F8F6F0" stroke="#E5E0D5" strokeWidth="1.2" />
      <rect x="44" y="38" width="120" height="58" rx="6" fill="#F1F6F4" stroke="#E5E0D5" />
      <text x="104" y="62" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#69716D">
        FULFILLMENT BAY 04
      </text>
      <text x="104" y="76" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#B88A44">
        PACKING &amp; QA
      </text>

      {/* Conveyor Belt & Moving Rollers */}
      <rect x="180" y="182" width="290" height="16" rx="8" fill="#202724" />
      <rect x="184" y="185" width="282" height="10" rx="5" fill="#3A3028" />
      {Array.from({ length: 10 }).map((_, i) => {
        const rx = 194 + ((i * 28 + rollerOffset) % 268);
        return <circle key={i} cx={rx} cy="190" r="3" fill="#D9B061" fillOpacity="0.85" />;
      })}
      <line x1="210" y1="198" x2="210" y2="216" stroke="#202724" strokeWidth="4" />
      <line x1="436" y1="198" x2="436" y2="216" stroke="#202724" strokeWidth="4" />
      <line x1="40" y1="216" x2="480" y2="216" stroke="#E5E0D5" strokeWidth="1.5" />

      {/* Packing Specialist */}
      <CharacterRig
        x={148}
        y={144}
        scale={0.96}
        state={p < 0.72 ? "FOLDING_PRODUCT" : "IDLE"}
        actionPhase={(p * 2.5) % 1}
        expression="focused"
        style={PACKER_STYLE}
        badge="DISPATCH"
      />

      {/* Garment being folded & packed */}
      {garmentOpacity > 0.02 && (
        <g
          transform={`translate(${garmentX}, ${garmentY}) scale(1, ${garmentScaleY})`}
          opacity={garmentOpacity}
        >
          <path
            d="M-16 -12 L0 -16 L16 -12 L22 2 L14 6 L11 -3 L11 22 L-11 22 L-11 -3 L-14 6 L-22 2 Z"
            fill="#87968A"
            stroke="#202724"
            strokeWidth="1.3"
          />
        </g>
      )}

      {/* Parcel Box on Conveyor */}
      <g transform={`translate(${parcelX}, ${parcelY})`}>
        {/* Soft shadow */}
        <ellipse cx="26" cy="31" rx="26" ry="4" fill="#202724" fillOpacity="0.14" />
        {/* Box Body */}
        <rect x="0" y="0" width="52" height="30" rx="3" fill="#E5E0D5" stroke="#3A3028" strokeWidth="1.4" />
        {/* Open Flaps -> Close smoothly */}
        <line
          x1="0"
          y1="0"
          x2={lerp(-10, 26, sealP)}
          y2={lerp(-10, 0, sealP)}
          stroke="#3A3028"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="52"
          y1="0"
          x2={lerp(62, 26, sealP)}
          y2={lerp(-10, 0, sealP)}
          stroke="#3A3028"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Champagne Gold Packing Tape */}
        {sealP > 0.5 && (
          <rect
            x="4"
            y="-1.5"
            width={lerp(0, 44, seg(sealP, 0.5, 1))}
            height="4"
            rx="1"
            fill="#D9B061"
          />
        )}
        {/* Shipping Label */}
        {labelP > 0.05 && (
          <g transform={`scale(${lerp(0.8, 1, labelP)})`} opacity={labelP}>
            <rect x="8" y="8" width="28" height="14" rx="2" fill="#FFFFFF" stroke="#B88A44" strokeWidth="0.9" />
            <line x1="11" y1="12" x2="32" y2="12" stroke="#202724" strokeWidth="1.4" />
            <line x1="11" y1="16" x2="26" y2="16" stroke="#69716D" strokeWidth="1.1" />
          </g>
        )}
      </g>

      {/* Dispatch Status Pill */}
      <g transform="translate(310, 44)">
        <rect x="0" y="0" width="152" height="28" rx="8" fill="#FFFFFF" stroke="#E5E0D5" />
        <circle cx="15" cy="14" r="4" fill={conveyP > 0.1 ? "#278768" : "#D9B061"} />
        <text x="26" y="17" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#202724">
          {conveyP > 0.2 ? "DISPATCHED TO COURIER" : sealP > 0.5 ? "SEALED & LABELED" : "FOLDING GARMENT"}
        </text>
      </g>
    </g>
  );
}
