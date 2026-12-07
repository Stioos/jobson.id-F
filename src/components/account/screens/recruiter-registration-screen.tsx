"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronLeft,
  Clock,
  Globe,
  Mail,
  MapPin,
  Phone,
  Save,
  Send,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ANNUAL_PLACEMENTS_OPTIONS,
  AVG_TIME_TO_FILL_OPTIONS,
  BUSINESS_TYPES,
  COMMERCIAL_MODEL_OPTIONS,
  COMMON_CITY_SUGGESTIONS,
  DOMAIN_EXPERIENCE_YEARS_OPTIONS,
  HIRING_DOMAIN_OPTIONS,
  INITIAL_PARTNER_FORM,
  PARTNER_DESIGNATION_OPTIONS,
  RECRUITER_TEAM_SIZE_OPTIONS,
  SOURCING_CHANNEL_OPTIONS,
  hydratePartnerForm,
  type PartnerFormState,
  type UploadedPartnerDoc,
} from "@/lib/partner-registration";
import {
  buildPartnerDocumentRequirements,
  getPartnerDeclarationItems,
} from "@/lib/partner-document-rules";
import { INDIAN_STATES } from "@/lib/partner-geo-options";
import {
  inferSlotKeyFromComplianceDoc,
  uploadPortalDocumentVersion,
} from "@/lib/compliance-doc-versions";
import { SearchableCombobox } from "./education/searchable-combobox";
import { PartnerDocumentsView } from "./partner/partner-documents-view";
import { DeclarationsPanel } from "./shared/declarations-panel";
import { RegistrationSuccessView } from "./registration-shared";

export const RECRUITER_SINGLE_PAGE_DRAFT_KEY = "jobsonn_recruiter_reg_v1";

const inputCls =
  "h-10 rounded-xl border-border/80 bg-background/80 text-sm dark:border-white/15 dark:bg-slate-950/60";

const STEPS = [
  { id: 1, title: "Identity & Basics" },
  { id: 2, title: "Capabilities & Territory" },
  { id: 3, title: "Documents & Submit" },
] as const;

function loadDraft(): PartnerFormState {
  const base: PartnerFormState = { ...INITIAL_PARTNER_FORM, model: "RECRUITMENT" };
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(RECRUITER_SINGLE_PAGE_DRAFT_KEY);
    if (!raw) return base;
    return { ...hydratePartnerForm(JSON.parse(raw) as Partial<PartnerFormState>), model: "RECRUITMENT" };
  } catch {
    return base;
  }
}

export function RecruiterRegistrationScreen({
  initialStep = 1,
  onNavigate,
}: {
  initialStep?: 1 | 2 | 3;
  onNavigate?: (sectionId: string) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(initialStep);
  const [form, setForm] = useState<PartnerFormState>(() => loadDraft());
  const [dirtyStep, setDirtyStep] = useState<Record<number, boolean>>({});
  const [submittedResult, setSubmittedResult] = useState<{
    applicationNo: string;
    score: number;
    grade: string;
  } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECRUITER_SINGLE_PAGE_DRAFT_KEY, JSON.stringify(form));
      window.dispatchEvent(new Event("recruiter-registration-updated"));
    } catch {
      // ignore storage failures
    }
  }, [form]);

  const setField = <K extends keyof PartnerFormState>(key: K, value: PartnerFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleArrayField = (
    key: "hiringDomains" | "sourcingChannels" | "documents",
    value: string
  ) => {
    setForm((prev) => {
      const list = prev[key];
      return {
        ...prev,
        [key]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value],
      };
    });
  };

  const handleUploadComplete = (docName: string, meta: UploadedPartnerDoc, file?: File) => {
    setForm((prev) => ({
      ...prev,
      uploadedDocs: { ...prev.uploadedDocs, [docName]: meta },
      documents: prev.documents.includes(docName) ? prev.documents : [...prev.documents, docName],
    }));
    if (file) {
      const slotKey = inferSlotKeyFromComplianceDoc({ name: docName, type: docName });
      if (slotKey) {
        uploadPortalDocumentVersion({
          slotKey,
          file,
          uploadedFrom: "Recruiter Portal",
        });
      }
    }
  };

  const handleRemoveUpload = (docName: string) => {
    setForm((prev) => {
      const nextUploads = { ...prev.uploadedDocs };
      delete nextUploads[docName];
      return {
        ...prev,
        uploadedDocs: nextUploads,
        documents: prev.documents.filter((d) => d !== docName),
      };
    });
  };

  const step1Errors = useMemo(() => {
    const errs: Record<string, string> = {};
    if (!form.applicantName.trim()) errs.applicantName = "Applicant full name is required.";
    if (!form.businessName.trim()) errs.businessName = "Agency / business name is required.";
    if (!form.email.trim()) errs.email = "Work email is required.";
    if (!form.phone.trim()) errs.phone = "Phone number is required.";
    if (!form.city.trim()) errs.city = "City is required.";
    if (!form.state.trim()) errs.state = "State is required.";
    return errs;
  }, [form]);

  const step2Errors = useMemo(() => {
    const errs: Record<string, string> = {};
    if (form.hiringDomains.length === 0) errs.hiringDomains = "Select at least one hiring domain.";
    if (form.sourcingChannels.length === 0) errs.sourcingChannels = "Select at least one sourcing channel.";
    if (!form.recruiterTeamSize.trim()) errs.recruiterTeamSize = "Recruiter team size is required.";
    if (!form.annualPlacements.trim()) errs.annualPlacements = "Annual placements estimate is required.";
    return errs;
  }, [form]);

  const docRequirements = useMemo(() => buildPartnerDocumentRequirements(form), [form]);
  const declarationItems = useMemo(() => getPartnerDeclarationItems(form), [form]);

  const showStep1Err = (field: string) => (dirtyStep[1] ? step1Errors[field] ?? null : null);
  const showStep2Err = (field: string) => (dirtyStep[2] ? step2Errors[field] ?? null : null);

  const handleContinue = () => {
    if (step === 1) {
      if (Object.keys(step1Errors).length > 0) {
        setDirtyStep((p) => ({ ...p, 1: true }));
        toast.error(Object.values(step1Errors)[0]);
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (Object.keys(step2Errors).length > 0) {
        setDirtyStep((p) => ({ ...p, 2: true }));
        toast.error(Object.values(step2Errors)[0]);
        return;
      }
      setStep(3);
    }
  };

  const handleSaveDraft = () => {
    try {
      window.localStorage.setItem(RECRUITER_SINGLE_PAGE_DRAFT_KEY, JSON.stringify(form));
    } catch {
      // ignore quota failures
    }
    toast.success("Recruitment Partner draft saved.");
  };

  const handleSubmit = () => {
    if (Object.keys(step1Errors).length > 0) {
      setDirtyStep((p) => ({ ...p, 1: true }));
      setStep(1);
      toast.error(Object.values(step1Errors)[0]);
      return;
    }
    if (Object.keys(step2Errors).length > 0) {
      setDirtyStep((p) => ({ ...p, 2: true }));
      setStep(2);
      toast.error(Object.values(step2Errors)[0]);
      return;
    }
    if (!form.declaration) {
      setDirtyStep((p) => ({ ...p, 3: true }));
      toast.error("Please accept the declaration terms before submitting.");
      return;
    }
    const uploadedCount = Object.keys(form.uploadedDocs).length;
    const score = Math.min(100, 60 + uploadedCount * 8 + form.hiringDomains.length * 2);
    const grade = score >= 85 ? "A+" : score >= 75 ? "A" : "B+";
    const applicationNo = `JN-REC-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedResult({ applicationNo, score, grade });
    toast.success(`Recruitment Partner application ${applicationNo} submitted!`);
  };

  if (submittedResult) {
    return (
      <RegistrationSuccessView
        applicationNo={submittedResult.applicationNo}
        score={submittedResult.score}
        scoreGrade={submittedResult.grade}
        portalLabel="Recruiter Portal"
        accent="cyan"
        onEditAgain={() => setSubmittedResult(null)}
        onSwitchPortal={() => onNavigate?.("registrations-licences")}
      />
    );
  }

  const verificationBannerStatus =
    Object.keys(form.uploadedDocs).length > 0 ? "IN REVIEW" : "PENDING";

  return (
    <div className="space-y-5">
      {/* Top Status Bar — matches reference VERIFICATION STATUS strip */}
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-card/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-foreground shadow-xs dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200">
        <Clock className="h-3.5 w-3.5 text-muted-foreground dark:text-slate-400 shrink-0" />
        <span>RECRUITMENT PARTNER · VERIFICATION STATUS: {verificationBannerStatus}</span>
      </div>

      {/* Single-Page Registration Card with Dark-Navy 3-Step Banner Header */}
      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft dark:border-white/10 dark:bg-slate-900/70 dark:shadow-none">
        {/* Top Navy Gradient Header Banner */}
        <div className="bg-gradient-to-r from-[#091c47] via-[#102c66] to-[#0b214d] px-5 py-4 text-white sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-cyan-300 ring-1 ring-white/15">
                <BriefcaseBusiness className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-white sm:text-base">
                  Register as Recruitment Partner
                </h2>
                <p className="text-xs text-slate-300">
                  Recruit and place JOBSONN-trained candidates across live hiring mandates.
                </p>
              </div>
            </div>

            {/* Horizontal 1 — 2 — 3 Stepper */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {STEPS.map((s, idx) => {
                const isActive = step === s.id;
                const isDone = step > s.id;
                return (
                  <div key={s.id} className="flex items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(s.id)}
                      className={cn(
                        "flex items-center gap-2 text-xs font-semibold transition-colors cursor-pointer",
                        isActive ? "text-white" : isDone ? "text-cyan-300" : "text-slate-300/70 hover:text-white"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-colors",
                          isActive
                            ? "bg-cyan-400 text-slate-950 shadow-sm shadow-cyan-400/40"
                            : isDone
                            ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                            : "bg-white/10 text-slate-200 ring-1 ring-white/20"
                        )}
                      >
                        {isDone ? <Check className="h-3.5 w-3.5" /> : s.id}
                      </span>
                      <span className="whitespace-nowrap">{s.title}</span>
                    </button>
                    {idx < STEPS.length - 1 && (
                      <span className="hidden h-px w-6 bg-white/20 sm:inline-block" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* White / Theme Card Body */}
        <div className="p-5 sm:p-6 space-y-6">
          {/* Step Section Heading */}
          <div className="flex items-start gap-3 pb-3 border-b border-border/70 dark:border-white/10">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              {step === 1 ? (
                <UserRound className="h-4.5 w-4.5" />
              ) : step === 2 ? (
                <BriefcaseBusiness className="h-4.5 w-4.5" />
              ) : (
                <ShieldCheck className="h-4.5 w-4.5" />
              )}
            </span>
            <div>
              <h3 className="text-sm font-bold text-foreground dark:text-white sm:text-base">
                {STEPS[step - 1].title}
              </h3>
              <p className="text-xs text-muted-foreground dark:text-slate-400">
                {step === 1
                  ? "Core applicant, agency identity, contact, and headquarters details."
                  : step === 2
                  ? "Configure your hiring domains, sourcing channels, capacity, and regional reach."
                  : "Upload required compliance documents, track versions, and submit your partnership application."}
              </p>
            </div>
          </div>

          {/* ─── STEP 1: Compact 3-Column Identity & Basics Grid ─── */}
          {step === 1 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="rec-applicant" className="text-xs font-semibold text-foreground dark:text-slate-200">
                  Applicant Full Name <span className="text-rose-500">*</span>
                </Label>
                <Input
                  id="rec-applicant"
                  value={form.applicantName}
                  onChange={(e) => setField("applicantName", e.target.value)}
                  placeholder="e.g. Rajesh Kumar"
                  className={inputCls}
                />
                {showStep1Err("applicantName") && (
                  <p className="text-[11px] text-rose-500">{showStep1Err("applicantName")}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground dark:text-slate-200">
                  Designation / Role
                </Label>
                <SearchableCombobox
                  options={PARTNER_DESIGNATION_OPTIONS}
                  value={form.applicantDesignation}
                  onChange={(v) => setField("applicantDesignation", v)}
                  placeholder="Select designation"
                  searchPlaceholder="Search designation..."
                  allowManualEntry
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rec-agency" className="text-xs font-semibold text-foreground dark:text-slate-200">
                  Agency / Business Name <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <Building2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="rec-agency"
                    value={form.businessName}
                    onChange={(e) => setField("businessName", e.target.value)}
                    placeholder="e.g. Apex Talent Partners"
                    className={cn(inputCls, "pl-9")}
                  />
                </div>
                {showStep1Err("businessName") && (
                  <p className="text-[11px] text-rose-500">{showStep1Err("businessName")}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground dark:text-slate-200">
                  Business Entity Type
                </Label>
                <SearchableCombobox
                  options={BUSINESS_TYPES}
                  value={form.businessType}
                  onChange={(v) => setField("businessType", v)}
                  placeholder="Select entity type"
                  searchPlaceholder="Search entity type..."
                  allowManualEntry
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rec-email" className="text-xs font-semibold text-foreground dark:text-slate-200">
                  Work Email <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="rec-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setField("email", e.target.value)}
                    placeholder="partnerships@agency.com"
                    className={cn(inputCls, "pl-9")}
                  />
                </div>
                {showStep1Err("email") && (
                  <p className="text-[11px] text-rose-500">{showStep1Err("email")}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rec-phone" className="text-xs font-semibold text-foreground dark:text-slate-200">
                  Phone Number <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="rec-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setField("phone", e.target.value)}
                    placeholder="+91 98765 43210"
                    className={cn(inputCls, "pl-9")}
                  />
                </div>
                {showStep1Err("phone") && (
                  <p className="text-[11px] text-rose-500">{showStep1Err("phone")}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground dark:text-slate-200">
                  State <span className="text-rose-500">*</span>
                </Label>
                <SearchableCombobox
                  options={INDIAN_STATES}
                  value={form.state}
                  onChange={(v) => setField("state", v)}
                  placeholder="Select state"
                  searchPlaceholder="Search state..."
                  allowManualEntry
                />
                {showStep1Err("state") && (
                  <p className="text-[11px] text-rose-500">{showStep1Err("state")}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rec-city" className="text-xs font-semibold text-foreground dark:text-slate-200">
                  HQ City <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="rec-city"
                    value={form.city}
                    onChange={(e) => setField("city", e.target.value)}
                    placeholder="e.g. Bengaluru"
                    className={cn(inputCls, "pl-9")}
                  />
                </div>
                {showStep1Err("city") && (
                  <p className="text-[11px] text-rose-500">{showStep1Err("city")}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rec-website" className="text-xs font-semibold text-foreground dark:text-slate-200">
                  Company Website
                </Label>
                <div className="relative">
                  <Globe className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="rec-website"
                    value={form.website}
                    onChange={(e) => setField("website", e.target.value)}
                    placeholder="https://agency.com"
                    className={cn(inputCls, "pl-9")}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rec-gst" className="text-xs font-semibold text-foreground dark:text-slate-200">
                  GSTIN (Optional)
                </Label>
                <Input
                  id="rec-gst"
                  value={form.gstin}
                  onChange={(e) => setField("gstin", e.target.value.toUpperCase())}
                  placeholder="22AAAAA0000A1Z5"
                  className={inputCls}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rec-pan" className="text-xs font-semibold text-foreground dark:text-slate-200">
                  Business PAN (Optional)
                </Label>
                <Input
                  id="rec-pan"
                  value={form.panNumber}
                  onChange={(e) => setField("panNumber", e.target.value.toUpperCase())}
                  placeholder="AAAAA0000A"
                  className={inputCls}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground dark:text-slate-200">
                  Years in Business
                </Label>
                <SearchableCombobox
                  options={DOMAIN_EXPERIENCE_YEARS_OPTIONS}
                  value={form.yearsInBusiness}
                  onChange={(v) => setField("yearsInBusiness", v)}
                  placeholder="Select experience"
                  allowManualEntry
                />
              </div>
            </div>
          )}

          {/* ─── STEP 2: Capabilities & Territory ─── */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground dark:text-slate-200">
                    Recruiter Team Size <span className="text-rose-500">*</span>
                  </Label>
                  <SearchableCombobox
                    options={RECRUITER_TEAM_SIZE_OPTIONS}
                    value={form.recruiterTeamSize}
                    onChange={(v) => setField("recruiterTeamSize", v)}
                    placeholder="Select team size"
                  />
                  {showStep2Err("recruiterTeamSize") && (
                    <p className="text-[11px] text-rose-500">{showStep2Err("recruiterTeamSize")}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground dark:text-slate-200">
                    Annual Placements <span className="text-rose-500">*</span>
                  </Label>
                  <SearchableCombobox
                    options={ANNUAL_PLACEMENTS_OPTIONS}
                    value={form.annualPlacements}
                    onChange={(v) => setField("annualPlacements", v)}
                    placeholder="Select annual volume"
                  />
                  {showStep2Err("annualPlacements") && (
                    <p className="text-[11px] text-rose-500">{showStep2Err("annualPlacements")}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground dark:text-slate-200">
                    Avg. Time-to-Fill
                  </Label>
                  <SearchableCombobox
                    options={AVG_TIME_TO_FILL_OPTIONS}
                    value={form.avgTimeToFill}
                    onChange={(v) => setField("avgTimeToFill", v)}
                    placeholder="Select turnaround"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground dark:text-slate-200">
                    Primary Hiring City
                  </Label>
                  <SearchableCombobox
                    options={COMMON_CITY_SUGGESTIONS}
                    value={form.preferredCity}
                    onChange={(v) => setField("preferredCity", v)}
                    placeholder="Select city"
                    allowManualEntry
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground dark:text-slate-200">
                    Commercial Model
                  </Label>
                  <SearchableCombobox
                    options={COMMERCIAL_MODEL_OPTIONS}
                    value={form.commercialModel}
                    onChange={(v) => setField("commercialModel", v)}
                    placeholder="Select model"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="rec-turnover" className="text-xs font-semibold text-foreground dark:text-slate-200">
                    Expected Monthly Placements / Revenue
                  </Label>
                  <Input
                    id="rec-turnover"
                    value={form.expectedMonthlyRevenue}
                    onChange={(e) => setField("expectedMonthlyRevenue", e.target.value)}
                    placeholder="e.g. 25 hires / ₹8L"
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Hiring Domains */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-foreground dark:text-slate-200">
                  Hiring Domains <span className="text-rose-500">*</span>
                </Label>
                <div className="flex flex-wrap gap-2">
                  {HIRING_DOMAIN_OPTIONS.map((domain) => {
                    const selected = form.hiringDomains.includes(domain);
                    return (
                      <button
                        key={domain}
                        type="button"
                        onClick={() => toggleArrayField("hiringDomains", domain)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                          selected
                            ? "border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-200"
                            : "border-border bg-background/70 text-muted-foreground hover:border-cyan-500/40 dark:border-white/10 dark:bg-slate-950/40"
                        )}
                      >
                        {selected && <Check className="h-3 w-3" />}
                        {domain}
                      </button>
                    );
                  })}
                </div>
                {showStep2Err("hiringDomains") && (
                  <p className="text-[11px] text-rose-500">{showStep2Err("hiringDomains")}</p>
                )}
              </div>

              {/* Sourcing Channels */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-foreground dark:text-slate-200">
                  Sourcing Channels <span className="text-rose-500">*</span>
                </Label>
                <div className="flex flex-wrap gap-2">
                  {SOURCING_CHANNEL_OPTIONS.map((channel) => {
                    const selected = form.sourcingChannels.includes(channel);
                    return (
                      <button
                        key={channel}
                        type="button"
                        onClick={() => toggleArrayField("sourcingChannels", channel)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                          selected
                            ? "border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-200"
                            : "border-border bg-background/70 text-muted-foreground hover:border-cyan-500/40 dark:border-white/10 dark:bg-slate-950/40"
                        )}
                      >
                        {selected && <Check className="h-3 w-3" />}
                        {channel}
                      </button>
                    );
                  })}
                </div>
                {showStep2Err("sourcingChannels") && (
                  <p className="text-[11px] text-rose-500">{showStep2Err("sourcingChannels")}</p>
                )}
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-muted/20 p-3 dark:border-white/10">
                <Checkbox
                  id="rec-corp-net"
                  checked={form.corporateNetwork}
                  onCheckedChange={(v) => setField("corporateNetwork", Boolean(v))}
                />
                <label htmlFor="rec-corp-net" className="text-xs text-foreground dark:text-slate-200 cursor-pointer">
                  Our agency already manages active corporate hiring mandates across India.
                </label>
              </div>
            </div>
          )}

          {/* ─── STEP 3: Documents & Submit ─── */}
          {step === 3 && (
            <div className="space-y-6">
              <PartnerDocumentsView
                modelLabel="Recruitment Partner"
                requirements={docRequirements}
                form={form}
                uploadErrorSummary={[]}
                onToggleReady={(docId) => toggleArrayField("documents", docId)}
                onUploadComplete={handleUploadComplete}
                onRemoveUpload={handleRemoveUpload}
              />

              <div className="space-y-3 border-t border-border/70 pt-5 dark:border-white/10">
                <h4 className="text-xs font-bold uppercase tracking-wider text-foreground dark:text-white">
                  Partner Declarations &amp; Consent
                </h4>
                <DeclarationsPanel
                  accent="cyan"
                  items={declarationItems}
                  accepted={form.declaration}
                  onChangeAccepted={(v) => setField("declaration", v)}
                  error={dirtyStep[3] && !form.declaration ? "Please accept declarations to submit." : null}
                  masterLabel={`I accept all declarations above for ${form.businessName.trim() || "my organisation"}.`}
                />
              </div>
            </div>
          )}

          {/* Bottom Navigation Bar */}
          <div className="flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
            <p className="text-xs text-muted-foreground dark:text-slate-400">
              {step === 1
                ? "Fields marked with * are required to continue to Step 2."
                : step === 2
                ? "Select your domains, channels & capacity to continue to Step 3."
                : "Upload documents or track versions, then submit your application."}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                  className="h-9 rounded-full px-4 text-xs font-semibold"
                >
                  <ChevronLeft className="mr-1 h-3.5 w-3.5" /> Back
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={handleSaveDraft}
                className="h-9 rounded-full px-4 text-xs font-semibold"
              >
                <Save className="mr-1.5 h-3.5 w-3.5" /> Save Draft
              </Button>
              {step < 3 ? (
                <Button
                  type="button"
                  onClick={handleContinue}
                  className="h-9 rounded-full bg-cyan-500 px-5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
                >
                  {step === 1 ? "Continue to Capabilities" : "Continue to Documents"}
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  className="h-9 rounded-full bg-cyan-500 px-5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
                >
                  <Send className="mr-1.5 h-3.5 w-3.5" /> Submit Application
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
