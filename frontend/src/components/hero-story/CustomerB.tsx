"use client";

import { CharacterRig, type CharacterStyle } from "./CharacterRig";
import type { CustomerActorProps } from "./CustomerA";

const CUSTOMER_B_STYLE: CharacterStyle = {
  skin: "#DFB895",
  hair: "#3A3028",
  hairStyle: "short",
  jacket: "#B4A58F", // Soft Taupe coat
  innerShirt: "#F8F6F0",
  trousers: "#202724", // Deep Charcoal trousers
  shoes: "#3A3028",
  accent: "#B88A44", // Antique Brass lapel
};

export function CustomerB(props: CustomerActorProps) {
  return <CharacterRig {...props} style={CUSTOMER_B_STYLE} />;
}
