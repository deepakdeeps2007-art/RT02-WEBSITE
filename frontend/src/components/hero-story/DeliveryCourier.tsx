"use client";

import { CharacterRig, type CharacterStyle } from "./CharacterRig";
import type { CustomerActorProps } from "./CustomerA";

const COURIER_STYLE: CharacterStyle = {
  skin: "#E4BC99",
  hair: "#202724",
  hairStyle: "cap",
  jacket: "#3A3028", // Espresso Brown uniform
  innerShirt: "#D9B061", // Champagne Gold collar
  trousers: "#202724",
  shoes: "#202724",
  accent: "#D9B061",
};

export function DeliveryCourier(props: CustomerActorProps) {
  return <CharacterRig {...props} style={COURIER_STYLE} />;
}
