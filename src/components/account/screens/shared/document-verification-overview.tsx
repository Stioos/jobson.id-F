"use client";

import { CheckCircle2, Clock, FileCheck2, ShieldCheck, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type DocumentFilterKey = "all" | "uploaded" | "pending" | "mandatory";

export interface DocumentVerificationOverviewProps {
  accent?: "cyan" | "violet";
  portalBadge: string;
  sectionLabel: string;
  title: string;
  subtitle: string;
  mandatorySatisfied: number;
  mandatoryTotal: number;
  uploadedCount: number;
  applicableTotal: number;
  rejectedCount?: number;
  activeFilter?: DocumentFilterKey;
  onSelectFilter?: (filter: DocumentFilterKey) => void;
  onQuickUpload?: () => void;
  quickUploadLabel?: string;
}

const FILTER_LABELS: Record<Exclude<DocumentFilterKey, "all">, string> = {
  uploaded: "Uploaded documents",
  pending: "Pending / action needed documents",
  mandatory: "Mandatory documents",
};

/**
 * Shared top verification header + interactive 4-tile "Verification Status" summary strip.
 * Clicking any status card (Uploaded, Pending, Total Required / Mandatory, Completion) filters
 * the document list inline directly below without opening any popup modal.
 */
export function DocumentVerificationOverview({
  accent = "cyan",
  portalBadge,
  sectionLabel,
  title,
  subtitle,
  mandatorySatisfied,
  mandatoryTotal,
  uploadedCount,
  applicableTotal,
  rejectedCount = 0,
  activeFilter = "all",
  onSelectFilter,
  onQuickUpload,
  quickUploadLabel = "Upload Document",
}: DocumentVerificationOverviewProps) {
  const isViolet = accent === "violet";
  const pct =
    mandatoryTotal > 0
      ? Math.min(100, Math.round((mandatorySatisfied / mandatoryTotal) * 100))
      : applicableTotal > 0 && uploadedCount > 0
        ? 100
        : 0;
  const pendingMandatory = Math.max(0, mandatoryTotal - mandatorySatisfied);

  const verificationLabel =
    rejectedCount > 0
      ? "ACTION REQUIRED"
      : mandatoryTotal > 0 && mandatorySatisfied === mandatoryTotal
        ? "READY FOR REVIEW"
        : "PENDING";

  const pillCls = isViolet
    ? "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300"
    : "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300";

  const primaryBtnCls = isViolet
    ? "bg-violet-600 text-white hover:bg-violet-700"
    : "bg-cyan-600 text-white hover:bg-cyan-700";

  const iconBoxCls = isViolet
    ? "bg-violet-500/10 text-violet-600 dark:text-violet-400"
    : "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400";

  const progressCls = isViolet ? "bg-violet-600" : "bg-cyan-600";

  const toggleFilter = (key: DocumentFilterKey) => {
    if (!onSelectFilter) return;
    if (key === "all") {
      onSelectFilter("all");
      return;
    }
    onSelectFilter(activeFilter === key ? "all" : key);
  };

  const activeRingCls = isViolet
    ? "ring-2 ring-violet-500/55 border-violet-500/60"
    : "ring-2 ring-cyan-500/55 border-cyan-500/60";

  return (
    <div className="space-y-4">
      {/* Top verification status line */}
      <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/30 px-3.5 py-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase dark:border-white/10 dark:bg-slate-900/50">
        <span
          className={cn(
            "h-2 w-2 rounded-full",
            rejectedCount > 0
              ? "bg-rose-500"
              : pct === 100
                ? "bg-emerald-500"
                : isViolet
                  ? "bg-violet-500"
                  : "bg-cyan-500"
          )}
        />
        <span>
          {sectionLabel} — VERIFICATION STATUS: {verificationLabel}
        </span>
      </div>

      {/* Hero header card */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
        <div className="flex items-start gap-3.5">
          <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", iconBoxCls)}>
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-foreground dark:text-white">{title}</h3>
              <span className={cn("rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide", pillCls)}>
                {portalBadge}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
        </div>

        {onQuickUpload && (
          <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
            <Button
              type="button"
              size="sm"
              onClick={onQuickUpload}
              className={cn("h-9 gap-1.5 rounded-xl px-4 text-xs font-semibold shadow-sm cursor-pointer", primaryBtnCls)}
            >
              <Upload className="h-3.5 w-3.5" />
              {quickUploadLabel}
            </Button>
            <span className="text-[10px] text-muted-foreground">PDF, PNG, JPG, WebP · Max 5 MB</span>
          </div>
        )}
      </div>

      {/* 4-Tile Interactive Verification Status Card */}
      <div className="space-y-3 rounded-2xl border border-border bg-card p-5 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className={cn("h-4 w-4", isViolet ? "text-violet-600" : "text-cyan-600")} />
            <div>
              <h4 className="text-sm font-semibold text-foreground dark:text-white">Verification Status</h4>
              <p className="text-[11px] text-muted-foreground">
                Click any tile below to filter matching documents directly on this page
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleFilter("mandatory")}
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer",
              activeFilter === "mandatory"
                ? pillCls
                : "border-border bg-muted/40 text-foreground hover:bg-muted dark:border-white/10 dark:text-slate-200"
            )}
          >
            {mandatorySatisfied}/{mandatoryTotal} Mandatory Completed
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {/* Tile 1: Uploaded */}
          <button
            type="button"
            onClick={() => toggleFilter("uploaded")}
            className={cn(
              "rounded-xl border border-emerald-500/25 bg-emerald-500/[0.04] p-3.5 text-left transition-all hover:border-emerald-500/45 cursor-pointer",
              activeFilter === "uploaded" && "ring-2 ring-emerald-500/50 border-emerald-500/60"
            )}
          >
            <div className="flex items-center justify-between text-[10px] font-bold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
              <span>Uploaded</span>
              <CheckCircle2 className="h-3.5 w-3.5" />
            </div>
            <p className="mt-1.5 text-2xl font-bold text-foreground dark:text-white">{uploadedCount}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {uploadedCount} of {applicableTotal} docs attached
            </p>
          </button>

          {/* Tile 2: Pending / Action Required */}
          <button
            type="button"
            onClick={() => toggleFilter("pending")}
            className={cn(
              "rounded-xl border p-3.5 text-left transition-all cursor-pointer",
              rejectedCount > 0
                ? "border-rose-500/30 bg-rose-500/[0.05] hover:border-rose-500/50"
                : "border-amber-500/25 bg-amber-500/[0.04] hover:border-amber-500/45",
              activeFilter === "pending" &&
                (rejectedCount > 0
                  ? "ring-2 ring-rose-500/50 border-rose-500/60"
                  : "ring-2 ring-amber-500/50 border-amber-500/60")
            )}
          >
            <div
              className={cn(
                "flex items-center justify-between text-[10px] font-bold tracking-wide uppercase",
                rejectedCount > 0
                  ? "text-rose-700 dark:text-rose-300"
                  : "text-amber-700 dark:text-amber-300"
              )}
            >
              <span>{rejectedCount > 0 ? "Action Needed" : "Pending"}</span>
              <Clock className="h-3.5 w-3.5" />
            </div>
            <p className="mt-1.5 text-2xl font-bold text-foreground dark:text-white">
              {rejectedCount > 0 ? rejectedCount : pendingMandatory}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {rejectedCount > 0 ? "Rejected doc(s) to replace" : "Mandatory awaiting upload"}
            </p>
          </button>

          {/* Tile 3: Total Required (Mandatory filter) */}
          <button
            type="button"
            onClick={() => toggleFilter("mandatory")}
            className={cn(
              "rounded-xl border border-border/80 bg-muted/20 p-3.5 text-left transition-all hover:border-border dark:border-white/10 cursor-pointer",
              activeFilter === "mandatory" && activeRingCls
            )}
          >
            <div className="flex items-center justify-between text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
              <span>Mandatory</span>
              <FileCheck2 className="h-3.5 w-3.5" />
            </div>
            <p className="mt-1.5 text-2xl font-bold text-foreground dark:text-white">{mandatoryTotal}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Mandatory ({applicableTotal} applicable)
            </p>
          </button>

          {/* Tile 4: Completion % (All docs reset) */}
          <button
            type="button"
            onClick={() => toggleFilter("all")}
            className={cn(
              "rounded-xl border p-3.5 text-left transition-all cursor-pointer",
              isViolet
                ? "border-violet-500/25 bg-violet-500/[0.04] hover:border-violet-500/45"
                : "border-cyan-500/25 bg-cyan-500/[0.04] hover:border-cyan-500/45",
              activeFilter === "all" && activeRingCls
            )}
          >
            <div
              className={cn(
                "flex items-center justify-between text-[10px] font-bold tracking-wide uppercase",
                isViolet ? "text-violet-700 dark:text-violet-300" : "text-cyan-700 dark:text-cyan-300"
              )}
            >
              <span>All Documents</span>
              <span>{pct}%</span>
            </div>
            <p className="mt-1.5 text-2xl font-bold text-foreground dark:text-white">{pct}%</p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border/60 dark:bg-white/10">
              <div
                className={cn("h-full rounded-full transition-all duration-300", progressCls)}
                style={{ width: `${pct}%` }}
              />
            </div>
          </button>
        </div>

        {activeFilter !== "all" && onSelectFilter && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/25 px-3.5 py-2 text-xs dark:border-white/10">
            <span className="font-medium text-foreground dark:text-slate-200">
              Showing: <strong className="font-semibold">{FILTER_LABELS[activeFilter]}</strong>
            </span>
            <button
              type="button"
              onClick={() => onSelectFilter("all")}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-3 w-3" /> Show all documents
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
