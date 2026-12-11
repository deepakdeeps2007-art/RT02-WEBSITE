export function DecisionBadge({ decision }: { decision: string }) {
  const normalized = decision.toUpperCase().replace(/_/g, "-");

  const styles: Record<string, string> = {
    "AUTO-APPROVE":
      "bg-[#278768]/10 text-[#278768] border border-[#278768]/35",
    INSPECT:
      "bg-[#C18A35]/10 text-[#C18A35] border border-[#C18A35]/35",
    ESCALATE:
      "bg-[#C34D4D]/10 text-[#C34D4D] border border-[#C34D4D]/35",
  };

  const cls =
    styles[normalized] ||
    "bg-[#E8EDE9] text-[#252725] border border-[#D9B061]/40";

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded font-mono text-[11px] font-semibold tracking-wider uppercase whitespace-nowrap ${cls}`}
    >
      {normalized}
    </span>
  );
}
