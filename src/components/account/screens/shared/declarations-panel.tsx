"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { RegistrationGroupLabel } from "../registration-shared";

export interface DeclarationChecklistItem {
  id: string;
  text: string;
}

/**
 * Unified 5-point Declarations panel for Partner and University registration portals.
 * Keeps full compatibility with the existing boolean `declaration` flag while surfacing
 * explicit attestations for accuracy, authenticity, authorization, verification consent & terms.
 */
export function DeclarationsPanel({
  accent = "cyan",
  items,
  accepted,
  onChangeAccepted,
  error,
  masterLabel,
}: {
  accent?: "cyan" | "violet";
  items: DeclarationChecklistItem[];
  accepted: boolean;
  onChangeAccepted: (accepted: boolean) => void;
  error?: string | null;
  masterLabel?: string;
}) {
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const item of items) initial[item.id] = accepted;
    return initial;
  });

  const isAllChecked = accepted || items.every((i) => checkedMap[i.id]);

  const handleToggleOne = (id: string, checked: boolean) => {
    const nextMap: Record<string, boolean> = {};
    for (const item of items) {
      nextMap[item.id] = item.id === id ? checked : accepted || Boolean(checkedMap[item.id]);
    }
    setCheckedMap(nextMap);
    const allNowChecked = items.every((i) => nextMap[i.id]);
    onChangeAccepted(allNowChecked);
  };

  const handleToggleMaster = (checked: boolean) => {
    const nextMap: Record<string, boolean> = {};
    for (const item of items) nextMap[item.id] = checked;
    setCheckedMap(nextMap);
    onChangeAccepted(checked);
  };

  const dotClass = accent === "violet" ? "bg-violet-500" : "bg-cyan-500";
  const checkboxCls =
    accent === "violet"
      ? "data-[state=checked]:border-violet-600 data-[state=checked]:bg-violet-600"
      : "data-[state=checked]:border-cyan-600 data-[state=checked]:bg-cyan-600";

  return (
    <div className="space-y-4 border-t border-border/60 pt-5 dark:border-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <RegistrationGroupLabel dotClass={dotClass}>Declarations &amp; Verification Consent *</RegistrationGroupLabel>
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> All confirmations required
        </span>
      </div>

      <div className="space-y-2 rounded-2xl border border-border/70 bg-muted/15 p-3.5 dark:border-white/10 dark:bg-slate-900/35">
        {items.map((item) => {
          const itemChecked = accepted || Boolean(checkedMap[item.id]);
          return (
            <label
              key={item.id}
              className={cn(
                "flex cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2.5 text-xs transition-colors",
                itemChecked
                  ? "border-emerald-500/40 bg-emerald-500/5 text-foreground dark:text-white"
                  : "border-border/60 bg-background/70 text-muted-foreground hover:border-border dark:border-white/10 dark:bg-slate-950/40"
              )}
            >
              <Checkbox
                checked={itemChecked}
                onCheckedChange={(v) => handleToggleOne(item.id, v === true)}
                className={cn("mt-0.5", checkboxCls)}
              />
              <span>{item.text}</span>
            </label>
          );
        })}

        <label
          className={cn(
            "mt-2 flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-xs sm:text-sm font-medium transition-colors",
            isAllChecked
              ? "border-emerald-500/50 bg-emerald-500/10 text-foreground dark:text-white"
              : "border-border bg-background text-foreground dark:border-white/15 dark:bg-slate-950/60"
          )}
        >
          <Checkbox
            checked={isAllChecked}
            onCheckedChange={(v) => handleToggleMaster(v === true)}
            className={cn("mt-0.5", checkboxCls)}
          />
          <span>
            {masterLabel || "I accept all five declarations above and authorize final verification & submission."}{" "}
            <span className="text-amber-500">*</span>
          </span>
        </label>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
