"use client";

import type { ReactNode } from "react";
import {
  AlertTriangle, CheckCircle2, Clock, Download, Eye, FileText,
  Info, Loader2, Plus, RefreshCw, ShieldAlert, Trash2, Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { DocumentUiStatus, RequirementLevel } from "@/lib/partner-document-rules";

const STATUS_BADGE_CLASSES: Record<DocumentUiStatus, string> = {
  "Pending Upload":
    "border-border bg-muted/50 text-muted-foreground dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-300",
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
  Optional: "border border-border/80 text-muted-foreground",
};

function getDisplayStatusLabel(status: DocumentUiStatus): string {
  if (status === "Pending Upload") return "Not Submitted";
  return status;
}

function StatusIcon({ status }: { status: DocumentUiStatus }) {
  if (status === "Approved") return <CheckCircle2 className="h-3 w-3" />;
  if (status === "Rejected" || status === "Resubmission Required") return <ShieldAlert className="h-3 w-3" />;
  if (status === "Under Review" || status === "Pending Upload") return <Clock className="h-3 w-3" />;
  if (status === "Uploaded") return <FileText className="h-3 w-3" />;
  return null;
}

export interface DocumentRequirementCardProps {
  accent?: "cyan" | "violet";
  title: string;
  description?: string;
  whyRequired?: string;
  sourceSection?: string;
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
 * Sleek horizontal document upload row modeled after the reference dashboard:
 * clean icon tile + title + filled-context 1-liner on the left,
 * status badge + crisp primary Upload / Preview / Download / Replace / Remove controls on the right.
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
  addMoreLabel,
  isLoading = false,
  onUploadClick,
  onPreviewClick,
  onDownloadClick,
  onReplaceClick,
  onRemoveClick,
  children,
}: DocumentRequirementCardProps) {
  const isViolet = accent === "violet";
  const hasFile = Boolean(fileName);
  const isRejected = status === "Rejected" || status === "Resubmission Required";

  const tooltipText = [description, whyRequired, sourceSection && `From: ${sourceSection}`]
    .filter(Boolean)
    .join(" · ");

  const primaryBtnCls = isViolet
    ? "bg-violet-600 text-white hover:bg-violet-700"
    : "bg-cyan-600 text-white hover:bg-cyan-700";

  const iconWrapCls = !applicable
    ? "bg-muted text-muted-foreground"
    : hasFile && !isRejected
      ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
      : isViolet
        ? "bg-violet-500/10 text-violet-600 dark:text-violet-400"
        : "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400";

  const activeRowBorder = error
    ? "border-rose-500/50 bg-rose-500/[0.03]"
    : !applicable
      ? "border-slate-400/35 bg-muted/25 opacity-85"
      : hasFile && !isRejected
        ? isViolet
          ? "border-violet-500/35 bg-violet-500/[0.03]"
          : "border-cyan-500/35 bg-cyan-500/[0.03]"
        : "border-border/80 bg-background/80 hover:border-border dark:border-white/10 dark:bg-slate-950/40";

  const subtitleText = hasFile
    ? `${fileName}${fileSizeLabel ? ` (${fileSizeLabel})` : ""}`
    : relatedField
      ? relatedField
      : supportedFormatsLabel;

  return (
    <div className={cn("space-y-2.5 rounded-xl border px-4 py-3.5 transition-colors", activeRowBorder)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Icon + Title + 1-line subtitle */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", iconWrapCls)}>
            {hasFile && !isRejected ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <FileText className="h-5 w-5" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <h4 className="text-sm font-semibold text-foreground dark:text-white">{title}</h4>
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold",
                  applicable ? REQ_BADGE_CLASSES[requirementType] : "bg-slate-500/15 text-slate-600 dark:text-slate-300"
                )}
              >
                {applicable ? requirementType : "Not Applicable"}
              </span>
              {tooltipText && (
                <span
                  title={tooltipText}
                  aria-label={tooltipText}
                  className="inline-flex cursor-help items-center text-muted-foreground/65 hover:text-foreground"
                >
                  <Info className="h-3.5 w-3.5" />
                </span>
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground">{subtitleText}</p>
          </div>
        </div>

        {/* Right: Status Pill + Upload / File Actions */}
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
              STATUS_BADGE_CLASSES[status]
            )}
          >
            <StatusIcon status={status} />
            {getDisplayStatusLabel(status)}
          </span>

          {!children && (
            isLoading ? (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading...
              </span>
            ) : hasFile ? (
              <div className="flex flex-wrap items-center gap-1">
                {onPreviewClick && (
                  <Button type="button" variant="outline" size="sm" onClick={onPreviewClick} className="h-8 px-2.5 text-xs cursor-pointer">
                    <Eye className="mr-1 h-3 w-3" /> Preview
                  </Button>
                )}
                {onDownloadClick && (
                  <Button type="button" variant="outline" size="sm" onClick={onDownloadClick} className="h-8 px-2.5 text-xs cursor-pointer">
                    <Download className="mr-1 h-3 w-3" /> Download
                  </Button>
                )}
                {onReplaceClick && (
                  <Button type="button" variant="outline" size="sm" onClick={onReplaceClick} className="h-8 px-2.5 text-xs cursor-pointer">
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
                    className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            ) : applicable ? (
              <Button
                type="button"
                size="sm"
                onClick={onUploadClick}
                className={cn("h-8 rounded-lg px-3.5 text-xs font-semibold shadow-xs cursor-pointer", primaryBtnCls)}
              >
                <Upload className="mr-1.5 h-3.5 w-3.5" />
                {addMoreLabel || "Upload"}
              </Button>
            ) : null
          )}

          {children && addMoreLabel && applicable && (
            <Button
              type="button"
              size="sm"
              onClick={onUploadClick}
              className={cn("h-8 rounded-lg px-3 text-xs font-semibold shadow-xs cursor-pointer", primaryBtnCls)}
            >
              <Plus className="mr-1 h-3.5 w-3.5" /> {addMoreLabel}
            </Button>
          )}
        </div>
      </div>

      {/* Validity warning (expired / expiring soon only) */}
      {validityNote && validityAlert && (
        <div
          className={cn(
            "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-medium",
            validityAlert === "expired"
              ? "border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300"
              : "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300"
          )}
        >
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>{validityNote}</span>
        </div>
      )}

      {/* Rejection / Resubmission callout */}
      {isRejected && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
          <span>
            <strong className="font-semibold">Action needed:</strong>{" "}
            {rejectionReason?.trim() || "Please upload a clear replacement file."}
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

      {/* Multi-file rows (NBA Programmes / AICTE Academic Years) */}
      {children}

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
