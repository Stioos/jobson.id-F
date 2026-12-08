"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle, Briefcase, CheckCircle2, FileCheck,
  MapPin, Network, Star, UserRound, Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  INDIAN_STATES,
  getCitiesForState,
  getDistrictsForState,
  getSuggestedPinForCity,
} from "@/lib/partner-geo-options";
import {
  TRACK_INDUSTRY_RECOMMENDATIONS,
  getIndustryCrossPageSuggestions,
} from "@/lib/partner-industry-options";
import {
  buildPartnerDocumentRequirements,
  getPartnerDeclarationItems,
  getPartnerUploadErrorSummary,
  type DynamicDocumentRequirement,
} from "@/lib/partner-document-rules";
import {
  ANNUAL_TURNOVER_OPTIONS, BUSINESS_TYPES, CANDIDATES_IMPACTED_OPTIONS,
  COMMERCIAL_MODEL_OPTIONS, COMMON_CITY_SUGGESTIONS, DOMAIN_EXPERIENCE_YEARS_OPTIONS,
  EMPLOYEE_SIZE_OPTIONS, EXCLUSIVITY_OPTIONS, EXPERIENCE_AREAS,
  FUNDING_SOURCE_OPTIONS, HEARD_ABOUT_OPTIONS,
  INDUSTRY_VERTICAL_OPTIONS, INITIAL_PARTNER_FORM, INVESTMENT_OPTIONS, LANGUAGE_OPTIONS,
  LAUNCH_TIMELINE_OPTIONS, LOCAL_OFFICE_STATUS_OPTIONS, MARKETING_OPTIONS,
  OWNERSHIP_OPTIONS, PARTNER_DESIGNATION_OPTIONS,
  PARTNER_DRAFT_KEY, PARTNER_MODEL_OPTIONS, PARTNER_NAV_ORDER, TARGET_MARKET_CATEGORIES,
  TERRITORY_SCOPE_OPTIONS, YEARS_IN_BUSINESS_OPTIONS,
  computePartnerCompletion, computePartnerScore, formatInvestmentLabel,
  formatMarketingLabel, hydratePartnerForm,
  normalizeOwnershipValue, resolvePartnerStepMeta, validatePartnerStep,
  type PartnerFormState, type PartnerRegModel, type PartnerSectionNavId, type UploadedPartnerDoc,
} from "@/lib/partner-registration";
import { COUNTRY_CODES } from "@/lib/university-registration";
import { SearchableCombobox } from "./education/searchable-combobox";
import { IndustrySuggestionBanner, MultiTagCombobox, PartnerDocumentRow } from "./partner/partner-helpers";
import { PartnerIndustryStep } from "./partner/partner-industry-step";
import { PartnerModelFields, type PartnerArrayFieldKey } from "./partner/partner-model-fields";
import {
  parseCsvList, regInputCls,
  RegistrationCheckTile, RegistrationChip, RegistrationField,
  RegistrationGroupLabel, RegistrationReviewRow, RegistrationReviewSection,
  RegistrationStepCard, RegistrationSuccessView,
} from "./registration-shared";
import { DeclarationsPanel } from "./shared/declarations-panel";
import { DocumentVerificationOverview, type DocumentFilterKey } from "./shared/document-verification-overview";
import { COUNTRIES_LIST, CountryFlag, findCountryByName } from "./university/country-flag";

export type { PartnerRegModel, PartnerSectionNavId };

type PartnerArrayKey = PartnerArrayFieldKey;

function loadPartnerDraft(): PartnerFormState {
  if (typeof window === "undefined") return INITIAL_PARTNER_FORM;
  try {
    const raw = window.localStorage.getItem(PARTNER_DRAFT_KEY);
    if (!raw) return INITIAL_PARTNER_FORM;
    return hydratePartnerForm(JSON.parse(raw) as Partial<PartnerFormState>);
  } catch {
    return INITIAL_PARTNER_FORM;
  }
}

export function PartnerRegistrationScreen({
  activeSection = "partner-basic",
  onNavigate,
}: {
  activeSection?: PartnerSectionNavId;
  onNavigate?: (sectionId: string) => void;
}) {
  const [form, setForm] = useState<PartnerFormState>(() => loadPartnerDraft());
  const [dirtySteps, setDirtySteps] = useState<Record<string, boolean>>({});
  const [docFilter, setDocFilter] = useState<DocumentFilterKey>("all");
  const [submittedResult, setSubmittedResult] = useState<{ applicationNo: string; score: number; grade: string } | null>(null);

  const navIdx = Math.max(0, PARTNER_NAV_ORDER.indexOf(activeSection));
  const currentMeta = resolvePartnerStepMeta(PARTNER_NAV_ORDER[navIdx], form.model);
  const trackMeta = resolvePartnerStepMeta("partner-specific", form.model);
  const errors = useMemo(() => validatePartnerStep(currentMeta.stepId, form), [currentMeta.stepId, form]);
  const trackErrors = useMemo(() => validatePartnerStep(trackMeta.stepId, form), [trackMeta.stepId, form]);
  const hasErrors = Object.keys(errors).length > 0;
  const showError = (field: string) => (dirtySteps[currentMeta.stepId] ? errors[field] ?? null : null);
  const showTrackError = (field: string) => (dirtySteps[trackMeta.stepId] ? trackErrors[field] ?? null : null);

  useEffect(() => {
    try {
      window.localStorage.setItem(PARTNER_DRAFT_KEY, JSON.stringify(form));
      window.dispatchEvent(new Event("partner-registration-updated"));
    } catch {
      // ignore quota failures
    }
  }, [form]);

  const markStepDirty = (stepId: string = currentMeta.stepId) => {
    setDirtySteps((prev) => (prev[stepId] ? prev : { ...prev, [stepId]: true }));
  };

  const setField = <K extends keyof PartnerFormState>(key: K, value: PartnerFormState[K], stepId?: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    markStepDirty(stepId);
  };

  const handleSelectModel = (model: PartnerRegModel) => {
    // Switching partnership track reveals that track's required fields cleanly without triggering untouched basic field errors.
    setForm((prev) => ({ ...prev, model }));
  };

  const toggleArrayField = (key: PartnerArrayKey, value: string, stepId?: string) => {
    setForm((prev) => {
      const list = prev[key];
      return {
        ...prev,
        [key]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value],
      };
    });
    markStepDirty(stepId);
  };

  const toggleCsvTargetMarket = (value: string, stepId?: string) => {
    setForm((prev) => {
      const list = parseCsvList(prev.targetMarket);
      const next = list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
      return { ...prev, targetMarket: next.join(", ") };
    });
    markStepDirty(stepId);
  };

  const handleCountryChange = (countryName: string) => {
    const matched = findCountryByName(countryName);
    setForm((prev) => ({
      ...prev,
      country: countryName,
      countryCode: matched?.dialCode ?? prev.countryCode,
    }));
    markStepDirty();
  };

  const handleUploadComplete = (docName: string, meta: UploadedPartnerDoc) => {
    setForm((prev) => ({
      ...prev,
      uploadedDocs: { ...prev.uploadedDocs, [docName]: meta },
      documents: prev.documents.includes(docName) ? prev.documents : [...prev.documents, docName],
    }));
    markStepDirty();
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
    markStepDirty();
  };

  const handleChangePrimaryIndustry = (value: string) => {
    setForm((prev) => {
      const changed = prev.primaryIndustry !== value;
      return {
        ...prev,
        primaryIndustry: value,
        customPrimaryIndustry: value === "Other" ? prev.customPrimaryIndustry : "",
        industrySubSector: changed ? "" : prev.industrySubSector,
        customIndustrySubSector: changed ? "" : prev.customIndustrySubSector,
        businessServiceCategory: changed ? "" : prev.businessServiceCategory,
        customBusinessServiceCategory: changed ? "" : prev.customBusinessServiceCategory,
        industryDomain: changed ? "" : prev.industryDomain,
        customIndustryDomain: changed ? "" : prev.customIndustryDomain,
        specializations: changed ? [] : prev.specializations,
        customSpecialization: changed ? "" : prev.customSpecialization,
      };
    });
    markStepDirty();
  };

  const handleChangeSubSector = (value: string) => {
    setForm((prev) => {
      const changed = prev.industrySubSector !== value;
      return {
        ...prev,
        industrySubSector: value,
        customIndustrySubSector: value === "Other" ? prev.customIndustrySubSector : "",
        businessServiceCategory: changed ? "" : prev.businessServiceCategory,
        customBusinessServiceCategory: changed ? "" : prev.customBusinessServiceCategory,
        industryDomain: changed ? "" : prev.industryDomain,
        customIndustryDomain: changed ? "" : prev.customIndustryDomain,
        specializations: changed ? [] : prev.specializations,
        customSpecialization: changed ? "" : prev.customSpecialization,
      };
    });
    markStepDirty();
  };

  const handleChangeServiceCategory = (value: string) => {
    setForm((prev) => {
      const changed = prev.businessServiceCategory !== value;
      return {
        ...prev,
        businessServiceCategory: value,
        customBusinessServiceCategory: value === "Other" ? prev.customBusinessServiceCategory : "",
        industryDomain: changed ? "" : prev.industryDomain,
        customIndustryDomain: changed ? "" : prev.customIndustryDomain,
        specializations: changed ? [] : prev.specializations,
        customSpecialization: changed ? "" : prev.customSpecialization,
      };
    });
    markStepDirty();
  };

  const handleChangeDomain = (value: string) => {
    setForm((prev) => {
      const domainChanged = prev.industryDomain !== value;
      return {
        ...prev,
        industryDomain: value,
        customIndustryDomain: value === "Other" ? prev.customIndustryDomain : "",
        specializations: domainChanged ? [] : prev.specializations,
        customSpecialization: domainChanged ? "" : prev.customSpecialization,
      };
    });
    markStepDirty();
  };

  const handleChangePreferredState = (value: string) => {
    setForm((prev) => {
      const allowedDistricts = getDistrictsForState(value);
      const keepDistrict = allowedDistricts.includes(prev.district);
      return {
        ...prev,
        preferredState: value,
        district: keepDistrict ? prev.district : "",
      };
    });
    markStepDirty();
  };

  const handleApplyTrackRecommendations = () => {
    const rec = TRACK_INDUSTRY_RECOMMENDATIONS[form.model];
    setForm((prev) => ({
      ...prev,
      primaryIndustry: rec.primaryIndustry,
      customPrimaryIndustry: "",
      industrySubSector: rec.subSector,
      customIndustrySubSector: "",
      businessServiceCategory: rec.serviceCategory,
      customBusinessServiceCategory: "",
      industryDomain: rec.domain,
      customIndustryDomain: "",
      specializations: [...rec.specializations],
      customSpecialization: "",
      associatedTechnologies:
        prev.associatedTechnologies.length > 0 ? prev.associatedTechnologies : [...rec.technologies],
      targetCustomerSegments:
        prev.targetCustomerSegments.length > 0 ? prev.targetCustomerSegments : [...rec.customerSegments],
    }));
    markStepDirty();
    toast.success("Applied suggested industry options for your selected Partnership Track.");
  };

  const goToNav = (targetNav: PartnerSectionNavId) => {
    onNavigate?.(targetNav);
  };

  const scrollToFirstAlert = () => {
    if (typeof document === "undefined") return;
    requestAnimationFrame(() => {
      const alertEl = document.querySelector('[role="alert"]') as HTMLElement | null;
      if (!alertEl) return;
      alertEl.scrollIntoView({ behavior: "smooth", block: "center" });
      const fieldWrapper = alertEl.parentElement;
      const focusTarget = fieldWrapper?.querySelector(
        "input, textarea, button[role='combobox'], select"
      ) as HTMLElement | null;
      focusTarget?.focus({ preventScroll: true });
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
    if (navIdx < PARTNER_NAV_ORDER.length - 1) {
      goToNav(PARTNER_NAV_ORDER[navIdx + 1]);
    }
  };

  const handleBack = () => {
    if (navIdx > 0) goToNav(PARTNER_NAV_ORDER[navIdx - 1]);
  };

  const handleSaveDraft = () => {
    try {
      window.localStorage.setItem(PARTNER_DRAFT_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
    toast.success("Partner registration draft saved locally.");
  };

  const handleReset = () => {
    setForm(INITIAL_PARTNER_FORM);
    setDirtySteps({});
    try {
      window.localStorage.removeItem(PARTNER_DRAFT_KEY);
    } catch {
      // ignore
    }
    goToNav("partner-basic");
    toast.info("Partner registration form reset.");
  };

  const handleSubmit = () => {
    for (const nav of PARTNER_NAV_ORDER) {
      const meta = resolvePartnerStepMeta(nav, form.model);
      const stepErrs = validatePartnerStep(meta.stepId, form);
      if (Object.keys(stepErrs).length > 0) {
        setDirtySteps((prev) => ({ ...prev, [meta.stepId]: true }));
        goToNav(nav);
        toast.error(`Please complete "${meta.title}": ${Object.values(stepErrs)[0]}`);
        return;
      }
    }
    const { score, grade } = computePartnerScore(form);
    const applicationNo = `JN-PTN-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedResult({ applicationNo, score, grade });
    toast.success(`Partner application ${applicationNo} submitted!`);
  };

  if (submittedResult) {
    return (
      <RegistrationSuccessView
        applicationNo={submittedResult.applicationNo}
        score={submittedResult.score}
        scoreGrade={submittedResult.grade}
        portalLabel="Partner Portal"
        accent="cyan"
        onEditAgain={() => setSubmittedResult(null)}
        onSwitchPortal={() => onNavigate?.("account-type")}
      />
    );
  }

  const partnerDocRequirements = buildPartnerDocumentRequirements(form);
  const partnerDocGroups = (() => {
    const map = new Map<string, DynamicDocumentRequirement[]>();
    for (const req of partnerDocRequirements) {
      const arr = map.get(req.category) ?? [];
      arr.push(req);
      map.set(req.category, arr);
    }
    return Array.from(map.entries()).map(([category, items]) => ({ category, items }));
  })();
  const partnerDocStats = (() => {
    const applicable = partnerDocRequirements.filter((r) => r.applicable);
    const mandatory = applicable.filter((r) => r.requirementType === "Mandatory");
    const mandatorySatisfied = mandatory.filter((r) => {
      const doc = form.uploadedDocs[r.id];
      return (doc && doc.status !== "Rejected") || form.documents.includes(r.id);
    }).length;
    const uploadedTotal = Object.keys(form.uploadedDocs).length;
    const rejectedCount = Object.values(form.uploadedDocs).filter((d) => d.status === "Rejected").length;
    return {
      mandatoryTotal: mandatory.length,
      mandatorySatisfied,
      applicableTotal: applicable.length,
      uploadedTotal,
      rejectedCount,
    };
  })();
  const partnerDeclarationItems = getPartnerDeclarationItems(form);
  const partnerUploadErrorSummary = dirtySteps[currentMeta.stepId]
    ? getPartnerUploadErrorSummary(partnerDocRequirements, form.uploadedDocs, form.documents)
    : [];
  const normalizedOwnership = normalizeOwnershipValue(form.centreOwnership);
  const ownershipLabel = OWNERSHIP_OPTIONS.find((o) => o.value === normalizedOwnership)?.label ?? normalizedOwnership;
  const marketingLabel = formatMarketingLabel(form.marketingCapability);
  const modelLabel = PARTNER_MODEL_OPTIONS.find((m) => m.value === form.model)?.label ?? form.model;
  const matchedCountry = findCountryByName(form.country);
  const completion = computePartnerCompletion(form);
  const estimatedScore = computePartnerScore(form);
  const industrySuggestions = getIndustryCrossPageSuggestions(
    form.primaryIndustry,
    form.businessServiceCategory,
    form.industryDomain
  );
  const stateDistrictOptions = getDistrictsForState(form.preferredState);
  const stateCityOptions = Array.from(
    new Set([...getCitiesForState(form.preferredState), ...COMMON_CITY_SUGGESTIONS])
  );
  const suggestedPinHint = getSuggestedPinForCity(form.preferredCity);
  const txt = (val: string) => (val.trim() ? val.trim() : <span className="text-muted-foreground">Not provided</span>);

  const networkChecks: { key: keyof PartnerFormState; label: string }[] = [
    { key: "educationBusiness", label: "Education / Training Business" },
    { key: "studentNetwork", label: "Existing Student Network" },
    { key: "corporateNetwork", label: "Corporate / Employer Network" },
    { key: "collegeNetwork", label: "College / Campus Network" },
    { key: "placementBackground", label: "Prior Placement / Staffing Network" },
    { key: "govtSkillingExperience", label: "Government / CSR Projects" },
  ];

  const teamChecks: { key: keyof PartnerFormState; label: string }[] = [
    { key: "salesTeam", label: "Sales" },
    { key: "marketingTeam", label: "Marketing" },
    { key: "technicalTeam", label: "Technical" },
    { key: "counsellingTeam", label: "Counselling" },
    { key: "placementTeam", label: "Placement / Employer Relations" },
    { key: "complianceTeam", label: "Operations & Compliance" },
    { key: "supportTeam", label: "Customer Support" },
    { key: "financeTeam", label: "Finance & Accounts" },
  ];

  return (
    <RegistrationStepCard
      sectionTitle={currentMeta.title}
      sectionSubtitle={currentMeta.description}
      accent="cyan"
      hasBack={navIdx > 0}
      isLast={navIdx === PARTNER_NAV_ORDER.length - 1}
      onBack={handleBack}
      onNext={handleNext}
      onSaveDraft={handleSaveDraft}
      onResetDraft={handleReset}
      onSubmit={handleSubmit}
      isNextDisabled={hasErrors}
      hint="Complete the required fields (*) on this step to continue."
    >
      {currentMeta.stepId === "basic" && (
        <div className="space-y-6">
          {/* 1. Partnership Track + inline required setup */}
          <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/35">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-foreground dark:text-white">1. Partnership Track</h3>
                <p className="text-xs text-muted-foreground">Select the model that fits your organisation; required track fields appear below.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {PARTNER_MODEL_OPTIONS.map((opt) => {
                const selected = form.model === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelectModel(opt.value)}
                    className={cn(
                      "rounded-xl border px-3.5 py-2.5 text-left transition-colors",
                      selected
                        ? "border-cyan-500/60 bg-cyan-500/10 text-foreground dark:text-white"
                        : "border-border bg-background/70 text-muted-foreground hover:border-cyan-500/30 dark:border-white/10 dark:bg-slate-950/40"
                    )}
                  >
                    <p className="text-xs sm:text-sm font-semibold text-foreground dark:text-slate-100">{opt.label}</p>
                    <p className="text-[11px] text-muted-foreground">{opt.shortDesc}</p>
                  </button>
                );
              })}
            </div>

            <PartnerModelFields
              form={form}
              variant="inline-required"
              setField={(k, v) => setField(k, v, trackMeta.stepId)}
              toggleArrayField={(k, v) => toggleArrayField(k, v, trackMeta.stepId)}
              toggleCsvTargetMarket={(v) => toggleCsvTargetMarket(v, trackMeta.stepId)}
              showError={showTrackError}
              onOpenFullSection={() => goToNav("partner-specific")}
            />
          </div>

          {/* 2. Applicant & Organisation Identity */}
          <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/35">
            <div>
              <h3 className="text-sm font-semibold text-foreground dark:text-white">2. Applicant &amp; Organisation Identity</h3>
              <p className="text-xs text-muted-foreground">Primary applicant and legal business details.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="Applicant full name" required error={showError("applicantName")} htmlFor="p-applicant">
                <Input id="p-applicant" className={regInputCls} placeholder="e.g. Rajesh Kumar" value={form.applicantName} onChange={(e) => setField("applicantName", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="Applicant designation / role (optional)" htmlFor="p-designation">
                <SearchableCombobox
                  options={PARTNER_DESIGNATION_OPTIONS}
                  value={form.applicantDesignation}
                  onChange={(v) => setField("applicantDesignation", v)}
                  placeholder="Select role / designation"
                  searchPlaceholder="Search designation..."
                  showSearchIcon
                  allowManualEntry
                  manualEntryPlaceholder="Enter custom role"
                />
              </RegistrationField>
              {form.applicantDesignation === "Other" && (
                <RegistrationField label="Specify applicant role / designation" htmlFor="p-custom-designation" className="md:col-span-2">
                  <Input
                    id="p-custom-designation"
                    className={regInputCls}
                    placeholder="e.g. Vice President — Strategic Alliances"
                    value={form.customApplicantDesignation}
                    onChange={(e) => setField("customApplicantDesignation", e.target.value)}
                  />
                </RegistrationField>
              )}
              <RegistrationField label="Business name" required error={showError("businessName")} htmlFor="p-business">
                <Input id="p-business" className={regInputCls} placeholder="e.g. TechSkill Academy" value={form.businessName} onChange={(e) => setField("businessName", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="Business type" htmlFor="p-btype">
                <SearchableCombobox
                  options={BUSINESS_TYPES}
                  value={form.businessType}
                  onChange={(v) => setField("businessType", v)}
                  placeholder="Select business type"
                  searchPlaceholder="Search entity type..."
                  showSearchIcon
                  allowManualEntry
                  manualEntryPlaceholder="Enter entity type"
                />
              </RegistrationField>
              {form.businessType === "Other" && (
                <RegistrationField label="Specify business type" htmlFor="p-custom-btype" className="md:col-span-2">
                  <Input
                    id="p-custom-btype"
                    className={regInputCls}
                    placeholder="e.g. Co-operative Society / Government Undertaking"
                    value={form.customBusinessType}
                    onChange={(e) => setField("customBusinessType", e.target.value)}
                  />
                </RegistrationField>
              )}
            </div>
          </div>

          {/* 3. Contact Channels */}
          <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/35">
            <div>
              <h3 className="text-sm font-semibold text-foreground dark:text-white">3. Contact Details</h3>
              <p className="text-xs text-muted-foreground">Official communication channels for onboarding and verification.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="Email address" required error={showError("email")} htmlFor="p-email">
                <Input id="p-email" type="email" className={regInputCls} placeholder="you@business.com" value={form.email} onChange={(e) => setField("email", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="Alternate email (optional)" error={showError("alternateEmail")} htmlFor="p-alt-email">
                <Input id="p-alt-email" type="email" className={regInputCls} placeholder="partnerships@business.com" value={form.alternateEmail} onChange={(e) => setField("alternateEmail", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="Phone number" required error={showError("phone")} htmlFor="p-phone">
                <div className="flex gap-2">
                  <div className="w-36 shrink-0">
                    <SearchableCombobox
                      options={COUNTRY_CODES.map((c) => ({ value: c.value, label: c.label }))}
                      value={form.countryCode || "+91"}
                      onChange={(v) => setField("countryCode", v)}
                      placeholder="+91"
                      searchPlaceholder="Search code..."
                      allowManualEntry
                      manualEntryPlaceholder="e.g. +81"
                    />
                  </div>
                  <Input id="p-phone" type="tel" className={cn(regInputCls, "flex-1")} placeholder="98765 43210" value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
                </div>
              </RegistrationField>
              <RegistrationField label="Alternate phone / WhatsApp (optional)" error={showError("alternatePhone")} htmlFor="p-alt-phone">
                <Input id="p-alt-phone" type="tel" className={regInputCls} placeholder="e.g. 98765 00000" value={form.alternatePhone} onChange={(e) => setField("alternatePhone", e.target.value)} />
              </RegistrationField>
            </div>
          </div>

          {/* 4. Location, Web & Statutory Identifiers */}
          <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/35">
            <div>
              <h3 className="text-sm font-semibold text-foreground dark:text-white">4. Location, Web Presence &amp; Registration IDs</h3>
              <p className="text-xs text-muted-foreground">Headquarters location and optional online or tax identifiers.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="City" required error={showError("city")} htmlFor="p-city">
                <Input id="p-city" className={regInputCls} placeholder="e.g. Chennai" value={form.city} onChange={(e) => setField("city", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="State" required error={showError("state")} htmlFor="p-state">
                <Input id="p-state" className={regInputCls} placeholder="e.g. Tamil Nadu" value={form.state} onChange={(e) => setField("state", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="Country" htmlFor="p-country">
                <div className="flex items-center gap-2">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background/70 dark:border-white/10 dark:bg-slate-950/60">
                    <CountryFlag iso={matchedCountry?.iso} className="h-4 w-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <SearchableCombobox
                      options={COUNTRIES_LIST.map((c) => ({ value: c.name, label: `${c.name} (${c.dialCode})` }))}
                      value={form.country}
                      onChange={handleCountryChange}
                      placeholder="Select country"
                      searchPlaceholder="Search country..."
                      showSearchIcon
                      allowManualEntry
                      manualEntryPlaceholder="Enter country name"
                    />
                  </div>
                </div>
              </RegistrationField>
              <RegistrationField label="How did you hear about JOBSONN? (optional)" htmlFor="p-heard">
                <SearchableCombobox
                  options={HEARD_ABOUT_OPTIONS}
                  value={form.heardAbout}
                  onChange={(v) => setField("heardAbout", v)}
                  placeholder="Select referral source"
                  searchPlaceholder="Search source..."
                  showSearchIcon
                  allowManualEntry
                  manualEntryPlaceholder="Enter source"
                />
              </RegistrationField>
              {form.heardAbout === "Other" && (
                <RegistrationField label="Specify referral source" htmlFor="p-custom-heard" className="md:col-span-2">
                  <Input
                    id="p-custom-heard"
                    className={regInputCls}
                    placeholder="e.g. Industry partner / Education expo"
                    value={form.customHeardAbout}
                    onChange={(e) => setField("customHeardAbout", e.target.value)}
                  />
                </RegistrationField>
              )}
              <RegistrationField label="Website (optional)" error={showError("website")} htmlFor="p-website">
                <Input id="p-website" type="url" className={regInputCls} placeholder="https://yourbusiness.com" value={form.website} onChange={(e) => setField("website", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="LinkedIn / company profile URL (optional)" error={showError("linkedinUrl")} htmlFor="p-linkedin">
                <Input id="p-linkedin" type="url" className={regInputCls} placeholder="https://www.linkedin.com/company/..." value={form.linkedinUrl} onChange={(e) => setField("linkedinUrl", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="GSTIN / Tax Registration No. (optional)" htmlFor="p-gstin">
                <Input id="p-gstin" className={cn(regInputCls, "uppercase")} placeholder="e.g. 33AABCU9603R1ZM" value={form.gstin} onChange={(e) => setField("gstin", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="Company PAN / Incorporation ID (optional)" htmlFor="p-pan">
                <Input id="p-pan" className={cn(regInputCls, "uppercase")} placeholder="e.g. AABCU9603R" value={form.panNumber} onChange={(e) => setField("panNumber", e.target.value)} />
              </RegistrationField>
            </div>
          </div>
        </div>
      )}

      {currentMeta.stepId === "profile" && (
        <div className="space-y-6">
          {industrySuggestions.profileVerticals.filter((v) => !form.industryVerticals.includes(v)).length > 0 && (
            <IndustrySuggestionBanner
              contextLabel="Business Profile"
              suggestions={industrySuggestions.profileVerticals.filter((v) => !form.industryVerticals.includes(v))}
              onApply={() =>
                setField(
                  "industryVerticals",
                  Array.from(new Set([...form.industryVerticals, ...industrySuggestions.profileVerticals]))
                )
              }
            />
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <RegistrationField label="Years in Business" error={showError("yearsInBusiness")} htmlFor="p-years">
              <SearchableCombobox
                options={YEARS_IN_BUSINESS_OPTIONS}
                value={form.yearsInBusiness}
                onChange={(v) => setField("yearsInBusiness", v)}
                placeholder="Select years in business"
                searchPlaceholder="Search tenure..."
                showSearchIcon
                allowManualEntry
                manualEntryPlaceholder="Enter exact years (e.g. 5)"
              />
            </RegistrationField>
            <RegistrationField label="Marketing Capability" htmlFor="p-mktg">
              <SearchableCombobox
                options={MARKETING_OPTIONS.map((m) => ({ value: m.value, label: `${m.label} — ${m.desc}` }))}
                value={form.marketingCapability === "LOW" ? "BASIC" : form.marketingCapability}
                onChange={(v) => setField("marketingCapability", v as PartnerFormState["marketingCapability"])}
                placeholder="Select marketing capability"
                searchPlaceholder="Search marketing tier..."
                showSearchIcon
              />
            </RegistrationField>
            <RegistrationField label="Team Size (optional)" htmlFor="p-emp-size">
              <SearchableCombobox
                options={EMPLOYEE_SIZE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                value={form.employeeCount}
                onChange={(v) => setField("employeeCount", v)}
                placeholder="Select team size"
                searchPlaceholder="Search team size..."
                showSearchIcon
              />
            </RegistrationField>
            <RegistrationField label="Annual Turnover (optional)" htmlFor="p-turnover">
              <SearchableCombobox
                options={ANNUAL_TURNOVER_OPTIONS}
                value={form.annualTurnover}
                onChange={(v) => setField("annualTurnover", v)}
                placeholder="Select annual turnover"
                searchPlaceholder="Search turnover band..."
                showSearchIcon
              />
            </RegistrationField>
          </div>

          <div className="rounded-xl border border-border/70 bg-muted/15 p-3.5 space-y-2.5 dark:border-white/10 dark:bg-slate-900/35">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-foreground dark:text-slate-100">Connected Industry Classification</p>
              <button
                type="button"
                onClick={() => goToNav("partner-industry")}
                className="text-[11px] font-medium text-cyan-700 hover:underline dark:text-cyan-300"
              >
                {form.primaryIndustry ? "Edit in Industry Hierarchy →" : "Set in Industry Hierarchy →"}
              </button>
            </div>
            {form.primaryIndustry ? (
              <p className="text-xs text-muted-foreground">
                {[form.primaryIndustry, form.industrySubSector, form.industryDomain].filter(Boolean).join(" · ")}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                No primary industry selected yet — classify your primary industry cleanly in the Industry Hierarchy section.
              </p>
            )}
            <RegistrationField label="Additional industry verticals served (optional)">
              <MultiTagCombobox
                options={INDUSTRY_VERTICAL_OPTIONS}
                selectedValues={form.industryVerticals}
                onToggle={(val) => toggleArrayField("industryVerticals", val)}
                placeholder="Select one or more additional verticals"
                searchPlaceholder="Search verticals..."
                manualEntryPlaceholder="Add custom vertical"
              />
            </RegistrationField>
          </div>

          <div className="space-y-2.5">
            <RegistrationGroupLabel>Business Focus &amp; Networks</RegistrationGroupLabel>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {networkChecks.map((item) => (
                <RegistrationCheckTile
                  key={item.key}
                  checked={Boolean(form[item.key])}
                  onCheckedChange={(v) => setField(item.key, v as never)}
                >
                  {item.label}
                </RegistrationCheckTile>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <RegistrationGroupLabel>Teams on Board</RegistrationGroupLabel>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {teamChecks.map((item) => (
                <RegistrationCheckTile
                  key={item.key}
                  checked={Boolean(form[item.key])}
                  onCheckedChange={(v) => setField(item.key, v as never)}
                >
                  {item.label}
                </RegistrationCheckTile>
              ))}
            </div>
          </div>

          <RegistrationField label="Organisation brief & key highlights (optional)" htmlFor="p-summary">
            <Textarea
              id="p-summary"
              rows={3}
              className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
              placeholder="Brief overview of your flagship offerings, institutional tie-ups, or regional reputation..."
              value={form.companySummary}
              onChange={(e) => setField("companySummary", e.target.value)}
            />
          </RegistrationField>
        </div>
      )}

      {currentMeta.stepId === "financial" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <RegistrationField label="Investment Capacity" htmlFor="p-invest">
              <SearchableCombobox
                options={INVESTMENT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                value={formatInvestmentLabel(form.investmentCapacity)}
                onChange={(v) => setField("investmentCapacity", v)}
                placeholder="Select investment capacity"
                searchPlaceholder="Search investment bracket..."
                showSearchIcon
              />
            </RegistrationField>
            <RegistrationField label="Funding Source (optional)" htmlFor="p-funding">
              <SearchableCombobox
                options={FUNDING_SOURCE_OPTIONS}
                value={form.fundingSource}
                onChange={(v) => setField("fundingSource", v)}
                placeholder="Select funding source"
                searchPlaceholder="Search funding source..."
                showSearchIcon
                allowManualEntry
                manualEntryPlaceholder="Specify funding source"
              />
            </RegistrationField>
            <RegistrationField label="Commercial Model (optional)" htmlFor="p-commercial">
              <SearchableCombobox
                options={COMMERCIAL_MODEL_OPTIONS}
                value={form.commercialModel}
                onChange={(v) => setField("commercialModel", v)}
                placeholder="Select commercial model"
                searchPlaceholder="Search commercial model..."
                showSearchIcon
              />
            </RegistrationField>
            <RegistrationField label="Readiness Timeline (optional)" htmlFor="p-timeline">
              <SearchableCombobox
                options={LAUNCH_TIMELINE_OPTIONS}
                value={form.launchTimeline}
                onChange={(v) => setField("launchTimeline", v)}
                placeholder="Select readiness timeline"
                searchPlaceholder="Search timeline..."
                showSearchIcon
              />
            </RegistrationField>
            <RegistrationField label="Expected Monthly Business Volume (₹)" error={showError("expectedMonthlyRevenue")} htmlFor="p-rev">
              <Input
                id="p-rev"
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 500000"
                value={form.expectedMonthlyRevenue}
                onChange={(e) => setField("expectedMonthlyRevenue", e.target.value)}
              />
            </RegistrationField>
            {form.model === "CENTRE" && (
              <RegistrationField label="Expected Students per Month" error={showError("expectedStudents")} htmlFor="p-students">
                <Input
                  id="p-students"
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 25"
                  value={form.expectedStudents}
                  onChange={(e) => setField("expectedStudents", e.target.value)}
                />
              </RegistrationField>
            )}
          </div>

          <div className="space-y-2.5">
            <RegistrationGroupLabel>Billing &amp; Working Capital</RegistrationGroupLabel>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <RegistrationCheckTile checked={form.gstRegistered} onCheckedChange={(v) => setField("gstRegistered", v)}>
                GST Registered
              </RegistrationCheckTile>
              <RegistrationCheckTile checked={form.workingCapitalReady} onCheckedChange={(v) => setField("workingCapitalReady", v)}>
                3+ Months Working Capital Available
              </RegistrationCheckTile>
            </div>
          </div>
        </div>
      )}

      {currentMeta.stepId === "territory" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <RegistrationField label="Preferred State" required error={showError("preferredState")} htmlFor="p-pstate">
              <SearchableCombobox
                options={INDIAN_STATES}
                value={form.preferredState}
                onChange={handleChangePreferredState}
                placeholder="Select preferred state"
                searchPlaceholder="Search state..."
                showSearchIcon
                allowManualEntry
                manualEntryPlaceholder="Enter state or region"
              />
            </RegistrationField>
            <RegistrationField
              label="District"
              hint={stateDistrictOptions.length > 0 ? `Showing districts in ${form.preferredState}` : undefined}
              htmlFor="p-district"
            >
              <SearchableCombobox
                options={stateDistrictOptions}
                value={form.district}
                onChange={(v) => setField("district", v)}
                placeholder={form.preferredState ? "Select or enter district" : "Select state first or type district"}
                searchPlaceholder="Search district..."
                emptyText="Type a custom district below if not listed."
                showSearchIcon
                allowManualEntry
                manualEntryPlaceholder="Enter district name"
              />
            </RegistrationField>
            <RegistrationField label="Preferred City" required error={showError("preferredCity")} htmlFor="p-pcity">
              <SearchableCombobox
                options={stateCityOptions}
                value={form.preferredCity}
                onChange={(v) => setField("preferredCity", v)}
                placeholder="Select or enter preferred city"
                searchPlaceholder="Search city..."
                showSearchIcon
                allowManualEntry
                manualEntryPlaceholder="Enter city name"
              />
            </RegistrationField>
            <RegistrationField
              label="Target PIN Codes"
              error={showError("pinCodes")}
              hint={suggestedPinHint ? `Suggested for ${form.preferredCity}: ${suggestedPinHint}` : "6-digit PIN, comma list, or range (e.g. 641001-641014)"}
              htmlFor="p-pins"
            >
              <div className="flex gap-2">
                <Input
                  id="p-pins"
                  className={cn(regInputCls, "flex-1")}
                  placeholder="e.g. 641001 or 641001-641014"
                  value={form.pinCodes}
                  onChange={(e) => setField("pinCodes", e.target.value)}
                />
                {suggestedPinHint && form.pinCodes !== suggestedPinHint && (
                  <button
                    type="button"
                    onClick={() => setField("pinCodes", suggestedPinHint)}
                    className="shrink-0 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-2.5 text-[11px] font-medium text-cyan-700 hover:bg-cyan-500/20 dark:text-cyan-300"
                  >
                    Use hint
                  </button>
                )}
              </div>
            </RegistrationField>
            <RegistrationField label="Operating Coverage Scope (optional)">
              <SearchableCombobox
                options={TERRITORY_SCOPE_OPTIONS}
                value={form.territoryScope}
                onChange={(v) => setField("territoryScope", v)}
                placeholder="Select coverage scope"
                searchPlaceholder="Search coverage..."
                showSearchIcon
              />
            </RegistrationField>
            <RegistrationField label="Territory Exclusivity (optional)">
              <SearchableCombobox
                options={EXCLUSIVITY_OPTIONS}
                value={form.exclusivityPreference}
                onChange={(v) => setField("exclusivityPreference", v)}
                placeholder="Select exclusivity preference"
                searchPlaceholder="Search preference..."
                showSearchIcon
              />
            </RegistrationField>
            <RegistrationField label="Local Office / Hub Status (optional)">
              <SearchableCombobox
                options={LOCAL_OFFICE_STATUS_OPTIONS}
                value={form.localOfficeStatus}
                onChange={(v) => setField("localOfficeStatus", v)}
                placeholder="Select office status"
                searchPlaceholder="Search office readiness..."
                showSearchIcon
              />
            </RegistrationField>
            <RegistrationField label="Target audience notes (optional)" htmlFor="p-tmarket">
              <Input
                id="p-tmarket"
                className={regInputCls}
                placeholder="e.g. Engineering colleges + early-career tech professionals"
                value={form.model === "CENTRE" || form.model === "RECRUITMENT" ? form.targetMarket : form.territoryAudience}
                onChange={(e) =>
                  setField(
                    form.model === "CENTRE" || form.model === "RECRUITMENT" ? "targetMarket" : "territoryAudience",
                    e.target.value
                  )
                }
              />
            </RegistrationField>
          </div>

          <div className="space-y-2.5">
            <RegistrationGroupLabel>Target Market / Audience Segments (optional)</RegistrationGroupLabel>
            <div className="flex flex-wrap gap-2">
              {TARGET_MARKET_CATEGORIES.map((seg) => (
                <RegistrationChip
                  key={seg}
                  label={seg}
                  selected={form.targetMarketCategories.includes(seg)}
                  onToggle={() => toggleArrayField("targetMarketCategories", seg)}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <RegistrationField label="Additional Target Cities (optional)">
              <MultiTagCombobox
                options={stateCityOptions.filter((c) => c.toLowerCase() !== form.preferredCity.trim().toLowerCase())}
                selectedValues={form.additionalTargetCities}
                onToggle={(c) => {
                  if (c.trim().toLowerCase() === form.preferredCity.trim().toLowerCase()) {
                    toast.info(`"${c}" is already selected as your Preferred City.`);
                    return;
                  }
                  toggleArrayField("additionalTargetCities", c);
                }}
                placeholder="Add additional target cities"
                searchPlaceholder="Search or add city..."
                manualEntryPlaceholder="Enter city name"
              />
            </RegistrationField>
            <RegistrationField label="Supported Languages (optional)">
              <MultiTagCombobox
                options={LANGUAGE_OPTIONS}
                selectedValues={form.languagesSupported}
                onToggle={(l) => toggleArrayField("languagesSupported", l)}
                placeholder="Select supported languages"
                searchPlaceholder="Search languages..."
                manualEntryPlaceholder="Add another language"
              />
            </RegistrationField>
          </div>
        </div>
      )}

      {currentMeta.stepId === "experience" && (
        <div className="space-y-6">
          {industrySuggestions.experienceAreas.filter((a) => !form.experienceAreas.includes(a)).length > 0 && (
            <IndustrySuggestionBanner
              contextLabel="Experience"
              suggestions={industrySuggestions.experienceAreas.filter((a) => !form.experienceAreas.includes(a))}
              onApply={() => {
                setField("isNewEntrant", false);
                setField(
                  "experienceAreas",
                  Array.from(new Set([...form.experienceAreas, ...industrySuggestions.experienceAreas]))
                );
              }}
            />
          )}

          <RegistrationCheckTile
            checked={form.isNewEntrant}
            onCheckedChange={(v) => setField("isNewEntrant", v)}
          >
            <strong>New Entrant</strong> — Launching a new partner venture without prior domain experience
          </RegistrationCheckTile>

          <div className="space-y-2.5">
            <RegistrationGroupLabel>
              Areas of Experience {!form.isNewEntrant ? "*" : "(Optional for New Entrants)"}
            </RegistrationGroupLabel>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {EXPERIENCE_AREAS.map((area) => (
                <RegistrationCheckTile
                  key={area}
                  checked={form.experienceAreas.includes(area)}
                  onCheckedChange={() => toggleArrayField("experienceAreas", area)}
                >
                  {area}
                </RegistrationCheckTile>
              ))}
            </div>
            {showError("experienceAreas") && (
              <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                {errors.experienceAreas}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <RegistrationField label="Relevant Domain Experience (optional)">
              <SearchableCombobox
                options={DOMAIN_EXPERIENCE_YEARS_OPTIONS}
                value={form.domainExperienceYears}
                onChange={(v) => setField("domainExperienceYears", v)}
                placeholder="Select domain tenure"
                searchPlaceholder="Search tenure..."
                showSearchIcon
              />
            </RegistrationField>
            <RegistrationField label="Cumulative Learners / Candidates (optional)">
              <SearchableCombobox
                options={CANDIDATES_IMPACTED_OPTIONS}
                value={form.candidatesImpactedBand}
                onChange={(v) => setField("candidatesImpactedBand", v)}
                placeholder="Select historical scale"
                searchPlaceholder="Search scale..."
                showSearchIcon
              />
            </RegistrationField>
          </div>

          <div className="space-y-3 rounded-xl border border-border/70 bg-muted/15 p-4 dark:border-white/10 dark:bg-slate-900/35">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <RegistrationGroupLabel>Previous Franchise / Centre Experience</RegistrationGroupLabel>
              <div className="flex gap-2">
                {(["YES", "NO"] as const).map((choice) => {
                  const active =
                    form.previousFranchiseChoice === choice ||
                    (!form.previousFranchiseChoice && choice === "YES" && form.operatedFranchiseBefore);
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => {
                        setField("previousFranchiseChoice", choice);
                        setField("operatedFranchiseBefore", choice === "YES");
                      }}
                      className={cn(
                        "rounded-full border px-3.5 py-1 text-xs font-medium transition-colors",
                        active
                          ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-800 dark:text-cyan-200"
                          : "border-border bg-background/70 text-muted-foreground hover:border-cyan-500/30 dark:border-white/10"
                      )}
                    >
                      {choice === "YES" ? "Yes" : "No"}
                    </button>
                  );
                })}
              </div>
            </div>
            {(form.previousFranchiseChoice === "YES" || form.operatedFranchiseBefore) && (
              <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-3">
                <RegistrationField label="Previous franchise / partner brand" required error={showError("previousBrandReference")} htmlFor="p-prev-brand">
                  <Input
                    id="p-prev-brand"
                    className={regInputCls}
                    placeholder="e.g. NIIT / Aptech / AWS Partner"
                    value={form.previousBrandReference}
                    onChange={(e) => setField("previousBrandReference", e.target.value)}
                  />
                </RegistrationField>
                <RegistrationField label="Years operated (optional)" htmlFor="p-prev-yrs">
                  <Input
                    id="p-prev-yrs"
                    className={regInputCls}
                    placeholder="e.g. 2020–2024 (4 years)"
                    value={form.previousFranchiseYears}
                    onChange={(e) => setField("previousFranchiseYears", e.target.value)}
                  />
                </RegistrationField>
                <RegistrationField label="City / location (optional)" htmlFor="p-prev-city">
                  <Input
                    id="p-prev-city"
                    className={regInputCls}
                    placeholder="e.g. Chennai"
                    value={form.previousFranchiseCity}
                    onChange={(e) => setField("previousFranchiseCity", e.target.value)}
                  />
                </RegistrationField>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <RegistrationField label="Key Milestones (optional)" htmlFor="p-achievements">
              <Textarea
                id="p-achievements"
                rows={3}
                className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                placeholder="Highlight key placement metrics, scale milestones or cohorts delivered..."
                value={form.notableAchievements}
                onChange={(e) => setField("notableAchievements", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Awards & Recognition (optional)" htmlFor="p-awards">
              <Textarea
                id="p-awards"
                rows={3}
                className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                placeholder="Share industry awards, partner excellence honors or accreditations..."
                value={form.awardsRecognition}
                onChange={(e) => setField("awardsRecognition", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Notable Clients (optional)" htmlFor="p-clients">
              <Textarea
                id="p-clients"
                rows={3}
                className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                placeholder="List marquee enterprise, university or institutional clients..."
                value={form.notableClients}
                onChange={(e) => setField("notableClients", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Previous Partnerships (optional)" htmlFor="p-prev-partnerships">
              <Textarea
                id="p-prev-partnerships"
                rows={3}
                className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                placeholder="Describe prior EdTech, OEM, NSDC or corporate alliances..."
                value={form.previousPartnerships}
                onChange={(e) => setField("previousPartnerships", e.target.value)}
              />
            </RegistrationField>
          </div>
        </div>
      )}

      {(currentMeta.stepId === "centre" ||
        currentMeta.stepId === "services" ||
        currentMeta.stepId === "technology" ||
        currentMeta.stepId === "aifocus" ||
        currentMeta.stepId === "hiring") && (
        <PartnerModelFields
          form={form}
          variant="full"
          setField={(k, v) => setField(k, v)}
          toggleArrayField={(k, v) => toggleArrayField(k, v)}
          toggleCsvTargetMarket={(v) => toggleCsvTargetMarket(v)}
          showError={showError}
        />
      )}

      {currentMeta.stepId === "industry" && (
        <PartnerIndustryStep
          form={form}
          setField={(k, v) => setField(k, v)}
          toggleArrayField={(k, v) => toggleArrayField(k, v)}
          onChangePrimaryIndustry={handleChangePrimaryIndustry}
          onChangeSubSector={handleChangeSubSector}
          onChangeServiceCategory={handleChangeServiceCategory}
          onChangeDomain={handleChangeDomain}
          onApplyTrackRecommendations={handleApplyTrackRecommendations}
          showError={showError}
        />
      )}

      {currentMeta.stepId === "documents" && (() => {
        const nextPendingPartnerReq = partnerDocRequirements.find(
          (r) =>
            r.applicable &&
            (!form.uploadedDocs[r.id] || form.uploadedDocs[r.id]?.status === "Rejected")
        );
        const quickInputId = nextPendingPartnerReq
          ? `ptn-doc-input-${nextPendingPartnerReq.id.replace(/[^a-z0-9]/gi, "-")}`
          : undefined;

        const filteredPartnerGroups = partnerDocGroups
          .map((group) => ({
            ...group,
            items: group.items.filter((req) => {
              if (docFilter === "all") return true;
              const doc = form.uploadedDocs[req.id];
              const hasValidUpload = Boolean(doc && doc.status !== "Rejected");
              const isRejected = doc?.status === "Rejected";
              if (docFilter === "uploaded") return hasValidUpload;
              if (docFilter === "mandatory") return req.applicable && req.requirementType === "Mandatory";
              if (partnerDocStats.rejectedCount > 0) return isRejected;
              return req.applicable && req.requirementType === "Mandatory" && !hasValidUpload;
            }),
          }))
          .filter((group) => group.items.length > 0);

        return (
          <div className="space-y-5">
            <DocumentVerificationOverview
              accent="cyan"
              portalBadge={modelLabel}
              sectionLabel="PARTNER DOCUMENTS & VERIFICATION"
              title="Documents & Verification"
              subtitle={`Upload credentials matched to ${form.businessName.trim() || "your organisation"} and your filled skills & track.`}
              mandatorySatisfied={partnerDocStats.mandatorySatisfied}
              mandatoryTotal={partnerDocStats.mandatoryTotal}
              uploadedCount={partnerDocStats.uploadedTotal}
              applicableTotal={partnerDocStats.applicableTotal}
              rejectedCount={partnerDocStats.rejectedCount}
              activeFilter={docFilter}
              onSelectFilter={setDocFilter}
              onQuickUpload={
                quickInputId
                  ? () => (document.getElementById(quickInputId) as HTMLInputElement | null)?.click()
                  : undefined
              }
              quickUploadLabel={
                nextPendingPartnerReq?.requirementType === "Mandatory"
                  ? "Upload Mandatory File"
                  : "Upload Document"
              }
            />

            {(showError("documents") || partnerUploadErrorSummary.length > 0) && (
              <div role="alert" className="space-y-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                {showError("documents") && <p className="font-semibold">{errors.documents}</p>}
                {partnerUploadErrorSummary.length > 0 && (
                  <ul className="list-disc pl-4 text-[11px]">
                    {partnerUploadErrorSummary.slice(0, 4).map((msg) => (
                      <li key={msg}>{msg}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {filteredPartnerGroups.length === 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-card px-5 py-6 text-xs text-muted-foreground dark:border-white/10">
                <span>No documents currently match this filter.</span>
                <button
                  type="button"
                  onClick={() => setDocFilter("all")}
                  className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
                >
                  Show all documents
                </button>
              </div>
            )}

            {filteredPartnerGroups.map((group) => {
              const groupUploadedCount = group.items.filter((req) => {
                const doc = form.uploadedDocs[req.id];
                return Boolean(doc && doc.status !== "Rejected");
              }).length;

              return (
                <div
                  key={group.category}
                  className="space-y-3 rounded-2xl border border-border bg-card p-5 dark:border-white/10"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <RegistrationGroupLabel>{group.category}</RegistrationGroupLabel>
                    <span className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[11px] font-semibold text-foreground dark:border-white/10 dark:text-slate-200">
                      {groupUploadedCount}/{group.items.length} Uploaded
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {group.items.map((req) => (
                      <PartnerDocumentRow
                        key={req.id}
                        docName={req.id}
                        requirement={req}
                        optional={req.requirementType !== "Mandatory"}
                        markedReady={form.documents.includes(req.id)}
                        uploadedDoc={form.uploadedDocs[req.id]}
                        uploadInputId={`ptn-doc-input-${req.id.replace(/[^a-z0-9]/gi, "-")}`}
                        error={showError(`docreq-${req.id}`)}
                        onToggleReady={() => toggleArrayField("documents", req.id)}
                        onUploadComplete={(meta) => handleUploadComplete(req.id, meta)}
                        onRemoveUpload={() => handleRemoveUpload(req.id)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="space-y-4">
              <RegistrationField label="Authorized signatory full name (optional)" htmlFor="p-signatory">
                <Input
                  id="p-signatory"
                  className={regInputCls}
                  placeholder={form.applicantName || "e.g. Rajesh Kumar"}
                  value={form.authorizedSignatoryName}
                  onChange={(e) => setField("authorizedSignatoryName", e.target.value)}
                />
              </RegistrationField>
              <DeclarationsPanel
                accent="cyan"
                items={partnerDeclarationItems}
                accepted={form.declaration}
                onChangeAccepted={(v) => setField("declaration", v)}
                error={showError("declaration")}
                masterLabel={`I accept all 5 declarations above and agree to JOBSONN's partner onboarding terms for ${form.businessName.trim() || "my organisation"}.`}
              />
            </div>
          </div>
        );
      })()}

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
                  {modelLabel} Application — {completion.completedSteps}/{completion.totalSteps} sections ready ({completion.percent}%)
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Estimated readiness score: <span className="font-semibold text-cyan-700 dark:text-cyan-300">{estimatedScore.score}/100 ({estimatedScore.grade})</span>
              </p>
            </div>
            {completion.missingSections.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {completion.missingSections.map((sec) => (
                  <button
                    key={sec.navId}
                    type="button"
                    onClick={() => goToNav(sec.navId)}
                    className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-500/20 dark:text-amber-200"
                  >
                    Fix {sec.title} ({sec.count})
                  </button>
                ))}
              </div>
            )}
          </div>

          <RegistrationReviewSection title="Basic Information" icon={UserRound} onEdit={() => goToNav("partner-basic")}>
            <RegistrationReviewRow label="Partnership track">{modelLabel}</RegistrationReviewRow>
            <RegistrationReviewRow label="Applicant">
              {txt(
                (form.applicantDesignation === "Other" ? form.customApplicantDesignation || "Other" : form.applicantDesignation)
                  ? `${form.applicantName} (${form.applicantDesignation === "Other" ? form.customApplicantDesignation || "Other" : form.applicantDesignation})`
                  : form.applicantName
              )}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Business">{txt(form.businessName)}</RegistrationReviewRow>
            <RegistrationReviewRow label="Business type">
              {txt(form.businessType === "Other" && form.customBusinessType.trim() ? `Other (${form.customBusinessType.trim()})` : form.businessType)}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Email">
              {[form.email.trim(), form.alternateEmail.trim()].filter(Boolean).join(" / ") || txt("")}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Phone">
              {form.phone.trim() ? `${form.countryCode || "+91"} ${form.phone.trim()}` : txt("")}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Location">
              {[form.city.trim(), form.state.trim(), form.country.trim()].filter(Boolean).join(", ") || txt("")}
            </RegistrationReviewRow>
            {(form.gstin.trim() || form.panNumber.trim()) && (
              <RegistrationReviewRow label="Tax / Reg IDs">
                {[form.gstin.trim() && `GSTIN: ${form.gstin.trim()}`, form.panNumber.trim() && `PAN: ${form.panNumber.trim()}`].filter(Boolean).join(" · ")}
              </RegistrationReviewRow>
            )}
          </RegistrationReviewSection>

          <RegistrationReviewSection title="Business Profile" icon={Briefcase} onEdit={() => goToNav("partner-profile")}>
            <RegistrationReviewRow label="Years in business">{form.yearsInBusiness || "0"}</RegistrationReviewRow>
            <RegistrationReviewRow label="Team & turnover">
              {[form.employeeCount, form.annualTurnover].filter(Boolean).join(" · ") || "—"}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Marketing">{marketingLabel}</RegistrationReviewRow>
            <RegistrationReviewRow label="Industry verticals">{form.industryVerticals.join(", ") || "—"}</RegistrationReviewRow>
            <RegistrationReviewRow label="Networks">
              {networkChecks.filter((n) => Boolean(form[n.key])).map((n) => n.label).join(", ") || "—"}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Teams">
              {teamChecks.filter((t) => Boolean(form[t.key])).map((t) => t.label).join(", ") || "—"}
            </RegistrationReviewRow>
          </RegistrationReviewSection>

          <RegistrationReviewSection title="Financial Capability" icon={Wallet} onEdit={() => goToNav("partner-financial")}>
            <RegistrationReviewRow label="Investment">{txt(formatInvestmentLabel(form.investmentCapacity))}</RegistrationReviewRow>
            <RegistrationReviewRow label="Funding & commercial">
              {[form.fundingSource, form.commercialModel, form.launchTimeline].filter(Boolean).join(" · ") || "—"}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Expected volume">{txt(form.expectedMonthlyRevenue)}</RegistrationReviewRow>
            {form.model === "CENTRE" && <RegistrationReviewRow label="Students / month">{txt(form.expectedStudents)}</RegistrationReviewRow>}
          </RegistrationReviewSection>

          <RegistrationReviewSection title="Territory" icon={MapPin} onEdit={() => goToNav("partner-territory")}>
            <RegistrationReviewRow label="Primary location">
              {[form.preferredCity.trim(), form.preferredState.trim(), form.district.trim()].filter(Boolean).join(", ") || "—"}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Pin codes">{txt(form.pinCodes)}</RegistrationReviewRow>
            <RegistrationReviewRow label="Scope & market">
              {[form.territoryScope, form.exclusivityPreference, form.localOfficeStatus, ...form.targetMarketCategories].filter(Boolean).join(" · ") || "—"}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Additional cities">{form.additionalTargetCities.join(", ") || "—"}</RegistrationReviewRow>
            <RegistrationReviewRow label="Languages">{form.languagesSupported.join(", ") || "—"}</RegistrationReviewRow>
          </RegistrationReviewSection>

          <RegistrationReviewSection title="Experience & Model Details" icon={Star} onEdit={() => goToNav("partner-specific")}>
            <RegistrationReviewRow label="Experience areas">
              {form.isNewEntrant ? "New Entrant (No prior experience claimed)" : form.experienceAreas.join(", ") || "—"}
            </RegistrationReviewRow>
            {(form.domainExperienceYears || form.candidatesImpactedBand) && (
              <RegistrationReviewRow label="Track record">
                {[form.domainExperienceYears, form.candidatesImpactedBand].filter(Boolean).join(" · ")}
              </RegistrationReviewRow>
            )}
            {form.model === "CENTRE" && (
              <>
                <RegistrationReviewRow label="Centre name">{txt(form.centreName)}</RegistrationReviewRow>
                <RegistrationReviewRow label="Address">{txt(form.centreAddress)}</RegistrationReviewRow>
                <RegistrationReviewRow label="Ownership & status">
                  {[ownershipLabel, form.centreReadiness].filter(Boolean).join(" · ")}
                </RegistrationReviewRow>
                <RegistrationReviewRow label="Capacity">
                  {[form.centreArea && `${form.centreArea} sq ft`, form.centreSeats && `${form.centreSeats} seats`, form.centreClassrooms && `${form.centreClassrooms} classrooms`, form.centreLabs && `${form.centreLabs} labs`].filter(Boolean).join(" · ") || "—"}
                </RegistrationReviewRow>
                <RegistrationReviewRow label="Amenities & batches">
                  {[...form.centreAmenities, ...form.centreBatchModes].join(", ") || "—"}
                </RegistrationReviewRow>
              </>
            )}
            {form.model === "RECRUITMENT" && (
              <>
                <RegistrationReviewRow label="Hiring domains">{form.hiringDomains.join(", ") || "—"}</RegistrationReviewRow>
                <RegistrationReviewRow label="Sourcing channels">{form.sourcingChannels.join(", ") || "—"}</RegistrationReviewRow>
                <RegistrationReviewRow label="Bench & turnaround">
                  {[form.recruiterTeamSize && `${form.recruiterTeamSize} recruiters`, form.annualPlacements && `${form.annualPlacements}/yr`, form.avgTimeToFill].filter(Boolean).join(" · ") || "—"}
                </RegistrationReviewRow>
              </>
            )}
            {(form.model === "SERVICE" || form.model === "TECHNOLOGY" || form.model === "AI") && (
              <RegistrationReviewRow label="Focus / Categories">{txt(form.targetMarket)}</RegistrationReviewRow>
            )}
          </RegistrationReviewSection>

          <RegistrationReviewSection title="Industry Hierarchy" icon={Network} onEdit={() => goToNav("partner-industry")}>
            <RegistrationReviewRow label="Primary Industry">
              {txt(form.primaryIndustry === "Other" && form.customPrimaryIndustry.trim() ? `Other (${form.customPrimaryIndustry.trim()})` : form.primaryIndustry)}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Sub-sector">
              {txt(form.industrySubSector === "Other" && form.customIndustrySubSector.trim() ? `Other (${form.customIndustrySubSector.trim()})` : form.industrySubSector)}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Business / Service Category">
              {txt(form.businessServiceCategory === "Other" && form.customBusinessServiceCategory.trim() ? `Other (${form.customBusinessServiceCategory.trim()})` : form.businessServiceCategory)}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Domain">
              {txt(form.industryDomain === "Other" && form.customIndustryDomain.trim() ? `Other (${form.customIndustryDomain.trim()})` : form.industryDomain)}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Specializations">
              {form.specializations
                .map((s) => (s === "Other" && form.customSpecialization.trim() ? `Other (${form.customSpecialization.trim()})` : s))
                .join(", ") || "—"}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Associated Technologies">
              {form.associatedTechnologies
                .map((t) => (t === "Other" && form.customAssociatedTechnology.trim() ? `Other (${form.customAssociatedTechnology.trim()})` : t))
                .join(", ") || "—"}
            </RegistrationReviewRow>
            <RegistrationReviewRow label="Target Customer Segment">
              {form.targetCustomerSegments
                .map((c) => (c === "Other" && form.customTargetCustomerSegment.trim() ? `Other (${form.customTargetCustomerSegment.trim()})` : c))
                .join(", ") || "—"}
            </RegistrationReviewRow>
          </RegistrationReviewSection>

          <RegistrationReviewSection title="Documents & Declaration" icon={FileCheck} onEdit={() => goToNav("partner-documents")}>
            <RegistrationReviewRow label="Documents ready">{form.documents.join(", ") || "None marked"}</RegistrationReviewRow>
            <RegistrationReviewRow label="Files uploaded">{Object.keys(form.uploadedDocs).length} file(s)</RegistrationReviewRow>
            <RegistrationReviewRow label="Declaration">{form.declaration ? "Accepted" : "Not accepted"}</RegistrationReviewRow>
          </RegistrationReviewSection>
        </div>
      )}
    </RegistrationStepCard>
  );
}
