export function DecisionBadge({ decision }: { decision: string }) {
  const normalized = decision.toUpperCase().replace(/_/g, "-");

  const styles: Record<string, string> = {
    "AUTO-APPROVE":
      "bg-[#32E6A1]/15 text-[#32E6A1] border border-[#32E6A1]/45 shadow-[0_0_12px_rgba(50,230,161,0.16)]",
    INSPECT:
      "bg-[#FFB547]/15 text-[#FFB547] border border-[#FFB547]/45 shadow-[0_0_12px_rgba(255,181,71,0.16)]",
    ESCALATE:
      "bg-[#FF426D]/15 text-[#FF426D] border border-[#FF426D]/45 shadow-[0_0_12px_rgba(255,66,109,0.2)]",
  };

  const cls =
    styles[normalized] ||
    "bg-[#2675FF]/15 text-[#EDE7FF] border border-[#2675FF]/40";

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded font-mono text-[11px] font-semibold tracking-wider uppercase whitespace-nowrap ${cls}`}
    >
      {normalized}
    </span>
  );
}
