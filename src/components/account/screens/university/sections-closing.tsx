"use client";

import { useRef, useState } from "react";
import {
  Building2, Download, Eye, FileCheck, Info, Network, RefreshCw, School, ShieldCheck,
  Target, Trash2, UserRound, Users, X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  regInputCls,
  RegistrationField,
  RegistrationGroupLabel,
  RegistrationReviewRow,
  RegistrationReviewSection,
} from "../registration-shared";
import {
  buildUniversityApplicationPdfBlob,
  computeUniversityCompletion,
  CORE_CONTACT_BLOCKS,
  deleteUniversityFileBinary,
  FUNDING_TYPES,
  INSTITUTION_TYPES,
  OPTIONAL_CONTACT_ROLES,
  parseCsv,
  readUniversityFileBinary,
  saveUniversityFileBinary,
  validateUploadedDocFile,
  type UploadedUniversityDoc,
  type UniversityFormState,
  type UniversitySectionNavId,
} from "@/lib/university-registration";
import {
  buildUniversityDocumentGroups,
  getUniversityDeclarationItems,
  getUniversityDocumentStats,
  mapUniversityStatusToUi,
} from "@/lib/university-document-rules";
import { DocumentRequirementCard } from "../shared/document-requirement-card";
import { DocumentVerificationOverview, type DocumentFilterKey } from "../shared/document-verification-overview";
import { DeclarationsPanel } from "../shared/declarations-panel";
import {
  downloadUniversityUploadedDoc,
  readFileAsDataUrl,
  UniversityDocPreviewModal,
  UniversityDocumentManager,
  VerificationStatusBadge,
} from "./university-upload-box";

type FieldErrorFn = (field: string) => string | null;
type SetFieldFn = <K extends keyof UniversityFormState>(key: K, value: UniversityFormState[K]) => void;

function formatUniversityFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// ============================================================
// 7. DOCUMENTS & DECLARATIONS (Dynamic Rule-Driven Integration)
// ============================================================
export function UniversityDocumentsSection({
  form,
  setField,
  toggleDoc,
  showError,
}: {
  form: UniversityFormState;
  setField: SetFieldFn;
  toggleDoc: (doc: string) => void;
  showError: FieldErrorFn;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadIntentRef = useRef<{ category: string; replaceId?: string } | null>(null);
  const [uploadingCategory, setUploadingCategory] = useState<string | null>(null);
  const [docFilter, setDocFilter] = useState<DocumentFilterKey>("all");
  const [previewDoc, setPreviewDoc] = useState<{ meta: UploadedUniversityDoc; dataUrl: string | null } | null>(null);

  const documentGroups = buildUniversityDocumentGroups(form);
  const stats = getUniversityDocumentStats(documentGroups, form.uploadedDocuments, form.documents);
  const declarationItems = getUniversityDeclarationItems(form);
  const relevantCategories = Array.from(
    new Set(documentGroups.flatMap((g) => g.items.map((item) => item.id)))
  );

  const triggerUploadFor = (category: string, replaceId?: string) => {
    uploadIntentRef.current = { category, replaceId };
    fileInputRef.current?.click();
  };

  const handleRowFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    const intent = uploadIntentRef.current;
    uploadIntentRef.current = null;
    if (!file || !intent) return;

    const err = validateUploadedDocFile(
      { name: file.name, size: file.size, type: file.type },
      { maxSizeMb: form.maxDocSizeMb }
    );
    if (err) {
      toast.error(err);
      return;
    }

    setUploadingCategory(intent.category);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (intent.replaceId) {
        const nextId = `udoc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        await saveUniversityFileBinary(nextId, dataUrl);
        await deleteUniversityFileBinary(intent.replaceId);
        setField(
          "uploadedDocuments",
          form.uploadedDocuments.map((d) =>
            d.id === intent.replaceId
              ? {
                  ...d,
                  id: nextId,
                  fileName: file.name,
                  fileSize: file.size,
                  mimeType: file.type || "application/pdf",
                  uploadedAt: new Date().toISOString(),
                  verificationStatus: "Pending Verification",
                  verificationRemarks: undefined,
                }
              : d
          )
        );
        toast.success(`Replaced file for "${intent.category}".`);
        return;
      }

      const id = `udoc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await saveUniversityFileBinary(id, dataUrl);
      const nextDoc: UploadedUniversityDoc = {
        id,
        category: intent.category,
        documentName: file.name.replace(/\.[^.]+$/, ""),
        documentNumber: "",
        issuingAuthority: "",
        issueDate: "",
        expiryDate: "",
        programmeName: "",
        academicYear: intent.category.toLowerCase().includes("aicte") ? form.academicYear || "" : "",
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || "application/pdf",
        uploadedAt: new Date().toISOString(),
        verificationStatus: "Pending Verification",
      };
      setField("uploadedDocuments", [...form.uploadedDocuments, nextDoc]);
      if (!form.documents.includes(intent.category)) {
        setField("documents", [...form.documents, intent.category]);
      }
      toast.success(`Uploaded "${file.name}" under ${intent.category}.`);
    } catch {
      toast.error("Failed to store uploaded file locally.");
    } finally {
      setUploadingCategory(null);
    }
  };

  const handleRowPreview = async (doc: UploadedUniversityDoc) => {
    const dataUrl = await readUniversityFileBinary(doc.id);
    setPreviewDoc({ meta: doc, dataUrl });
  };

  const handleRowRemove = async (docId: string) => {
    await deleteUniversityFileBinary(docId);
    setField(
      "uploadedDocuments",
      form.uploadedDocuments.filter((d) => d.id !== docId)
    );
    toast.info("Document removed.");
  };

  const updateUploadedMeta = (docId: string, patch: Partial<UploadedUniversityDoc>) => {
    setField(
      "uploadedDocuments",
      form.uploadedDocuments.map((d) => (d.id === docId ? { ...d, ...patch } : d))
    );
  };

  const institutionTypeLabel =
    INSTITUTION_TYPES.find((t) => t.value === form.institutionType)?.label ||
    form.institutionType ||
    form.entityType ||
    "Institution";

  const nextPendingItem = documentGroups
    .flatMap((g) => g.items)
    .find(
      (item) =>
        item.applicable &&
        !form.uploadedDocuments.some(
          (u) => u.category === item.id && u.verificationStatus !== "Rejected"
        )
    );

  const filteredDocumentGroups = documentGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (docFilter === "all") return true;
        const uploads = form.uploadedDocuments.filter((u) => u.category === item.id);
        const hasValidUpload = uploads.some((u) => u.verificationStatus !== "Rejected");
        const hasRejected = uploads.some((u) => u.verificationStatus === "Rejected");
        if (docFilter === "uploaded") return hasValidUpload;
        if (docFilter === "mandatory") return item.applicable && item.requirementType === "Mandatory";
        if (stats.rejectedCount > 0) return hasRejected;
        return item.applicable && item.requirementType === "Mandatory" && !hasValidUpload;
      }),
    }))
    .filter((group) => docFilter === "all" || group.items.length > 0);

  return (
    <div className="space-y-5">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleRowFilePicked}
      />

      <DocumentVerificationOverview
        accent="violet"
        portalBadge={institutionTypeLabel}
        sectionLabel="UNIVERSITY DOCUMENTS & VERIFICATION"
        title="Documents & Verification"
        subtitle={`Upload credentials matched to ${form.institutionName.trim() || "your institution"} and filled specializations.`}
        mandatorySatisfied={stats.mandatorySatisfied}
        mandatoryTotal={stats.mandatoryTotal}
        uploadedCount={stats.uploadedTotal}
        applicableTotal={stats.totalApplicable}
        rejectedCount={stats.rejectedCount}
        activeFilter={docFilter}
        onSelectFilter={setDocFilter}
        onQuickUpload={nextPendingItem ? () => triggerUploadFor(nextPendingItem.id) : undefined}
        quickUploadLabel={
          nextPendingItem?.requirementType === "Mandatory"
            ? "Upload Mandatory File"
            : "Upload Document"
        }
      />

      {showError("documents") && (
        <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-400">
          {showError("documents")}
        </p>
      )}

      {filteredDocumentGroups.length === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-card px-5 py-6 text-xs text-muted-foreground dark:border-white/10">
          <span>No documents currently match this filter.</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setDocFilter("all")}
            className="h-8 rounded-lg px-3 text-xs cursor-pointer"
          >
            Show all documents
          </Button>
        </div>
      )}

      {/* Clean Single-Column Document Upload & Management Groups */}
      {filteredDocumentGroups.map((group) => {
        const groupUploadedCount = group.items.filter((item) =>
          form.uploadedDocuments.some(
            (u) => u.category === item.id && u.verificationStatus !== "Rejected"
          )
        ).length;

        return (
          <div
            key={group.id}
            className="space-y-3 rounded-2xl border border-border bg-card p-5 dark:border-white/10"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <RegistrationGroupLabel dotClass="bg-violet-500">
                  {group.title}
                </RegistrationGroupLabel>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{group.subtitle}</p>
              </div>
              {group.items.length > 0 && (
                <span className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[11px] font-semibold text-foreground dark:border-white/10 dark:text-slate-200">
                  {groupUploadedCount}/{group.items.length} Uploaded
                </span>
              )}
            </div>

            {group.items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-3 text-xs text-muted-foreground dark:border-white/15">
                {group.id === "ACCREDITATION"
                  ? "No accreditation bodies (NAAC, NBA, UGC, AICTE, NIRF, ISO) selected — no uploads required here."
                  : "No conditional placement, research, or domain skills triggered extra documents here."}
              </div>
            ) : (
              <div className="space-y-2.5">
                {group.items.map((item) => {
                  const isChecked = form.documents.includes(item.id);
                  const uploadsForItem = form.uploadedDocuments.filter(
                    (u) => u.category === item.id
                  );
                  const latestUpload = uploadsForItem[uploadsForItem.length - 1];
                  const rejectedUpload = uploadsForItem.find((u) => u.verificationStatus === "Rejected");
                  const activeUpload = rejectedUpload ?? latestUpload;

                  const status = mapUniversityStatusToUi(
                    activeUpload?.verificationStatus,
                    item.applicable,
                    uploadsForItem.length > 0
                  );

                  const reqErr =
                    showError(`docreq-${item.id}`) ||
                    (activeUpload ? showError(`doc-${activeUpload.id}-rejected`) : null);

                  const isSingleInline = !item.allowMultiple && uploadsForItem.length <= 1;

                  return (
                    <DocumentRequirementCard
                      key={item.id}
                      accent="violet"
                      title={item.name}
                      description={item.description}
                      whyRequired={item.whyRequired}
                      sourceSection={item.sourceSection}
                      relatedField={item.relatedField}
                      requirementType={item.requirementType}
                      status={status}
                      applicable={item.applicable}
                      validityNote={item.validityNote}
                      validityAlert={item.validityAlert}
                      fileName={isSingleInline ? activeUpload?.fileName : undefined}
                      fileSizeLabel={
                        isSingleInline && activeUpload ? formatUniversityFileSize(activeUpload.fileSize) : undefined
                      }
                      rejectionReason={
                        isSingleInline ? activeUpload?.verificationRemarks?.trim() : undefined
                      }
                      error={reqErr}
                      checked={item.applicable ? isChecked : undefined}
                      onToggleChecked={item.applicable ? () => toggleDoc(item.id) : undefined}
                      addMoreLabel={
                        item.allowMultiple === "programme"
                          ? "Add Programme"
                          : item.allowMultiple === "year"
                            ? "Add Year"
                            : undefined
                      }
                      isLoading={uploadingCategory === item.id}
                      onUploadClick={() => triggerUploadFor(item.id)}
                      onPreviewClick={
                        isSingleInline && activeUpload ? () => handleRowPreview(activeUpload) : undefined
                      }
                      onDownloadClick={
                        isSingleInline && activeUpload ? () => downloadUniversityUploadedDoc(activeUpload) : undefined
                      }
                      onReplaceClick={
                        isSingleInline && activeUpload && item.applicable
                          ? () => triggerUploadFor(item.id, activeUpload.id)
                          : undefined
                      }
                      onRemoveClick={
                        isSingleInline && activeUpload ? () => handleRowRemove(activeUpload.id) : undefined
                      }
                    >
                      {!isSingleInline && uploadsForItem.length > 0 && (
                        <div className="space-y-2 border-t border-border/50 pt-2.5 dark:border-white/10">
                          {uploadsForItem.map((u) => (
                            <div
                              key={u.id}
                              className="space-y-2 rounded-xl border border-border/70 bg-card/70 p-2.5 text-xs dark:border-white/10"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <p className="truncate font-medium text-foreground dark:text-white">
                                    {u.fileName}
                                  </p>
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                    <span className="text-[11px] text-muted-foreground">
                                      {formatUniversityFileSize(u.fileSize)}
                                    </span>
                                    <VerificationStatusBadge status={u.verificationStatus} />
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-1">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleRowPreview(u)}
                                    className="h-7 gap-1 px-2 text-[11px] cursor-pointer"
                                  >
                                    <Eye className="h-3 w-3" /> Preview
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => downloadUniversityUploadedDoc(u)}
                                    className="h-7 gap-1 px-2 text-[11px] cursor-pointer"
                                  >
                                    <Download className="h-3 w-3" /> Download
                                  </Button>
                                  {item.applicable && (
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => triggerUploadFor(item.id, u.id)}
                                      className="h-7 gap-1 px-2 text-[11px] cursor-pointer"
                                    >
                                      <RefreshCw className="h-3 w-3" /> Replace
                                    </Button>
                                  )}
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleRowRemove(u.id)}
                                    className="h-7 gap-1 px-2 text-[11px] text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                                  >
                                    <Trash2 className="h-3 w-3" /> Remove
                                  </Button>
                                </div>
                              </div>

                              {item.allowMultiple === "programme" && (
                                <Input
                                  className={cn(regInputCls, "h-8 text-xs")}
                                  placeholder="Programme Name (e.g. B.Tech CSE)"
                                  value={u.programmeName || ""}
                                  onChange={(e) =>
                                    updateUploadedMeta(u.id, { programmeName: e.target.value })
                                  }
                                />
                              )}

                              {item.allowMultiple === "year" && (
                                <Input
                                  className={cn(regInputCls, "h-8 text-xs")}
                                  placeholder="Academic Year (e.g. 2025-26)"
                                  value={u.academicYear || ""}
                                  onChange={(e) =>
                                    updateUploadedMeta(u.id, { academicYear: e.target.value })
                                  }
                                />
                              )}

                              {u.verificationStatus === "Rejected" && (
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] text-rose-700 dark:text-rose-300">
                                  <span>
                                    <span className="font-semibold">Resubmission Required:</span>{" "}
                                    {u.verificationRemarks?.trim() || "Please upload a clear replacement file."}
                                  </span>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => triggerUploadFor(item.id, u.id)}
                                    className="h-6 gap-1 rounded px-2 text-[10px] border-rose-500/40 text-rose-700 cursor-pointer"
                                  >
                                    <RefreshCw className="h-2.5 w-2.5" /> Resubmit File
                                  </Button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </DocumentRequirementCard>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      <details className="rounded-2xl border border-border bg-card p-4 dark:border-white/10">
        <summary className="cursor-pointer text-xs font-semibold text-foreground dark:text-white">
          Document Reference Metadata, Dates &amp; Size Limit (Optional)
        </summary>
        <div className="mt-4">
          <UniversityDocumentManager
            title="Reference Numbers, Issue/Expiry Dates & Size Limit"
            categories={relevantCategories}
            docs={form.uploadedDocuments}
            onChangeDocs={(next) => setField("uploadedDocuments", next)}
            maxSizeMb={form.maxDocSizeMb}
            onChangeMaxSizeMb={(mb) => setField("maxDocSizeMb", mb)}
            showError={showError}
          />
        </div>
      </details>

      {previewDoc && (
        <UniversityDocPreviewModal
          meta={previewDoc.meta}
          dataUrl={previewDoc.dataUrl}
          onClose={() => setPreviewDoc(null)}
        />
      )}

      <DeclarationsPanel
        accent="violet"
        items={declarationItems}
        accepted={form.declaration}
        onChangeAccepted={(v) => setField("declaration", v)}
        error={showError("declaration")}
        masterLabel={`I accept all 5 declarations above and confirm I am authorized to apply on behalf of ${form.institutionName.trim() || "the institution"}.`}
      />
    </div>
  );
}

// ============================================================
// 8. REVIEW & SUBMIT (Preserved Summaries & Edit + Completion, Preview Modal, Confirm Popup)
// ============================================================
export function UniversityReviewSection({
  form,
  setField,
  showError,
  goToNav,
  onConfirmedSubmit,
}: {
  form: UniversityFormState;
  setField: SetFieldFn;
  showError: FieldErrorFn;
  goToNav: (nav: UniversitySectionNavId) => void;
  onConfirmedSubmit?: () => void;
}) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const completion = computeUniversityCompletion(form);
  const txt = (val: string) =>
    val.trim() ? val.trim() : <span className="text-muted-foreground">Not provided</span>;

  const handleDownloadPreview = () => {
    const blob = buildUniversityApplicationPdfBlob(form);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${form.applicationNo || "university-application-preview"}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success("Downloaded Application Preview PDF.");
  };

  return (
    <div className="space-y-5">
      {/* Temporary Frontend Session State Notice */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-3.5 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
        <span>
          Frontend draft preview mode: entered options and file previews are held temporarily in browser session storage and do not modify backend database records.
        </span>
      </div>

      {/* Overall Registration Completion & Section-wise Status */}
      <div className="space-y-4 rounded-2xl border border-border bg-background/70 p-4 dark:border-white/10 dark:bg-slate-950/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
              Overall Registration Completion
            </p>
            <p className="mt-0.5 text-lg font-bold text-foreground dark:text-white">
              {completion.overallPercent}% Complete · Score {completion.score}/100 ({completion.grade})
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPreviewOpen(true)}
              className="gap-1.5 rounded-xl text-xs cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" /> Application Preview
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadPreview}
              className="gap-1.5 rounded-xl border-violet-500/40 text-violet-700 hover:bg-violet-500/10 dark:text-violet-300 text-xs cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" /> Download Application Preview
            </Button>
          </div>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-violet-600 transition-all"
            style={{ width: `${completion.overallPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {completion.sectionStatuses.map((s) => (
            <button
              key={s.navId}
              type="button"
              onClick={() => goToNav(s.navId)}
              className="flex items-center justify-between rounded-xl border border-border/70 bg-card/80 px-3 py-2 text-left text-xs transition-colors hover:border-violet-500/50 cursor-pointer dark:border-white/10"
            >
              <span className="truncate font-medium text-foreground dark:text-white">{s.title}</span>
              <span
                className={cn(
                  "ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                  s.status === "Complete"
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : s.status === "Missing Required"
                      ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                )}
              >
                {s.status}
              </span>
            </button>
          ))}
        </div>

        {completion.missingSummary.length > 0 && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
            <p className="font-bold">Missing Information Summary ({completion.missingSummary.length})</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {completion.missingSummary.map((msg) => (
                <li key={msg}>{msg}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Preserved & Enhanced Summaries (All 7 Preceding Sections) */}
      <RegistrationReviewSection title="Basic Information" icon={UserRound} accent="violet" onEdit={() => goToNav("university-basic")}>
        <RegistrationReviewRow label="Applicant">{txt(form.applicantName)}</RegistrationReviewRow>
        <RegistrationReviewRow label="Designation / Role">
          {[form.applicantDesignation === "Other" ? form.applicantDesignationOther : form.applicantDesignation, form.applicantRole].filter(Boolean).join(" · ") || txt("")}
        </RegistrationReviewRow>
        <RegistrationReviewRow label="Entity type">{txt(form.entityType)}</RegistrationReviewRow>
        <RegistrationReviewRow label="Email">{txt(form.email)}</RegistrationReviewRow>
        <RegistrationReviewRow label="Phone">{form.countryCode} {form.phone || "Not provided"}</RegistrationReviewRow>
        <RegistrationReviewRow label="Channels">{form.preferredCommunicationChannels.join(", ") || "—"}</RegistrationReviewRow>
        <RegistrationReviewRow label="Preferred Location">{[form.preferredCity, form.preferredState, form.preferredCountry].filter(Boolean).join(", ") || txt("")}</RegistrationReviewRow>
      </RegistrationReviewSection>

      <RegistrationReviewSection title="Institution Profile Summary" icon={Building2} accent="violet" onEdit={() => goToNav("university-institution")}>
        <RegistrationReviewRow label="Institution">{txt(form.institutionName)}</RegistrationReviewRow>
        <RegistrationReviewRow label="Type / Ownership">
          {[INSTITUTION_TYPES.find((t) => t.value === form.institutionType)?.label || form.institutionType, form.ownershipType].filter(Boolean).join(" · ") || txt("")}
        </RegistrationReviewRow>
        <RegistrationReviewRow label="Funding">{FUNDING_TYPES.find((t) => t.value === form.fundingType)?.label || txt("")}</RegistrationReviewRow>
        <RegistrationReviewRow label="AISHE / Reg No.">
          {[form.aisheCode, form.institutionRegNumber].filter(Boolean).join(" · ") || txt("")}
        </RegistrationReviewRow>
        <RegistrationReviewRow label="Affiliation">{txt(form.affiliatingUniversity)}</RegistrationReviewRow>
        <RegistrationReviewRow label="Autonomous">{form.autonomous ? "Yes" : "No"}</RegistrationReviewRow>
        <RegistrationReviewRow label="Location">{[form.city, form.state, form.country].filter(Boolean).join(", ") || txt("")}</RegistrationReviewRow>
        <RegistrationReviewRow label="Campuses Listed">
          {form.campusList.length > 0 ? form.campusList.map((c) => `${c.campusName} (${c.campusType})`).join(", ") : form.campuses || "—"}
        </RegistrationReviewRow>
      </RegistrationReviewSection>

      <RegistrationReviewSection title="Accreditation Summary" icon={ShieldCheck} accent="violet" onEdit={() => goToNav("university-accreditation")}>
        <RegistrationReviewRow label="Bodies">{form.accreditationBodies.join(", ") || "—"}</RegistrationReviewRow>
        <RegistrationReviewRow label="Classification / Level">
          {[form.accreditationClassification, form.accreditationLevel].filter(Boolean).join(" · ") || "—"}
        </RegistrationReviewRow>
        <RegistrationReviewRow label="NAAC Grade / CGPA">
          {[form.accreditationGrade, form.accreditationScore && `${form.accreditationScore} / 4`, form.naacCycle].filter(Boolean).join(" · ") || "—"}
        </RegistrationReviewRow>
        <RegistrationReviewRow label="Accreditation Status">{form.accreditationStatus}</RegistrationReviewRow>
        <RegistrationReviewRow label="Programmes Listed">
          {`NBA: ${form.nbaProgrammes.length} · UGC: ${form.ugcProgrammes.length} · AICTE: ${form.aicteProgrammes.length}`}
        </RegistrationReviewRow>
        <RegistrationReviewRow label="UGC / AICTE">
          {[form.ugcRecognitionStatus && `UGC: ${form.ugcRecognitionStatus}`, form.aicteApprovalStatus && `AICTE: ${form.aicteApprovalStatus}`].filter(Boolean).join(" · ") || "—"}
        </RegistrationReviewRow>
      </RegistrationReviewSection>

      <RegistrationReviewSection title="Academic Details Summary" icon={School} accent="violet" onEdit={() => goToNav("university-academics")}>
        <RegistrationReviewRow label="Year / Calendar">
          {[form.academicYear, form.academicCalendar].filter(Boolean).join(" · ") || "—"}
        </RegistrationReviewRow>
        <RegistrationReviewRow label="Degree Levels">
          {form.offeredDegreeLevels.length > 0 ? form.offeredDegreeLevels.join(", ") : "—"}
        </RegistrationReviewRow>
        <RegistrationReviewRow label="Departments">{parseCsv(form.departments).join(", ") || "—"}</RegistrationReviewRow>
        <RegistrationReviewRow label="Structured Entries">
          {form.departmentEntries.length} department(s) · {form.courseEntries.length} course(s)
        </RegistrationReviewRow>
        <RegistrationReviewRow label="Students">
          {[form.ugStudents && `UG ${form.ugStudents}`, form.pgStudents && `PG ${form.pgStudents}`, form.diplomaStudents && `Diploma ${form.diplomaStudents}`, form.phdStudents && `PhD ${form.phdStudents}`].filter(Boolean).join(" · ") || "—"}
        </RegistrationReviewRow>
        <RegistrationReviewRow label="Faculty / Placement">
          {[form.facultyCount && `${form.facultyCount} faculty`, form.studentFacultyRatioOverride && `Ratio ${form.studentFacultyRatioOverride}`, form.placementRate && `${form.placementRate}% placement`].filter(Boolean).join(" · ") || "—"}
        </RegistrationReviewRow>
        <RegistrationReviewRow label="Cells">
          {[form.hasTrainingCell && "Training cell", form.hasPlacementCell && "Placement cell"].filter(Boolean).join(", ") || "—"}
        </RegistrationReviewRow>
      </RegistrationReviewSection>

      <RegistrationReviewSection title="Authorized Contact Summary" icon={Users} accent="violet" onEdit={() => goToNav("university-contacts")}>
        <RegistrationReviewRow label="Primary Nodal Officer">{form.primaryNodalOfficerKey || "—"}</RegistrationReviewRow>
        {CORE_CONTACT_BLOCKS.map((b) => {
          const c = form.contacts[b.role];
          const desig = c.designation === "Other" && c.customDesignation?.trim() ? c.customDesignation.trim() : c.designation;
          return c.name.trim() ? (
            <RegistrationReviewRow key={b.role} label={b.label}>
              {c.name} {desig ? `— ${desig}` : ""} {c.phone ? `(${c.phone})` : ""}
              {c.isAuthorizedSignatory === "YES" && c.authorizationLetterFileName
                ? ` · Auth Letter: ${c.authorizationLetterFileName}`
                : ""}
            </RegistrationReviewRow>
          ) : null;
        })}
        {form.enabledOptionalContactRoles.map((role) => {
          const c = form.contacts[role];
          const meta = OPTIONAL_CONTACT_ROLES.find((r) => r.role === role);
          const desig = c?.designation === "Other" && c?.customDesignation?.trim() ? c.customDesignation.trim() : c?.designation;
          return c?.name.trim() ? (
            <RegistrationReviewRow key={role} label={meta?.label || role}>
              {c.name} {desig ? `— ${desig}` : ""} {c.phone ? `(${c.phone})` : ""}
            </RegistrationReviewRow>
          ) : null;
        })}
        {form.additionalContacts.length > 0 && (
          <RegistrationReviewRow label="Additional Contacts">
            {form.additionalContacts
              .map((a) => {
                const desig = a.designation === "Other" && a.customDesignation?.trim() ? a.customDesignation.trim() : a.designation || a.roleLabel;
                return `${a.name} (${desig})`;
              })
              .join(", ")}
          </RegistrationReviewRow>
        )}
      </RegistrationReviewSection>

      <RegistrationReviewSection title="Partnership Objectives Summary" icon={Target} accent="violet" onEdit={() => goToNav("university-objectives")}>
        <RegistrationReviewRow label="Selected Objectives">{form.partnershipObjectives.join(", ") || "—"}</RegistrationReviewRow>
        <RegistrationReviewRow label="Primary Goal">{txt(form.objectiveDetails.primaryObjective)}</RegistrationReviewRow>
        <RegistrationReviewRow label="Duration / Model">
          {[form.objectiveDetails.partnershipDuration, form.objectiveDetails.collaborationModel].filter(Boolean).join(" · ") || "—"}
        </RegistrationReviewRow>
      </RegistrationReviewSection>

      <RegistrationReviewSection title="Industry Hierarchy Summary" icon={Network} accent="violet" onEdit={() => goToNav("university-industry")}>
        <RegistrationReviewRow label="Primary Industry">{txt(form.primaryIndustry)}</RegistrationReviewRow>
        <RegistrationReviewRow label="Industry Sub-sector">{txt(form.industrySubSector)}</RegistrationReviewRow>
        <RegistrationReviewRow label="Institution Category">{txt(form.institutionCategory)}</RegistrationReviewRow>
        <RegistrationReviewRow label="Domain">{txt(form.industryDomain)}</RegistrationReviewRow>
        <RegistrationReviewRow label="Specializations">
          {form.industrySpecializations
            .map((s) => (s === "Other" && form.customIndustrySpecialization.trim() ? `Other (${form.customIndustrySpecialization.trim()})` : s))
            .join(", ") || "—"}
        </RegistrationReviewRow>
      </RegistrationReviewSection>

      <RegistrationReviewSection title="Document Upload Summary" icon={FileCheck} accent="violet" onEdit={() => goToNav("university-documents")}>
        <RegistrationReviewRow label="Checklist items">{form.documents.join(", ") || "None marked"}</RegistrationReviewRow>
        <RegistrationReviewRow label="Uploaded Files">
          {form.uploadedDocuments.length === 0 ? (
            "No files uploaded"
          ) : (
            <div className="space-y-1">
              {form.uploadedDocuments.map((d) => (
                <div key={d.id} className="flex flex-wrap items-center gap-2">
                  <span>{d.documentName || d.fileName}</span>
                  <VerificationStatusBadge status={d.verificationStatus} />
                </div>
              ))}
            </div>
          )}
        </RegistrationReviewRow>
        <RegistrationReviewRow label="Declaration">{form.declaration ? "Accepted" : "Not accepted"}</RegistrationReviewRow>
      </RegistrationReviewSection>

      {/* Signatory Confirmation & Final Confirmation Trigger */}
      <div className="space-y-4 rounded-2xl border border-border bg-background/70 p-4 dark:border-white/10 dark:bg-slate-950/40">
        <RegistrationGroupLabel dotClass="bg-violet-500">
          Declaration Confirmation &amp; Authorized Signatory
        </RegistrationGroupLabel>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-xs">
          <Checkbox
            checked={form.accuracyConfirmed}
            onCheckedChange={(v) => setField("accuracyConfirmed", v === true)}
            className="mt-0.5 data-[state=checked]:border-violet-600 data-[state=checked]:bg-violet-600"
          />
          <span>
            I confirm information accuracy across all eight registration sections. <span className="text-amber-500">*</span>
          </span>
        </label>
        {showError("accuracyConfirmed") && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{showError("accuracyConfirmed")}</p>
        )}

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-xs">
          <Checkbox
            checked={form.termsAccepted}
            onCheckedChange={(v) => setField("termsAccepted", v === true)}
            className="mt-0.5 data-[state=checked]:border-violet-600 data-[state=checked]:bg-violet-600"
          />
          <span>
            I accept JOBSONN Partner Terms and Conditions. <span className="text-amber-500">*</span>
          </span>
        </label>
        {showError("termsAccepted") && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{showError("termsAccepted")}</p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <RegistrationField
            label="Authorized Signatory Name"
            required
            error={showError("authorizedSignatoryName")}
            htmlFor="u-auth-sig-name"
            className="flex-1"
          >
            <Input
              id="u-auth-sig-name"
              className={regInputCls}
              placeholder="Type full name of authorized signatory"
              value={form.authorizedSignatoryName}
              onChange={(e) => setField("authorizedSignatoryName", e.target.value)}
            />
          </RegistrationField>
          {onConfirmedSubmit && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(true)}
              className="rounded-xl border-violet-500/40 text-violet-700 hover:bg-violet-500/10 dark:text-violet-300 cursor-pointer"
            >
              Review Final Confirmation Popup
            </Button>
          )}
        </div>
      </div>

      {/* Application Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl dark:border-white/15">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5 dark:border-white/10">
              <div>
                <h4 className="text-sm font-bold text-foreground dark:text-white">
                  Application Preview — {form.institutionName || "University / College Partner"}
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Completion: {completion.overallPercent}% · Score: {completion.score}/100
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setPreviewOpen(false)}
                className="h-8 w-8 rounded-lg p-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-5 text-xs">
              <p><strong>Applicant:</strong> {form.applicantName || "—"} ({form.applicantDesignation || "—"})</p>
              <p><strong>Institution:</strong> {form.institutionName || "—"} ({form.city}, {form.state})</p>
              <p><strong>AISHE Code:</strong> {form.aisheCode || "—"} · <strong>Ownership:</strong> {form.ownershipType || "—"}</p>
              <p><strong>Accreditation:</strong> {form.accreditationBodies.join(", ") || "—"} · Grade {form.accreditationGrade || "—"}</p>
              <p><strong>UGC / AICTE:</strong> {form.ugcRecognitionStatus || "—"} / {form.aicteApprovalStatus || "—"}</p>
              <p><strong>Departments:</strong> {form.departments || "—"} · <strong>Students UG/PG/Dip/PhD:</strong> {form.ugStudents || 0}/{form.pgStudents || 0}/{form.diplomaStudents || 0}/{form.phdStudents || 0}</p>
              <p><strong>Objectives:</strong> {form.partnershipObjectives.join(", ") || "—"}</p>
              <p><strong>Industry Hierarchy:</strong> {[form.primaryIndustry, form.industrySubSector, form.institutionCategory, form.industryDomain].filter(Boolean).join(" · ") || "—"}</p>
              <p><strong>Uploaded Docs:</strong> {form.uploadedDocuments.map((d) => d.fileName).join(", ") || "None"}</p>
              <p><strong>Signatory:</strong> {form.authorizedSignatoryName || "—"}</p>
            </div>
            <div className="flex justify-end gap-2 border-t border-border px-5 py-3 dark:border-white/10">
              <Button type="button" variant="outline" size="sm" onClick={handleDownloadPreview} className="gap-1.5 rounded-xl cursor-pointer">
                <Download className="h-3.5 w-3.5" /> Download PDF
              </Button>
              <Button type="button" size="sm" onClick={() => setPreviewOpen(false)} className="rounded-xl bg-violet-600 text-white cursor-pointer">
                Close Preview
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Final Confirmation Popup */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xl dark:border-white/15">
            <h4 className="text-base font-bold text-foreground dark:text-white">
              Confirm Partner Application Submission
            </h4>
            <p className="text-xs leading-relaxed text-muted-foreground">
              You are submitting the application for <strong>{form.institutionName || "your institution"}</strong> ({completion.overallPercent}% complete) signed by <strong>{form.authorizedSignatoryName || form.applicantName || "Authorized Signatory"}</strong>.
            </p>
            {completion.missingSummary.length > 0 && (
              <p className="rounded-xl bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
                Note: {completion.missingSummary.length} section(s) have incomplete required fields that will be highlighted on submit.
              </p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setConfirmOpen(false)} className="rounded-xl cursor-pointer">
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setConfirmOpen(false);
                  onConfirmedSubmit?.();
                }}
                className="rounded-xl bg-violet-600 text-white hover:bg-violet-500 cursor-pointer"
              >
                Confirm &amp; Submit
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
