"use client";

import { CustomerA } from "./CustomerA";
import { DeliveryCourier } from "./DeliveryCourier";
import { easeInOut, easeOut, lerp, seg } from "./SceneTimeline";

interface SceneProps {
  p: number; // 0..1
}

export function DoorDeliveryEnvironment({ p }: SceneProps) {
  // 0.00-0.28: Courier walks up carrying parcel
  // 0.28-0.44: Courier stops, raises arm, knocks & doorbell rings
  // 0.44-0.62: Customer approaches inside, door rotates open from hinge
  // 0.62-0.80: Coordinated parcel handover (Courier -> Customer A)
  // 0.80-1.00: Customer steps back inside with parcel, Courier turns and walks away

  const walkInP = easeOut(seg(p, 0, 0.28));
  const knockP = seg(p, 0.28, 0.44);
  const doorOpenP = easeInOut(seg(p, 0.44, 0.62));
  const handoverP = easeInOut(seg(p, 0.62, 0.8));
  const exitP = easeInOut(seg(p, 0.8, 1.0));

  const courierX = p < 0.8 ? lerp(64, 212, walkInP) : lerp(212, 54, exitP);
  const courierFacing: 1 | -1 = p >= 0.82 ? -1 : 1;
  const courierState =
    p < 0.25
      ? "WALKING"
      : p < 0.28
      ? "STOPPING"
      : p < 0.44
      ? "KNOCKING"
      : p < 0.62
      ? "HOLDING_PACKAGE"
      : p < 0.8
      ? "HANDING_OVER_PACKAGE"
      : p < 0.83
      ? "TURNING"
      : "EXITING_SCENE";

  const customerX = p < 0.62 ? lerp(368, 304, easeOut(seg(p, 0.42, 0.62))) : lerp(304, 342, exitP);
  const customerState =
    p < 0.42
      ? "IDLE"
      : p < 0.56
      ? "OPENING_DOOR"
      : p < 0.72
      ? "REACHING"
      : "HOLDING_PACKAGE";

  // Door hinge geometry: hinged at x=254, width=54, swings inward/open cleanly
  const doorAngleRad = doorOpenP * 1.18; // ~68 degrees
  const doorProjW = Math.max(8, Math.cos(doorAngleRad) * 54);
  const doorPerspectiveSkew = Math.sin(doorAngleRad) * 10;

  // Coordinated Parcel Handover Position: attached to Courier hand -> interpolates to Customer hand
  const courierHandX = courierX + 20;
  const courierHandY = 148;
  const customerHandX = customerX - 24;
  const customerHandY = 146;

  const parcelX = p < 0.62 ? courierHandX : lerp(courierHandX, customerHandX, handoverP);
  const parcelY = p < 0.62 ? courierHandY : lerp(courierHandY, customerHandY, handoverP) - Math.sin(handoverP * Math.PI) * 5;

  const knockActive = knockP > 0.05 && knockP < 0.95;
  const knockRing = Math.sin(knockP * Math.PI * 3);

  return (
    <g>
      {/* 2.5D Outdoor / Home Split Stage */}
      <rect x="24" y="24" width="472" height="232" rx="14" fill="#F8F6F0" stroke="#E5E0D5" strokeWidth="1.2" />
      {/* Interior Warm Room behind Door */}
      <rect x="252" y="42" width="222" height="172" rx="6" fill="#F1F6F4" />
      {/* Exterior Porch Step */}
      <rect x="34" y="210" width="220" height="8" rx="2" fill="#E5E0D5" />
      <line x1="34" y1="212" x2="478" y2="212" stroke="#B4A58F" strokeWidth="1.4" />

      {/* House Architectural Wall & Doorway */}
      <rect x="244" y="42" width="12" height="170" fill="#3A3028" />
      <rect x="244" y="42" width="70" height="10" fill="#3A3028" />
      <rect x="306" y="42" width="10" height="170" fill="#3A3028" />

      {/* Doorbell on frame */}
      <rect x="236" y="114" width="7" height="13" rx="2" fill="#202724" stroke="#D9B061" strokeWidth="0.9" />
      <circle cx="239.5" cy="120.5" r="2" fill={knockActive ? "#D9B061" : "#F8F6F0"} />
      {knockActive && (
        <circle
          cx="239.5"
          cy="120.5"
          r={6 + Math.abs(knockRing) * 8}
          fill="none"
          stroke="#D9B061"
          strokeWidth="1.3"
          strokeOpacity={0.75 - Math.abs(knockRing) * 0.5}
        />
      )}

      {/* Customer A approaching & receiving inside */}
      <CustomerA
        x={customerX}
        y={144}
        scale={0.96}
        facing={-1}
        state={customerState}
        actionPhase={p < 0.72 ? doorOpenP : handoverP}
        expression="welcoming"
        badge="CUSTOMER A"
      />

      {/* Animated Hinged Door (rotates from left hinge x=254) */}
      <g>
        {/* Floor swing shadow */}
        <polygon
          points={`254,212 ${254 + doorProjW},${212 - doorPerspectiveSkew} ${254 + doorProjW},215 254,215`}
          fill="#202724"
          fillOpacity="0.12"
        />
        {/* Door leaf */}
        <polygon
          points={`254,52 ${254 + doorProjW},${52 - doorPerspectiveSkew * 0.6} ${254 + doorProjW},${212 - doorPerspectiveSkew} 254,212`}
          fill="#FFFFFF"
          stroke="#202724"
          strokeWidth="1.6"
        />
        {/* Brass Hinge Pins */}
        <rect x="252.5" y="72" width="3" height="8" rx="1" fill="#D9B061" />
        <rect x="252.5" y="176" width="3" height="8" rx="1" fill="#D9B061" />
        {/* Brass Door Handle */}
        <circle
          cx={254 + doorProjW * 0.82}
          cy={138 - doorPerspectiveSkew * 0.82}
          r="2.6"
          fill="#D9B061"
          stroke="#202724"
          strokeWidth="0.9"
        />
      </g>

      {/* Knock Impact Ripples on Door */}
      {knockActive && (
        <g transform="translate(248, 122)">
          <path d="M-8 -8 Q-14 0 -8 8" fill="none" stroke="#B88A44" strokeWidth="1.5" strokeOpacity={Math.abs(knockRing)} />
          <path d="M-13 -12 Q-20 0 -13 12" fill="none" stroke="#D9B061" strokeWidth="1.2" strokeOpacity={Math.abs(knockRing) * 0.7} />
        </g>
      )}

      {/* Delivery Courier */}
      <DeliveryCourier
        x={courierX}
        y={144}
        scale={0.96}
        facing={courierFacing}
        state={courierState}
        actionPhase={p < 0.28 ? (walkInP * 3) % 1 : p < 0.44 ? knockP : p >= 0.82 ? (exitP * 3) % 1 : handoverP}
        expression="pleased"
        badge="COURIER"
      />

      {/* Synchronized Parcel (never floats unnaturally) */}
      <g transform={`translate(${parcelX - 13}, ${parcelY - 10})`}>
        <rect x="0" y="0" width="28" height="20" rx="2.5" fill="#E5E0D5" stroke="#3A3028" strokeWidth="1.3" />
        <rect x="0" y="8" width="28" height="3.5" fill="#D9B061" />
        <rect x="4" y="3" width="12" height="5" rx="1" fill="#FFFFFF" />
      </g>
    </g>
  );
}
