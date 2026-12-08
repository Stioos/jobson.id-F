"use client";

import { useMemo, useRef, useState } from "react";
import { FileText, Plus, Search, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { UploadedPartnerDoc } from "@/lib/partner-registration";
import {
  mapPartnerStatusToUi,
  type DynamicDocumentRequirement,
} from "@/lib/partner-document-rules";
import {
  deleteUniversityFileBinary,
  readUniversityFileBinary,
  saveUniversityFileBinary,
  validateUploadedDocFile,
} from "@/lib/university-registration";
import { SearchableCombobox, type ComboboxOption } from "../education/searchable-combobox";
import { regInputCls, RegistrationChip, RegistrationField } from "../registration-shared";
import { DocumentRequirementCard } from "../shared/document-requirement-card";

/** Multi-select searchable combobox that toggles tags and renders removable cyan pills below. */
export function MultiTagCombobox({
  options,
  selectedValues,
  onToggle,
  placeholder,
  searchPlaceholder,
  allowManualEntry = true,
  manualEntryPlaceholder = "Add custom value...",
  disabled = false,
}: {
  options: (string | ComboboxOption)[];
  selectedValues: string[];
  onToggle: (value: string) => void;
  placeholder: string;
  searchPlaceholder?: string;
  allowManualEntry?: boolean;
  manualEntryPlaceholder?: string;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <SearchableCombobox
        options={options}
        value=""
        onChange={onToggle}
        selectedValues={selectedValues}
        keepOpenOnSelect
        showSearchIcon
        placeholder={placeholder}
        searchPlaceholder={searchPlaceholder ?? placeholder}
        allowManualEntry={allowManualEntry}
        manualEntryPlaceholder={manualEntryPlaceholder}
        disabled={disabled}
      />
      {selectedValues.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedValues.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1 rounded-full border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-medium text-cyan-800 dark:text-cyan-200"
            >
              <span>{item}</span>
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() => onToggle(item)}
                className="rounded-full p-0.5 hover:bg-cyan-500/20"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Clean single-surface multi-select container with optional live search filter,
 * selected counter/clear control, unambiguous chip states, and conditional "Other" input.
 */
export function MultiSelectChipBox({
  options,
  selectedValues,
  onToggle,
  onClearAll,
  searchPlaceholder = "Filter options...",
  emptyMessage = "Select a parent option above to load options.",
  disabled = false,
  allowCustomAdd = true,
  addPlaceholder = "Type custom skill or option...",
  otherValue,
  onOtherChange,
  otherLabel = "Specify Other",
  otherPlaceholder = "Enter custom value...",
  otherRequired = false,
  otherError,
}: {
  options: string[];
  selectedValues: string[];
  onToggle: (value: string) => void;
  onClearAll?: () => void;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  allowCustomAdd?: boolean;
  addPlaceholder?: string;
  otherValue?: string;
  onOtherChange?: (value: string) => void;
  otherLabel?: string;
  otherPlaceholder?: string;
  otherRequired?: boolean;
  otherError?: string | null;
}) {
  const [query, setQuery] = useState("");
  const [customInput, setCustomInput] = useState("");

  // Include handwritten custom items already added into `selectedValues` right before "Other" so they stay clearly visible as selectable chips.
  const mergedOptions = useMemo(() => {
    const customAdded = selectedValues.filter(
      (val) => !options.some((opt) => opt.toLowerCase() === val.toLowerCase())
    );
    const withoutOther = options.filter((o) => o !== "Other");
    return options.includes("Other")
      ? [...withoutOther, ...customAdded, "Other"]
      : [...options, ...customAdded];
  }, [options, selectedValues]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return mergedOptions;
    return mergedOptions.filter((o) => o.toLowerCase().includes(q));
  }, [mergedOptions, query]);

  const handleAddCustom = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    const existing = mergedOptions.find((o) => o.toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      if (!selectedValues.includes(existing)) {
        onToggle(existing);
      }
    } else {
      onToggle(trimmed);
    }
    setCustomInput("");
    if (query.trim()) setQuery("");
  };

  if (disabled || options.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-3 text-xs text-muted-foreground dark:border-white/10">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-border/70 bg-background/70 p-3.5 dark:border-white/10 dark:bg-slate-950/40">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative min-w-[200px] flex-1 max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-8 w-full rounded-lg border border-border/70 bg-background pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-cyan-500 focus:outline-none dark:border-white/10 dark:bg-slate-900"
          />
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 font-medium",
              selectedValues.length > 0
                ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300"
                : "bg-muted text-muted-foreground"
            )}
          >
            {selectedValues.length} selected
          </span>
          {selectedValues.length > 0 && onClearAll && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {filtered.map((item) => (
            <RegistrationChip
              key={item}
              label={item}
              selected={selectedValues.includes(item)}
              onToggle={() => onToggle(item)}
            />
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">No matching options for &ldquo;{query}&rdquo;.</p>
      )}

      {allowCustomAdd && (
        <div className="flex items-center gap-2 border-t border-border/50 pt-2.5 dark:border-white/10">
          <Input
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                handleAddCustom();
              }
            }}
            placeholder={addPlaceholder}
            className="h-8 flex-1 rounded-lg bg-background text-xs dark:border-white/10 dark:bg-slate-900"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddCustom}
            disabled={!customInput.trim()}
            className="h-8 shrink-0 rounded-lg border-cyan-500/40 px-3 text-xs font-medium text-cyan-700 hover:bg-cyan-500/10 dark:text-cyan-300"
          >
            <Plus className="mr-1 h-3.5 w-3.5" />
            Add
          </Button>
        </div>
      )}

      {selectedValues.includes("Other") && onOtherChange && (
        <RegistrationField
          label={otherLabel}
          required={otherRequired}
          error={otherError}
          className="pt-1"
        >
          <Input
            className={regInputCls}
            placeholder={otherPlaceholder}
            value={otherValue ?? ""}
            onChange={(e) => onOtherChange(e.target.value)}
          />
        </RegistrationField>
      )}
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Interactive Partner document card backed by DocumentRequirementCard + IndexedDB persistence.
 * Supports full dynamic context (whyRequired, sourceSection, relatedField, requirementType),
 * loading state, preview, download, replace, remove, and resubmission handling.
 */
export function PartnerDocumentRow({
  docName,
  requirement,
  optional = false,
  markedReady,
  uploadedDoc,
  error,
  uploadInputId,
  onToggleReady,
  onUploadComplete,
  onRemoveUpload,
}: {
  docName: string;
  requirement?: DynamicDocumentRequirement;
  optional?: boolean;
  markedReady: boolean;
  uploadedDoc?: UploadedPartnerDoc;
  error?: string | null;
  uploadInputId?: string;
  onToggleReady: () => void;
  onUploadComplete: (meta: UploadedPartnerDoc, file?: File) => void;
  onRemoveUpload: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const applicable = requirement ? requirement.applicable : true;
  const uiStatus = mapPartnerStatusToUi(uploadedDoc?.status, applicable, Boolean(uploadedDoc));
  const isChecked = markedReady || Boolean(uploadedDoc);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    const validationErr = validateUploadedDocFile(file, { maxSizeMb: 5 });
    if (validationErr) {
      toast.error(validationErr);
      return;
    }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataUrl = typeof reader.result === "string" ? reader.result : "";
        if (!dataUrl) {
          toast.error("Unable to read selected file.");
          return;
        }
        const id = `ptn_doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        if (uploadedDoc?.id) {
          await deleteUniversityFileBinary(uploadedDoc.id);
        }
        await saveUniversityFileBinary(id, dataUrl);
        onUploadComplete({
          id,
          docName,
          fileName: file.name,
          mimeType: file.type || "application/pdf",
          sizeBytes: file.size,
          uploadedAt: new Date().toISOString(),
          status: "Uploaded",
        }, file);
        toast.success(`Uploaded "${file.name}".`);
      } catch {
        toast.error("Failed to save uploaded file locally.");
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = () => {
      setUploading(false);
      toast.error("Failed to read selected file.");
    };
    reader.readAsDataURL(file);
  };

  const handlePreview = async () => {
    if (!uploadedDoc) return;
    const dataUrl = await readUniversityFileBinary(uploadedDoc.id);
    if (!dataUrl) {
      toast.error("File preview is unavailable in local browser storage.");
      return;
    }
    setPreviewDataUrl(dataUrl);
    setPreviewOpen(true);
  };

  const handleDownload = async () => {
    if (!uploadedDoc) return;
    const dataUrl = await readUniversityFileBinary(uploadedDoc.id);
    if (!dataUrl) {
      toast.error("File download is unavailable in local browser storage.");
      return;
    }
    const anchor = document.createElement("a");
    anchor.href = dataUrl;
    anchor.download = uploadedDoc.fileName;
    anchor.click();
  };

  const handleRemove = async () => {
    if (uploadedDoc) {
      await deleteUniversityFileBinary(uploadedDoc.id);
    }
    onRemoveUpload();
    toast.info(`Removed uploaded file for "${requirement?.name ?? docName}".`);
  };

  return (
    <>
      <input
        id={uploadInputId}
        ref={inputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp"
        className="hidden"
        onChange={(e) => {
          void handleFileChange(e.target.files?.[0]);
          e.currentTarget.value = "";
        }}
      />

      <DocumentRequirementCard
        accent="cyan"
        title={requirement?.name ?? docName}
        description={
          requirement?.description ??
          (optional
            ? "Supporting documentation relevant to your partnership profile."
            : "Required compliance / verification document for partner onboarding.")
        }
        whyRequired={
          requirement?.whyRequired ??
          "Used by our verification team to validate your partner registration details."
        }
        sourceSection={requirement?.sourceSection ?? "Partner Registration"}
        relatedField={requirement?.relatedField}
        requirementType={requirement?.requirementType ?? (optional ? "Optional" : "Mandatory")}
        status={uiStatus}
        applicable={applicable}
        validityNote={requirement?.validityNote}
        validityAlert={requirement?.validityAlert}
        fileName={uploadedDoc?.fileName}
        fileSizeLabel={uploadedDoc ? formatFileSize(uploadedDoc.sizeBytes) : undefined}
        rejectionReason={uploadedDoc?.rejectionReason}
        error={error}
        checked={applicable ? isChecked : undefined}
        onToggleChecked={applicable ? onToggleReady : undefined}
        isLoading={uploading}
        onUploadClick={() => inputRef.current?.click()}
        onPreviewClick={uploadedDoc ? () => void handlePreview() : undefined}
        onDownloadClick={uploadedDoc ? () => void handleDownload() : undefined}
        onReplaceClick={uploadedDoc && applicable ? () => inputRef.current?.click() : undefined}
        onRemoveClick={uploadedDoc ? () => void handleRemove() : undefined}
      />

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-sm sm:text-base">
              <FileText className="h-4 w-4 text-cyan-600" />
              {uploadedDoc?.fileName ?? (requirement?.name ?? docName)}
            </DialogTitle>
          </DialogHeader>
          {previewDataUrl && (
            uploadedDoc?.mimeType === "application/pdf" || uploadedDoc?.fileName.toLowerCase().endsWith(".pdf") ? (
              <iframe title={uploadedDoc?.fileName ?? docName} src={previewDataUrl} className="h-[65vh] w-full rounded-lg border" />
            ) : (
              <div className="flex max-h-[65vh] items-center justify-center overflow-auto rounded-lg border bg-muted/30 p-2">
                <img src={previewDataUrl} alt={uploadedDoc?.fileName ?? docName} className="max-h-[60vh] rounded object-contain" />
              </div>
            )
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

/**
 * Reusable banner surfacing Industry Hierarchy-derived suggestions on Business Profile,
 * Experience, and Centre / Model Details without automatically altering user selections.
 */
export function IndustrySuggestionBanner({
  contextLabel,
  suggestions,
  onApply,
}: {
  contextLabel: string;
  suggestions: string[];
  onApply: () => void;
}) {
  if (suggestions.length === 0) return null;
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-cyan-500/30 bg-cyan-500/[0.04] px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:bg-cyan-950/15">
      <div className="space-y-0.5">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground dark:text-white">
          <Sparkles className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
          Industry Hierarchy suggestions for {contextLabel}
        </p>
        <p className="text-[11px] text-muted-foreground">
          Suggested additions: <span className="font-medium text-foreground dark:text-slate-200">{suggestions.join(", ")}</span>
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onApply}
        className="h-7 shrink-0 self-start rounded-full border-cyan-500/40 px-3 text-xs font-medium text-cyan-700 hover:bg-cyan-500/10 sm:self-center dark:text-cyan-300"
      >
        <Plus className="mr-1 h-3 w-3" />
        Apply suggestions
      </Button>
    </div>
  );
}
