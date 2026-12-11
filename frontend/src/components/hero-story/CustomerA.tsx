"use client";

import { CharacterRig, type CharacterExpression, type CharacterPose, type CharacterStyle } from "./CharacterRig";
import type { CharacterActionState } from "./SceneTimeline";

const CUSTOMER_A_STYLE: CharacterStyle = {
  skin: "#E8C6A8",
  hair: "#202724",
  hairStyle: "bob",
  jacket: "#87968A", // Muted Sage jacket
  innerShirt: "#F8F6F0", // Warm Ivory tee
  trousers: "#3A3028", // Espresso Brown trousers
  shoes: "#202724",
  accent: "#D9B061", // Subtle Champagne Gold zip
};

export interface CustomerActorProps {
  x?: number;
  y?: number;
  scale?: number;
  facing?: 1 | -1;
  state?: CharacterActionState;
  actionPhase?: number;
  expression?: CharacterExpression;
  sitting?: boolean;
  blink?: boolean;
  poseOverride?: Partial<CharacterPose>;
  badge?: string;
}

export function CustomerA(props: CustomerActorProps) {
  return <CharacterRig {...props} style={CUSTOMER_A_STYLE} />;
}
