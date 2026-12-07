"use client";

import { useState, useRef } from "react";
import {
  FileText, Upload, Check, X, Clock, ShieldCheck, FileBadge,
  Award, Briefcase, IdCard, Users, ChevronRight, FileStack, Plus, Trash2, Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEmployeeProfile } from "@/hooks/use-employee-profile";

type VerificationStatus = "Verified" | "Pending" | "Rejected" | "Not Submitted";

interface ResumeDocumentsScreenProps {
  onNavigate?: (sectionId: string) => void;
}

const DOC_ICONS: Record<string, typeof FileBadge> = {
  "edu-certs": FileBadge,
  "exp-letters": Briefcase,
  certs: Award,
  identity: IdCard,
};

export function ResumeDocumentsScreen({ onNavigate }: ResumeDocumentsScreenProps) {
  const { profile, updateProfile } = useEmployeeProfile();
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const [docUploadTarget, setDocUploadTarget] = useState<string | null>(null);
  const [showRefForm, setShowRefForm] = useState(false);
  const [newRef, setNewRef] = useState({ name: "", designation: "", contact: "" });

  const resumes = profile.resumes ?? [];
  const documents = profile.verificationDocs ?? [];
  const references = profile.references ?? [];

  const statusStyles: Record<VerificationStatus, string> = {
    Verified: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    Pending: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    Rejected: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
    "Not Submitted": "bg-slate-500/15 text-slate-600 dark:text-slate-400",
  };
  const statusIcons: Record<VerificationStatus, typeof Check> = {
    Verified: Check,
    Pending: Clock,
    Rejected: X,
    "Not Submitted": Clock,
  };

  const verifiedCount = documents.filter((d) => d.status === "Verified").length;
  const pendingCount = documents.filter((d) => d.status === "Pending").length;
  const totalDocs = documents.length || 4;
  const completionPct = Math.round((verifiedCount / totalDocs) * 100);
  const overallStatusText =
    verifiedCount === totalDocs ? "VERIFIED" : pendingCount > 0 ? "IN REVIEW" : "PENDING";

  // ─── Upload handlers ───
  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size exceeds 10MB limit.");
      return;
    }
    const nextVersion = resumes.length + 1;
    const newResume = {
      id: `r${Date.now()}`,
      label: `Resume v${nextVersion} — ${file.name.replace(/\.[^.]+$/, "")}`,
      fileName: file.name,
      updatedAt: "just now",
      isPrimary: resumes.length === 0,
      version: nextVersion,
    };
    updateProfile({ resumes: [newResume, ...resumes] });
    toast.success(`Resume "${file.name}" (v${nextVersion}) uploaded successfully!`);
    if (resumeInputRef.current) resumeInputRef.current.value = "";
  };

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !docUploadTarget) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size exceeds 10MB limit.");
      return;
    }
    const targetDoc = documents.find((d) => d.id === docUploadTarget);
    const nextVersion = (targetDoc?.version ?? 0) + 1;
    const updatedDocs = documents.map((d) =>
      d.id === docUploadTarget
        ? {
            ...d,
            fileName: file.name,
            status: "Pending" as VerificationStatus,
            version: nextVersion,
            updatedAt: "just now",
          }
        : d
    );
    updateProfile({ verificationDocs: updatedDocs });
    toast.success(`"${file.name}" (v${nextVersion}) uploaded for ${targetDoc?.label ?? docUploadTarget}. Verification pending.`);
    setDocUploadTarget(null);
    if (docInputRef.current) docInputRef.current.value = "";
  };

  const triggerDocUpload = (docId: string) => {
    setDocUploadTarget(docId);
    setTimeout(() => docInputRef.current?.click(), 50);
  };

  const handleDeleteResume = (id: string) => {
    updateProfile({ resumes: resumes.filter((r) => r.id !== id) });
    toast.success("Resume version removed.");
  };

  const handleAddReference = () => {
    if (!newRef.name.trim() || !newRef.contact.trim()) {
      toast.error("Please fill in the reference name and contact.");
      return;
    }
    updateProfile({
      references: [
        ...references,
        {
          id: `ref${Date.now()}`,
          name: newRef.name.trim(),
          designation: newRef.designation.trim(),
          contact: newRef.contact.trim(),
          status: "Pending" as const,
        },
      ],
    });
    setNewRef({ name: "", designation: "", contact: "" });
    setShowRefForm(false);
    toast.success("Reference added successfully!");
  };

  const handleDeleteReference = (id: string) => {
    updateProfile({ references: references.filter((r) => r.id !== id) });
    toast.success("Reference removed.");
  };

  return (
    <div className="space-y-6">
      {/* Hidden file inputs */}
      <input ref={resumeInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} className="hidden" />
      <input ref={docInputRef} type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={handleDocUpload} className="hidden" />

      {/* Top Verification Status Pill Bar */}
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-card/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-foreground shadow-xs dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200">
        <Clock className="h-3.5 w-3.5 text-muted-foreground dark:text-slate-400 shrink-0" />
        <span>
          RESUME, DOCUMENTS &amp; VERIFICATION · VERIFICATION STATUS: {overallStatusText}
        </span>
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
                  Resume, Documents &amp; Verification
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                  <Sparkles className="h-2.5 w-2.5" /> Credentials
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground dark:text-slate-400">
                Manage your primary and tailored resumes, upload verification credentials, and maintain professional references.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => resumeInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-all hover:bg-cyan-400 shadow-sm cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" /> Upload Resume
            </button>
            <span className="text-[10px] text-muted-foreground dark:text-slate-400">
              PDF, DOC, DOCX · Max 10MB
            </span>
          </div>
        </div>
      </section>

      {/* Verification Status */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <div className="flex items-start gap-3 pb-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
            <ShieldCheck className="h-4.5 w-4.5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-foreground dark:text-white">Verification Status</h3>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                {verifiedCount}/{totalDocs} Completed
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
              {verifiedCount} of {totalDocs} approved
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
            <p className="mt-2 text-2xl font-extrabold text-foreground dark:text-white">{totalDocs}</p>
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

      {/* Resume Versions */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border/70 dark:border-white/10">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              <FileStack className="h-4.5 w-4.5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-foreground dark:text-white">Resume Versions</h3>
                <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
                  {resumes.length} {resumes.length === 1 ? "Version" : "Versions"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-400">
                Upload primary and tailored resumes in PDF or Word format
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => resumeInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" /> Upload New Version
          </button>
        </div>

        <div className="mt-4">
          {resumes.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-border/80 bg-background/40 px-4 py-10 text-center dark:border-white/10 dark:bg-slate-950/30">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-muted-foreground dark:bg-white/5 dark:text-slate-300">
                <FileText className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-bold text-foreground dark:text-white">
                No resumes uploaded yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground dark:text-slate-400">
                Upload your latest resume to apply for positions and complete verification.
              </p>
              <button
                type="button"
                onClick={() => resumeInputRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-all hover:bg-cyan-400 shadow-sm cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" /> Upload Resume
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {resumes.map((r, idx) => (
                <div
                  key={r.id}
                  className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/80 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:bg-slate-950/40"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                      <FileText className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-foreground dark:text-white">{r.label}</p>
                        <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-bold text-cyan-700 dark:text-cyan-300">
                          v{r.version ?? resumes.length - idx}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-400">
                        {r.fileName} · Updated {r.updatedAt}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.isPrimary && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <Check className="h-3 w-3" /> Primary
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => resumeInputRef.current?.click()}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                      aria-label="Upload new resume version"
                    >
                      <Upload className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteResume(r.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500 dark:hover:bg-rose-500/15 cursor-pointer"
                      aria-label="Delete resume"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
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
                {verifiedCount}/{totalDocs} Verified
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-400">
              Official certificates, employment records, and identification documents
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {documents.map((doc) => {
            const Icon = DOC_ICONS[doc.id] || FileBadge;
            const StatusIcon = statusIcons[doc.status];
            return (
              <div
                key={doc.id}
                className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/80 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:bg-slate-950/40"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      doc.status === "Verified"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : doc.status === "Pending"
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        : "bg-muted text-muted-foreground dark:bg-white/5 dark:text-slate-300"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-foreground dark:text-white">{doc.label}</p>
                      {doc.version > 0 && (
                        <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-bold text-cyan-700 dark:text-cyan-300">
                          v{doc.version}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-400">{doc.desc}</p>
                    {doc.fileName && (
                      <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground dark:bg-white/5 dark:text-slate-300">
                        <FileText className="h-3 w-3" /> {doc.fileName}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
                      statusStyles[doc.status]
                    )}
                  >
                    <StatusIcon className="h-3 w-3" /> {doc.status}
                  </span>
                  {doc.status !== "Verified" && (
                    <button
                      type="button"
                      onClick={() => triggerDocUpload(doc.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500 px-4 py-1.5 text-xs font-bold text-slate-950 transition-all hover:bg-cyan-400 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />{" "}
                      {doc.status === "Not Submitted" ? "Upload" : `Update (v${doc.version + 1})`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* References */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <div className="flex items-center justify-between pb-4">
          <div className="flex items-center gap-2.5">
            <Users className="h-4.5 w-4.5 text-purple-600 dark:text-purple-400" />
            <h3 className="text-base font-bold text-foreground dark:text-white">References</h3>
          </div>
          <button type="button" onClick={() => setShowRefForm((v) => !v)} className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 hover:underline dark:text-cyan-400 cursor-pointer">
            {showRefForm ? "Cancel" : "+ Add Reference"}
          </button>
        </div>

        {/* Add Reference Form */}
        {showRefForm && (
          <div className="mb-4 grid grid-cols-1 gap-3 rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground">Name *</Label>
              <Input value={newRef.name} onChange={(e) => setNewRef({ ...newRef, name: e.target.value })} placeholder="e.g. Rajesh Sharma" className="h-9 rounded-lg" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground">Designation</Label>
              <Input value={newRef.designation} onChange={(e) => setNewRef({ ...newRef, designation: e.target.value })} placeholder="e.g. Engineering Manager" className="h-9 rounded-lg" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-semibold text-muted-foreground">Email / Phone *</Label>
              <Input value={newRef.contact} onChange={(e) => setNewRef({ ...newRef, contact: e.target.value })} placeholder="e.g. rajesh@example.com" className="h-9 rounded-lg" />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <Button type="button" onClick={handleAddReference} className="h-9 rounded-lg bg-cyan-500 text-xs font-bold text-slate-950 hover:bg-cyan-400">
                <Plus className="h-3.5 w-3.5 mr-1" /> Add Reference
              </Button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {references.map((ref) => (
            <div key={ref.id} className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/80 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:bg-slate-950/40">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400"><Users className="h-5 w-5" /></span>
                <div>
                  <p className="text-sm font-bold text-foreground dark:text-white">{ref.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-400">{ref.designation}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-500">{ref.contact}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", ref.status === "Verified" ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/15 text-amber-600 dark:text-amber-400")}>
                  {ref.status === "Verified" ? <Check className="h-3 w-3" /> : <Clock className="h-3 w-3" />} {ref.status}
                </span>
                <button type="button" onClick={() => handleDeleteReference(ref.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500 dark:hover:bg-rose-500/15 cursor-pointer" aria-label="Delete reference"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Complete CTA */}
      <section className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-card p-5 dark:via-slate-900/80 dark:to-slate-900">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"><ShieldCheck className="h-5 w-5" /></span>
            <div>
              <p className="text-sm font-bold text-foreground dark:text-white">Profile Verification</p>
              <p className="text-xs text-muted-foreground dark:text-slate-400">Complete all document uploads to submit for verification</p>
            </div>
          </div>
          <button type="button" onClick={() => onNavigate?.("home")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-emerald-400 cursor-pointer">
            Back to Overview <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}
