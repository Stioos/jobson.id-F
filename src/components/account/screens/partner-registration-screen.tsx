"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle, Briefcase, CheckCircle2, FileCheck, Globe,
  MapPin, Network, Star, UserRound, Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  ANNUAL_TURNOVER_OPTIONS, BUSINESS_TYPES,
  COMMERCIAL_MODEL_OPTIONS, COMMON_CITY_SUGGESTIONS,
  EMPLOYEE_SIZE_OPTIONS, EXCLUSIVITY_OPTIONS,
  FUNDING_SOURCE_OPTIONS, HEARD_ABOUT_OPTIONS,
  INDUSTRY_VERTICAL_OPTIONS, INITIAL_PARTNER_FORM, INVESTMENT_OPTIONS, LANGUAGE_OPTIONS,
  LAUNCH_TIMELINE_OPTIONS, LOCAL_OFFICE_STATUS_OPTIONS, MARKETING_OPTIONS,
  OTHER_EXPERIENCE_CATEGORY, OWNERSHIP_OPTIONS, PARTNER_DESIGNATION_OPTIONS,
  PARTNER_DRAFT_KEY, PARTNER_MODEL_OPTIONS, PARTNER_NAV_ORDER, TARGET_MARKET_CATEGORIES,
  TERRITORY_SCOPE_OPTIONS, YEARS_IN_BUSINESS_OPTIONS,
  computePartnerCompletion, computePartnerScore, formatInvestmentLabel,
  formatMarketingLabel, hydratePartnerForm,
  normalizeOwnershipValue, resolvePartnerStepMeta, validatePartnerStep,
  validateGstinValue, validatePanValue,
  type PartnerFormState, type PartnerRegModel, type PartnerSectionNavId, type UploadedPartnerDoc,
} from "@/lib/partner-registration";
import { COUNTRY_CODES } from "@/lib/university-registration";
import { SearchableCombobox } from "./education/searchable-combobox";
import { IndustrySuggestionBanner, MultiTagCombobox, PartnerDocumentRow } from "./partner/partner-helpers";
import { PartnerDocumentsView } from "./partner/partner-documents-view";
import { PartnerExperienceStep } from "./partner/partner-experience-step";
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
import { inferSlotKeyFromComplianceDoc, uploadPortalDocumentVersion } from "@/lib/compliance-doc-versions";
import {
  WORLD_COUNTRIES,
  findWorldCountryByIso,
  findWorldCountryByName,
  findWorldCountryByDialCode,
  getStatesForCountry,
  getCitiesForCountryAndState,
  fetchPostalCodeForCity,
  fetchLocationByPostalCode,
  getDistrictsForIndianState,
  fetchCitiesForIndianDistrictWithPins,
} from "@/lib/world-geo";

const ORDERED_WORLD_COUNTRIES = (() => {
  const india = WORLD_COUNTRIES.find((c) => c.isoCode === "IN");
  const others = WORLD_COUNTRIES.filter((c) => c.isoCode !== "IN").sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  return india ? [india, ...others] : others;
})();

function PartnerCountryFlag({ isoCode, fallback }: { isoCode: string; fallback?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !isoCode) {
    return <span className="text-xs leading-none">{fallback || isoCode}</span>;
  }
  return (
    <img
      src={`https://flagcdn.com/w20/${isoCode.toLowerCase()}.png`}
      alt={isoCode}
      className="h-3.5 w-5 shrink-0 rounded-[2px] object-cover ring-1 ring-black/10 dark:ring-white/10"
      onError={() => setFailed(true)}
    />
  );
}

export type RecruiterSectionNavId =
  | "recruiter-basic"
  | "recruiter-profile"
  | "recruiter-financial"
  | "recruiter-territory"
  | "recruiter-experience"
  | "recruiter-specific"
  | "recruiter-industry"
  | "recruiter-documents"
  | "recruiter-review";

export const RECRUITER_DRAFT_KEY = "jobsonn_recruiter_reg_v1";

export type { PartnerRegModel, PartnerSectionNavId };

type PartnerArrayKey = PartnerArrayFieldKey;

function loadPartnerDraft(storageKey: string = PARTNER_DRAFT_KEY, forcedModel?: PartnerRegModel): PartnerFormState {
  const isRecruiterDraft = forcedModel === "RECRUITMENT";
  const baseInitial: PartnerFormState = isRecruiterDraft
    ? { ...INITIAL_PARTNER_FORM, countryCode: "", country: "", marketingCapability: "", centreOwnership: "" }
    : INITIAL_PARTNER_FORM;
  const applyModel = (state: PartnerFormState): PartnerFormState =>
    forcedModel ? { ...state, model: forcedModel } : state;
  if (typeof window === "undefined") return applyModel(baseInitial);
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return applyModel(baseInitial);
    const parsed = JSON.parse(raw) as Partial<PartnerFormState>;
    const hydrated = hydratePartnerForm(parsed, isRecruiterDraft);
    if (
      isRecruiterDraft &&
      !hydrated.applicantName &&
      !hydrated.businessName &&
      !hydrated.email &&
      !hydrated.phone
    ) {
      return applyModel({
        ...hydrated,
        countryCode: hydrated.countryCode === "+91" ? "" : hydrated.countryCode,
        country: hydrated.country === "India" ? "" : hydrated.country,
        marketingCapability: hydrated.marketingCapability === "MODERATE" ? "" : hydrated.marketingCapability,
        centreOwnership: hydrated.centreOwnership === "Leased" ? "" : hydrated.centreOwnership,
      });
    }
    return applyModel(hydrated);
  } catch {
    return applyModel(baseInitial);
  }
}

export function PartnerRegistrationScreen({
  activeSection = "partner-basic",
  navPrefix,
  forcedModel,
  draftStorageKey,
  onNavigate,
}: {
  activeSection?: PartnerSectionNavId | RecruiterSectionNavId;
  navPrefix?: "partner" | "recruiter";
  forcedModel?: PartnerRegModel;
  draftStorageKey?: string;
  onNavigate?: (sectionId: string) => void;
}) {
  const effectivePrefix: "partner" | "recruiter" =
    navPrefix ?? (activeSection.startsWith("recruiter-") ? "recruiter" : "partner");
  const isRecruiter = effectivePrefix === "recruiter";
  const effectiveModel = forcedModel ?? (effectivePrefix === "recruiter" ? "RECRUITMENT" : undefined);
  const effectiveDraftKey =
    draftStorageKey ?? (effectivePrefix === "recruiter" ? RECRUITER_DRAFT_KEY : PARTNER_DRAFT_KEY);
  const normalizedSection = activeSection.replace(/^recruiter-/, "partner-") as PartnerSectionNavId;

  const [form, setForm] = useState<PartnerFormState>(() =>
    loadPartnerDraft(effectiveDraftKey, effectiveModel)
  );
  const [dirtySteps, setDirtySteps] = useState<Record<string, boolean>>({});
  const [docFilter, setDocFilter] = useState<DocumentFilterKey>("all");
  const [submittedResult, setSubmittedResult] = useState<{ applicationNo: string; score: number; grade: string } | null>(null);
  const [isFetchingZip, setIsFetchingZip] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [districtCities, setDistrictCities] = useState<string[]>([]);
  const [districtPinMap, setDistrictPinMap] = useState<Record<string, string>>({});
  const [pinSurroundingCities, setPinSurroundingCities] = useState<string[]>([]);
  const [pinSurroundingLabel, setPinSurroundingLabel] = useState<string>("");
  const [isFetchingDistrictCities, setIsFetchingDistrictCities] = useState(false);
  const [gstinVerifyState, setGstinVerifyState] = useState<{ status: "idle" | "verified" | "error"; message?: string }>({ status: "idle" });
  const [panVerifyState, setPanVerifyState] = useState<{ status: "idle" | "verified" | "error"; message?: string }>({ status: "idle" });
  const zipLookupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const navIdx = Math.max(0, PARTNER_NAV_ORDER.indexOf(normalizedSection));
  const currentMeta = resolvePartnerStepMeta(PARTNER_NAV_ORDER[navIdx], form.model);
  const trackMeta = resolvePartnerStepMeta("partner-specific", form.model);
  const errors = useMemo(() => validatePartnerStep(currentMeta.stepId, form), [currentMeta.stepId, form]);
  const trackErrors = useMemo(() => validatePartnerStep(trackMeta.stepId, form), [trackMeta.stepId, form]);
  const hasErrors = Object.keys(errors).length > 0;
  const showError = (field: string) => (dirtySteps[currentMeta.stepId] ? errors[field] ?? null : null);
  const showTrackError = (field: string) => (dirtySteps[trackMeta.stepId] ? trackErrors[field] ?? null : null);

  useEffect(() => {
    try {
      window.localStorage.setItem(effectiveDraftKey, JSON.stringify(form));
      window.dispatchEvent(new Event("partner-registration-updated"));
      window.dispatchEvent(new Event("recruiter-registration-updated"));
    } catch {
      // ignore quota failures
    }
  }, [effectiveDraftKey, form]);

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
    if (isRecruiter) {
      const matched = findWorldCountryByName(countryName);
      const nextName = matched?.name ?? countryName;
      if (form.country !== nextName) {
        setPinSurroundingCities([]);
        setPinSurroundingLabel("");
        setDistrictCities([]);
        setDistrictPinMap({});
      }
      setForm((prev) => {
        const changed = prev.country !== nextName;
        return {
          ...prev,
          country: nextName,
          countryCode: matched?.dialCode ?? prev.countryCode,
          state: changed ? "" : prev.state,
          city: changed ? "" : prev.city,
          preferredState: changed ? "" : prev.preferredState,
          district: changed ? "" : prev.district,
          preferredCity: changed ? "" : prev.preferredCity,
          pinCodes: changed ? "" : prev.pinCodes,
          additionalTargetCities: changed ? [] : prev.additionalTargetCities,
        };
      });
      markStepDirty();
      return;
    }
    const matched = findCountryByName(countryName);
    setForm((prev) => ({
      ...prev,
      country: countryName,
      countryCode: matched?.dialCode ?? prev.countryCode,
    }));
    markStepDirty();
  };

  const handlePhoneCountrySelect = (isoCode: string) => {
    const matched = findWorldCountryByIso(isoCode);
    if (!matched) return;
    if (form.country !== matched.name) {
      setPinSurroundingCities([]);
      setPinSurroundingLabel("");
      setDistrictCities([]);
      setDistrictPinMap({});
    }
    setForm((prev) => {
      const changed = prev.country !== matched.name;
      return {
        ...prev,
        countryCode: matched.dialCode,
        country: matched.name,
        state: changed ? "" : prev.state,
        city: changed ? "" : prev.city,
        preferredState: changed ? "" : prev.preferredState,
        district: changed ? "" : prev.district,
        preferredCity: changed ? "" : prev.preferredCity,
        pinCodes: changed ? "" : prev.pinCodes,
        additionalTargetCities: changed ? [] : prev.additionalTargetCities,
      };
    });
    markStepDirty();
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
          uploadedFrom: effectivePrefix === "recruiter" ? "Recruiter Portal" : "Partner Application",
        });
      }
    }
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
    if (isRecruiter && form.preferredState !== value) {
      setPinSurroundingCities([]);
      setPinSurroundingLabel("");
      setDistrictCities([]);
      setDistrictPinMap({});
    }
    setForm((prev) => {
      const allowedDistricts = isRecruiter
        ? getDistrictsForIndianState(value)
        : getDistrictsForState(value);
      const keepDistrict = allowedDistricts.includes(prev.district);
      const stateChanged = prev.preferredState !== value;
      return {
        ...prev,
        preferredState: value,
        district: keepDistrict ? prev.district : "",
        preferredCity: isRecruiter && stateChanged ? "" : prev.preferredCity,
        pinCodes: isRecruiter && stateChanged ? "" : prev.pinCodes,
      };
    });
    markStepDirty();
  };

  const handleSelectTerritoryCity = async (cityName: string) => {
    setForm((prev) => ({
      ...prev,
      preferredCity: cityName,
      pinCodes: prev.preferredCity !== cityName ? "" : prev.pinCodes,
    }));
    markStepDirty();
    if (!isRecruiter || !cityName.trim()) return;
    const cachedPin = districtPinMap[cityName.trim().toLowerCase()];
    if (cachedPin) {
      setForm((prev) =>
        prev.preferredCity === cityName ? { ...prev, pinCodes: cachedPin } : prev
      );
      return;
    }
    setIsFetchingZip(true);
    const fetchedZip = await fetchPostalCodeForCity(
      cityName,
      form.preferredState,
      form.country,
      selectedWorldCountry?.isoCode || ""
    );
    setIsFetchingZip(false);
    if (fetchedZip) {
      setForm((prev) =>
        prev.preferredCity === cityName ? { ...prev, pinCodes: fetchedZip } : prev
      );
    }
  };

  const runPostalLocationLookup = async (pinValue: string, showToastOnMiss = false) => {
    if (!isRecruiter || !selectedWorldCountry) return;
    const trimmed = pinValue.trim();
    if (!trimmed) return;
    setIsFetchingLocation(true);
    const result = await fetchLocationByPostalCode(
      trimmed,
      form.country,
      selectedWorldCountry.isoCode
    );
    setIsFetchingLocation(false);
    if (result) {
      const surrounding = result.cities && result.cities.length > 0
        ? result.cities
        : result.city
          ? [result.city]
          : [];
      setPinSurroundingCities(surrounding);
      setPinSurroundingLabel(trimmed);
      if (surrounding.length > 0) {
        setDistrictCities((prev) =>
          Array.from(new Set([...prev, ...surrounding])).sort((a, b) => a.localeCompare(b))
        );
      }
      setForm((prev) => ({
        ...prev,
        preferredState: result.state || prev.preferredState,
        district:
          selectedWorldCountry.isoCode === "IN"
            ? (result.district || prev.district)
            : "",
        preferredCity: result.city || prev.preferredCity,
      }));
      markStepDirty();
    } else if (showToastOnMiss) {
      toast.info(`No location found for "${trimmed}" in ${form.country}.`);
    }
  };

  const handleTerritoryPinChange = (rawVal: string) => {
    setField("pinCodes", rawVal);
    if (!isRecruiter || !selectedWorldCountry) return;
    if (zipLookupTimerRef.current) clearTimeout(zipLookupTimerRef.current);
    const trimmed = rawVal.trim();
    // Skip range or comma-separated multi-PIN lists
    if (!trimmed || trimmed.includes(",") || (selectedWorldCountry.isoCode === "IN" && trimmed.includes("-"))) {
      return;
    }
    const ready =
      selectedWorldCountry.isoCode === "IN"
        ? /^\d{6}$/.test(trimmed)
        : trimmed.length >= 3;
    if (!ready) return;
    zipLookupTimerRef.current = setTimeout(() => {
      void runPostalLocationLookup(trimmed, false);
    }, 500);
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
    const mapped =
      effectivePrefix === "recruiter"
        ? targetNav.replace(/^partner-/, "recruiter-")
        : targetNav;
    onNavigate?.(mapped);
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
      window.localStorage.setItem(effectiveDraftKey, JSON.stringify(form));
    } catch {
      // ignore
    }
    toast.success(
      effectivePrefix === "recruiter"
        ? "Recruiter registration draft saved locally."
        : "Partner registration draft saved locally."
    );
  };

  const handleReset = () => {
    const initialState: PartnerFormState = effectiveModel
      ? { ...INITIAL_PARTNER_FORM, model: effectiveModel }
      : INITIAL_PARTNER_FORM;
    setForm(initialState);
    setDirtySteps({});
    try {
      window.localStorage.removeItem(effectiveDraftKey);
    } catch {
      // ignore
    }
    goToNav("partner-basic");
    toast.info(
      effectivePrefix === "recruiter"
        ? "Recruiter registration form reset."
        : "Partner registration form reset."
    );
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
    const applicationNo = `${effectivePrefix === "recruiter" ? "JN-REC-" : "JN-PTN-"}${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedResult({ applicationNo, score, grade });
    toast.success(
      `${effectivePrefix === "recruiter" ? "Recruiter" : "Partner"} application ${applicationNo} submitted!`
    );
  };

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
  const selectedWorldCountry = useMemo(
    () =>
      isRecruiter
        ? findWorldCountryByName(form.country) ||
          findWorldCountryByDialCode(form.countryCode, form.country)
        : undefined,
    [isRecruiter, form.country, form.countryCode]
  );
  const worldStates = useMemo(
    () => (isRecruiter ? getStatesForCountry(selectedWorldCountry?.isoCode) : []),
    [isRecruiter, selectedWorldCountry?.isoCode]
  );
  const worldCities = useMemo(
    () =>
      isRecruiter
        ? getCitiesForCountryAndState(selectedWorldCountry?.isoCode, form.state)
        : [],
    [isRecruiter, selectedWorldCountry?.isoCode, form.state]
  );
  const completion = computePartnerCompletion(form);
  const estimatedScore = computePartnerScore(form);
  const industrySuggestions = getIndustryCrossPageSuggestions(
    form.primaryIndustry,
    form.businessServiceCategory,
    form.industryDomain
  );
  const stateDistrictOptions = isRecruiter
    ? (selectedWorldCountry?.isoCode === "IN" ? getDistrictsForIndianState(form.preferredState) : [])
    : getDistrictsForState(form.preferredState);
  const showTerritoryDistrict = isRecruiter
    ? selectedWorldCountry?.isoCode === "IN"
    : true;

  useEffect(() => {
    if (!isRecruiter || selectedWorldCountry?.isoCode !== "IN" || !form.district.trim()) {
      setDistrictCities([]);
      setDistrictPinMap({});
      setIsFetchingDistrictCities(false);
      return;
    }
    let cancelled = false;
    setIsFetchingDistrictCities(true);
    void fetchCitiesForIndianDistrictWithPins(form.district, form.preferredState).then(({ places, pinByPlace }) => {
      if (cancelled) return;
      setDistrictCities((prev) =>
        Array.from(new Set([...prev, ...places])).sort((a, b) => a.localeCompare(b))
      );
      setDistrictPinMap((prev) => ({ ...prev, ...pinByPlace }));
      setIsFetchingDistrictCities(false);
    });
    return () => {
      cancelled = true;
    };
  }, [isRecruiter, selectedWorldCountry?.isoCode, form.district, form.preferredState]);

  const territoryCityOptions = useMemo(() => {
    if (!isRecruiter) {
      return Array.from(new Set([...getCitiesForState(form.preferredState), ...COMMON_CITY_SUGGESTIONS]));
    }
    if (selectedWorldCountry?.isoCode === "IN") {
      if (!form.district.trim()) return [];
      const merged = new Set([...pinSurroundingCities, ...districtCities]);
      if (form.preferredCity.trim()) merged.add(form.preferredCity.trim());
      return Array.from(merged);
    }
    const base = getCitiesForCountryAndState(selectedWorldCountry?.isoCode, form.preferredState);
    const merged = new Set([...pinSurroundingCities, ...base]);
    if (form.preferredCity.trim()) merged.add(form.preferredCity.trim());
    return Array.from(merged);
  }, [isRecruiter, selectedWorldCountry?.isoCode, form.preferredState, form.district, form.preferredCity, districtCities, pinSurroundingCities]);
  const stateCityOptions = territoryCityOptions;
  const recruiterCityComboboxOptions = useMemo(() => {
    if (!isRecruiter) return territoryCityOptions;
    if (pinSurroundingCities.length === 0) return territoryCityOptions;
    const pinSet = new Set(pinSurroundingCities.map((c) => c.toLowerCase()));
    const pinGroupLabel = `Nearby / ${pinSurroundingLabel || form.pinCodes || "Postal Code"} Places`;
    const restGroupLabel = form.district.trim()
      ? `All Places in ${form.district}`
      : form.preferredState.trim()
        ? `All Cities in ${form.preferredState}`
        : "Other Cities";
    return [
      ...pinSurroundingCities.map((c) => ({ value: c, label: c, group: pinGroupLabel })),
      ...territoryCityOptions
        .filter((c) => !pinSet.has(c.toLowerCase()))
        .map((c) => ({ value: c, label: c, group: restGroupLabel })),
    ];
  }, [isRecruiter, territoryCityOptions, pinSurroundingCities, pinSurroundingLabel, form.pinCodes, form.district, form.preferredState]);
  const suggestedPinHint = isRecruiter
    ? (selectedWorldCountry?.isoCode === "IN" ? getSuggestedPinForCity(form.preferredCity) : "")
    : getSuggestedPinForCity(form.preferredCity);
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

  if (submittedResult) {
    return (
      <RegistrationSuccessView
        applicationNo={submittedResult.applicationNo}
        score={submittedResult.score}
        scoreGrade={submittedResult.grade}
        portalLabel={effectivePrefix === "recruiter" ? "Recruiter Portal" : "Partner Portal"}
        accent="cyan"
        onEditAgain={() => setSubmittedResult(null)}
        onSwitchPortal={() => onNavigate?.("account-type")}
      />
    );
  }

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
              <h3 className="text-sm font-semibold text-foreground dark:text-white">
                {effectiveModel ? `1. ${modelLabel} Track` : "1. Partnership Track"}
              </h3>
            </div>
            {!effectiveModel && (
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
            )}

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
            <h3 className="text-sm font-semibold text-foreground dark:text-white">2. Applicant &amp; Organisation Identity</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="Applicant full name" required error={showError("applicantName")} htmlFor="p-applicant">
                <Input id="p-applicant" className={regInputCls} placeholder={isRecruiter ? "Enter Applicant full name" : "e.g. Rajesh Kumar"} value={form.applicantName} onChange={(e) => setField("applicantName", e.target.value)} />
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
                    placeholder={isRecruiter ? "Enter Custom designation" : "e.g. Vice President — Strategic Alliances"}
                    value={form.customApplicantDesignation}
                    onChange={(e) => setField("customApplicantDesignation", e.target.value)}
                  />
                </RegistrationField>
              )}
              <RegistrationField label="Business name" required error={showError("businessName")} htmlFor="p-business">
                <Input id="p-business" className={regInputCls} placeholder={isRecruiter ? "Enter Business name" : "e.g. TechSkill Academy"} value={form.businessName} onChange={(e) => setField("businessName", e.target.value)} />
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
                    placeholder={isRecruiter ? "Enter Custom business type" : "e.g. Co-operative Society / Government Undertaking"}
                    value={form.customBusinessType}
                    onChange={(e) => setField("customBusinessType", e.target.value)}
                  />
                </RegistrationField>
              )}
            </div>
          </div>

          {/* 3. Contact Channels */}
          <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/35">
            <h3 className="text-sm font-semibold text-foreground dark:text-white">3. Contact Details</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="Email address" required error={showError("email")} htmlFor="p-email">
                <Input id="p-email" type="email" className={regInputCls} placeholder={isRecruiter ? "Enter Email address" : "you@business.com"} value={form.email} onChange={(e) => setField("email", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="Alternate email (optional)" error={showError("alternateEmail")} htmlFor="p-alt-email">
                <Input id="p-alt-email" type="email" className={regInputCls} placeholder={isRecruiter ? "Enter Alternate email" : "partnerships@business.com"} value={form.alternateEmail} onChange={(e) => setField("alternateEmail", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="Phone number" required error={showError("phone")} htmlFor="p-phone">
                <div className="flex gap-2">
                  {isRecruiter ? (
                    <div className="w-52 shrink-0">
                      <SearchableCombobox
                        options={ORDERED_WORLD_COUNTRIES.map((c) => ({
                          value: c.isoCode,
                          label: `${c.name} (${c.dialCode})`,
                          icon: <PartnerCountryFlag isoCode={c.isoCode} fallback={c.flag} />,
                        }))}
                        value={selectedWorldCountry?.isoCode || ""}
                        onChange={handlePhoneCountrySelect}
                        placeholder="Select country"
                        searchPlaceholder="Search country or code..."
                      />
                    </div>
                  ) : (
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
                  )}
                  <Input id="p-phone" type="tel" className={cn(regInputCls, "flex-1")} placeholder={isRecruiter ? "Enter Phone number" : "98765 43210"} value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
                </div>
              </RegistrationField>
              <RegistrationField label="Alternate phone / WhatsApp (optional)" error={showError("alternatePhone")} htmlFor="p-alt-phone">
                <Input id="p-alt-phone" type="tel" className={regInputCls} placeholder={isRecruiter ? "Enter Alternate phone / WhatsApp" : "e.g. 98765 00000"} value={form.alternatePhone} onChange={(e) => setField("alternatePhone", e.target.value)} />
              </RegistrationField>
            </div>
          </div>

          {/* 4. Location, Web & Statutory Identifiers */}
          <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/35">
            <h3 className="text-sm font-semibold text-foreground dark:text-white">
              {isRecruiter ? "4. Location & Web Presence" : "4. Location, Web Presence & Registration IDs"}
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {isRecruiter ? (
                <>
                  <RegistrationField label="Country" required error={showError("country")} htmlFor="p-country">
                    <SearchableCombobox
                      options={ORDERED_WORLD_COUNTRIES.map((c) => ({
                        value: c.name,
                        label: c.name,
                        icon: <PartnerCountryFlag isoCode={c.isoCode} fallback={c.flag} />,
                      }))}
                      value={form.country}
                      onChange={handleCountryChange}
                      placeholder="Select country"
                      searchPlaceholder="Search country..."
                      showSearchIcon
                      className={cn(showError("country") && "border-rose-500")}
                    />
                  </RegistrationField>
                  <RegistrationField label="State" required error={showError("state")} htmlFor="p-state">
                    <SearchableCombobox
                      options={worldStates.map((s) => s.name)}
                      value={form.state}
                      onChange={(v) => {
                        setForm((prev) => ({
                          ...prev,
                          state: v,
                          city: prev.state !== v ? "" : prev.city,
                        }));
                        markStepDirty();
                      }}
                      placeholder={
                        !selectedWorldCountry
                          ? "Select Country first"
                          : worldStates.length > 0
                            ? "Select State"
                            : "No states for this country"
                      }
                      searchPlaceholder="Search state..."
                      showSearchIcon
                      disabled={!selectedWorldCountry || worldStates.length === 0}
                    />
                  </RegistrationField>
                  <RegistrationField label="City" required error={showError("city")} htmlFor="p-city">
                    <SearchableCombobox
                      options={worldCities}
                      value={form.city}
                      onChange={(v) => setField("city", v)}
                      placeholder={
                        !selectedWorldCountry
                          ? "Select Country first"
                          : worldStates.length > 0 && !form.state
                            ? "Select State first"
                            : "Select City"
                      }
                      searchPlaceholder="Search city..."
                      showSearchIcon
                      disabled={!selectedWorldCountry || (worldStates.length > 0 && !form.state)}
                      allowManualEntry
                      manualEntryPlaceholder="Enter City"
                    />
                  </RegistrationField>
                </>
              ) : (
                <>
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
                </>
              )}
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
                    placeholder={isRecruiter ? "Enter Referral source" : "e.g. Industry partner / Education expo"}
                    value={form.customHeardAbout}
                    onChange={(e) => setField("customHeardAbout", e.target.value)}
                  />
                </RegistrationField>
              )}
              <RegistrationField label="Website (optional)" error={showError("website")} htmlFor="p-website">
                <Input id="p-website" type="url" className={regInputCls} placeholder={isRecruiter ? "Enter Website" : "https://yourbusiness.com"} value={form.website} onChange={(e) => setField("website", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="LinkedIn / company profile URL (optional)" error={showError("linkedinUrl")} htmlFor="p-linkedin">
                <Input id="p-linkedin" type="url" className={regInputCls} placeholder={isRecruiter ? "Enter LinkedIn / company profile URL" : "https://www.linkedin.com/company/..."} value={form.linkedinUrl} onChange={(e) => setField("linkedinUrl", e.target.value)} />
              </RegistrationField>
              {!isRecruiter && (
                <>
                  <RegistrationField label="GSTIN / Tax Registration No. (optional)" htmlFor="p-gstin">
                    <Input id="p-gstin" className={cn(regInputCls, "uppercase")} placeholder="e.g. 33AABCU9603R1ZM" value={form.gstin} onChange={(e) => setField("gstin", e.target.value)} />
                  </RegistrationField>
                  <RegistrationField label="Company PAN / Incorporation ID (optional)" htmlFor="p-pan">
                    <Input id="p-pan" className={cn(regInputCls, "uppercase")} placeholder="e.g. AABCU9603R" value={form.panNumber} onChange={(e) => setField("panNumber", e.target.value)} />
                  </RegistrationField>
                </>
              )}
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
              placeholder={isRecruiter ? "Enter Company overview" : "Brief overview of your flagship offerings, institutional tie-ups, or regional reputation..."}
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
                placeholder={isRecruiter ? "Enter Estimated annual budget" : "e.g. 500000"}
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
                  placeholder={isRecruiter ? "Enter Expected monthly enrollments / placements" : "e.g. 25"}
                  value={form.expectedStudents}
                  onChange={(e) => setField("expectedStudents", e.target.value)}
                />
              </RegistrationField>
            )}
          </div>

          <div className="space-y-2.5">
            <RegistrationGroupLabel>Billing &amp; Working Capital</RegistrationGroupLabel>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <RegistrationCheckTile
                checked={form.gstRegistered}
                onCheckedChange={(v) => {
                  setField("gstRegistered", v);
                  markStepDirty();
                }}
              >
                GST Registered
              </RegistrationCheckTile>
              <RegistrationCheckTile checked={form.workingCapitalReady} onCheckedChange={(v) => setField("workingCapitalReady", v)}>
                3+ Months Working Capital Available
              </RegistrationCheckTile>
            </div>
            {isRecruiter && (
              <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">
                <RegistrationField
                  label={form.gstRegistered ? "GSTIN / Tax Registration No." : "GSTIN / Tax Registration No. (optional)"}
                  required={form.gstRegistered}
                  error={showError("gstin") ?? (gstinVerifyState.status === "error" ? gstinVerifyState.message ?? null : null)}
                  htmlFor="p-fin-gstin"
                >
                  <div className="flex gap-2">
                    <Input
                      id="p-fin-gstin"
                      className={cn(
                        regInputCls,
                        "flex-1 uppercase placeholder:normal-case",
                        (showError("gstin") || gstinVerifyState.status === "error") && "border-rose-500 focus-visible:border-rose-500",
                        gstinVerifyState.status === "verified" && "border-emerald-500/60"
                      )}
                      placeholder="Enter GSTIN / Tax Registration No."
                      value={form.gstin}
                      onChange={(e) => {
                        setField("gstin", e.target.value.toUpperCase());
                        if (gstinVerifyState.status !== "idle") setGstinVerifyState({ status: "idle" });
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        const res = validateGstinValue(form.gstin);
                        if (res.valid) {
                          setField("gstin", res.normalized);
                          if (!form.panNumber.trim() && res.embeddedPan) {
                            setField("panNumber", res.embeddedPan);
                            setPanVerifyState({
                              status: "verified",
                              message: `Auto-filled & verified from GSTIN (${res.embeddedPan})`,
                            });
                          }
                          const msg = `Valid GSTIN · State Code ${res.stateCode} · PAN ${res.embeddedPan}`;
                          setGstinVerifyState({ status: "verified", message: msg });
                          toast.success(msg);
                        } else {
                          const msg = res.error || "Invalid GSTIN.";
                          setGstinVerifyState({ status: "error", message: msg });
                          toast.error(msg);
                        }
                      }}
                      className="h-11 shrink-0 rounded-xl border-cyan-500/40 px-4 text-xs font-semibold text-cyan-700 hover:bg-cyan-500/10 dark:text-cyan-300 cursor-pointer"
                    >
                      {gstinVerifyState.status === "verified" ? "Verified ✓" : "Verify"}
                    </Button>
                  </div>
                  {gstinVerifyState.status === "verified" && gstinVerifyState.message && (
                    <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      {gstinVerifyState.message}
                    </p>
                  )}
                </RegistrationField>
                <RegistrationField
                  label="Company PAN / Incorporation ID (optional)"
                  error={showError("panNumber") ?? (panVerifyState.status === "error" ? panVerifyState.message ?? null : null)}
                  htmlFor="p-fin-pan"
                >
                  <div className="flex gap-2">
                    <Input
                      id="p-fin-pan"
                      className={cn(
                        regInputCls,
                        "flex-1 uppercase placeholder:normal-case",
                        (showError("panNumber") || panVerifyState.status === "error") && "border-rose-500 focus-visible:border-rose-500",
                        panVerifyState.status === "verified" && "border-emerald-500/60"
                      )}
                      placeholder="Enter Company PAN / Incorporation ID"
                      value={form.panNumber}
                      onChange={(e) => {
                        setField("panNumber", e.target.value.toUpperCase());
                        if (panVerifyState.status !== "idle") setPanVerifyState({ status: "idle" });
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        const res = validatePanValue(form.panNumber);
                        if (res.valid) {
                          setField("panNumber", res.normalized);
                          const msg = `Valid PAN · Entity: ${res.entityType}`;
                          setPanVerifyState({ status: "verified", message: msg });
                          toast.success(msg);
                        } else {
                          const msg = res.error || "Invalid Company PAN.";
                          setPanVerifyState({ status: "error", message: msg });
                          toast.error(msg);
                        }
                      }}
                      className="h-11 shrink-0 rounded-xl border-cyan-500/40 px-4 text-xs font-semibold text-cyan-700 hover:bg-cyan-500/10 dark:text-cyan-300 cursor-pointer"
                    >
                      {panVerifyState.status === "verified" ? "Verified ✓" : "Verify"}
                    </Button>
                  </div>
                  {panVerifyState.status === "verified" && panVerifyState.message && (
                    <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      {panVerifyState.message}
                    </p>
                  )}
                </RegistrationField>
              </div>
            )}
          </div>
        </div>
      )}

      {currentMeta.stepId === "territory" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {isRecruiter && (
              <RegistrationField label="Country" required error={showError("country")} htmlFor="p-territory-country">
                <SearchableCombobox
                  options={ORDERED_WORLD_COUNTRIES.map((c) => ({
                    value: c.name,
                    label: c.name,
                    icon: <PartnerCountryFlag isoCode={c.isoCode} fallback={c.flag} />,
                  }))}
                  value={form.country}
                  onChange={handleCountryChange}
                  placeholder="Select country"
                  searchPlaceholder="Search country..."
                  showSearchIcon
                  className={cn(showError("country") && "border-rose-500")}
                />
              </RegistrationField>
            )}
            <RegistrationField label="Preferred State" required error={showError("preferredState")} htmlFor="p-pstate">
              {isRecruiter ? (
                <SearchableCombobox
                  options={worldStates.map((s) => s.name)}
                  value={form.preferredState}
                  onChange={handleChangePreferredState}
                  placeholder={
                    !selectedWorldCountry
                      ? "Select Country first"
                      : worldStates.length > 0
                        ? "Select preferred state"
                        : "No states for this country"
                  }
                  searchPlaceholder="Search state..."
                  showSearchIcon
                  disabled={!selectedWorldCountry || worldStates.length === 0}
                />
              ) : (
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
              )}
            </RegistrationField>
            {showTerritoryDistrict && (
              <RegistrationField
                label="District"
                hint={stateDistrictOptions.length > 0 ? `Showing districts in ${form.preferredState}` : undefined}
                htmlFor="p-district"
              >
                <SearchableCombobox
                  options={stateDistrictOptions}
                  value={form.district}
                  onChange={(v) => {
                    if (isRecruiter) {
                      if (form.district !== v) {
                        setDistrictCities([]);
                        setDistrictPinMap({});
                        setPinSurroundingCities([]);
                        setPinSurroundingLabel("");
                      }
                      setForm((prev) => ({
                        ...prev,
                        district: v,
                        preferredCity: prev.district !== v ? "" : prev.preferredCity,
                        pinCodes: prev.district !== v ? "" : prev.pinCodes,
                      }));
                      markStepDirty();
                    } else {
                      setField("district", v);
                    }
                  }}
                  placeholder={
                    isRecruiter
                      ? (form.preferredState ? "Select district" : "Select State first")
                      : (form.preferredState ? "Select or enter district" : "Select state first or type district")
                  }
                  searchPlaceholder="Search district..."
                  emptyText="Type a custom district below if not listed."
                  showSearchIcon
                  disabled={isRecruiter && !form.preferredState}
                  allowManualEntry={!isRecruiter}
                  manualEntryPlaceholder="Enter district name"
                />
              </RegistrationField>
            )}
            <RegistrationField label="Preferred City" required error={showError("preferredCity")} htmlFor="p-pcity">
              {isRecruiter ? (
                <SearchableCombobox
                  options={recruiterCityComboboxOptions}
                  value={form.preferredCity}
                  onChange={handleSelectTerritoryCity}
                  placeholder={
                    !selectedWorldCountry
                      ? "Select Country first"
                      : worldStates.length > 0 && !form.preferredState
                        ? "Select State first"
                        : selectedWorldCountry.isoCode === "IN" && !form.district
                          ? "Select District first"
                          : isFetchingDistrictCities
                            ? "Loading cities..."
                            : "Select preferred city"
                  }
                  searchPlaceholder="Search city..."
                  showSearchIcon
                  disabled={
                    !selectedWorldCountry ||
                    (worldStates.length > 0 && !form.preferredState) ||
                    (selectedWorldCountry.isoCode === "IN" && !form.district)
                  }
                  allowManualEntry
                  manualEntryPlaceholder="Enter city name"
                />
              ) : (
                <SearchableCombobox
                  options={recruiterCityComboboxOptions}
                  value={form.preferredCity}
                  onChange={(v) => setField("preferredCity", v)}
                  placeholder="Select or enter preferred city"
                  searchPlaceholder="Search city..."
                  showSearchIcon
                  allowManualEntry
                  manualEntryPlaceholder="Enter city name"
                />
              )}
            </RegistrationField>
            <RegistrationField
              label={isRecruiter ? "Target ZIP / PIN Code" : "Target PIN Codes"}
              error={showError("pinCodes")}
              hint={
                isFetchingZip
                  ? `Fetching ZIP / postal code for ${form.preferredCity}...`
                  : isFetchingLocation
                    ? `Looking up state & city for ${form.pinCodes}...`
                    : suggestedPinHint
                      ? `Suggested for ${form.preferredCity}: ${suggestedPinHint}`
                      : isRecruiter
                        ? "Auto-fills from selected city, or enter a PIN/ZIP code to auto-fetch state, district & city"
                        : "6-digit PIN, comma list, or range (e.g. 641001-641014)"
              }
              htmlFor="p-pins"
            >
              <div className="flex gap-2">
                <Input
                  id="p-pins"
                  className={cn(regInputCls, "flex-1")}
                  placeholder={isRecruiter ? "Enter ZIP / postal code" : "e.g. 641001 or 641001-641014"}
                  value={form.pinCodes}
                  onChange={(e) => handleTerritoryPinChange(e.target.value)}
                />
                {isRecruiter && form.pinCodes.trim().length >= 3 && selectedWorldCountry && (
                  <button
                    type="button"
                    disabled={isFetchingLocation}
                    onClick={() => void runPostalLocationLookup(form.pinCodes, true)}
                    className="shrink-0 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 text-[11px] font-medium text-cyan-700 hover:bg-cyan-500/20 disabled:opacity-50 dark:text-cyan-300 cursor-pointer"
                  >
                    {isFetchingLocation ? "Fetching..." : "Fetch Location"}
                  </button>
                )}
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
                placeholder={isRecruiter ? "Enter Target market" : "e.g. Engineering colleges + early-career tech professionals"}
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
        <PartnerExperienceStep
          form={form}
          industrySuggestions={industrySuggestions}
          setField={(k, v) => setField(k, v)}
          toggleArrayField={(k, v) => toggleArrayField(k, v)}
          showError={showError}
          isRecruiter={effectivePrefix === "recruiter"}
        />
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
                        onUploadComplete={(meta, file) => handleUploadComplete(req.id, meta, file)}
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
                  placeholder={isRecruiter ? "Enter Authorized signatory name" : (form.applicantName || "e.g. Rajesh Kumar")}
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
              {form.isNewEntrant
                ? "New Entrant (No prior experience claimed)"
                : form.experienceAreas
                    .map((area) => {
                      const label =
                        area === OTHER_EXPERIENCE_CATEGORY && form.customExperienceArea.trim()
                          ? `Other (${form.customExperienceArea.trim()})`
                          : area;
                      const detail = form.domainExperienceDetails?.[area];
                      const meta = [
                        detail?.years?.trim() ? `${detail.years.trim()} yrs` : "",
                        detail?.level || "",
                      ]
                        .filter(Boolean)
                        .join(" · ");
                      return meta ? `${label} (${meta})` : label;
                    })
                    .join(", ") || "—"}
            </RegistrationReviewRow>
            {(form.domainExperienceYears || form.overallExperienceLevel || form.candidatesImpactedBand) && (
              <RegistrationReviewRow label="Track record">
                {[form.domainExperienceYears, form.overallExperienceLevel, form.candidatesImpactedBand]
                  .filter(Boolean)
                  .join(" · ")}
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
