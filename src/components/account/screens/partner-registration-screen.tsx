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
  fetchCitiesForState,
  fetchStatesForCountry,
  getCitiesForDistrict,
  getCitiesForState,
  getDistrictsForState,
  getStatesForCountry,
  getSuggestedPinForCity,
  lookupPinLocation,
  matchCanonicalDistrict,
  matchCanonicalState,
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

const PHONE_COUNTRY_OPTIONS = (() => {
  const byDial = new Map<string, { iso: string; names: string[] }>();
  for (const c of COUNTRIES_LIST) {
    const entry = byDial.get(c.dialCode);
    if (entry) {
      entry.names.push(c.name);
    } else {
      byDial.set(c.dialCode, { iso: c.iso, names: [c.name] });
    }
  }
  return Array.from(byDial.entries()).map(([dialCode, { iso, names }]) => ({
    value: dialCode,
    label: `${dialCode} (${names.join(" / ")})`,
    icon: <CountryFlag iso={iso} className="h-3.5 w-5" />,
  }));
})();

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
  const [dynamicStatesByCountry, setDynamicStatesByCountry] = useState<Record<string, string[]>>({});
  const [dynamicCitiesByState, setDynamicCitiesByState] = useState<Record<string, string[]>>({});
  const [pinNotFound, setPinNotFound] = useState(false);
  const pinLookupAbortRef = useRef<AbortController | null>(null);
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

  useEffect(() => {
    const targets = [form.country, form.preferredCountry || form.country || "India"]
      .map((c) => c.trim())
      .filter((c) => c && getStatesForCountry(c).length === 0);
    if (targets.length === 0) return;
    let cancelled = false;
    for (const country of Array.from(new Set(targets))) {
      fetchStatesForCountry(country).then((states) => {
        if (cancelled || states.length === 0) return;
        setDynamicStatesByCountry((prev) =>
          prev[country.toLowerCase()] ? prev : { ...prev, [country.toLowerCase()]: states }
        );
      });
    }
    return () => {
      cancelled = true;
    };
  }, [form.country, form.preferredCountry]);

  useEffect(() => {
    const pairs = [
      { country: form.country.trim(), state: form.state.trim() },
      { country: (form.preferredCountry || form.country || "India").trim(), state: form.preferredState.trim() },
    ].filter((p) => p.country && p.state && p.country.toLowerCase() !== "india");
    if (pairs.length === 0) return;
    let cancelled = false;
    for (const { country, state } of pairs) {
      const cacheKey = `${country.toLowerCase()}::${state.toLowerCase()}`;
      fetchCitiesForState(country, state).then((cities) => {
        if (cancelled || cities.length === 0) return;
        setDynamicCitiesByState((prev) => (prev[cacheKey] ? prev : { ...prev, [cacheKey]: cities }));
      });
    }
    return () => {
      cancelled = true;
    };
  }, [form.country, form.state, form.preferredCountry, form.preferredState]);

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
    setForm((prev) => ({
      ...prev,
      country: countryName,
      state: prev.country !== countryName ? "" : prev.state,
      city: prev.country !== countryName ? "" : prev.city,
    }));
    markStepDirty();
  };

  const handleCountryCodeChange = (dialCode: string) => {
    const matched = COUNTRIES_LIST.find((c) => c.dialCode === dialCode);
    setForm((prev) => {
      const nextCountry = matched ? matched.name : prev.country;
      const changed = nextCountry !== prev.country;
      return {
        ...prev,
        countryCode: dialCode,
        country: nextCountry,
        state: changed ? "" : prev.state,
        city: changed ? "" : prev.city,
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

  const handleChangePreferredCountry = (countryName: string) => {
    setPinNotFound(false);
    setForm((prev) => {
      const changed = (prev.preferredCountry || "India") !== countryName;
      return {
        ...prev,
        preferredCountry: countryName,
        preferredState: changed ? "" : prev.preferredState,
        district: changed ? "" : prev.district,
        preferredCity: changed ? "" : prev.preferredCity,
        pinCodes: changed ? "" : prev.pinCodes,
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
        preferredCity: keepDistrict ? prev.preferredCity : "",
        pinCodes: keepDistrict ? prev.pinCodes : "",
      };
    });
    markStepDirty();
  };

  const handleChangeDistrict = (value: string) => {
    setForm((prev) => {
      const allowedCities = getCitiesForDistrict(value);
      const keepCity = allowedCities.some((c) => c.toLowerCase() === prev.preferredCity.trim().toLowerCase());
      return {
        ...prev,
        district: value,
        preferredCity: keepCity ? prev.preferredCity : "",
        pinCodes: keepCity ? prev.pinCodes : "",
      };
    });
    markStepDirty();
  };

  const handleChangePreferredCity = (city: string) => {
    const activeCountry = form.preferredCountry || form.country || "India";
    const suggested = activeCountry === "India" ? getSuggestedPinForCity(city) : null;
    setForm((prev) => ({
      ...prev,
      preferredCity: city,
      pinCodes: suggested ?? prev.pinCodes,
    }));
    markStepDirty();

    if (!suggested && city.trim()) {
      pinLookupAbortRef.current?.abort();
      const ctrl = new AbortController();
      pinLookupAbortRef.current = ctrl;
      if (activeCountry === "India") {
        const targetState = form.preferredState.trim().toLowerCase();
        const targetDistrict = form.district.trim().toLowerCase();
        const cleanDistrict = targetDistrict.replace(/\s*\([^)]*\)/g, "").trim();
        fetch(`https://api.postalpincode.in/postoffice/${encodeURIComponent(city.trim())}`, { signal: ctrl.signal })
          .then((r) => r.json())
          .then((data: Array<{ Status?: string; PostOffice?: Array<{ Name?: string; BranchType?: string; State?: string; District?: string; Pincode?: string }> }>) => {
            const list = data?.[0]?.Status === "Success" ? data[0].PostOffice : undefined;
            if (!list?.length) return;
            const matchesDistrict = (po: { State?: string; District?: string }) => {
              if (!targetDistrict || !po.District) return false;
              const dNorm = po.District.trim().toLowerCase();
              const canonical = matchCanonicalDistrict(po.State || form.preferredState, po.District).toLowerCase();
              return (
                canonical === targetDistrict ||
                dNorm === targetDistrict ||
                dNorm === cleanDistrict ||
                dNorm.includes(cleanDistrict) ||
                cleanDistrict.includes(dNorm)
              );
            };
            const matchesState = (po: { State?: string }) => !targetState || po.State?.toLowerCase() === targetState;
            const byStateAndDist = list.filter((po) => po.Pincode && matchesState(po) && matchesDistrict(po));
            const pool = byStateAndDist.length > 0 ? byStateAndDist : list.filter((po) => po.Pincode && matchesState(po));
            const cityNorm = city.trim().toLowerCase();
            const match =
              pool.find((po) => po.Name?.toLowerCase() === cityNorm && po.BranchType !== "Branch Post Office") ??
              pool.find((po) => po.Name?.toLowerCase() === cityNorm) ??
              pool.find((po) => po.BranchType === "Head Post Office" || po.BranchType === "Sub Post Office") ??
              pool[0] ??
              list.find((po) => po.Pincode);
            if (match?.Pincode) {
              setForm((prev) => (prev.preferredCity === city ? { ...prev, pinCodes: match.Pincode! } : prev));
            }
          })
          .catch(() => {
            // Offline or aborted; user can still enter PIN manually.
          });
      } else {
        const query = [city.trim(), form.preferredState.trim(), activeCountry].filter(Boolean).join(", ");
        fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&q=${encodeURIComponent(query)}`, {
          signal: ctrl.signal,
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((data: Array<{ address?: { postcode?: string } }> | null) => {
            const postcode = data?.[0]?.address?.postcode?.split(";")[0]?.trim();
            if (postcode) {
              setForm((prev) => (prev.preferredCity === city ? { ...prev, pinCodes: postcode } : prev));
            }
          })
          .catch(() => {
            // Ignore offline/aborted postal lookup.
          });
      }
    }
  };

  const handlePinCodesChange = (value: string) => {
    setField("pinCodes", value);
    setPinNotFound(false);
    const firstToken = value.split(/[,\s-]+/).map((t) => t.trim()).find(Boolean) ?? "";
    if (!firstToken || firstToken.length < 3) return;

    const activeCountry = form.preferredCountry || form.country || "India";
    const countryMeta = findCountryByName(activeCountry);

    pinLookupAbortRef.current?.abort();
    const ctrl = new AbortController();
    pinLookupAbortRef.current = ctrl;

    const resolveViaNominatim = (postal: string) => {
      fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&postalcode=${encodeURIComponent(postal)}`, {
        signal: ctrl.signal,
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: Array<{ address?: { country?: string; country_code?: string; state?: string; state_district?: string; county?: string; city?: string; town?: string; village?: string } }> | null) => {
          const addr = data?.[0]?.address;
          if (!addr) {
            setPinNotFound(true);
            return;
          }
          const matchedCountry = addr.country_code
            ? COUNTRIES_LIST.find((c) => c.iso.toLowerCase() === addr.country_code!.toLowerCase())?.name
            : undefined;
          const nextCountry = matchedCountry || addr.country || "";
          const rawState = addr.state || "";
          const nextState = nextCountry === "India" ? matchCanonicalState(rawState) : rawState;
          const rawDistrict = addr.state_district || addr.county || "";
          const nextDistrict = nextCountry === "India" ? matchCanonicalDistrict(nextState, rawDistrict) : rawDistrict;
          const nextCity = addr.city || addr.town || addr.village || "";
          setForm((prev) => {
            const countryChanged = Boolean(nextCountry && nextCountry !== prev.preferredCountry);
            return {
              ...prev,
              preferredCountry: nextCountry || prev.preferredCountry,
              preferredState: countryChanged ? nextState : (nextState || prev.preferredState),
              district: countryChanged ? nextDistrict : (nextDistrict || prev.district),
              preferredCity: countryChanged ? nextCity : (nextCity || prev.preferredCity),
            };
          });
        })
        .catch(() => {
          // Ignore offline/aborted postal lookup.
        });
    };

    const resolveViaZippopotam = (iso: string, postal: string, fallbackToNominatim: boolean) => {
      fetch(`https://api.zippopotam.us/${iso.toLowerCase()}/${encodeURIComponent(postal)}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { country?: string; "country abbreviation"?: string; places?: Array<{ state?: string; "place name"?: string }> } | null) => {
          const place = data?.places?.[0];
          if (!place) {
            if (fallbackToNominatim) resolveViaNominatim(postal);
            else setPinNotFound(true);
            return;
          }
          const abbr = data?.["country abbreviation"]?.toLowerCase();
          const matchedCountry = abbr ? COUNTRIES_LIST.find((c) => c.iso.toLowerCase() === abbr)?.name : undefined;
          const nextCountry = matchedCountry || data?.country || "";
          setForm((prev) => {
            const countryChanged = Boolean(nextCountry && nextCountry !== prev.preferredCountry);
            return {
              ...prev,
              preferredCountry: nextCountry || prev.preferredCountry,
              preferredState: countryChanged ? (place.state || "") : (place.state || prev.preferredState),
              district: "",
              preferredCity: countryChanged ? (place["place name"] || "") : (place["place name"] || prev.preferredCity),
            };
          });
        })
        .catch(() => {
          if (fallbackToNominatim) resolveViaNominatim(postal);
        });
    };

    if (/^\d{6}$/.test(firstToken)) {
      const local = lookupPinLocation(firstToken);
      if (local) {
        setForm((prev) => ({
          ...prev,
          pinCodes: value,
          preferredCountry: "India",
          preferredState: local.state,
          district: local.district,
          preferredCity: local.city,
        }));
      }
      fetch(`https://api.postalpincode.in/pincode/${firstToken}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((data: Array<{ Status?: string; PostOffice?: Array<{ State?: string; District?: string; Block?: string; Name?: string }> }>) => {
          const po = data?.[0]?.Status === "Success" ? data[0].PostOffice?.[0] : undefined;
          if (!po?.State) {
            if (!local) resolveViaNominatim(firstToken);
            return;
          }
          const state = matchCanonicalState(po.State);
          const district = matchCanonicalDistrict(state, po.District || "");
          const city = (po.Block && po.Block !== "NA" ? po.Block : po.Name) || "";
          setForm((prev) => ({
            ...prev,
            preferredCountry: "India",
            preferredState: state || prev.preferredState,
            district: district || prev.district,
            preferredCity: city || prev.preferredCity,
          }));
        })
        .catch(() => {
          if (!local) resolveViaNominatim(firstToken);
        });
    } else if (/^[a-z0-9]{3,10}$/i.test(firstToken)) {
      if (countryMeta?.iso && countryMeta.iso !== "IN") {
        resolveViaZippopotam(countryMeta.iso, firstToken, true);
      } else if (/^\d{5}$/.test(firstToken)) {
        resolveViaZippopotam("us", firstToken, true);
      } else {
        resolveViaNominatim(firstToken);
      }
    }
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
  const localBasicStates = getStatesForCountry(form.country);
  const countryStateOptions =
    localBasicStates.length > 0
      ? localBasicStates
      : (dynamicStatesByCountry[form.country.trim().toLowerCase()] ?? []);
  const basicCityOptions =
    form.country.trim().toLowerCase() === "india"
      ? getCitiesForState(form.state)
      : (dynamicCitiesByState[`${form.country.trim().toLowerCase()}::${form.state.trim().toLowerCase()}`] ?? []);
  const completion = computePartnerCompletion(form);
  const estimatedScore = computePartnerScore(form);
  const industrySuggestions = getIndustryCrossPageSuggestions(
    form.primaryIndustry,
    form.businessServiceCategory,
    form.industryDomain
  );
  const territoryCountry = form.preferredCountry || form.country || "India";
  const localTerritoryStates =
    territoryCountry === "India" ? INDIAN_STATES : getStatesForCountry(territoryCountry);
  const territoryStateOptions =
    localTerritoryStates.length > 0
      ? localTerritoryStates
      : (dynamicStatesByCountry[territoryCountry.trim().toLowerCase()] ?? []);
  const stateDistrictOptions = territoryCountry === "India" ? getDistrictsForState(form.preferredState) : [];
  const stateCityOptions =
    territoryCountry === "India"
      ? form.district.trim()
        ? getCitiesForDistrict(form.district)
        : Array.from(new Set([...getCitiesForState(form.preferredState), ...COMMON_CITY_SUGGESTIONS]))
      : (dynamicCitiesByState[`${territoryCountry.trim().toLowerCase()}::${form.preferredState.trim().toLowerCase()}`] ?? []);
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
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card/80 px-4 py-3 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-foreground dark:text-white">
            <Network className="h-4 w-4 text-cyan-500" />
            <span>{modelLabel}</span>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-700 dark:text-cyan-300">
              Section {navIdx + 1} of {PARTNER_NAV_ORDER.length}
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
                <Input id="p-applicant" className={regInputCls} placeholder="Enter your full name" value={form.applicantName} onChange={(e) => setField("applicantName", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="Applicant designation / role (optional)" htmlFor="p-designation">
                <SearchableCombobox
                  options={PARTNER_DESIGNATION_OPTIONS}
                  value={form.applicantDesignation}
                  onChange={(v) => setField("applicantDesignation", v)}
                  placeholder="Select role / designation"
                  searchPlaceholder="Search designation..."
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
                <Input id="p-business" className={regInputCls} placeholder="Enter your business name" value={form.businessName} onChange={(e) => setField("businessName", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="Business type" htmlFor="p-btype">
                <SearchableCombobox
                  options={BUSINESS_TYPES}
                  value={form.businessType}
                  onChange={(v) => setField("businessType", v)}
                  placeholder="Select business type"
                  searchPlaceholder="Search entity type..."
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
                <Input id="p-email" type="email" className={regInputCls} placeholder="Enter your email" value={form.email} onChange={(e) => setField("email", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="Alternate email (optional)" error={showError("alternateEmail")} htmlFor="p-alt-email">
                <Input id="p-alt-email" type="email" className={regInputCls} placeholder="Enter alternate email" value={form.alternateEmail} onChange={(e) => setField("alternateEmail", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="Phone number" required error={showError("phone")} htmlFor="p-phone">
                <div className="flex gap-2">
                  <div className="w-40 shrink-0">
                    <SearchableCombobox
                      options={PHONE_COUNTRY_OPTIONS}
                      value={form.countryCode || "+91"}
                      onChange={handleCountryCodeChange}
                      placeholder="+91"
                      searchPlaceholder="Search country or code..."
                      allowManualEntry
                      manualEntryPlaceholder="e.g. +81"
                    />
                  </div>
                  <Input id="p-phone" type="tel" className={cn(regInputCls, "flex-1")} placeholder="Enter your phone number" value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
                </div>
              </RegistrationField>
              <RegistrationField label="Alternate phone / WhatsApp (optional)" error={showError("alternatePhone")} htmlFor="p-alt-phone">
                <Input id="p-alt-phone" type="tel" className={regInputCls} placeholder="Enter alternate phone / WhatsApp" value={form.alternatePhone} onChange={(e) => setField("alternatePhone", e.target.value)} />
              </RegistrationField>
            </div>
          </div>

          {/* 4. Location & Web Presence */}
          <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/35">
            <h3 className="text-sm font-semibold text-foreground dark:text-white">4. Location &amp; Web Presence</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="Country" required error={showError("country")} htmlFor="p-country">
                <SearchableCombobox
                  options={COUNTRIES_LIST.map((c) => ({
                    value: c.name,
                    label: c.name,
                    icon: <CountryFlag iso={c.iso} className="h-3.5 w-5" />,
                  }))}
                  value={form.country}
                  onChange={handleCountryChange}
                  placeholder="Select country"
                  searchPlaceholder="Search country..."
                  chevronPosition="left"
                  allowManualEntry
                  manualEntryPlaceholder="Enter country name"
                  className={cn(showError("country") && "border-rose-500")}
                />
              </RegistrationField>
              <RegistrationField label="State" required error={showError("state")} htmlFor="p-state">
                <SearchableCombobox
                  options={countryStateOptions}
                  value={form.state}
                  onChange={(v) => setForm((prev) => ({ ...prev, state: v, city: prev.state !== v ? "" : prev.city }))}
                  placeholder="Select or enter your state"
                  searchPlaceholder="Search state..."
                  emptyText="No states listed for this country. Enter manually below."
                  chevronPosition="left"
                  allowManualEntry
                  manualEntryPlaceholder="Enter your state / province"
                />
              </RegistrationField>
              <RegistrationField label="City" required error={showError("city")} htmlFor="p-city">
                <SearchableCombobox
                  options={basicCityOptions}
                  value={form.city}
                  onChange={(v) => setField("city", v)}
                  placeholder="Enter your city"
                  searchPlaceholder="Search city..."
                  emptyText="Type your city name below."
                  chevronPosition="left"
                  allowManualEntry
                  manualEntryPlaceholder="Enter your city"
                />
              </RegistrationField>
              <RegistrationField label="How did you hear about JOBSONN? (optional)" htmlFor="p-heard">
                <SearchableCombobox
                  options={HEARD_ABOUT_OPTIONS}
                  value={form.heardAbout}
                  onChange={(v) => setField("heardAbout", v)}
                  placeholder="Select referral source"
                  searchPlaceholder="Search source..."
                  chevronPosition="left"
                  allowManualEntry
                  manualEntryPlaceholder="Enter source"
                />
              </RegistrationField>
              {form.heardAbout === "Other" && (
                <RegistrationField label="Specify referral source" htmlFor="p-custom-heard" className="md:col-span-2">
                  <Input
                    id="p-custom-heard"
                    className={regInputCls}
                    placeholder="Enter referral source"
                    value={form.customHeardAbout}
                    onChange={(e) => setField("customHeardAbout", e.target.value)}
                  />
                </RegistrationField>
              )}
              <RegistrationField label="Website (optional)" error={showError("website")} htmlFor="p-website">
                <Input id="p-website" type="url" className={regInputCls} placeholder="Enter your website URL" value={form.website} onChange={(e) => setField("website", e.target.value)} />
              </RegistrationField>
              <RegistrationField label="LinkedIn / company profile URL (optional)" error={showError("linkedinUrl")} htmlFor="p-linkedin">
                <Input id="p-linkedin" type="url" className={regInputCls} placeholder="Enter your LinkedIn / company profile URL" value={form.linkedinUrl} onChange={(e) => setField("linkedinUrl", e.target.value)} />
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
              />
            </RegistrationField>
            <RegistrationField label="Team Size (optional)" htmlFor="p-emp-size">
              <SearchableCombobox
                options={EMPLOYEE_SIZE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                value={form.employeeCount}
                onChange={(v) => setField("employeeCount", v)}
                placeholder="Select team size"
                searchPlaceholder="Search team size..."
              />
            </RegistrationField>
            <RegistrationField label="Annual Turnover (optional)" htmlFor="p-turnover">
              <SearchableCombobox
                options={ANNUAL_TURNOVER_OPTIONS}
                value={form.annualTurnover}
                onChange={(v) => setField("annualTurnover", v)}
                placeholder="Select annual turnover"
                searchPlaceholder="Search turnover band..."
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
              />
            </RegistrationField>
            <RegistrationField label="Funding Source (optional)" htmlFor="p-funding">
              <SearchableCombobox
                options={FUNDING_SOURCE_OPTIONS}
                value={form.fundingSource}
                onChange={(v) => setField("fundingSource", v)}
                placeholder="Select funding source"
                searchPlaceholder="Search funding source..."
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
              />
            </RegistrationField>
            <RegistrationField label="Readiness Timeline (optional)" htmlFor="p-timeline">
              <SearchableCombobox
                options={LAUNCH_TIMELINE_OPTIONS}
                value={form.launchTimeline}
                onChange={(v) => setField("launchTimeline", v)}
                placeholder="Select readiness timeline"
                searchPlaceholder="Search timeline..."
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
            <RegistrationField label="GSTIN / Tax Registration No. (optional)" htmlFor="p-gstin">
              <Input
                id="p-gstin"
                className={cn(regInputCls, "uppercase")}
                placeholder="Enter GSTIN / Tax Registration No."
                value={form.gstin}
                onChange={(e) => setField("gstin", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Company PAN / Incorporation ID (optional)" htmlFor="p-pan">
              <Input
                id="p-pan"
                className={cn(regInputCls, "uppercase")}
                placeholder="Enter Company PAN / Incorporation ID"
                value={form.panNumber}
                onChange={(e) => setField("panNumber", e.target.value)}
              />
            </RegistrationField>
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
            <RegistrationField label="Country" required error={showError("country")} htmlFor="p-pcountry" className="md:col-span-2">
              <SearchableCombobox
                options={COUNTRIES_LIST.map((c) => ({
                  value: c.name,
                  label: c.name,
                  icon: <CountryFlag iso={c.iso} className="h-3.5 w-5" />,
                }))}
                value={territoryCountry}
                onChange={handleChangePreferredCountry}
                placeholder="Select country"
                searchPlaceholder="Search country..."
                chevronPosition="left"
                allowManualEntry
                manualEntryPlaceholder="Enter country name"
                className={cn(showError("country") && "border-rose-500")}
              />
            </RegistrationField>
            <RegistrationField label="Preferred State" required error={showError("preferredState")} htmlFor="p-pstate">
              <SearchableCombobox
                options={territoryStateOptions}
                value={form.preferredState}
                onChange={handleChangePreferredState}
                placeholder="Select preferred state"
                searchPlaceholder="Search state..."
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
                onChange={handleChangeDistrict}
                placeholder={form.preferredState ? "Select or enter district" : "Select state first or type district"}
                searchPlaceholder="Search district..."
                emptyText="Type a custom district below if not listed."
                allowManualEntry
                manualEntryPlaceholder="Enter district name"
              />
            </RegistrationField>
            <RegistrationField label="Preferred City" required error={showError("preferredCity")} htmlFor="p-pcity">
              <SearchableCombobox
                options={stateCityOptions}
                value={form.preferredCity}
                onChange={handleChangePreferredCity}
                placeholder="Select or enter preferred city"
                searchPlaceholder="Search city..."
                allowManualEntry
                manualEntryPlaceholder="Enter city name"
              />
            </RegistrationField>
            <RegistrationField
              label={isRecruiter ? "Target ZIP / PIN Code" : "Target PIN Codes"}
              error={showError("pinCodes")}
              hint={pinNotFound ? "Pincode not found" : undefined}
              htmlFor="p-pins"
            >
              <div className="flex gap-2">
                <Input
                  id="p-pins"
                  className={cn(regInputCls, "flex-1")}
                  placeholder="Enter PIN / ZIP code"
                  value={form.pinCodes}
                  onChange={(e) => handlePinCodesChange(e.target.value)}
                />
                {suggestedPinHint && form.pinCodes !== suggestedPinHint && (
                  <button
                    type="button"
                    onClick={() => handlePinCodesChange(suggestedPinHint)}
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
              />
            </RegistrationField>
            <RegistrationField label="Territory Exclusivity (optional)">
              <SearchableCombobox
                options={EXCLUSIVITY_OPTIONS}
                value={form.exclusivityPreference}
                onChange={(v) => setField("exclusivityPreference", v)}
                placeholder="Select exclusivity preference"
                searchPlaceholder="Search preference..."
              />
            </RegistrationField>
            <RegistrationField label="Local Office / Hub Status (optional)">
              <SearchableCombobox
                options={LOCAL_OFFICE_STATUS_OPTIONS}
                value={form.localOfficeStatus}
                onChange={(v) => setField("localOfficeStatus", v)}
                placeholder="Select office status"
                searchPlaceholder="Search office readiness..."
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
                  placeholder={form.applicantName || "Enter signatory full name"}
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
    </div>
  );
}
