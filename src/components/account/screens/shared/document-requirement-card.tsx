"use client";

import type { ReactNode } from "react";
import {
  AlertTriangle, CheckCircle2, Clock, Download, Eye, FileText,
  Loader2, RefreshCw, ShieldAlert, Trash2, Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { DocumentUiStatus, RequirementLevel } from "@/lib/partner-document-rules";

const STATUS_BADGE_CLASSES: Record<DocumentUiStatus, string> = {
  "Pending Upload": "border-border bg-muted/60 text-muted-foreground dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-300",
  Uploaded: "border-cyan-500/35 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  "Under Review": "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Approved: "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  Rejected: "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  "Resubmission Required": "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  "Not Applicable": "border-slate-400/40 bg-slate-500/10 text-slate-600 dark:text-slate-400",
};

const REQ_BADGE_CLASSES: Record<RequirementLevel, string> = {
  Mandatory: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  Conditional: "bg-sky-500/15 text-sky-800 dark:text-sky-300",
  Optional: "border border-border text-muted-foreground",
};

function StatusIcon({ status }: { status: DocumentUiStatus }) {
  if (status === "Approved") return <CheckCircle2 className="h-3 w-3" />;
  if (status === "Rejected" || status === "Resubmission Required") return <ShieldAlert className="h-3 w-3" />;
  if (status === "Under Review") return <Clock className="h-3 w-3" />;
  if (status === "Uploaded") return <FileText className="h-3 w-3" />;
  return null;
}

export interface DocumentRequirementCardProps {
  accent?: "cyan" | "violet";
  title: string;
  description: string;
  whyRequired: string;
  sourceSection: string;
  relatedField?: string;
  requirementType: RequirementLevel;
  status: DocumentUiStatus;
  applicable?: boolean;
  validityNote?: string;
  validityAlert?: "expired" | "expiring";
  fileName?: string;
  fileSizeLabel?: string;
  rejectionReason?: string;
  supportedFormatsLabel?: string;
  error?: string | null;
  checked?: boolean;
  onToggleChecked?: () => void;
  addMoreLabel?: string;
  isLoading?: boolean;
  onUploadClick: () => void;
  onPreviewClick?: () => void;
  onDownloadClick?: () => void;
  onReplaceClick?: () => void;
  onRemoveClick?: () => void;
  children?: ReactNode;
}

/**
 * Unified enterprise document requirement card used by both Partner and University
 * Documents & Declarations workflows. Displays requirement rationale, source context,
 * validity alerts, canonical status, upload/replace/preview/download/remove actions.
 */
export function DocumentRequirementCard({
  accent = "cyan",
  title,
  description,
  whyRequired,
  sourceSection,
  relatedField,
  requirementType,
  status,
  applicable = true,
  validityNote,
  validityAlert,
  fileName,
  fileSizeLabel,
  rejectionReason,
  supportedFormatsLabel = "PDF, PNG, JPG, WebP · Max 5 MB",
  error,
  checked = false,
  onToggleChecked,
  addMoreLabel,
  isLoading = false,
  onUploadClick,
  onPreviewClick,
  onDownloadClick,
  onReplaceClick,
  onRemoveClick,
  children,
}: DocumentRequirementCardProps) {
  const hasFile = Boolean(fileName);
  const isRejected = status === "Rejected" || status === "Resubmission Required";
  const accentBorder =
    accent === "violet"
      ? "border-violet-500/45 bg-violet-500/[0.04]"
      : "border-cyan-500/40 bg-cyan-500/[0.04]";
  const accentCheckbox =
    accent === "violet"
      ? "data-[state=checked]:border-violet-600 data-[state=checked]:bg-violet-600"
      : "data-[state=checked]:border-cyan-600 data-[state=checked]:bg-cyan-600";
  const accentBtn =
    accent === "violet"
      ? "border-violet-500/40 text-violet-700 hover:bg-violet-500/10 dark:text-violet-300"
      : "border-cyan-500/40 text-cyan-700 hover:bg-cyan-500/10 dark:text-cyan-300";

  return (
    <div
      className={cn(
        "space-y-3 rounded-2xl border p-4 transition-colors",
        error
          ? "border-rose-500/50 bg-rose-500/[0.03]"
          : !applicable
            ? "border-slate-400/35 bg-muted/30 opacity-90"
            : checked || hasFile
              ? accentBorder
              : "border-border bg-background/70 dark:border-white/10 dark:bg-slate-950/40"
      )}
    >
      {/* Header: Checkbox + Title + Badges */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          {onToggleChecked && (
            <Checkbox
              checked={checked || hasFile}
              onCheckedChange={onToggleChecked}
              aria-label={`Mark ${title} ready`}
              className={cn("mt-0.5", accentCheckbox)}
            />
          )}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h4 className="text-xs sm:text-sm font-semibold text-foreground dark:text-white">{title}</h4>
              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", applicable ? REQ_BADGE_CLASSES[requirementType] : "bg-slate-500/15 text-slate-600 dark:text-slate-300")}>
                {applicable ? requirementType : "Not Applicable"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>

        <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium", STATUS_BADGE_CLASSES[status])}>
          <StatusIcon status={status} />
          {status}
        </span>
      </div>

      {/* Why required + Source context */}
      <div className="space-y-1 rounded-xl border border-border/60 bg-background/60 px-3 py-2 text-[11px] dark:border-white/10 dark:bg-slate-900/40">
        <p className="text-muted-foreground">
          <span className="font-semibold text-foreground dark:text-slate-200">Why required:</span> {whyRequired}
        </p>
        <p className="text-muted-foreground">
          <span className="font-semibold text-foreground dark:text-slate-200">Source:</span> {sourceSection}
          {relatedField ? ` · Related input: ${relatedField}` : ""}
        </p>
      </div>

      {/* Validity warning if applicable */}
      {validityNote && (
        <div
          className={cn(
            "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium",
            validityAlert === "expired"
              ? "border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300"
              : validityAlert === "expiring"
                ? "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          )}
        >
          {validityAlert && <AlertTriangle className="h-3.5 w-3.5 shrink-0" />}
          <span>{validityNote}</span>
        </div>
      )}

      {/* Rejection / Resubmission notice */}
      {isRejected && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
          <span>
            <strong className="font-semibold">Action needed:</strong>{" "}
            {rejectionReason?.trim() || "Document was flagged for resubmission. Please upload a clear replacement file."}
          </span>
          {onReplaceClick && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onReplaceClick}
              className="h-7 gap-1 rounded-lg border-rose-500/40 px-2.5 text-xs text-rose-700 hover:bg-rose-500/10 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" /> Resubmit File
            </Button>
          )}
        </div>
      )}

      {/* Custom nested uploads (e.g. multiple programme or academic year uploads for University) */}
      {children}

      {/* Default single-file upload bar & actions when no custom children replace it */}
      {!children && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2.5 dark:border-white/10">
          {hasFile ? (
            <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
              <FileText className={cn("h-3.5 w-3.5 shrink-0", accent === "violet" ? "text-violet-600" : "text-cyan-600")} />
              <span className="truncate font-medium text-foreground dark:text-slate-200">{fileName}</span>
              {fileSizeLabel && <span className="shrink-0">({fileSizeLabel})</span>}
            </div>
          ) : (
            <span className="text-[11px] text-muted-foreground">{supportedFormatsLabel}</span>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            {isLoading ? (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Processing...
              </span>
            ) : hasFile ? (
              <>
                {onPreviewClick && (
                  <Button type="button" variant="outline" size="sm" onClick={onPreviewClick} className="h-7 px-2 text-xs cursor-pointer">
                    <Eye className="mr-1 h-3 w-3" /> Preview
                  </Button>
                )}
                {onDownloadClick && (
                  <Button type="button" variant="outline" size="sm" onClick={onDownloadClick} className="h-7 px-2 text-xs cursor-pointer">
                    <Download className="mr-1 h-3 w-3" /> Download
                  </Button>
                )}
                {onReplaceClick && (
                  <Button type="button" variant="outline" size="sm" onClick={onReplaceClick} className="h-7 px-2 text-xs cursor-pointer">
                    <RefreshCw className="mr-1 h-3 w-3" /> Replace
                  </Button>
                )}
                {onRemoveClick && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onRemoveClick}
                    aria-label={`Remove ${title}`}
                    className="h-7 px-2 text-xs text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </>
            ) : applicable ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onUploadClick}
                className={cn("h-7 rounded-lg px-2.5 text-xs font-medium cursor-pointer", accentBtn)}
              >
                <Upload className="mr-1 h-3 w-3" /> {addMoreLabel || "Upload File"}
              </Button>
            ) : null}
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
