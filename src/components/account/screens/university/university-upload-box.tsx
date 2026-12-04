"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2, Clock, Download, Eye, FileText, RefreshCw, ShieldAlert, Trash2, Upload, X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { regInputCls, RegistrationField } from "../registration-shared";
import {
  deleteUniversityFileBinary,
  readUniversityFileBinary,
  saveUniversityFileBinary,
  validateUploadedDocFile,
  type UploadedUniversityDoc,
  type VerificationStatus,
} from "@/lib/university-registration";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function VerificationStatusBadge({ status }: { status: VerificationStatus }) {
  if (status === "Verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
        <CheckCircle2 className="h-3 w-3" /> Verified
      </span>
    );
  }
  if (status === "Rejected") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:text-rose-300">
        <ShieldAlert className="h-3 w-3" /> Rejected
      </span>
    );
  }
  if (status === "Uploaded") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-700 dark:text-cyan-300">
        <FileText className="h-3 w-3" /> Uploaded
      </span>
    );
  }
  if (status === "Not Uploaded") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
        Not Uploaded
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
      <Clock className="h-3 w-3" /> Pending Verification
    </span>
  );
}

export async function downloadUniversityUploadedDoc(doc: UploadedUniversityDoc): Promise<void> {
  const dataUrl = await readUniversityFileBinary(doc.id);
  if (!dataUrl) {
    toast.error("File preview/download is available in the current browser session after uploading.");
    return;
  }
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = doc.fileName || "document";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

export function UniversityDocumentManager({
  title,
  categories,
  docs,
  onChangeDocs,
  maxSizeMb,
  onChangeMaxSizeMb,
  showError,
}: {
  title: string;
  categories: string[];
  docs: UploadedUniversityDoc[];
  onChangeDocs: (next: UploadedUniversityDoc[]) => void;
  maxSizeMb: 2 | 5 | 10;
  onChangeMaxSizeMb: (mb: 2 | 5 | 10) => void;
  showError?: (field: string) => string | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const replaceTargetIdRef = useRef<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState(categories[0] || "Supporting Documents");
  const [previewDoc, setPreviewDoc] = useState<{ meta: UploadedUniversityDoc; dataUrl: string | null } | null>(null);

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const err = validateUploadedDocFile(
      { name: file.name, size: file.size, type: file.type },
      { maxSizeMb }
    );
    if (err) {
      toast.error(err);
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      const replaceId = replaceTargetIdRef.current;
      replaceTargetIdRef.current = null;

      if (replaceId) {
        const nextId = `udoc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        await saveUniversityFileBinary(nextId, dataUrl);
        await deleteUniversityFileBinary(replaceId);
        onChangeDocs(
          docs.map((d) =>
            d.id === replaceId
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
        toast.success(`Replaced "${file.name}".`);
        return;
      }

      const id = `udoc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await saveUniversityFileBinary(id, dataUrl);
      const nextDoc: UploadedUniversityDoc = {
        id,
        category: selectedCategory,
        documentName: file.name.replace(/\.[^.]+$/, ""),
        documentNumber: "",
        issuingAuthority: "",
        issueDate: "",
        expiryDate: "",
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || "application/pdf",
        uploadedAt: new Date().toISOString(),
        verificationStatus: "Pending Verification",
      };
      onChangeDocs([...docs, nextDoc]);
      toast.success(`Uploaded "${file.name}".`);
    } catch {
      toast.error("Failed to store uploaded file locally.");
    }
  };

  const updateMeta = (id: string, patch: Partial<UploadedUniversityDoc>) => {
    onChangeDocs(docs.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const handlePreview = async (doc: UploadedUniversityDoc) => {
    const dataUrl = await readUniversityFileBinary(doc.id);
    setPreviewDoc({ meta: doc, dataUrl });
  };

  const handleRemove = async (id: string) => {
    await deleteUniversityFileBinary(id);
    onChangeDocs(docs.filter((d) => d.id !== id));
    toast.info("Document removed.");
  };

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10 dark:bg-slate-950/40">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex-1 space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground dark:text-slate-400">
            {title}
          </p>
          <p className="text-[11px] text-muted-foreground">
            PDF recommended for certificates &amp; reports; JPG / PNG / WebP supported for scans &amp; images. Empty files are rejected.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Maximum file size"
            value={String(maxSizeMb)}
            onChange={(e) => onChangeMaxSizeMb(Number(e.target.value) as 2 | 5 | 10)}
            className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs text-foreground dark:border-white/10 dark:bg-slate-950"
          >
            <option value="2">Max 2 MB</option>
            <option value="5">Max 5 MB</option>
            <option value="10">Max 10 MB</option>
          </select>

          <select
            aria-label="Document category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-9 max-w-[230px] rounded-xl border border-border bg-background px-3 text-xs text-foreground dark:border-white/10 dark:bg-slate-950"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handleFilePicked}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              replaceTargetIdRef.current = null;
              inputRef.current?.click();
            }}
            className="gap-1.5 rounded-xl border-violet-500/40 text-violet-700 hover:bg-violet-500/10 dark:text-violet-300 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload File
          </Button>
        </div>
      </div>

      {docs.length > 0 && (
        <div className="space-y-3 pt-1">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="space-y-3 rounded-xl border border-border/80 bg-card/80 p-3.5 dark:border-white/10 dark:bg-slate-900/60"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <FileText className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
                    <span className="truncate text-xs font-semibold text-foreground dark:text-white">
                      {doc.fileName}
                    </span>
                    <VerificationStatusBadge status="Uploaded" />
                    <VerificationStatusBadge status={doc.verificationStatus} />
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {doc.category}
                    {doc.programmeName ? ` · Programme: ${doc.programmeName}` : ""}
                    {doc.academicYear ? ` · Year: ${doc.academicYear}` : ""}
                    {` · ${formatFileSize(doc.fileSize)} · Added ${new Date(doc.uploadedAt).toLocaleDateString()}`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handlePreview(doc)}
                    className="h-8 gap-1 rounded-lg px-2 text-xs cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => downloadUniversityUploadedDoc(doc)}
                    className="h-8 gap-1 rounded-lg px-2 text-xs cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      replaceTargetIdRef.current = doc.id;
                      inputRef.current?.click();
                    }}
                    className="h-8 gap-1 rounded-lg px-2 text-xs cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Replace
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemove(doc.id)}
                    className="h-8 gap-1 rounded-lg px-2 text-xs text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </Button>
                </div>
              </div>

              {doc.verificationStatus === "Rejected" && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                  <span>
                    <span className="font-semibold">Rejection reason:</span>{" "}
                    {doc.verificationRemarks?.trim() || "Document verification failed. Please upload a clear replacement file."}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      replaceTargetIdRef.current = doc.id;
                      inputRef.current?.click();
                    }}
                    className="h-7 gap-1 rounded-lg border-rose-500/40 bg-background/80 px-2.5 text-[11px] text-rose-700 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" /> Upload Replacement
                  </Button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 border-t border-border/50 pt-3 sm:grid-cols-2 lg:grid-cols-3 dark:border-white/10">
                {doc.category.toLowerCase().includes("nba") && (
                  <RegistrationField label="NBA Programme Name">
                    <Input
                      className={regInputCls}
                      placeholder="e.g. B.Tech Computer Science"
                      value={doc.programmeName || ""}
                      onChange={(e) => updateMeta(doc.id, { programmeName: e.target.value })}
                    />
                  </RegistrationField>
                )}
                {doc.category.toLowerCase().includes("aicte") && (
                  <RegistrationField label="Academic Year">
                    <Input
                      className={regInputCls}
                      placeholder="e.g. 2025-26"
                      value={doc.academicYear || ""}
                      onChange={(e) => updateMeta(doc.id, { academicYear: e.target.value })}
                    />
                  </RegistrationField>
                )}
                <RegistrationField label="Document Name">
                  <Input
                    className={regInputCls}
                    placeholder="Document display name"
                    value={doc.documentName}
                    onChange={(e) => updateMeta(doc.id, { documentName: e.target.value })}
                  />
                </RegistrationField>
                <RegistrationField label="Document Number">
                  <Input
                    className={regInputCls}
                    placeholder="Certificate / Reg No."
                    value={doc.documentNumber}
                    onChange={(e) => updateMeta(doc.id, { documentNumber: e.target.value })}
                  />
                </RegistrationField>
                <RegistrationField label="Issuing Authority">
                  <Input
                    className={regInputCls}
                    placeholder="e.g. NAAC / UGC / AICTE"
                    value={doc.issuingAuthority}
                    onChange={(e) => updateMeta(doc.id, { issuingAuthority: e.target.value })}
                  />
                </RegistrationField>
                <RegistrationField label="Issue Date">
                  <Input
                    type="date"
                    className={regInputCls}
                    value={doc.issueDate}
                    onChange={(e) => updateMeta(doc.id, { issueDate: e.target.value })}
                  />
                </RegistrationField>
                <RegistrationField label="Expiry Date" error={showError?.(`doc-${doc.id}-expiryDate`)}>
                  <Input
                    type="date"
                    className={regInputCls}
                    value={doc.expiryDate}
                    onChange={(e) => updateMeta(doc.id, { expiryDate: e.target.value })}
                  />
                </RegistrationField>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewDoc && (
        <UniversityDocPreviewModal
          meta={previewDoc.meta}
          dataUrl={previewDoc.dataUrl}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </div>
  );
}

export function UniversityDocPreviewModal({
  meta,
  dataUrl,
  onClose,
}: {
  meta: UploadedUniversityDoc;
  dataUrl: string | null;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl dark:border-white/15">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3 dark:border-white/10">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground dark:text-white">
              {meta.documentName || meta.fileName}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {meta.category}
              {meta.documentNumber ? ` · #${meta.documentNumber}` : ""}
              {meta.programmeName ? ` · ${meta.programmeName}` : ""}
              {meta.academicYear ? ` · ${meta.academicYear}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {dataUrl && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => downloadUniversityUploadedDoc(meta)}
                className="h-8 gap-1 rounded-lg text-xs cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 rounded-lg p-0 cursor-pointer"
              aria-label="Close preview"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-muted/30 p-4">
          {dataUrl ? (
            meta.mimeType.includes("pdf") ? (
              <iframe
                src={dataUrl}
                title={meta.fileName}
                className="h-[65vh] w-full rounded-xl border border-border"
              />
            ) : (
              <img
                src={dataUrl}
                alt={meta.fileName}
                className="mx-auto max-h-[65vh] rounded-xl object-contain"
              />
            )
          ) : (
            <p className="py-12 text-center text-xs text-muted-foreground">
              Preview available only in this browser session after uploading.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
