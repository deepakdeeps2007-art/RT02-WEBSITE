"use client";

import { CheckCircle2, Eye, ShieldAlert } from "lucide-react";

export function DecisionBadge({ decision }: { decision: string }) {
  const norm = decision.toUpperCase();
  if (norm === "AUTO-APPROVE" || norm === "AUTO_APPROVE") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#20C997]/40 bg-[#20C997]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#20C997]">
        <CheckCircle2 className="h-3.5 w-3.5" />
        AUTO-APPROVE
      </span>
    );
  }
  if (norm === "ESCALATE") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#F05268]/40 bg-[#F05268]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F05268]">
        <ShieldAlert className="h-3.5 w-3.5" />
        ESCALATE
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#F5B942]/40 bg-[#F5B942]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F5B942]">
      <Eye className="h-3.5 w-3.5" />
      INSPECT
    </span>
  );
}
