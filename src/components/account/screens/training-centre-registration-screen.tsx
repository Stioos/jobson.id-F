"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  FileCheck,
  GraduationCap,
  MapPin,
  Star,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNav } from "@/lib/store";
import { LEAD_SOURCES, partnerApplications, programs } from "@/lib/partner-data";
import type { PartnerApplication } from "@/lib/partner-types";
import { INDIAN_STATES } from "@/lib/partner-geo-options";
import {
  CENTRE_AMENITIES,
  CENTRE_READINESS_OPTIONS,
  COMMERCIAL_MODEL_OPTIONS,
  FUNDING_SOURCE_OPTIONS,
  INVESTMENT_OPTIONS,
  OWNERSHIP_OPTIONS,
  PARTNER_DESIGNATION_OPTIONS,
} from "@/lib/partner-registration";
import {
  DOCS_UPDATED_EVENT,
  PORTAL_DOC_VERSIONS_UPDATED_EVENT,
  SLOT_SPECS,
  getPortalDocSlots,
  uploadPortalDocumentVersion,
  type PortalDocSlotKey,
  type PortalDocSlotsMap,
} from "@/lib/compliance-doc-versions";
import {
  INITIAL_TRAINING_CENTRE_FORM,
  TC_AFFILIATION_OPTIONS,
  TC_DECLARATION_ITEMS,
  TC_LEARNER_SEGMENTS,
  TC_ORG_TYPES,
  TC_QUALITY_CERTIFICATIONS,
  TC_TRAINING_DOMAINS,
  TC_TRAINING_MODES,
  TRAINING_CENTRE_DRAFT_KEY,
  TRAINING_CENTRE_NAV_ORDER,
  TRAINING_CENTRE_UPDATED_EVENT,
  computeTrainingCentreCompletion,
  hydrateTrainingCentreForm,
  resolveTrainingCentreStepMeta,
  validateTrainingCentreStep,
  type TrainingCentreFormState,
  type TrainingCentreSectionNavId,
} from "@/lib/training-centre-registration";
import { SearchableCombobox } from "./education/searchable-combobox";
import {
  RegistrationCheckTile,
  RegistrationChip,
  RegistrationField,
  RegistrationGroupLabel,
  RegistrationReviewRow,
  RegistrationReviewSection,
  RegistrationStepCard,
  RegistrationSuccessView,
  regInputCls,
} from "./registration-shared";
import { DeclarationsPanel } from "./shared/declarations-panel";
import {
  TC_DOCUMENT_SLOTS,
  TrainingCentreDocumentsView,
} from "./training-centre/training-centre-documents-view";

const SUBMITTED_APPS_STORAGE_KEY = "jobsonn_submitted_partner_applications";

function loadTrainingCentreDraft(): TrainingCentreFormState {
  if (typeof window === "undefined") return INITIAL_TRAINING_CENTRE_FORM;
  try {
    const raw = window.localStorage.getItem(TRAINING_CENTRE_DRAFT_KEY);
    if (!raw) return hydrateTrainingCentreForm(null);
    return hydrateTrainingCentreForm(JSON.parse(raw) as Record<string, unknown>);
  } catch {
    return hydrateTrainingCentreForm(null);
  }
}

export function TrainingCentreRegistrationScreen({
  activeSection = "tc-basic",
  onNavigate,
  onContinue,
  onExit,
}: {
  activeSection?: TrainingCentreSectionNavId;
  onNavigate?: (sectionId: string) => void;
  onContinue?: () => void;
  onExit?: () => void;
}) {
  const { navigate } = useNav();
  const [form, setForm] = useState<TrainingCentreFormState>(() => loadTrainingCentreDraft());
  const [dirtySteps, setDirtySteps] = useState<Record<string, boolean>>({});
  const [docSlots, setDocSlots] = useState<PortalDocSlotsMap>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<PartnerApplication | null>(null);

  const navIdx = Math.max(0, TRAINING_CENTRE_NAV_ORDER.indexOf(activeSection));
  const currentNav = TRAINING_CENTRE_NAV_ORDER[navIdx] ?? "tc-basic";
  const currentMeta = resolveTrainingCentreStepMeta(currentNav);

  const errors = useMemo(
    () => validateTrainingCentreStep(currentMeta.stepId, form),
    [currentMeta.stepId, form]
  );
  const hasErrors = Object.keys(errors).length > 0;
  const showError = (field: string) => (dirtySteps[currentMeta.stepId] ? errors[field] ?? null : null);

  const completion = useMemo(() => computeTrainingCentreCompletion(form), [form]);

  // Persist draft and notify dashboard sidebar badges
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          TRAINING_CENTRE_DRAFT_KEY,
          JSON.stringify({ ...form, _savedAt: new Date().toISOString() })
        );
        window.dispatchEvent(new Event(TRAINING_CENTRE_UPDATED_EVENT));
      }
    } catch {
      // ignore storage quota errors
    }
  }, [form]);

  // Sync shared compliance document slots
  useEffect(() => {
    const syncSlots = () => {
      const latest = getPortalDocSlots();
      setDocSlots(latest);
      setForm((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const item of TC_DOCUMENT_SLOTS) {
          const rec = latest[item.slotKey];
          if (!rec) continue;
          if (next[item.nameField] !== rec.fileName) {
            next[item.nameField] = rec.fileName;
            changed = true;
          }
          if (!next[item.checkField]) {
            next[item.checkField] = true;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    };

    syncSlots();
    window.addEventListener(PORTAL_DOC_VERSIONS_UPDATED_EVENT, syncSlots);
    window.addEventListener(DOCS_UPDATED_EVENT, syncSlots);
    window.addEventListener("storage", syncSlots);
    return () => {
      window.removeEventListener(PORTAL_DOC_VERSIONS_UPDATED_EVENT, syncSlots);
      window.removeEventListener(DOCS_UPDATED_EVENT, syncSlots);
      window.removeEventListener("storage", syncSlots);
    };
  }, []);

  const markStepDirty = useCallback(
    (stepId: string = currentMeta.stepId) => {
      setDirtySteps((prev) => (prev[stepId] ? prev : { ...prev, [stepId]: true }));
    },
    [currentMeta.stepId]
  );

  const setField = <K extends keyof TrainingCentreFormState>(
    key: K,
    value: TrainingCentreFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    markStepDirty();
  };

  type ArrayFieldKey =
    | "trainingDomains"
    | "trainingModes"
    | "preferredPrograms"
    | "preferredLeadSources"
    | "targetLearnerSegments"
    | "centreAmenities"
    | "affiliations"
    | "qualityCertifications";

  const toggleArrayField = (key: ArrayFieldKey, value: string) => {
    setForm((prev) => {
      const list = prev[key];
      return {
        ...prev,
        [key]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value],
      };
    });
    markStepDirty();
  };

  const handleVersionedDocUpload = useCallback(
    (
      slotKey: PortalDocSlotKey,
      checkField: "hasGstCertificate" | "hasBusinessRegistration" | "hasPremisesProof" | "hasInsurance",
      nameField: "gstDocName" | "registrationDocName" | "premisesDocName" | "insuranceDocName",
      file: File
    ) => {
      if (file.size > 50 * 1024 * 1024) {
        toast.error(`"${file.name}" exceeds the 50MB limit.`);
        return;
      }
      const res = uploadPortalDocumentVersion({
        slotKey,
        file,
        uploadedFrom: "Training & Admin Portal",
      });
      setForm((prev) => ({
        ...prev,
        [nameField]: file.name,
        [checkField]: true,
      }));
      setDocSlots(getPortalDocSlots());
      markStepDirty("documents");
      toast.success(
        `${SLOT_SPECS[slotKey].label} updated to v${res.nextVersion} ("${file.name}").`
      );
    },
    [markStepDirty]
  );

  const goToNav = (targetNav: TrainingCentreSectionNavId) => {
    onNavigate?.(targetNav);
  };

  const scrollToFirstAlert = () => {
    if (typeof document === "undefined") return;
    requestAnimationFrame(() => {
      const alertEl = document.querySelector('[role="alert"]') as HTMLElement | null;
      if (!alertEl) return;
      alertEl.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const handleNext = () => {
    if (hasErrors) {
      markStepDirty();
      const firstError = Object.values(errors)[0];
      toast.error(firstError || "Please complete the highlighted fields to continue.");
      scrollToFirstAlert();
      return;
    }
    if (navIdx < TRAINING_CENTRE_NAV_ORDER.length - 1) {
      goToNav(TRAINING_CENTRE_NAV_ORDER[navIdx + 1]);
    }
  };

  const handleBack = () => {
    if (navIdx > 0) {
      goToNav(TRAINING_CENTRE_NAV_ORDER[navIdx - 1]);
    }
  };

  const handleSaveDraft = () => {
    try {
      window.localStorage.setItem(
        TRAINING_CENTRE_DRAFT_KEY,
        JSON.stringify({ ...form, _savedAt: new Date().toISOString() })
      );
      window.dispatchEvent(new Event(TRAINING_CENTRE_UPDATED_EVENT));
    } catch {
      // ignore storage errors
    }
    toast.success("Training Centre Partner draft saved locally.");
  };

  const handleReset = () => {
    setForm(INITIAL_TRAINING_CENTRE_FORM);
    setDirtySteps({});
    try {
      window.localStorage.removeItem(TRAINING_CENTRE_DRAFT_KEY);
      window.dispatchEvent(new Event(TRAINING_CENTRE_UPDATED_EVENT));
    } catch {
      // ignore
    }
    goToNav("tc-basic");
    toast.info("Training Centre Partner registration form reset.");
  };

  const handleSubmit = async () => {
    for (const nav of TRAINING_CENTRE_NAV_ORDER) {
      if (nav === "tc-review") continue;
      const meta = resolveTrainingCentreStepMeta(nav);
      const stepErrs = validateTrainingCentreStep(meta.stepId, form);
      if (Object.keys(stepErrs).length > 0) {
        setDirtySteps((prev) => ({ ...prev, [meta.stepId]: true }));
        goToNav(nav);
        toast.error(`Please complete "${meta.title}": ${Object.values(stepErrs)[0]}`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const payload = {
        ...form,
        model: "CENTRE" as const,
        flow: "training-centre" as const,
        establishedYear: Number(form.establishedYear) || new Date().getFullYear() - 1,
        yearsInBusiness: Number(form.yearsInBusiness) || 0,
        teamSize: Number(form.teamSize) || 1,
        expectedMonthlyEnrollments: Number(form.expectedMonthlyEnrollments) || 0,
        centreAreaSqFt: Number(form.centreAreaSqFt) || 0,
        classroomsCount: Number(form.classroomsCount) || 0,
        labsCount: Number(form.labsCount) || 0,
        workstationsCount: Number(form.workstationsCount) || 0,
        seatingCapacity: Number(form.seatingCapacity) || 0,
        facultyCount: Number(form.facultyCount) || 0,
        agreesToBackgroundCheck: form.declaration,
        agreesToTerms: form.declaration,
        acknowledgesAccuracy: form.declaration,
      };

      const res = await fetch("/api/partner-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let created: PartnerApplication;
      if (res.ok) {
        const data = (await res.json()) as { application: PartnerApplication };
        created = data.application;
      } else {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "Failed to submit Training Centre application");
      }

      try {
        partnerApplications.unshift(created);
        if (typeof window !== "undefined") {
          const prevRaw = window.localStorage.getItem(SUBMITTED_APPS_STORAGE_KEY);
          const prev = prevRaw ? (JSON.parse(prevRaw) as PartnerApplication[]) : [];
          window.localStorage.setItem(
            SUBMITTED_APPS_STORAGE_KEY,
            JSON.stringify([created, ...prev])
          );
          window.localStorage.removeItem(TRAINING_CENTRE_DRAFT_KEY);
          window.dispatchEvent(new Event(TRAINING_CENTRE_UPDATED_EVENT));
        }
      } catch {
        // ignore storage errors
      }

      setSubmittedRecord(created);
      toast.success("Authorized Training Centre Partner application submitted!", {
        description: `${created.applicationCode} received for review.`,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit application");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <div className="space-y-4">
        <RegistrationSuccessView
          applicationNo={submittedRecord.applicationCode}
          score={Math.max(75, completion.percent)}
          scoreGrade={completion.percent === 100 ? "Tier A — Fast Track" : "Tier B — Qualified"}
          portalLabel="Training & Admin Portal"
          accent="cyan"
          onEditAgain={() => setSubmittedRecord(null)}
          onSwitchPortal={() => (onContinue ? onContinue() : onExit ? onExit() : navigate("training", "overview"))}
        />
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("training", "overview")}
            className="rounded-xl text-xs"
          >
            Open Training &amp; Admin Portal
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => (onExit ? onExit() : navigate("public", "account"))}
            className="rounded-xl text-xs"
          >
            Back to Account Type
          </Button>
        </div>
      </div>
    );
  }

  const txt = (val: string) =>
    val.trim() ? val.trim() : <span className="text-muted-foreground">Not provided</span>;

  const uploadedDocsCount = TC_DOCUMENT_SLOTS.filter(
    (s) => Boolean(form[s.checkField] || form[s.nameField] || docSlots[s.slotKey])
  ).length;

  return (
    <div className="space-y-4">
      {/* Top Progress Strip */}
      <div className="rounded-2xl border border-border bg-card/80 px-4 py-3 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-foreground dark:text-white">
            <GraduationCap className="h-4 w-4 text-cyan-500" />
            <span>Authorized Training Centre Partner</span>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-700 dark:text-cyan-300">
              Section {navIdx + 1} of {TRAINING_CENTRE_NAV_ORDER.length}
            </span>
          </div>
          <span className="font-bold tabular-nums text-cyan-700 dark:text-cyan-300">
            {completion.percent}% Overall Complete ({completion.completedSteps}/{completion.totalSteps} sections)
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 transition-all duration-300"
            style={{ width: `${completion.percent}%` }}
          />
        </div>
      </div>

      <RegistrationStepCard
        sectionTitle={currentMeta.title}
        sectionSubtitle={currentMeta.description}
        accent="cyan"
        hasBack={navIdx > 0}
        isLast={navIdx === TRAINING_CENTRE_NAV_ORDER.length - 1}
        onBack={handleBack}
        onNext={handleNext}
        onSaveDraft={handleSaveDraft}
        onResetDraft={handleReset}
        onSubmit={handleSubmit}
        isNextDisabled={hasErrors || isSubmitting}
        hint="Complete the required fields (*) on this step to continue."
      >
        {/* 1. Basic Information */}
        {currentMeta.stepId === "basic" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="Full Name" required error={showError("applicantName")} htmlFor="tc-applicant">
                <Input
                  id="tc-applicant"
                  className={regInputCls}
                  placeholder="e.g. Rajesh Kumar"
                  value={form.applicantName}
                  onChange={(e) => setField("applicantName", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Designation / Role" required error={showError("designation")} htmlFor="tc-designation">
                <SearchableCombobox
                  options={PARTNER_DESIGNATION_OPTIONS}
                  value={form.designation}
                  onChange={(v) => setField("designation", v)}
                  placeholder="Select designation"
                  searchPlaceholder="Search designation..."
                  showSearchIcon
                  allowManualEntry
                  manualEntryPlaceholder="e.g. Director, Centre Head"
                />
              </RegistrationField>
              <RegistrationField label="Work Email" required error={showError("email")} htmlFor="tc-email">
                <Input
                  id="tc-email"
                  type="email"
                  className={regInputCls}
                  placeholder="you@trainingcentre.com"
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Phone Number" required error={showError("phone")} htmlFor="tc-phone">
                <Input
                  id="tc-phone"
                  type="tel"
                  className={regInputCls}
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={(e) => setField("phone", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Alternate Phone / WhatsApp (optional)" htmlFor="tc-alt-phone">
                <Input
                  id="tc-alt-phone"
                  type="tel"
                  className={regInputCls}
                  placeholder="+91 98765 00000"
                  value={form.alternatePhone}
                  onChange={(e) => setField("alternatePhone", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Website (optional)" htmlFor="tc-website">
                <Input
                  id="tc-website"
                  type="url"
                  className={regInputCls}
                  placeholder="https://yourinstitute.in"
                  value={form.website}
                  onChange={(e) => setField("website", e.target.value)}
                />
              </RegistrationField>
            </div>
          </div>
        )}

        {/* 2. Organization Profile */}
        {currentMeta.stepId === "organization" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="Organization / Brand Name" required error={showError("organizationName")} htmlFor="tc-org-name">
                <Input
                  id="tc-org-name"
                  className={regInputCls}
                  placeholder="e.g. Chennai Tech Academy"
                  value={form.organizationName}
                  onChange={(e) => setField("organizationName", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Legal Entity Name" required error={showError("legalName")} htmlFor="tc-legal-name">
                <Input
                  id="tc-legal-name"
                  className={regInputCls}
                  placeholder="As per incorporation certificate"
                  value={form.legalName}
                  onChange={(e) => setField("legalName", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Organization Type" required error={showError("organizationType")}>
                <SearchableCombobox
                  options={TC_ORG_TYPES}
                  value={form.organizationType}
                  onChange={(v) => setField("organizationType", v)}
                  placeholder="Select entity type"
                  searchPlaceholder="Search entity type..."
                  showSearchIcon
                  allowManualEntry
                />
              </RegistrationField>
              <RegistrationField label="Established Year" required error={showError("establishedYear")} htmlFor="tc-est-year">
                <Input
                  id="tc-est-year"
                  type="number"
                  min={1950}
                  max={new Date().getFullYear()}
                  className={regInputCls}
                  placeholder="e.g. 2018"
                  value={form.establishedYear}
                  onChange={(e) => setField("establishedYear", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="HQ City" required error={showError("headquarterCity")} htmlFor="tc-hq-city">
                <Input
                  id="tc-hq-city"
                  className={regInputCls}
                  placeholder="e.g. Chennai"
                  value={form.headquarterCity}
                  onChange={(e) => setField("headquarterCity", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="HQ State" required error={showError("headquarterState")}>
                <SearchableCombobox
                  options={INDIAN_STATES}
                  value={form.headquarterState}
                  onChange={(v) => setField("headquarterState", v)}
                  placeholder="Select state"
                  searchPlaceholder="Search state..."
                  showSearchIcon
                  allowManualEntry
                />
              </RegistrationField>
              <RegistrationField label="Registration / CIN Number (optional)" htmlFor="tc-reg-no">
                <Input
                  id="tc-reg-no"
                  className={regInputCls}
                  placeholder="CIN / LLPIN / Trust Reg No."
                  value={form.registrationNumber}
                  onChange={(e) => setField("registrationNumber", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="GST Number (optional)" htmlFor="tc-gst">
                <Input
                  id="tc-gst"
                  className={cn(regInputCls, "uppercase")}
                  placeholder="22AAAAA0000A1Z5"
                  value={form.gstNumber}
                  onChange={(e) => setField("gstNumber", e.target.value.toUpperCase())}
                />
              </RegistrationField>
              <RegistrationField label="Company PAN (optional)" htmlFor="tc-pan">
                <Input
                  id="tc-pan"
                  className={cn(regInputCls, "uppercase")}
                  placeholder="AABCU9603R"
                  value={form.panNumber}
                  onChange={(e) => setField("panNumber", e.target.value.toUpperCase())}
                />
              </RegistrationField>
            </div>
          </div>
        )}

        {/* 3. Financial Capability */}
        {currentMeta.stepId === "financial" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="Investment Capacity" required error={showError("investmentCapacity")}>
                <SearchableCombobox
                  options={INVESTMENT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                  value={form.investmentCapacity}
                  onChange={(v) => setField("investmentCapacity", v)}
                  placeholder="Select investment capacity"
                  searchPlaceholder="Search investment bracket..."
                  showSearchIcon
                />
              </RegistrationField>
              <RegistrationField label="Funding Source (optional)">
                <SearchableCombobox
                  options={FUNDING_SOURCE_OPTIONS}
                  value={form.fundingSource}
                  onChange={(v) => setField("fundingSource", v)}
                  placeholder="Select funding source"
                  searchPlaceholder="Search funding source..."
                  showSearchIcon
                  allowManualEntry
                />
              </RegistrationField>
              <RegistrationField label="Preferred Commercial Model (optional)">
                <SearchableCombobox
                  options={COMMERCIAL_MODEL_OPTIONS}
                  value={form.commercialModel}
                  onChange={(v) => setField("commercialModel", v)}
                  placeholder="Select commercial model"
                  searchPlaceholder="Search model..."
                  showSearchIcon
                />
              </RegistrationField>
              <RegistrationField label="Expected Monthly Enrollments (optional)" error={showError("expectedMonthlyEnrollments")} htmlFor="tc-enrollments">
                <Input
                  id="tc-enrollments"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 25"
                  value={form.expectedMonthlyEnrollments}
                  onChange={(e) => setField("expectedMonthlyEnrollments", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Expected Monthly Revenue (₹) (optional)" error={showError("expectedMonthlyRevenue")} htmlFor="tc-rev">
                <Input
                  id="tc-rev"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 500000"
                  value={form.expectedMonthlyRevenue}
                  onChange={(e) => setField("expectedMonthlyRevenue", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Settlement Bank Account Name (optional)" htmlFor="tc-bank-name">
                <Input
                  id="tc-bank-name"
                  className={regInputCls}
                  placeholder="Account holder / entity name"
                  value={form.bankAccountName}
                  onChange={(e) => setField("bankAccountName", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Bank IFSC Code (optional)" htmlFor="tc-ifsc">
                <Input
                  id="tc-ifsc"
                  className={cn(regInputCls, "uppercase")}
                  placeholder="e.g. HDFC0001234"
                  value={form.bankIfsc}
                  onChange={(e) => setField("bankIfsc", e.target.value.toUpperCase())}
                />
              </RegistrationField>
            </div>

            <div className="space-y-2.5">
              <RegistrationGroupLabel>Tax &amp; Working Capital Readiness</RegistrationGroupLabel>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <RegistrationCheckTile
                  checked={form.gstRegistered}
                  onCheckedChange={(v) => setField("gstRegistered", v)}
                >
                  GST Registered Entity
                </RegistrationCheckTile>
                <RegistrationCheckTile
                  checked={form.workingCapitalReady}
                  onCheckedChange={(v) => setField("workingCapitalReady", v)}
                >
                  3+ Months Working Capital Available
                </RegistrationCheckTile>
              </div>
            </div>
          </div>
        )}

        {/* 4. Training Experience */}
        {currentMeta.stepId === "experience" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <RegistrationField label="Years in Business" required error={showError("yearsInBusiness")} htmlFor="tc-yrs-biz">
                <Input
                  id="tc-yrs-biz"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 5"
                  value={form.yearsInBusiness}
                  onChange={(e) => setField("yearsInBusiness", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Team Size" required error={showError("teamSize")} htmlFor="tc-team-size">
                <Input
                  id="tc-team-size"
                  type="number"
                  min={1}
                  className={regInputCls}
                  placeholder="e.g. 12"
                  value={form.teamSize}
                  onChange={(e) => setField("teamSize", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Years of Training Delivery (optional)" htmlFor="tc-trn-yrs">
                <Input
                  id="tc-trn-yrs"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 4"
                  value={form.trainingExperienceYears}
                  onChange={(e) => setField("trainingExperienceYears", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Total Students Trained (optional)" htmlFor="tc-stu-trained">
                <Input
                  id="tc-stu-trained"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 1800"
                  value={form.totalStudentsTrained}
                  onChange={(e) => setField("totalStudentsTrained", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Batches Completed (optional)" htmlFor="tc-batches">
                <Input
                  id="tc-batches"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 60"
                  value={form.totalBatchesCompleted}
                  onChange={(e) => setField("totalBatchesCompleted", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Students Successfully Placed (optional)" htmlFor="tc-placed">
                <Input
                  id="tc-placed"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 1120"
                  value={form.studentsSuccessfullyPlaced}
                  onChange={(e) => setField("studentsSuccessfullyPlaced", e.target.value)}
                />
              </RegistrationField>
            </div>

            <RegistrationField
              label="Prior Training & Delivery Experience"
              required
              error={showError("priorTrainingExperience")}
              htmlFor="tc-prior-exp"
            >
              <Textarea
                id="tc-prior-exp"
                rows={4}
                className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                placeholder="Describe your training programs delivered, student cohorts graduated, and placement outcomes..."
                value={form.priorTrainingExperience}
                onChange={(e) => setField("priorTrainingExperience", e.target.value)}
              />
            </RegistrationField>

            <div className="space-y-2.5">
              <RegistrationGroupLabel>Training Domains Covered (optional)</RegistrationGroupLabel>
              <div className="flex flex-wrap gap-2">
                {TC_TRAINING_DOMAINS.map((domain) => (
                  <RegistrationChip
                    key={domain}
                    label={domain}
                    selected={form.trainingDomains.includes(domain)}
                    onToggle={() => toggleArrayField("trainingDomains", domain)}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <RegistrationGroupLabel>Delivery Modes (optional)</RegistrationGroupLabel>
              <div className="flex flex-wrap gap-2">
                {TC_TRAINING_MODES.map((mode) => (
                  <RegistrationChip
                    key={mode}
                    label={mode}
                    selected={form.trainingModes.includes(mode)}
                    onToggle={() => toggleArrayField("trainingModes", mode)}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="Key Clients / Partners (optional)" htmlFor="tc-clients">
                <Textarea
                  id="tc-clients"
                  rows={2}
                  className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                  placeholder="Notable enterprise or institutional partners"
                  value={form.relevantClients}
                  onChange={(e) => setField("relevantClients", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Professional References (optional)" htmlFor="tc-refs">
                <Textarea
                  id="tc-refs"
                  rows={2}
                  className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                  placeholder="Name + contact of 1–2 references"
                  value={form.references}
                  onChange={(e) => setField("references", e.target.value)}
                />
              </RegistrationField>
            </div>
          </div>
        )}

        {/* 5. Courses & Training Programs */}
        {currentMeta.stepId === "courses" && (
          <div className="space-y-6">
            <RegistrationField
              label="Preferred JOBSONN Programs to Deliver"
              required
              error={showError("preferredPrograms")}
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {programs.map((prog) => {
                  const checked = form.preferredPrograms.includes(prog.id);
                  return (
                    <RegistrationCheckTile
                      key={prog.id}
                      checked={checked}
                      onCheckedChange={() => toggleArrayField("preferredPrograms", prog.id)}
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold leading-tight text-foreground dark:text-slate-100">
                          {prog.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground dark:text-slate-400">
                          {prog.code} · {prog.durationWeeks}w · ₹{prog.defaultPrice.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </RegistrationCheckTile>
                  );
                })}
              </div>
            </RegistrationField>

            <RegistrationField
              label="Preferred Lead Sources"
              required
              error={showError("preferredLeadSources")}
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {LEAD_SOURCES.map((src) => {
                  const checked = form.preferredLeadSources.includes(src.value);
                  return (
                    <RegistrationCheckTile
                      key={src.value}
                      checked={checked}
                      onCheckedChange={() => toggleArrayField("preferredLeadSources", src.value)}
                    >
                      <div>
                        <p className="text-xs font-semibold text-foreground dark:text-slate-100">{src.label}</p>
                        <p className="text-[11px] text-muted-foreground dark:text-slate-400">
                          Default partner share: {src.defaultPartnerPct}%
                        </p>
                      </div>
                    </RegistrationCheckTile>
                  );
                })}
              </div>
            </RegistrationField>

            <div className="space-y-2.5">
              <RegistrationGroupLabel>Target Learner Segments (optional)</RegistrationGroupLabel>
              <div className="flex flex-wrap gap-2">
                {TC_LEARNER_SEGMENTS.map((seg) => (
                  <RegistrationChip
                    key={seg}
                    label={seg}
                    selected={form.targetLearnerSegments.includes(seg)}
                    onToggle={() => toggleArrayField("targetLearnerSegments", seg)}
                  />
                ))}
              </div>
            </div>

            <RegistrationField label="Batch Schedule & Curriculum Delivery Notes (optional)" htmlFor="tc-course-notes">
              <Textarea
                id="tc-course-notes"
                rows={2}
                className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                placeholder="Planned batch frequency, weekday/weekend schedule, or localized delivery notes..."
                value={form.courseDeliveryNotes}
                onChange={(e) => setField("courseDeliveryNotes", e.target.value)}
              />
            </RegistrationField>
          </div>
        )}

        {/* 6. Centre Infrastructure */}
        {currentMeta.stepId === "infrastructure" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="Training Centre Name" required error={showError("centreName")} htmlFor="tc-centre-name">
                <Input
                  id="tc-centre-name"
                  className={regInputCls}
                  placeholder="e.g. JOBSONN Learning Centre — Anna Nagar"
                  value={form.centreName}
                  onChange={(e) => setField("centreName", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Premises Ownership Type" required error={showError("centreOwnership")}>
                <SearchableCombobox
                  options={OWNERSHIP_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                  value={form.centreOwnership}
                  onChange={(v) => setField("centreOwnership", v)}
                  placeholder="Select ownership type"
                  searchPlaceholder="Search ownership..."
                  showSearchIcon
                />
              </RegistrationField>
              <RegistrationField
                label="Full Centre Street Address"
                required
                error={showError("centreAddress")}
                htmlFor="tc-centre-addr"
                className="md:col-span-2"
              >
                <Textarea
                  id="tc-centre-addr"
                  rows={2}
                  className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                  placeholder="Building, street, landmark, city, and PIN code"
                  value={form.centreAddress}
                  onChange={(e) => setField("centreAddress", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Facility Area (sq. ft.)" required error={showError("centreAreaSqFt")} htmlFor="tc-area">
                <Input
                  id="tc-area"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="Minimum 500 sq. ft."
                  value={form.centreAreaSqFt}
                  onChange={(e) => setField("centreAreaSqFt", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Classrooms" required error={showError("classroomsCount")} htmlFor="tc-classrooms">
                <Input
                  id="tc-classrooms"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="Minimum 1"
                  value={form.classroomsCount}
                  onChange={(e) => setField("classroomsCount", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Seating Capacity" required error={showError("seatingCapacity")} htmlFor="tc-seats">
                <Input
                  id="tc-seats"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="Minimum 10"
                  value={form.seatingCapacity}
                  onChange={(e) => setField("seatingCapacity", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Computer Labs (optional)" htmlFor="tc-labs">
                <Input
                  id="tc-labs"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 1"
                  value={form.labsCount}
                  onChange={(e) => setField("labsCount", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Lab Workstations (optional)" htmlFor="tc-workstations">
                <Input
                  id="tc-workstations"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 20"
                  value={form.workstationsCount}
                  onChange={(e) => setField("workstationsCount", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Facility Readiness Status (optional)">
                <SearchableCombobox
                  options={CENTRE_READINESS_OPTIONS}
                  value={form.centreReadiness}
                  onChange={(v) => setField("centreReadiness", v)}
                  placeholder="Select readiness status"
                  searchPlaceholder="Search status..."
                  showSearchIcon
                />
              </RegistrationField>
            </div>

            <div className="space-y-2.5">
              <RegistrationGroupLabel>Centre Amenities Available (optional)</RegistrationGroupLabel>
              <div className="flex flex-wrap gap-2">
                {CENTRE_AMENITIES.map((amenity) => (
                  <RegistrationChip
                    key={amenity}
                    label={amenity}
                    selected={form.centreAmenities.includes(amenity)}
                    onToggle={() => toggleArrayField("centreAmenities", amenity)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 7. Trainers & Faculty */}
        {currentMeta.stepId === "trainers" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="Dedicated Trainers / Faculty Count" required error={showError("facultyCount")} htmlFor="tc-faculty-cnt">
                <Input
                  id="tc-faculty-cnt"
                  type="number"
                  min={1}
                  className={regInputCls}
                  placeholder="e.g. 4"
                  value={form.facultyCount}
                  onChange={(e) => setField("facultyCount", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Lead Trainer / Academic Head Name" required error={showError("leadTrainerName")} htmlFor="tc-lead-trainer">
                <Input
                  id="tc-lead-trainer"
                  className={regInputCls}
                  placeholder="e.g. Ananya Krishnan"
                  value={form.leadTrainerName}
                  onChange={(e) => setField("leadTrainerName", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Lead Trainer Qualification & Domain (optional)" htmlFor="tc-trainer-qual">
                <Input
                  id="tc-trainer-qual"
                  className={regInputCls}
                  placeholder="e.g. M.Tech CSE · 8 yrs Full-Stack & Cloud"
                  value={form.leadTrainerQualification}
                  onChange={(e) => setField("leadTrainerQualification", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Technical Lab Instructors (optional)" htmlFor="tc-lab-inst">
                <Input
                  id="tc-lab-inst"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 2"
                  value={form.labInstructorsCount}
                  onChange={(e) => setField("labInstructorsCount", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Career & Placement Counsellors (optional)" htmlFor="tc-counsellors">
                <Input
                  id="tc-counsellors"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 2"
                  value={form.placementCounsellorsCount}
                  onChange={(e) => setField("placementCounsellorsCount", e.target.value)}
                />
              </RegistrationField>
            </div>

            <RegistrationCheckTile
              checked={form.facultyVerifiedReady}
              onCheckedChange={(v) => setField("facultyVerifiedReady", v)}
            >
              Lead trainers and lab instructors are available for JOBSONN certification &amp; onboarding orientation
            </RegistrationCheckTile>

            <RegistrationField label="Faculty Allocation & Hiring Plan (optional)" htmlFor="tc-faculty-notes">
              <Textarea
                id="tc-faculty-notes"
                rows={3}
                className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                placeholder="Share trainer specialization mix, visiting industry mentors, or planned faculty onboarding..."
                value={form.trainerAllocationNotes}
                onChange={(e) => setField("trainerAllocationNotes", e.target.value)}
              />
            </RegistrationField>
          </div>
        )}

        {/* 8. Affiliations & Accreditation */}
        {currentMeta.stepId === "affiliations" && (
          <div className="space-y-6">
            <RegistrationField
              label="Skilling Bodies & Institutional Affiliations"
              required
              error={showError("affiliations")}
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {TC_AFFILIATION_OPTIONS.map((item) => (
                  <RegistrationCheckTile
                    key={item}
                    checked={form.affiliations.includes(item)}
                    onCheckedChange={() => toggleArrayField("affiliations", item)}
                  >
                    {item}
                  </RegistrationCheckTile>
                ))}
              </div>
            </RegistrationField>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="Affiliation / Centre Registration ID (optional)" htmlFor="tc-aff-id">
                <Input
                  id="tc-aff-id"
                  className={regInputCls}
                  placeholder="e.g. TP-NSDC-004812"
                  value={form.affiliationRegNumber}
                  onChange={(e) => setField("affiliationRegNumber", e.target.value)}
                />
              </RegistrationField>
            </div>

            <div className="space-y-2.5">
              <RegistrationGroupLabel>Quality &amp; ISO Certifications (optional)</RegistrationGroupLabel>
              <div className="flex flex-wrap gap-2">
                {TC_QUALITY_CERTIFICATIONS.map((cert) => (
                  <RegistrationChip
                    key={cert}
                    label={cert}
                    selected={form.qualityCertifications.includes(cert)}
                    onToggle={() => toggleArrayField("qualityCertifications", cert)}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="University / Corporate Partnerships (optional)" htmlFor="tc-inst-partners">
                <Textarea
                  id="tc-inst-partners"
                  rows={2}
                  className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                  placeholder="List active college MoUs, employer tie-ups, or CSR partnerships"
                  value={form.institutionalPartnerships}
                  onChange={(e) => setField("institutionalPartnerships", e.target.value)}
                />
              </RegistrationField>
              <RegistrationField label="Awards & Recognitions (optional)" htmlFor="tc-awards">
                <Textarea
                  id="tc-awards"
                  rows={2}
                  className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                  placeholder="Any state/national skilling excellence awards or recognitions"
                  value={form.awardsRecognition}
                  onChange={(e) => setField("awardsRecognition", e.target.value)}
                />
              </RegistrationField>
            </div>
          </div>
        )}

        {/* 9. Documents & Declarations */}
        {currentMeta.stepId === "documents" && (
          <div className="space-y-6">
            <TrainingCentreDocumentsView
              form={form}
              docSlots={docSlots}
              errorBanner={showError("documents")}
              onToggleChecked={(checkField, checked) => setField(checkField, checked)}
              onFileUpload={(slot, file) =>
                handleVersionedDocUpload(slot.slotKey, slot.checkField, slot.nameField, file)
              }
            />

            <DeclarationsPanel
              accent="cyan"
              items={TC_DECLARATION_ITEMS}
              accepted={form.declaration}
              onChangeAccepted={(v) => setField("declaration", v)}
              error={showError("declaration")}
              masterLabel={`I accept all 5 declarations above for ${form.organizationName.trim() || "my Training Centre"}.`}
            />

            <RegistrationField label="Additional Notes (optional)" htmlFor="tc-notes">
              <Textarea
                id="tc-notes"
                rows={2}
                className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                placeholder="Anything else you'd like the centre onboarding team to know?"
                value={form.additionalNotes}
                onChange={(e) => setField("additionalNotes", e.target.value)}
              />
            </RegistrationField>
          </div>
        )}

        {/* 10. Review & Submit */}
        {currentMeta.stepId === "review" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {completion.missingSections.length === 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-amber-500" />
                  )}
                  <p className="text-sm font-semibold text-foreground dark:text-white">
                    Authorized Training Centre Partner — {completion.completedSteps}/{completion.totalSteps} sections ready ({completion.percent}%)
                  </p>
                </div>
                <p className="text-xs text-muted-foreground dark:text-slate-400">
                  {completion.missingSections.length === 0
                    ? "All required sections are complete. Ready to submit your application."
                    : "Complete the remaining pending sections before submitting."}
                </p>
              </div>
              {completion.missingSections.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {completion.missingSections.map((sec) => (
                    <button
                      key={sec.navId}
                      type="button"
                      onClick={() => goToNav(sec.navId)}
                      className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-500/20 dark:text-amber-200 cursor-pointer"
                    >
                      Fix {sec.title} ({sec.count})
                    </button>
                  ))}
                </div>
              )}
            </div>

            <RegistrationReviewSection title="1. Basic Information" icon={UserRound} onEdit={() => goToNav("tc-basic")}>
              <RegistrationReviewRow label="Applicant">{txt(form.applicantName)}</RegistrationReviewRow>
              <RegistrationReviewRow label="Designation">{txt(form.designation)}</RegistrationReviewRow>
              <RegistrationReviewRow label="Work Email">{txt(form.email)}</RegistrationReviewRow>
              <RegistrationReviewRow label="Phone">{txt(form.phone)}</RegistrationReviewRow>
            </RegistrationReviewSection>

            <RegistrationReviewSection title="2. Organization Profile" icon={Building2} onEdit={() => goToNav("tc-organization")}>
              <RegistrationReviewRow label="Organization">{txt(form.organizationName)}</RegistrationReviewRow>
              <RegistrationReviewRow label="Legal Entity">{txt(form.legalName)}</RegistrationReviewRow>
              <RegistrationReviewRow label="Entity Type & Year">
                {[form.organizationType, form.establishedYear].filter(Boolean).join(" · ") || "—"}
              </RegistrationReviewRow>
              <RegistrationReviewRow label="Headquarters">
                {[form.headquarterCity, form.headquarterState].filter(Boolean).join(", ") || "—"}
              </RegistrationReviewRow>
            </RegistrationReviewSection>

            <RegistrationReviewSection title="3. Financial Capability" icon={Wallet} onEdit={() => goToNav("tc-financial")}>
              <RegistrationReviewRow label="Investment Capacity">{txt(form.investmentCapacity)}</RegistrationReviewRow>
              <RegistrationReviewRow label="Funding & Commercial">
                {[form.fundingSource, form.commercialModel].filter(Boolean).join(" · ") || "—"}
              </RegistrationReviewRow>
              <RegistrationReviewRow label="Readiness">
                {[
                  form.gstRegistered ? "GST Registered" : "",
                  form.workingCapitalReady ? "3+ Months Working Capital" : "",
                ]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </RegistrationReviewRow>
            </RegistrationReviewSection>

            <RegistrationReviewSection title="4. Training Experience" icon={Star} onEdit={() => goToNav("tc-experience")}>
              <RegistrationReviewRow label="Scale">
                {[
                  form.yearsInBusiness && `${form.yearsInBusiness} yrs in business`,
                  form.teamSize && `${form.teamSize} team members`,
                  form.totalStudentsTrained && `${form.totalStudentsTrained} trained`,
                ]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </RegistrationReviewRow>
              <RegistrationReviewRow label="Training Domains">{form.trainingDomains.join(", ") || "—"}</RegistrationReviewRow>
              <RegistrationReviewRow label="Summary">{txt(form.priorTrainingExperience)}</RegistrationReviewRow>
            </RegistrationReviewSection>

            <RegistrationReviewSection title="5. Courses & Training Programs" icon={BookOpen} onEdit={() => goToNav("tc-courses")}>
              <RegistrationReviewRow label="Programs">
                {form.preferredPrograms
                  .map((id) => programs.find((p) => p.id === id)?.name ?? id)
                  .join(", ") || "—"}
              </RegistrationReviewRow>
              <RegistrationReviewRow label="Lead Sources">
                {form.preferredLeadSources
                  .map((val) => LEAD_SOURCES.find((s) => s.value === val)?.label ?? val)
                  .join(", ") || "—"}
              </RegistrationReviewRow>
            </RegistrationReviewSection>

            <RegistrationReviewSection title="6. Centre Infrastructure" icon={MapPin} onEdit={() => goToNav("tc-infrastructure")}>
              <RegistrationReviewRow label="Centre">{txt(form.centreName)}</RegistrationReviewRow>
              <RegistrationReviewRow label="Address">{txt(form.centreAddress)}</RegistrationReviewRow>
              <RegistrationReviewRow label="Specs">
                {[
                  form.centreOwnership,
                  form.centreAreaSqFt && `${form.centreAreaSqFt} sq. ft.`,
                  form.classroomsCount && `${form.classroomsCount} classrooms`,
                  form.seatingCapacity && `${form.seatingCapacity} seats`,
                ]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </RegistrationReviewRow>
            </RegistrationReviewSection>

            <RegistrationReviewSection title="7. Trainers & Faculty" icon={Users} onEdit={() => goToNav("tc-trainers")}>
              <RegistrationReviewRow label="Dedicated Faculty">
                {form.facultyCount ? `${form.facultyCount} trainers` : "—"}
              </RegistrationReviewRow>
              <RegistrationReviewRow label="Lead Trainer">
                {[form.leadTrainerName, form.leadTrainerQualification].filter(Boolean).join(" · ") || "—"}
              </RegistrationReviewRow>
            </RegistrationReviewSection>

            <RegistrationReviewSection title="8. Affiliations & Accreditation" icon={Award} onEdit={() => goToNav("tc-affiliations")}>
              <RegistrationReviewRow label="Affiliations">{form.affiliations.join(", ") || "—"}</RegistrationReviewRow>
              <RegistrationReviewRow label="Certifications">{form.qualityCertifications.join(", ") || "—"}</RegistrationReviewRow>
            </RegistrationReviewSection>

            <RegistrationReviewSection title="9. Documents & Declarations" icon={FileCheck} onEdit={() => goToNav("tc-documents")}>
              <RegistrationReviewRow label="Documents Confirmed">
                {uploadedDocsCount}/{TC_DOCUMENT_SLOTS.length} uploaded or confirmed
              </RegistrationReviewRow>
              <RegistrationReviewRow label="Declarations">
                {form.declaration ? "Accepted" : "Not accepted"}
              </RegistrationReviewRow>
            </RegistrationReviewSection>
          </div>
        )}
      </RegistrationStepCard>
    </div>
  );
}
