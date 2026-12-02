"use client";

import { CheckCircle2, Eye, ShieldAlert } from "lucide-react";

export function DecisionBadge({ decision }: { decision: string }) {
  if (decision === "AUTO-APPROVE") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#25845A]/30 bg-[#25845A]/10 px-2.5 py-1 text-xs font-semibold text-[#25845A]">
        <CheckCircle2 className="h-3.5 w-3.5" />
        AUTO-APPROVE
      </span>
    );
  }
  if (decision === "ESCALATE") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#C65353]/30 bg-[#C65353]/10 px-2.5 py-1 text-xs font-semibold text-[#C65353]">
        <ShieldAlert className="h-3.5 w-3.5" />
        ESCALATE
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#C58A32]/30 bg-[#C58A32]/10 px-2.5 py-1 text-xs font-semibold text-[#C58A32]">
      <Eye className="h-3.5 w-3.5" />
      INSPECT
    </span>
  );
}
