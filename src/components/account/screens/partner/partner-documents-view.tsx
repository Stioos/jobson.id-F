"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Clock,
  Download,
  Eye,
  FileBadge,
  FileStack,
  FileText,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DOCS_UPDATED_EVENT,
  PORTAL_DOC_VERSIONS_UPDATED_EVENT,
  getPortalDocSlots,
  inferSlotKeyFromComplianceDoc,
  type PortalDocSlotsMap,
} from "@/lib/compliance-doc-versions";
import type { DynamicDocumentRequirement } from "@/lib/partner-document-rules";
import type { PartnerFormState, UploadedPartnerDoc } from "@/lib/partner-registration";
import {
  deleteUniversityFileBinary,
  readUniversityFileBinary,
  saveUniversityFileBinary,
  validateUploadedDocFile,
} from "@/lib/university-registration";

type RowStatus = "Verified" | "Pending" | "Rejected" | "Not Submitted";

function mapToRowStatus(doc: UploadedPartnerDoc | undefined): RowStatus {
  if (!doc) return "Not Submitted";
  if (doc.status === "Verified") return "Verified";
  if (doc.status === "Rejected") return "Rejected";
  return "Pending";
}

const STATUS_BADGE_CLASSES: Record<RowStatus, string> = {
  Verified: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  Pending: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  Rejected: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
  "Not Submitted": "bg-slate-500/15 text-slate-600 dark:text-slate-400",
};

const REQ_PILL_CLASSES: Record<string, string> = {
  Mandatory: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  Conditional: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  Optional: "bg-muted text-muted-foreground dark:bg-white/5 dark:text-slate-400",
};

export interface PartnerDocumentsViewProps {
  modelLabel: string;
  requirements: DynamicDocumentRequirement[];
  form: PartnerFormState;
  errorBanner?: string | null;
  uploadErrorSummary: string[];
  onToggleReady: (docId: string) => void;
  onUploadComplete: (docId: string, meta: UploadedPartnerDoc, file?: File) => void;
  onRemoveUpload: (docId: string) => void;
}

export function PartnerDocumentsView({
  modelLabel,
  requirements,
  form,
  errorBanner,
  uploadErrorSummary,
  onToggleReady,
  onUploadComplete,
  onRemoveUpload,
}: PartnerDocumentsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadTargetId, setUploadTargetId] = useState<string>("");
  const [selectedQuickDocId, setSelectedQuickDocId] = useState<string>("");
  const [uploadingDocId, setUploadingDocId] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{ title: string; fileName: string; mimeType: string; dataUrl: string } | null>(null);
  const [portalSlots, setPortalSlots] = useState<PortalDocSlotsMap>({});

  useEffect(() => {
    const sync = () => setPortalSlots(getPortalDocSlots());
    sync();
    window.addEventListener(PORTAL_DOC_VERSIONS_UPDATED_EVENT, sync);
    window.addEventListener(DOCS_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PORTAL_DOC_VERSIONS_UPDATED_EVENT, sync);
      window.removeEventListener(DOCS_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const visibleDocs = useMemo(() => {
    const applicable = requirements.filter((r) => r.applicable);
    return applicable.length > 0 ? applicable : requirements;
  }, [requirements]);

  const defaultQuickDocId =
    visibleDocs.find((r) => !form.uploadedDocs[r.id])?.id ?? visibleDocs[0]?.id ?? "";
  const activeQuickDocId = visibleDocs.some((r) => r.id === selectedQuickDocId)
    ? selectedQuickDocId
    : defaultQuickDocId;

  const docRows = useMemo(() => {
    return visibleDocs.map((req) => {
      const localUpload = form.uploadedDocs[req.id];
      const slotKey = inferSlotKeyFromComplianceDoc({ name: req.name, type: req.id });
      const syncedSlot = slotKey ? portalSlots[slotKey] : undefined;
      const version = syncedSlot?.currentVersion ?? (localUpload ? 1 : 0);
      const fileName = syncedSlot?.fileName ?? localUpload?.fileName ?? "";
      const rowStatus: RowStatus = localUpload
        ? mapToRowStatus(localUpload)
        : syncedSlot
        ? syncedSlot.status === "verified"
          ? "Verified"
          : "Pending"
        : "Not Submitted";
      return {
        req,
        localUpload,
        syncedSlot,
        version,
        fileName,
        rowStatus,
      };
    });
  }, [visibleDocs, form.uploadedDocs, portalSlots]);

  const totalCount = docRows.length || 1;
  const verifiedCount = docRows.filter((d) => d.rowStatus === "Verified").length;
  const pendingCount = docRows.filter((d) => d.rowStatus === "Pending").length;
  const uploadedOrVerifiedCount = docRows.filter((d) => d.rowStatus !== "Not Submitted").length;
  const completionPct = Math.round((uploadedOrVerifiedCount / totalCount) * 100);
  const overallStatusText =
    verifiedCount === totalCount ? "VERIFIED" : pendingCount > 0 ? "IN REVIEW" : "PENDING";

  const versionHistoryFeed = useMemo(() => {
    const items: {
      key: string;
      docId: string;
      docLabel: string;
      version: number;
      fileName: string;
      uploadedFrom: string;
      uploadDate: string;
    }[] = [];

    for (const row of docRows) {
      if (row.syncedSlot?.versions?.length) {
        for (const ver of row.syncedSlot.versions) {
          items.push({
            key: `${row.req.id}-${ver.id}`,
            docId: row.req.id,
            docLabel: row.req.name,
            version: ver.version,
            fileName: ver.fileName,
            uploadedFrom: ver.uploadedFrom,
            uploadDate: ver.uploadDate,
          });
        }
      } else if (row.localUpload) {
        items.push({
          key: `${row.req.id}-${row.localUpload.id}`,
          docId: row.req.id,
          docLabel: row.req.name,
          version: 1,
          fileName: row.localUpload.fileName,
          uploadedFrom: modelLabel,
          uploadDate: new Date(row.localUpload.uploadedAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
        });
      }
    }
    return items.slice(0, 10);
  }, [docRows, modelLabel]);

  const triggerUploadForDoc = (docId: string) => {
    setUploadTargetId(docId);
    setTimeout(() => fileInputRef.current?.click(), 20);
  };

  const handleFileChange = (file: File | undefined) => {
    const targetId = uploadTargetId || activeQuickDocId;
    if (!file || !targetId) return;
    const validationErr = validateUploadedDocFile(file, { maxSizeMb: 5 });
    if (validationErr) {
      toast.error(validationErr);
      return;
    }

    setUploadingDocId(targetId);
    const existingUpload = form.uploadedDocs[targetId];
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataUrl = typeof reader.result === "string" ? reader.result : "";
        if (!dataUrl) {
          toast.error("Unable to read selected file.");
          return;
        }
        const id = `ptn_doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        if (existingUpload?.id) {
          await deleteUniversityFileBinary(existingUpload.id);
        }
        await saveUniversityFileBinary(id, dataUrl);
        onUploadComplete(
          targetId,
          {
            id,
            docName: targetId,
            fileName: file.name,
            mimeType: file.type || "application/pdf",
            sizeBytes: file.size,
            uploadedAt: new Date().toISOString(),
            status: "Uploaded",
          },
          file
        );
        toast.success(`Uploaded "${file.name}" — synced across compliance & verification records.`);
      } catch {
        toast.error("Failed to store uploaded document.");
      } finally {
        setUploadingDocId(null);
      }
    };
    reader.onerror = () => {
      setUploadingDocId(null);
      toast.error("Failed to read selected file.");
    };
    reader.readAsDataURL(file);
  };

  const handlePreview = async (docId: string, title: string) => {
    const upload = form.uploadedDocs[docId];
    if (!upload) return;
    const dataUrl = await readUniversityFileBinary(upload.id);
    if (!dataUrl) {
      toast.error("File preview is unavailable in local browser storage.");
      return;
    }
    setPreviewDoc({ title, fileName: upload.fileName, mimeType: upload.mimeType, dataUrl });
  };

  const handleDownload = async (docId: string) => {
    const upload = form.uploadedDocs[docId];
    if (!upload) return;
    const dataUrl = await readUniversityFileBinary(upload.id);
    if (!dataUrl) {
      toast.error("File download is unavailable in local browser storage.");
      return;
    }
    const anchor = document.createElement("a");
    anchor.href = dataUrl;
    anchor.download = upload.fileName;
    anchor.click();
  };

  const handleRemove = async (docId: string, title: string) => {
    const upload = form.uploadedDocs[docId];
    if (upload) {
      await deleteUniversityFileBinary(upload.id);
    }
    onRemoveUpload(docId);
    toast.info(`Removed uploaded file for "${title}".`);
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp"
        className="hidden"
        onChange={(e) => {
          handleFileChange(e.target.files?.[0]);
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
                  {modelLabel} Documents &amp; Verification
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                  <Sparkles className="h-2.5 w-2.5" /> Credentials
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground dark:text-slate-400">
                Upload required KYC, business registration, and compliance certificates and track verification status &amp; versions.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => triggerUploadForDoc(activeQuickDocId)}
              className="inline-flex items-center gap-2 rounded-full bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-all hover:bg-cyan-400 shadow-sm cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" /> Upload Document
            </button>
            <span className="text-[10px] text-muted-foreground dark:text-slate-400">
              PDF, PNG, JPG, WebP · Max 5MB
            </span>
          </div>
        </div>
      </section>

      {(errorBanner || uploadErrorSummary.length > 0) && (
        <div
          role="alert"
          className="space-y-1 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
        >
          {errorBanner && <p className="font-semibold">{errorBanner}</p>}
          {uploadErrorSummary.length > 0 && (
            <ul className="list-disc pl-4 text-[11px]">
              {uploadErrorSummary.slice(0, 4).map((msg) => (
                <li key={msg}>{msg}</li>
              ))}
            </ul>
          )}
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
                {uploadedOrVerifiedCount}/{totalCount} Completed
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
              Applicable records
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
                Upload primary and updated compliance documents in PDF or image format
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {visibleDocs.length > 0 && (
              <select
                aria-label="Select document to upload new version"
                value={activeQuickDocId}
                onChange={(e) => setSelectedQuickDocId(e.target.value)}
                className="h-8 max-w-[210px] rounded-full border border-border bg-background px-3 text-xs text-foreground dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-200"
              >
                {visibleDocs.map((req) => (
                  <option key={req.id} value={req.id}>
                    {req.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => triggerUploadForDoc(activeQuickDocId)}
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
                onClick={() => triggerUploadForDoc(activeQuickDocId)}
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
                        {ver.docLabel} · {ver.uploadedFrom} · {ver.uploadDate}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerUploadForDoc(ver.docId)}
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
                {uploadedOrVerifiedCount}/{totalCount} Verified / Ready
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-400">
              Official certificates, statutory registrations, and partner verification documents
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {docRows.map(({ req, localUpload, version, fileName, rowStatus }) => {
            const isChecked = form.documents.includes(req.id) || Boolean(localUpload);
            const isBusy = uploadingDocId === req.id;
            const StatusIcon =
              rowStatus === "Verified" ? Check : rowStatus === "Rejected" ? X : Clock;

            return (
              <div
                key={req.id}
                className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/80 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:bg-slate-950/40"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="pt-0.5 shrink-0">
                    <Checkbox
                      checked={isChecked}
                      onCheckedChange={() => onToggleReady(req.id)}
                      aria-label={`Mark ${req.name} ready`}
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
                    <FileBadge className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-foreground dark:text-white">{req.name}</p>
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                          REQ_PILL_CLASSES[req.requirementType] ?? REQ_PILL_CLASSES.Optional
                        )}
                      >
                        {req.requirementType}
                      </span>
                      {version > 0 && (
                        <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-bold text-cyan-700 dark:text-cyan-300">
                          v{version}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-400">
                      {req.description}
                    </p>
                    {fileName && (
                      <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground dark:bg-white/5 dark:text-slate-300">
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

                  {localUpload && (
                    <>
                      <button
                        type="button"
                        onClick={() => void handlePreview(req.id, req.name)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                        title="Preview document"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDownload(req.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                        title="Download document"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRemove(req.id, req.name)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
                        title="Remove document"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => triggerUploadForDoc(req.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500 px-4 py-1.5 text-xs font-bold text-slate-950 transition-all hover:bg-cyan-400 disabled:opacity-50 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />{" "}
                    {isBusy
                      ? "Uploading..."
                      : version > 0
                      ? `Update (v${version + 1})`
                      : "Upload"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Dialog open={Boolean(previewDoc)} onOpenChange={(open) => !open && setPreviewDoc(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-sm sm:text-base">
              <FileText className="h-4 w-4 text-cyan-600" />
              {previewDoc?.fileName ?? previewDoc?.title}
            </DialogTitle>
          </DialogHeader>
          {previewDoc &&
            (previewDoc.mimeType === "application/pdf" ||
            previewDoc.fileName.toLowerCase().endsWith(".pdf") ? (
              <iframe
                title={previewDoc.fileName}
                src={previewDoc.dataUrl}
                className="h-[65vh] w-full rounded-lg border"
              />
            ) : (
              <div className="flex max-h-[65vh] items-center justify-center overflow-auto rounded-lg border bg-muted/30 p-2">
                <img
                  src={previewDoc.dataUrl}
                  alt={previewDoc.fileName}
                  className="max-h-[60vh] rounded object-contain"
                />
              </div>
            ))}
        </DialogContent>
      </Dialog>
    </div>
  );
}
