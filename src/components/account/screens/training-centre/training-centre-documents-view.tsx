"use client";

import { useMemo, useRef, useState } from "react";
import {
  Building2,
  Check,
  Clock,
  Eye,
  FileBadge,
  FileStack,
  FileText,
  Home,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  SLOT_SPECS,
  type PortalDocSlotKey,
  type PortalDocSlotRecord,
  type PortalDocSlotsMap,
} from "@/lib/compliance-doc-versions";
import type { TrainingCentreFormState } from "@/lib/training-centre-registration";

export interface TrainingCentreDocSlotConfig {
  slotKey: PortalDocSlotKey;
  label: string;
  description: string;
  checkField: "hasGstCertificate" | "hasBusinessRegistration" | "hasPremisesProof" | "hasInsurance";
  nameField: "gstDocName" | "registrationDocName" | "premisesDocName" | "insuranceDocName";
  sharedLabel: string;
}

export const TC_DOCUMENT_SLOTS: TrainingCentreDocSlotConfig[] = [
  {
    slotKey: "gst-certificate",
    label: "GST Registration Certificate",
    description: "Valid GST Registration Certificate (Form GST REG-06) for B2B invoicing",
    checkField: "hasGstCertificate",
    nameField: "gstDocName",
    sharedLabel: "Synced: Recruiter + Training + Legal Docs",
  },
  {
    slotKey: "business-registration",
    label: "Business Registration Certificate",
    description: "Certificate of Incorporation (CIN), LLP Agreement, Trust Deed, or Society Registration",
    checkField: "hasBusinessRegistration",
    nameField: "registrationDocName",
    sharedLabel: "Synced: Recruiter + Training + Legal Docs",
  },
  {
    slotKey: "premises-proof",
    label: "Training Centre Lease / Ownership Proof & Floor Plan",
    description: "Registered lease deed, ownership title, and classroom/lab floor layout",
    checkField: "hasPremisesProof",
    nameField: "premisesDocName",
    sharedLabel: "Synced: Training + Legal Docs",
  },
  {
    slotKey: "premises-insurance",
    label: "Public Liability / Centre Premises Insurance",
    description: "Active premises fire, safety, and public liability insurance certificate",
    checkField: "hasInsurance",
    nameField: "insuranceDocName",
    sharedLabel: "Synced: Training + Legal Docs",
  },
];

type RowStatus = "Verified" | "Pending" | "Not Submitted";

const STATUS_BADGE_CLASSES: Record<RowStatus, string> = {
  Verified: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  Pending: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  "Not Submitted": "bg-slate-500/15 text-slate-600 dark:text-slate-400",
};

const SLOT_ICONS: Record<PortalDocSlotKey, typeof FileBadge> = {
  "gst-certificate": FileBadge,
  "business-registration": Building2,
  "premises-proof": Home,
  "premises-insurance": ShieldCheck,
  "pan-bank": FileText,
};

interface TrainingCentreDocumentsViewProps {
  form: TrainingCentreFormState;
  docSlots: PortalDocSlotsMap;
  errorBanner?: string | null;
  onToggleChecked: (
    checkField: TrainingCentreDocSlotConfig["checkField"],
    checked: boolean
  ) => void;
  onFileUpload: (
    slot: TrainingCentreDocSlotConfig,
    file: File
  ) => void;
}

export function TrainingCentreDocumentsView({
  form,
  docSlots,
  errorBanner,
  onToggleChecked,
  onFileUpload,
}: TrainingCentreDocumentsViewProps) {
  const quickInputRef = useRef<HTMLInputElement | null>(null);
  const rowInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedQuickSlot, setSelectedQuickSlot] = useState<PortalDocSlotKey>("gst-certificate");
  const [activeRowSlot, setActiveRowSlot] = useState<TrainingCentreDocSlotConfig | null>(null);
  const [previewInfo, setPreviewInfo] = useState<{
    title: string;
    fileName: string;
    slotRecord?: PortalDocSlotRecord;
  } | null>(null);

  const docRows = useMemo(() => {
    return TC_DOCUMENT_SLOTS.map((slot) => {
      const slotRecord = docSlots[slot.slotKey];
      const fileName = slotRecord?.fileName || form[slot.nameField] || "";
      const isChecked = Boolean(form[slot.checkField] || fileName || slotRecord);
      const version = slotRecord?.currentVersion ?? (fileName ? 1 : 0);
      const rowStatus: RowStatus =
        slotRecord?.status === "verified"
          ? "Verified"
          : slotRecord || fileName || form[slot.checkField]
          ? "Pending"
          : "Not Submitted";
      return {
        slot,
        slotRecord,
        fileName,
        isChecked,
        version,
        rowStatus,
      };
    });
  }, [docSlots, form]);

  const totalCount = docRows.length;
  const verifiedCount = docRows.filter((r) => r.rowStatus === "Verified").length;
  const pendingCount = docRows.filter((r) => r.rowStatus === "Pending").length;
  const completedCount = docRows.filter((r) => r.rowStatus !== "Not Submitted").length;
  const completionPct = Math.round((completedCount / totalCount) * 100);
  const overallStatusText =
    verifiedCount === totalCount ? "VERIFIED" : completedCount > 0 ? "IN REVIEW" : "PENDING";

  const versionHistoryFeed = useMemo(() => {
    const entries: {
      key: string;
      slot: TrainingCentreDocSlotConfig;
      version: number;
      fileName: string;
      uploadedFrom: string;
      uploadDate: string;
      size: string;
    }[] = [];

    for (const row of docRows) {
      if (row.slotRecord?.versions?.length) {
        for (const ver of row.slotRecord.versions) {
          entries.push({
            key: `${row.slot.slotKey}-${ver.id}`,
            slot: row.slot,
            version: ver.version,
            fileName: ver.fileName,
            uploadedFrom: ver.uploadedFrom,
            uploadDate: ver.uploadDate,
            size: ver.size,
          });
        }
      } else if (row.fileName) {
        entries.push({
          key: `${row.slot.slotKey}-local`,
          slot: row.slot,
          version: row.version || 1,
          fileName: row.fileName,
          uploadedFrom: "Training & Admin Portal",
          uploadDate: "Saved in draft",
          size: "",
        });
      }
    }
    return entries.slice(0, 10);
  }, [docRows]);

  const quickSlotConfig =
    TC_DOCUMENT_SLOTS.find((s) => s.slotKey === selectedQuickSlot) ?? TC_DOCUMENT_SLOTS[0];

  const triggerRowUpload = (slot: TrainingCentreDocSlotConfig) => {
    setActiveRowSlot(slot);
    setTimeout(() => rowInputRef.current?.click(), 20);
  };

  return (
    <div className="space-y-6">
      <input
        ref={quickInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFileUpload(quickSlotConfig, f);
          e.currentTarget.value = "";
        }}
      />
      <input
        ref={rowInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f && activeRowSlot) onFileUpload(activeRowSlot, f);
          e.currentTarget.value = "";
        }}
      />

      {/* Top Verification Status Pill Bar */}
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-card/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-foreground shadow-xs dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200">
        <Clock className="h-3.5 w-3.5 text-muted-foreground dark:text-slate-400 shrink-0" />
        <span>DOCUMENTS &amp; VERIFICATION · VERIFICATION STATUS: {overallStatusText}</span>
      </div>

      {/* Hero Credentials Banner Card */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
              <FileText className="h-6 w-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-foreground dark:text-white sm:text-lg">
                  Training Centre Documents &amp; Verification
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                  <Sparkles className="h-2.5 w-2.5" /> Credentials
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground dark:text-slate-400">
                Upload required GST, business registration, premises proof, and insurance certificates and track verification status &amp; versions.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => quickInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-all hover:bg-cyan-400 shadow-sm cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" /> Upload Document
            </button>
            <span className="text-[10px] text-muted-foreground dark:text-slate-400">
              PDF, DOC, DOCX, JPG, PNG · Max 50MB
            </span>
          </div>
        </div>
      </section>

      {errorBanner && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300"
        >
          {errorBanner}
        </div>
      )}

      {/* Verification Status (4 KPI Cards) */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <div className="flex items-start gap-3 pb-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
            <ShieldCheck className="h-4.5 w-4.5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-foreground dark:text-white">Verification Status</h3>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                {completedCount}/{totalCount} Completed
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-400">
              Current status of your document compliance and background verification
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/[0.04] p-4">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <span>Verified</span>
              <Check className="h-3.5 w-3.5" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{verifiedCount}</p>
            <p className="mt-1 text-[11px] text-muted-foreground dark:text-slate-400">
              {verifiedCount} of {totalCount} approved
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/35 bg-amber-500/[0.04] p-4">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              <span>Pending</span>
              <Clock className="h-3.5 w-3.5" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-amber-600 dark:text-amber-400">{pendingCount}</p>
            <p className="mt-1 text-[11px] text-muted-foreground dark:text-slate-400">
              Under compliance review
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-background/80 p-4 dark:border-white/10 dark:bg-slate-950/40">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted-foreground dark:text-slate-300">
              <span>Total Documents</span>
              <FileText className="h-3.5 w-3.5" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-foreground dark:text-white">{totalCount}</p>
            <p className="mt-1 text-[11px] text-muted-foreground dark:text-slate-400">
              Mandatory records
            </p>
          </div>

          <div className="rounded-2xl border border-cyan-500/35 bg-cyan-500/[0.04] p-4">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
              <span>Completion</span>
              <ShieldCheck className="h-3.5 w-3.5" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-cyan-600 dark:text-cyan-400">{completionPct}%</p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-cyan-500/15">
              <div
                className="h-full rounded-full bg-cyan-500 transition-all"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Document Versions */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border/70 dark:border-white/10">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              <FileStack className="h-4.5 w-4.5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-foreground dark:text-white">Document Versions</h3>
                <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
                  {versionHistoryFeed.length} {versionHistoryFeed.length === 1 ? "Version" : "Versions"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-400">
                Upload primary and updated compliance documents synced across Training &amp; Admin Portal and Legal docs &amp; Verify
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select document to upload new version"
              value={selectedQuickSlot}
              onChange={(e) => setSelectedQuickSlot(e.target.value as PortalDocSlotKey)}
              className="h-8 max-w-[220px] rounded-full border border-border bg-background px-3 text-xs text-foreground dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-200"
            >
              {TC_DOCUMENT_SLOTS.map((slot) => (
                <option key={slot.slotKey} value={slot.slotKey}>
                  {SLOT_SPECS[slot.slotKey].label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => quickInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" /> Upload New Version
            </button>
          </div>
        </div>

        <div className="mt-4">
          {versionHistoryFeed.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-border/80 bg-background/40 px-4 py-10 text-center dark:border-white/10 dark:bg-slate-950/30">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-muted-foreground dark:bg-white/5 dark:text-slate-300">
                <FileText className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-bold text-foreground dark:text-white">
                No documents uploaded yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground dark:text-slate-400">
                Upload your latest compliance document to complete verification and sync versions.
              </p>
              <button
                type="button"
                onClick={() => quickInputRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-all hover:bg-cyan-400 shadow-sm cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" /> Upload Document
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {versionHistoryFeed.map((ver) => (
                <div
                  key={ver.key}
                  className="flex flex-col gap-2 rounded-2xl border border-border/70 bg-background/80 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:bg-slate-950/40"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="rounded-lg bg-cyan-500/15 px-2 py-1 text-xs font-extrabold text-cyan-600 dark:text-cyan-300 shrink-0">
                      v{ver.version}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground dark:text-white truncate">
                        {ver.fileName}
                      </p>
                      <p className="text-[11px] text-muted-foreground dark:text-slate-400">
                        {ver.slot.label} · {ver.uploadedFrom}
                        {ver.size ? ` · ${ver.size}` : ""} · {ver.uploadDate}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerRowUpload(ver.slot)}
                    className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-[11px] font-semibold text-cyan-700 hover:bg-cyan-500/20 dark:text-cyan-300 cursor-pointer"
                  >
                    <Upload className="h-3 w-3" /> Update Version
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Document Upload & Management */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <div className="flex items-start gap-3 pb-4 border-b border-border/70 dark:border-white/10">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
            <Upload className="h-4.5 w-4.5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-foreground dark:text-white">
                Document Upload &amp; Management
              </h3>
              <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
                {completedCount}/{totalCount} Verified / Ready
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-400">
              Official certificates, statutory registrations, and centre verification documents
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {docRows.map(({ slot, slotRecord, fileName, isChecked, version, rowStatus }) => {
            const Icon = SLOT_ICONS[slot.slotKey] ?? FileBadge;
            const StatusIcon = rowStatus === "Verified" ? Check : Clock;

            return (
              <div
                key={slot.slotKey}
                className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/80 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:bg-slate-950/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="shrink-0">
                    <Checkbox
                      checked={isChecked}
                      onCheckedChange={(checked) => onToggleChecked(slot.checkField, Boolean(checked))}
                      aria-label={`Mark ${slot.label} ready`}
                    />
                  </div>
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      rowStatus === "Verified"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : rowStatus === "Pending"
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        : "bg-muted text-muted-foreground dark:bg-white/5 dark:text-slate-300"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-foreground dark:text-white">{slot.label}</p>
                      {version > 0 && (
                        <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-bold text-cyan-700 dark:text-cyan-300">
                          v{version}
                        </span>
                      )}
                    </div>
                    {fileName && (
                      <p className="mt-1 inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground dark:bg-white/5 dark:text-slate-300">
                        <FileText className="h-3 w-3" /> {fileName}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
                      STATUS_BADGE_CLASSES[rowStatus]
                    )}
                  >
                    <StatusIcon className="h-3 w-3" /> {rowStatus}
                  </span>

                  {(fileName || slotRecord) && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewInfo({
                          title: slot.label,
                          fileName: fileName || slot.label,
                          slotRecord,
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                      title="View document details"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => triggerRowUpload(slot)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500 px-4 py-1.5 text-xs font-bold text-slate-950 transition-all hover:bg-cyan-400 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {version > 0 ? `Update (v${version + 1})` : "Upload"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Dialog open={Boolean(previewInfo)} onOpenChange={(open) => !open && setPreviewInfo(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-sm sm:text-base">
              <FileText className="h-4 w-4 text-cyan-500" />
              {previewInfo?.title}
            </DialogTitle>
          </DialogHeader>
          {previewInfo && (
            <div className="space-y-3 text-xs">
              <div className="rounded-xl border border-border bg-muted/20 p-3 dark:border-white/10 dark:bg-slate-950/60">
                <p className="font-semibold text-foreground dark:text-white">{previewInfo.fileName}</p>
                {previewInfo.slotRecord ? (
                  <p className="mt-1 text-muted-foreground dark:text-slate-400">
                    Current version: v{previewInfo.slotRecord.currentVersion} · {previewInfo.slotRecord.size} · Uploaded {previewInfo.slotRecord.uploadDate} ({previewInfo.slotRecord.lastUpdatedFrom})
                  </p>
                ) : (
                  <p className="mt-1 text-muted-foreground dark:text-slate-400">
                    Recorded in Training Centre registration draft.
                  </p>
                )}
              </div>
              {previewInfo.slotRecord?.versions?.length ? (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Version History
                  </p>
                  {previewInfo.slotRecord.versions.map((ver) => (
                    <div
                      key={ver.id}
                      className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2 dark:border-white/10"
                    >
                      <span className="font-medium text-foreground dark:text-slate-200">
                        v{ver.version} · {ver.fileName}
                      </span>
                      <span className="text-muted-foreground">{ver.uploadDate}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
