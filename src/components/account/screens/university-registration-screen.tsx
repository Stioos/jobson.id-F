"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  getInstitutionCategoriesForType,
  getSuggestedAcademicIndustryProfile,
  getUnivDomainsForSubSector,
  getUnivSpecializationsForDomain,
  getUnivSubSectorsForIndustry,
} from "@/lib/university-industry-options";
import {
  buildUniversityApplicationPdfBlob,
  computeUniversityCompletion,
  DRAFT_KEY,
  hydrateUniversityForm,
  INITIAL_UNIVERSITY_FORM,
  UNIVERSITY_META,
  UNIVERSITY_NAV_ORDER,
  validateUniversityStep,
  type ContactEntry,
  type ContactRole,
  type UniversityFormState,
  type UniversitySectionNavId,
} from "@/lib/university-registration";
import { RegistrationStepCard, RegistrationSuccessView } from "./registration-shared";
import {
  UniversityAcademicsSection,
  UniversityAccreditationSection,
  UniversityBasicSection,
  UniversityInstitutionSection,
} from "./university/sections-core";
import { UniversityIndustrySection } from "./university/university-industry-step";
import {
  UniversityContactsSection,
  UniversityObjectivesSection,
} from "./university/sections-extended";
import {
  UniversityDocumentsSection,
  UniversityReviewSection,
} from "./university/sections-closing";

export type { UniversitySectionNavId };

function loadUniversityDraft(): UniversityFormState {
  if (typeof window === "undefined") return INITIAL_UNIVERSITY_FORM;
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return INITIAL_UNIVERSITY_FORM;
    const parsed = JSON.parse(raw) as Partial<UniversityFormState>;
    return hydrateUniversityForm(parsed);
  } catch {
    return INITIAL_UNIVERSITY_FORM;
  }
}

export function UniversityRegistrationScreen({
  activeSection = "university-basic",
  onNavigate,
}: {
  activeSection?: UniversitySectionNavId;
  onNavigate?: (sectionId: string) => void;
}) {
  const [form, setForm] = useState<UniversityFormState>(() => loadUniversityDraft());
  const [dirtySteps, setDirtySteps] = useState<Record<string, boolean>>({});
  const [submittedResult, setSubmittedResult] = useState<{
    applicationNo: string;
    score: number;
    grade: string;
  } | null>(null);

  const navIdx = Math.max(0, UNIVERSITY_NAV_ORDER.indexOf(activeSection));
  const currentMeta = UNIVERSITY_META[UNIVERSITY_NAV_ORDER[navIdx]];
  const errors = useMemo(
    () => validateUniversityStep(currentMeta.stepId, form),
    [currentMeta.stepId, form]
  );
  const hasErrors = Object.keys(errors).length > 0;
  const showError = (field: string) => (dirtySteps[currentMeta.stepId] ? errors[field] ?? null : null);

  // Temporary frontend draft storage in browser (preserves existing data safely)
  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      // ignore storage quota errors
    }
  }, [form]);

  const setField = <K extends keyof UniversityFormState>(key: K, value: UniversityFormState[K]) => {
    setForm((prev) => {
      if (key === "institutionType") {
        const allowedCats = getInstitutionCategoriesForType(String(value));
        const keepCat = allowedCats.includes(prev.institutionCategory);
        return {
          ...prev,
          [key]: value,
          institutionCategory: keepCat ? prev.institutionCategory : "",
        };
      }
      return { ...prev, [key]: value };
    });
    setDirtySteps((prev) => (prev[currentMeta.stepId] ? prev : { ...prev, [currentMeta.stepId]: true }));
  };

  // Industry Hierarchy cascade handlers: clear ONLY incompatible downstream selections when a parent changes.
  const handleChangePrimaryIndustry = (nextPrimary: string) => {
    setForm((prev) => {
      const validSubs = getUnivSubSectorsForIndustry(nextPrimary);
      const nextSub = validSubs.includes(prev.industrySubSector) ? prev.industrySubSector : "";
      const validDomains = nextSub ? getUnivDomainsForSubSector(nextSub) : [];
      const nextDomain = validDomains.includes(prev.industryDomain) ? prev.industryDomain : "";
      const validSpecs = nextDomain ? getUnivSpecializationsForDomain(nextDomain) : [];
      const nextSpecs = prev.industrySpecializations.filter((s) => validSpecs.includes(s));
      return {
        ...prev,
        primaryIndustry: nextPrimary,
        industrySubSector: nextSub,
        industryDomain: nextDomain,
        industrySpecializations: nextSpecs,
        customIndustrySpecialization: nextSpecs.includes("Other") ? prev.customIndustrySpecialization : "",
      };
    });
    setDirtySteps((prev) => (prev.industry ? prev : { ...prev, industry: true }));
  };

  const handleChangeSubSector = (nextSub: string) => {
    setForm((prev) => {
      const validDomains = getUnivDomainsForSubSector(nextSub);
      const nextDomain = validDomains.includes(prev.industryDomain) ? prev.industryDomain : "";
      const validSpecs = nextDomain ? getUnivSpecializationsForDomain(nextDomain) : [];
      const nextSpecs = prev.industrySpecializations.filter((s) => validSpecs.includes(s));
      return {
        ...prev,
        industrySubSector: nextSub,
        industryDomain: nextDomain,
        industrySpecializations: nextSpecs,
        customIndustrySpecialization: nextSpecs.includes("Other") ? prev.customIndustrySpecialization : "",
      };
    });
    setDirtySteps((prev) => (prev.industry ? prev : { ...prev, industry: true }));
  };

  const handleChangeDomain = (nextDomain: string) => {
    setForm((prev) => {
      const validSpecs = getUnivSpecializationsForDomain(nextDomain);
      const nextSpecs = prev.industrySpecializations.filter((s) => validSpecs.includes(s));
      return {
        ...prev,
        industryDomain: nextDomain,
        industrySpecializations: nextSpecs,
        customIndustrySpecialization: nextSpecs.includes("Other") ? prev.customIndustrySpecialization : "",
      };
    });
    setDirtySteps((prev) => (prev.industry ? prev : { ...prev, industry: true }));
  };

  const handleToggleSpecialization = (val: string) => {
    setForm((prev) => {
      const exists = prev.industrySpecializations.includes(val);
      const next = exists
        ? prev.industrySpecializations.filter((x) => x !== val)
        : [...prev.industrySpecializations, val];
      return {
        ...prev,
        industrySpecializations: next,
        customIndustrySpecialization: next.includes("Other") ? prev.customIndustrySpecialization : "",
      };
    });
    setDirtySteps((prev) => (prev.industry ? prev : { ...prev, industry: true }));
  };

  const handleApplySuggestedProfile = () => {
    const sug = getSuggestedAcademicIndustryProfile(form);
    setForm((prev) => ({
      ...prev,
      primaryIndustry: sug.primaryIndustry,
      industrySubSector: sug.subSector,
      institutionCategory: sug.institutionCategory,
      industryDomain: sug.domain,
      industrySpecializations: [...sug.specializations],
      customIndustrySpecialization: "",
    }));
    setDirtySteps((prev) => (prev.industry ? prev : { ...prev, industry: true }));
    toast.success("Applied Suggested Academic Industry Profile.");
  };

  const toggleList = (
    key: "accreditationBodies" | "partnershipObjectives" | "documents",
    value: string
  ) => {
    setForm((prev) => {
      const list = prev[key];
      return {
        ...prev,
        [key]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value],
      };
    });
    setDirtySteps((prev) => (prev[currentMeta.stepId] ? prev : { ...prev, [currentMeta.stepId]: true }));
  };

  const setContact = (role: ContactRole, field: keyof ContactEntry, value: string) => {
    setForm((prev) => ({
      ...prev,
      contacts: {
        ...prev.contacts,
        [role]: {
          ...(prev.contacts[role] ?? { name: "", designation: "", email: "", phone: "" }),
          [field]: value,
        },
      },
    }));
    setDirtySteps((prev) => (prev[currentMeta.stepId] ? prev : { ...prev, [currentMeta.stepId]: true }));
  };

  const goToNav = (targetNav: UniversitySectionNavId) => {
    onNavigate?.(targetNav);
  };

  const handleNext = () => {
    if (hasErrors) {
      setDirtySteps((prev) => ({ ...prev, [currentMeta.stepId]: true }));
      const firstErr = Object.values(errors)[0];
      toast.error(firstErr ? `Please complete highlighted fields: ${firstErr}` : "Please complete the highlighted fields to continue.");
      if (typeof document !== "undefined") {
        setTimeout(() => {
          document.querySelector('[role="alert"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 60);
      }
      return;
    }
    if (navIdx < UNIVERSITY_NAV_ORDER.length - 1) {
      goToNav(UNIVERSITY_NAV_ORDER[navIdx + 1]);
    }
  };

  const handleBack = () => {
    if (navIdx > 0) {
      goToNav(UNIVERSITY_NAV_ORDER[navIdx - 1]);
    }
  };

  const handleSaveDraft = () => {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
    toast.success("University registration draft saved in browser session.");
  };

  const handleReset = () => {
    setForm(INITIAL_UNIVERSITY_FORM);
    setDirtySteps({});
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
    goToNav("university-basic");
    toast.info("University registration form reset.");
  };

  const handleSubmit = () => {
    for (const nav of UNIVERSITY_NAV_ORDER) {
      const meta = UNIVERSITY_META[nav];
      if (Object.keys(validateUniversityStep(meta.stepId, form)).length > 0) {
        setDirtySteps((prev) => ({ ...prev, [meta.stepId]: true }));
        goToNav(nav);
        toast.error(`Please complete "${meta.title}" before submitting.`);
        return;
      }
    }

    const { score, grade } = computeUniversityCompletion(form);
    const applicationNo = form.applicationNo || `JN-UNI-${Math.floor(100000 + Math.random() * 900000)}`;
    setForm((prev) => ({
      ...prev,
      applicationNo,
      submittedAt: new Date().toISOString(),
    }));
    setSubmittedResult({ applicationNo, score, grade });
    toast.success(`University application preview ${applicationNo} completed!`);
  };

  if (submittedResult) {
    return (
      <div className="space-y-4">
        <RegistrationSuccessView
          applicationNo={submittedResult.applicationNo}
          score={submittedResult.score}
          scoreGrade={submittedResult.grade}
          portalLabel="University Portal"
          accent="violet"
          onEditAgain={() => setSubmittedResult(null)}
          onSwitchPortal={() => onNavigate?.("account-type")}
        />
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              const blob = buildUniversityApplicationPdfBlob(form);
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `${submittedResult.applicationNo}-preview.pdf`;
              document.body.appendChild(a);
              a.click();
              a.remove();
              URL.revokeObjectURL(url);
            }}
            className="text-xs font-semibold text-violet-600 underline hover:text-violet-500 cursor-pointer"
          >
            Download Application Preview PDF ({submittedResult.applicationNo})
          </button>
        </div>
      </div>
    );
  }

  return (
    <RegistrationStepCard
      sectionTitle={currentMeta.title}
      sectionSubtitle={currentMeta.description}
      accent="violet"
      hasBack={navIdx > 0}
      isLast={navIdx === UNIVERSITY_NAV_ORDER.length - 1}
      onBack={handleBack}
      onNext={handleNext}
      onSaveDraft={handleSaveDraft}
      onResetDraft={handleReset}
      onSubmit={handleSubmit}
      isNextDisabled={hasErrors}
      hint="Complete the required fields (*) on this step to continue."
    >
      {currentMeta.stepId === "basic" && (
        <UniversityBasicSection form={form} setField={setField} showError={showError} />
      )}

      {currentMeta.stepId === "institution" && (
        <UniversityInstitutionSection form={form} setField={setField} showError={showError} />
      )}

      {currentMeta.stepId === "accreditation" && (
        <UniversityAccreditationSection
          form={form}
          setField={setField}
          toggleBody={(body) => toggleList("accreditationBodies", body)}
          showError={showError}
        />
      )}

      {currentMeta.stepId === "academics" && (
        <UniversityAcademicsSection form={form} setField={setField} showError={showError} />
      )}

      {currentMeta.stepId === "contacts" && (
        <UniversityContactsSection
          form={form}
          setField={setField}
          setContact={setContact}
          showError={showError}
        />
      )}

      {currentMeta.stepId === "objectives" && (
        <UniversityObjectivesSection
          form={form}
          setField={setField}
          toggleObjective={(name) => toggleList("partnershipObjectives", name)}
          showError={showError}
        />
      )}

      {currentMeta.stepId === "industry" && (
        <UniversityIndustrySection
          form={form}
          setField={setField}
          onChangePrimaryIndustry={handleChangePrimaryIndustry}
          onChangeSubSector={handleChangeSubSector}
          onChangeDomain={handleChangeDomain}
          onToggleSpecialization={handleToggleSpecialization}
          onApplySuggestedProfile={handleApplySuggestedProfile}
          showError={showError}
          onNavigateSection={goToNav}
        />
      )}

      {currentMeta.stepId === "documents" && (
        <UniversityDocumentsSection
          form={form}
          setField={setField}
          toggleDoc={(doc) => toggleList("documents", doc)}
          showError={showError}
        />
      )}

      {currentMeta.stepId === "review" && (
        <UniversityReviewSection
          form={form}
          setField={setField}
          showError={showError}
          goToNav={goToNav}
          onConfirmedSubmit={handleSubmit}
        />
      )}
    </RegistrationStepCard>
  );
}
