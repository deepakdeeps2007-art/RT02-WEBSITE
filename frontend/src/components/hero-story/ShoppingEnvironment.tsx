"use client";

import { CustomerA } from "./CustomerA";
import { easeOut, easeOutSoftSpring, lerp, seg } from "./SceneTimeline";

interface SceneProps {
  p: number; // 0..1
}

export function ShoppingEnvironment({ p }: SceneProps) {
  // Choreography phases
  const enterP = easeOut(seg(p, 0, 0.22));
  const browseP = seg(p, 0.2, 0.55);
  const selectSizeP = easeOut(seg(p, 0.42, 0.58));
  const addCartP = easeOutSoftSpring(seg(p, 0.58, 0.74));
  const confirmP = easeOut(seg(p, 0.74, 0.94));

  const charX = lerp(96, 138, enterP);
  const blink = p > 0.48 && p < 0.53;
  const tapPulse = Math.sin(browseP * Math.PI * 3) * 0.5 + 0.5;
  const cardSlideX = lerp(34, 0, easeOut(seg(p, 0.12, 0.35)));
  const cardSlideOpacity = easeOut(seg(p, 0.12, 0.32));

  return (
    <g>
      {/* Parallax Background Room */}
      <rect x="24" y="24" width="472" height="232" rx="14" fill="#F8F6F0" stroke="#E5E0D5" strokeWidth="1.2" />
      {/* Subtle architectural window light */}
      <polygon points="48,24 140,24 195,212 80,212" fill="#FFFFFF" fillOpacity="0.45" />
      <line x1="40" y1="212" x2="480" y2="212" stroke="#E5E0D5" strokeWidth="1.5" />

      {/* Minimalist Desk & Chair */}
      <rect x="92" y="182" width="128" height="7" rx="3" fill="#B4A58F" />
      <line x1="106" y1="189" x2="106" y2="212" stroke="#3A3028" strokeWidth="4" strokeLinecap="round" />
      <line x1="204" y1="189" x2="204" y2="212" stroke="#3A3028" strokeWidth="4" strokeLinecap="round" />
      <path d="M108 158 L108 190 L132 190" fill="none" stroke="#3A3028" strokeWidth="4.5" strokeLinecap="round" />

      {/* Customer A seated, browsing smartphone */}
      <CustomerA
        x={charX}
        y={144}
        scale={0.98}
        sitting
        state={p > 0.2 ? "SUBMITTING_REQUEST" : "LOOKING"}
        actionPhase={browseP}
        expression={confirmP > 0.3 ? "pleased" : "focused"}
        blink={blink}
        poseOverride={{
          frontShoulderDeg: -44 - tapPulse * 10,
          frontElbowDeg: -66 + tapPulse * 8,
          headTiltDeg: lerp(4, 10, browseP),
          eyeOffsetX: 2.2,
          eyeOffsetY: 1.8,
        }}
      />

      {/* Smartphone in Customer's hand */}
      <g transform={`translate(${charX + 26}, 148) rotate(-14)`}>
        <rect x="0" y="0" width="16" height="26" rx="3" fill="#202724" stroke="#D9B061" strokeWidth="1.1" />
        <rect x="2" y="3" width="12" height="19" rx="1.5" fill="#F1F6F4" />
        <rect x="4" y="6" width="8" height="7" rx="1" fill="#87968A" />
        <circle cx="8" cy="18" r={addCartP > 0.2 ? 2.5 : 1.5} fill="#D9B061" />
      </g>

      {/* Floating 2.5D Storefront UI Card */}
      <g transform={`translate(${242 + cardSlideX}, 50)`} opacity={cardSlideOpacity}>
        <rect x="0" y="0" width="214" height="148" rx="12" fill="#FFFFFF" stroke="#E5E0D5" strokeWidth="1.4" />
        {/* Top bar */}
        <rect x="0" y="0" width="214" height="24" rx="12" fill="#F8F6F0" />
        <text x="14" y="15.5" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill="#202724">
          SAFFRON RETAIL // APP
        </text>
        {/* Cart pill with animated count */}
        <g transform={`translate(166, 5) scale(${1 + (addCartP > 0.1 && addCartP < 0.8 ? 0.12 : 0)})`}>
          <rect x="0" y="0" width="36" height="14" rx="7" fill={addCartP > 0.3 ? "#D9B061" : "#E5E0D5"} />
          <text x="18" y="10" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#202724">
            {addCartP > 0.35 ? "BAG 1" : "BAG 0"}
          </text>
        </g>

        {/* Product Garment Preview */}
        <rect x="14" y="34" width="68" height="78" rx="8" fill="#F1F6F4" stroke="#E5E0D5" />
        <path
          d="M34 48 L48 44 L62 48 L68 64 L60 68 L57 58 L57 96 L39 96 L39 58 L36 68 L28 64 Z"
          fill="#87968A"
          stroke="#202724"
          strokeWidth="1.2"
        />

        {/* Product Details & Size Selector */}
        <text x="92" y="46" fontSize="10" fontWeight="600" fill="#202724">
          Tailored Sage Coat
        </text>
        <text x="92" y="60" fontSize="8.5" fontFamily="monospace" fill="#69716D">
          Select Size:
        </text>
        {["S", "M", "L"].map((sz, i) => {
          const isM = sz === "M" && selectSizeP > 0.3;
          return (
            <g key={sz} transform={`translate(${92 + i * 26}, 67)`}>
              <rect
                x="0"
                y="0"
                width="21"
                height="18"
                rx="4"
                fill={isM ? "#202724" : "#F8F6F0"}
                stroke={isM ? "#D9B061" : "#E5E0D5"}
                strokeWidth="1.2"
              />
              <text
                x="10.5"
                y="12"
                textAnchor="middle"
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="700"
                fill={isM ? "#D9B061" : "#202724"}
              >
                {sz}
              </text>
            </g>
          );
        })}

        {/* Add to Cart Button */}
        <g transform={`translate(92, 93) scale(${1 - Math.sin(addCartP * Math.PI) * 0.04})`}>
          <rect
            x="0"
            y="0"
            width="108"
            height="20"
            rx="5"
            fill={confirmP > 0.25 ? "#278768" : "#202724"}
          />
          <text x="54" y="13" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#F8F6F0">
            {confirmP > 0.25 ? "ORDER CONFIRMED" : "ADD TO CART"}
          </text>
        </g>

        {/* Bottom Order Confirmation Banner */}
        <g opacity={confirmP}>
          <rect x="14" y="120" width="186" height="20" rx="5" fill="#F8F6F0" stroke="#D9B061" strokeWidth="1" />
          <circle cx="25" cy="130" r="4" fill="#278768" />
          <text x="35" y="133" fontSize="8" fontFamily="monospace" fontWeight="600" fill="#202724">
            DISPATCH QUEUED · ID #RT-8421
          </text>
        </g>
      </g>

      {/* Gold motion trail from phone to cart */}
      {addCartP > 0.05 && confirmP < 0.9 && (
        <path
          d="M174 148 Q 218 96 258 102"
          fill="none"
          stroke="#D9B061"
          strokeWidth="1.6"
          strokeDasharray="4 4"
          strokeOpacity={1 - confirmP * 0.7}
        />
      )}
    </g>
  );
}
