"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import {
  User, Mail, Phone, MapPin, Pencil, Shield, Save, Check,
  ImagePlus, X, Languages, Link2, Plus, Trash2, Lock, ChevronDown, Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { getStoredUser, saveUserData, getInitials } from "@/lib/auth-store";
import { cn } from "@/lib/utils";
import { DatePicker } from "@/components/ui/date-picker";
import { SearchableCombobox } from "./education/searchable-combobox";
import {
  WORLD_COUNTRIES,
  findWorldCountryByName,
  getStatesForCountry,
  getCitiesForCountryAndState,
  fetchLocationByPostalCode,
} from "@/lib/world-geo";

interface PersonalInfoScreenProps {
  email: string;
  phone: string;
  isRecruiterPortal?: boolean;
}

interface SocialLink {
  id: string;
  platform: string;
  url: string;
}

const SOCIAL_PLATFORM_RULES: Record<
  string,
  { domains: string[]; placeholder: string; example: string }
> = {
  LinkedIn: {
    domains: ["linkedin.com"],
    placeholder: "https://linkedin.com/in/username",
    example: "https://linkedin.com/in/username",
  },
  "X (Twitter)": {
    domains: ["x.com", "twitter.com"],
    placeholder: "https://x.com/username",
    example: "https://x.com/username",
  },
  GitHub: {
    domains: ["github.com"],
    placeholder: "https://github.com/username",
    example: "https://github.com/username",
  },
  Instagram: {
    domains: ["instagram.com"],
    placeholder: "https://instagram.com/username",
    example: "https://instagram.com/username",
  },
  Facebook: {
    domains: ["facebook.com", "fb.com"],
    placeholder: "https://facebook.com/username",
    example: "https://facebook.com/username",
  },
  YouTube: {
    domains: ["youtube.com", "youtu.be"],
    placeholder: "https://youtube.com/@channel",
    example: "https://youtube.com/@channel",
  },
  Behance: {
    domains: ["behance.net"],
    placeholder: "https://behance.net/username",
    example: "https://behance.net/username",
  },
  Dribbble: {
    domains: ["dribbble.com"],
    placeholder: "https://dribbble.com/username",
    example: "https://dribbble.com/username",
  },
  Website: {
    domains: [],
    placeholder: "https://yourwebsite.com",
    example: "https://yourwebsite.com",
  },
};

function validateSocialUrl(platform: string, rawUrl: string): { valid: boolean; normalized: string; error?: string } {
  const trimmed = rawUrl.trim();
  if (!platform) {
    return { valid: false, normalized: trimmed, error: "Please select a social media platform." };
  }
  if (!trimmed) {
    return { valid: false, normalized: trimmed, error: "Please enter a URL." };
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
  } catch {
    return { valid: false, normalized: trimmed, error: "Please enter a valid URL." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { valid: false, normalized: trimmed, error: "URL must start with http:// or https://." };
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const rule = SOCIAL_PLATFORM_RULES[platform];
  if (!rule) {
    return { valid: true, normalized: parsed.toString() };
  }

  if (rule.domains.length === 0) {
    // Personal Website: require a real domain with a dot (reject localhost/invalid hosts)
    if (!hostname.includes(".") || hostname === "localhost") {
      return { valid: false, normalized: trimmed, error: `Please enter a valid website URL (e.g. ${rule.example}).` };
    }
    return { valid: true, normalized: parsed.toString() };
  }

  const matchesDomain = rule.domains.some(
    (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
  );
  if (!matchesDomain) {
    return {
      valid: false,
      normalized: trimmed,
      error: `Only ${platform} links are allowed (e.g. ${rule.example}).`,
    };
  }

  return { valid: true, normalized: parsed.toString() };
}

function CountryFlag({ isoCode, fallback }: { isoCode: string; fallback?: string }) {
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

function validateDobValue(dobValue: string): string | null {
  const trimmed = dobValue.trim();
  if (!trimmed) return "Date of Birth is required.";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return "Enter a valid Date of Birth.";
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dobDate = new Date(year, month, day);
  if (
    dobDate.getFullYear() !== year ||
    dobDate.getMonth() !== month ||
    dobDate.getDate() !== day
  ) {
    return "Enter a valid Date of Birth.";
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (dobDate > today) {
    return "Date of Birth cannot be in the future.";
  }
  const minAgeDate = new Date(
    today.getFullYear() - 13,
    today.getMonth(),
    today.getDate()
  );
  if (dobDate > minAgeDate) {
    return "You must be at least 13 years old.";
  }
  return null;
}

const ORDERED_COUNTRIES = (() => {
  const india = WORLD_COUNTRIES.find((c) => c.isoCode === "IN");
  const others = WORLD_COUNTRIES.filter((c) => c.isoCode !== "IN").sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  return india ? [india, ...others] : others;
})();

const COUNTRY_LANGUAGES_MAP: Record<string, string[]> = {
  IN: [
    "English", "Hindi", "Kannada", "Tamil", "Telugu", "Malayalam", "Marathi",
    "Bengali", "Gujarati", "Punjabi", "Odia", "Urdu", "Assamese", "Konkani",
    "Manipuri", "Nepali", "Sanskrit",
  ],
  US: ["English", "Spanish", "Chinese", "Tagalog", "Vietnamese", "French"],
  GB: ["English", "Welsh", "Scottish Gaelic", "Polish", "Punjabi", "Urdu"],
  CA: ["English", "French", "Punjabi", "Chinese", "Spanish", "Hindi"],
  AU: ["English", "Mandarin", "Arabic", "Vietnamese", "Hindi", "Punjabi"],
  AE: ["Arabic", "English", "Hindi", "Urdu", "Malayalam", "Tagalog"],
  SA: ["Arabic", "English", "Urdu", "Hindi"],
  SG: ["English", "Mandarin", "Malay", "Tamil"],
  DE: ["German", "English", "Turkish", "Polish"],
  FR: ["French", "English", "Arabic", "Spanish"],
  ES: ["Spanish", "Catalan", "Galician", "Basque", "English"],
  IT: ["Italian", "English", "Romanian"],
  JP: ["Japanese", "English"],
  CN: ["Mandarin", "Cantonese", "English"],
  KR: ["Korean", "English"],
  BR: ["Portuguese", "English", "Spanish"],
  PT: ["Portuguese", "English"],
  RU: ["Russian", "English"],
  NL: ["Dutch", "English"],
  SE: ["Swedish", "English"],
  CH: ["German", "French", "Italian", "Romansh", "English"],
  MY: ["Malay", "English", "Mandarin", "Tamil"],
  ID: ["Indonesian", "Javanese", "English"],
  PH: ["Filipino", "Tagalog", "English"],
  PK: ["Urdu", "Punjabi", "Sindhi", "Pashto", "English"],
  BD: ["Bengali", "English"],
  LK: ["Sinhala", "Tamil", "English"],
  NP: ["Nepali", "Maithili", "Bhojpuri", "English"],
};

const GLOBAL_LANGUAGES = [
  "English", "Hindi", "Spanish", "French", "German", "Mandarin", "Arabic",
  "Portuguese", "Russian", "Japanese", "Korean", "Italian", "Dutch",
  "Turkish", "Tamil", "Telugu", "Kannada", "Malayalam", "Marathi",
  "Bengali", "Gujarati", "Punjabi", "Urdu", "Indonesian", "Malay",
  "Vietnamese", "Thai", "Polish", "Swedish",
];

function validatePostalCodeForCountry(code: string, countryIso?: string): string | null {
  const trimmed = code.trim();
  if (!trimmed) return "Pincode / ZIP is required.";
  if (countryIso === "IN") {
    if (!/^\d{6}$/.test(trimmed)) {
      return "Enter a valid 6-digit Indian PIN code.";
    }
    return null;
  }
  if (!/^[A-Za-z0-9\s-]{3,10}$/.test(trimmed)) {
    return "Enter a valid postal / ZIP code (3–10 characters).";
  }
  return null;
}

export function PersonalInfoScreen({ email: initialEmail, phone: initialPhone, isRecruiterPortal = false }: PersonalInfoScreenProps) {
  // Safe initial hydration matching SSR
  const [fullName, setFullName] = useState(isRecruiterPortal ? "" : "Harshadeep Reddy");
  const [displayName, setDisplayName] = useState(isRecruiterPortal ? "" : "Harsha");
  const [email, setEmail] = useState(initialEmail || (isRecruiterPortal ? "" : "jobson.id@gmail.com"));
  const [phone, setPhone] = useState(initialPhone || (isRecruiterPortal ? "" : "+91 78295 23537"));

  const personalInfoStorageKey = isRecruiterPortal
    ? "jobsonn_recruiter_personal_info_v1"
    : "jobsonn_personal_info_v1";

  useEffect(() => {
    const stored = getStoredUser();
    if (stored?.email) setEmail(stored.email);
    else if (initialEmail) setEmail(initialEmail);

    if (stored?.phone) setPhone(stored.phone);
    else if (initialPhone) setPhone(initialPhone);

    let saved: Record<string, unknown> | null = null;
    try {
      const raw = window.localStorage.getItem(personalInfoStorageKey);
      if (raw) saved = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      saved = null;
    }

    if (saved) {
      if (typeof saved.fullName === "string") setFullName(saved.fullName);
      if (typeof saved.displayName === "string") setDisplayName(saved.displayName);
      if (typeof saved.jobTitle === "string") setJobTitle(saved.jobTitle);
      if (typeof saved.headline === "string") setHeadline(saved.headline);
      if (typeof saved.pronouns === "string") setPronouns(saved.pronouns);
      if (typeof saved.gender === "string") setGender(saved.gender);
      if (typeof saved.dob === "string") setDob(saved.dob);
      if (typeof saved.addressLine === "string") setAddressLine(saved.addressLine);
      if (typeof saved.country === "string") setCountry(saved.country);
      if (typeof saved.state === "string") setState(saved.state);
      if (typeof saved.city === "string") setCity(saved.city);
      if (typeof saved.pincode === "string") setPincode(saved.pincode);
      if (typeof saved.landmark === "string") setLandmark(saved.landmark);
      if (typeof saved.areaName === "string") setAreaName(saved.areaName);
      if (Array.isArray(saved.languages)) setLanguages(saved.languages as string[]);
      if (Array.isArray(saved.socialLinks)) setSocialLinks(saved.socialLinks as SocialLink[]);
      if (saved.visibility === "public" || saved.visibility === "network" || saved.visibility === "private") {
        setVisibility(saved.visibility);
      }
      if (saved.showDob === "full" || saved.showDob === "month-day" || saved.showDob === "hidden") {
        setShowDob(saved.showDob);
      }
      if (saved.showAddress === "full" || saved.showAddress === "city-only" || saved.showAddress === "hidden") {
        setShowAddress(saved.showAddress);
      }
      if (typeof saved.allowSearchIndexing === "boolean") setAllowSearchIndexing(saved.allowSearchIndexing);
      if (typeof saved.allowDataCollection === "boolean") setAllowDataCollection(saved.allowDataCollection);
      if (typeof saved.avatarUrl === "string" || saved.avatarUrl === null) setAvatarUrl(saved.avatarUrl as string | null);
      if (typeof saved.coverUrl === "string" || saved.coverUrl === null) setCoverUrl(saved.coverUrl as string | null);
    }

    if (!saved?.fullName && stored?.fullName && !isRecruiterPortal) {
      setFullName(stored.fullName);
    }
    if (!saved?.displayName && !isRecruiterPortal) {
      if (stored?.firstName) setDisplayName(stored.firstName);
      else if (stored?.fullName) setDisplayName(stored.fullName.split(" ")[0]);
    }
  }, [isRecruiterPortal, initialEmail, initialPhone, personalInfoStorageKey]);

  // Basic profile details
  const [jobTitle, setJobTitle] = useState(isRecruiterPortal ? "" : "Managing Director & Founder");
  const [headline, setHeadline] = useState(isRecruiterPortal ? "" : "Transforming Data into Growth | Business Intelligence | Revenue-Driven Sales & Marketing | Procurement & Supply Chains | Product Design & Development | Strategy & Process Excellence | End-to-End Manufacturing Solutions");
  const [pronouns, setPronouns] = useState(isRecruiterPortal ? "" : "he/him");
  const [gender, setGender] = useState(isRecruiterPortal ? "" : "male");
  const [dob, setDob] = useState(isRecruiterPortal ? "" : "1995-08-14");

  // Address
  const [addressLine, setAddressLine] = useState(isRecruiterPortal ? "" : "12, MG Road, Brigade Tower");
  const [country, setCountry] = useState(isRecruiterPortal ? "" : "India");
  const [state, setState] = useState(isRecruiterPortal ? "" : "Karnataka");
  const [city, setCity] = useState(isRecruiterPortal ? "" : "Bengaluru");
  const [pincode, setPincode] = useState(isRecruiterPortal ? "" : "560001");
  const [landmark, setLandmark] = useState(isRecruiterPortal ? "" : "Opp. Trinity Metro Station");
  const [areaName, setAreaName] = useState(isRecruiterPortal ? "" : "MG Road / Halasuru");

  // Languages
  const [languages, setLanguages] = useState<string[]>(isRecruiterPortal ? [] : ["English", "Hindi", "Kannada", "Telugu"]);
  const [newLanguage, setNewLanguage] = useState("");
  const [pinSuggestedCities, setPinSuggestedCities] = useState<string[]>([]);
  const [isLookingUpPin, setIsLookingUpPin] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const selectedCountryObj = useMemo(
    () => findWorldCountryByName(country),
    [country]
  );

  const stateOptions = useMemo(
    () => getStatesForCountry(selectedCountryObj?.isoCode),
    [selectedCountryObj]
  );

  const cityOptions = useMemo(() => {
    const baseCities = getCitiesForCountryAndState(
      selectedCountryObj?.isoCode,
      state
    );
    if (pinSuggestedCities.length === 0) return baseCities;
    const seen = new Set(pinSuggestedCities.map((c) => c.toLowerCase()));
    const merged = [...pinSuggestedCities];
    for (const c of baseCities) {
      if (!seen.has(c.toLowerCase())) merged.push(c);
    }
    return merged;
  }, [selectedCountryObj, state, pinSuggestedCities]);

  const countryLanguageSuggestions = useMemo(() => {
    const iso = selectedCountryObj?.isoCode || "IN";
    return COUNTRY_LANGUAGES_MAP[iso] ?? ["English"];
  }, [selectedCountryObj]);

  const languageComboboxOptions = useMemo(() => {
    const groupLabel = selectedCountryObj
      ? `${selectedCountryObj.flag} ${selectedCountryObj.name} Languages`
      : "Suggested Languages";
    const countryLangSet = new Set(
      countryLanguageSuggestions.map((l) => l.toLowerCase())
    );
    const opts = countryLanguageSuggestions.map((l) => ({
      value: l,
      label: l,
      group: groupLabel,
    }));
    for (const l of GLOBAL_LANGUAGES) {
      if (!countryLangSet.has(l.toLowerCase())) {
        opts.push({ value: l, label: l, group: "Other Languages" });
      }
    }
    return opts;
  }, [selectedCountryObj, countryLanguageSuggestions]);

  // Auto-lookup location when pincode/ZIP is entered — even if country/state is currently different
  const lastLookedUpPinRef = useRef<string>("");
  useEffect(() => {
    const trimmedPin = pincode.trim();
    if (!trimmedPin || trimmedPin.length < 3) return;

    const currentIso = selectedCountryObj?.isoCode || "";
    const cacheKey = `${currentIso}:${trimmedPin}`;
    if (lastLookedUpPinRef.current === cacheKey) return;

    // Build ordered candidate countries to try based on postal code format & selected country
    const candidates: Array<{ iso: string; name: string }> = [];
    const addCandidate = (iso: string, name: string) => {
      if (!candidates.some((c) => c.iso === iso)) {
        candidates.push({ iso, name });
      }
    };

    if (/^\d{6}$/.test(trimmedPin)) {
      if (currentIso && currentIso !== "IN") {
        addCandidate(currentIso, country);
      }
      addCandidate("IN", "India");
    } else if (/^\d{5}$/.test(trimmedPin)) {
      if (currentIso && currentIso !== "IN" && currentIso !== "US") {
        addCandidate(currentIso, country);
      }
      addCandidate("US", "United States");
    } else if (/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(trimmedPin)) {
      if (currentIso && currentIso !== "GB") {
        addCandidate(currentIso, country);
      }
      addCandidate("GB", "United Kingdom");
    } else if (/^[A-Z]\d[A-Z]\s*\d[A-Z]\d$/i.test(trimmedPin)) {
      if (currentIso && currentIso !== "CA") {
        addCandidate(currentIso, country);
      }
      addCandidate("CA", "Canada");
    } else if (currentIso) {
      addCandidate(currentIso, country);
    }

    if (candidates.length === 0) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsLookingUpPin(true);
      try {
        for (const cand of candidates) {
          const res = await fetchLocationByPostalCode(
            trimmedPin,
            cand.name,
            cand.iso
          );
          if (cancelled) return;
          if (res && (res.state || res.city)) {
            lastLookedUpPinRef.current = `${cand.iso}:${trimmedPin}`;

            if (country.toLowerCase() !== cand.name.toLowerCase()) {
              setCountry(cand.name);
              clearError("country");
            }
            if (res.state) {
              setState(res.state);
              clearError("state");
            }
            setPinSuggestedCities(res.cities ?? []);
            if (res.city) {
              setCity(res.city);
              clearError("city");
            }
            if (res.cities?.[0] || res.district) {
              setAreaName(res.cities?.[0] || res.district);
            }
            clearError("pincode");
            break;
          }
        }
      } finally {
        if (!cancelled) setIsLookingUpPin(false);
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [pincode, country, selectedCountryObj]);

  // Social links
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(
    isRecruiterPortal
      ? []
      : [
          { id: "s1", platform: "LinkedIn", url: "https://linkedin.com/in/harshadeep" },
          { id: "s2", platform: "X (Twitter)", url: "https://x.com/harshadeep" },
          { id: "s3", platform: "GitHub", url: "https://github.com/harshadeep" },
        ]
  );
  const [newSocialPlatform, setNewSocialPlatform] = useState(isRecruiterPortal ? "" : "LinkedIn");
  const [newSocialUrl, setNewSocialUrl] = useState("");
  const [socialUrlError, setSocialUrlError] = useState<string | null>(null);

  // Profile visibility & privacy
  const [visibility, setVisibility] = useState<"public" | "network" | "private">("public");
  const [showDob, setShowDob] = useState<"full" | "month-day" | "hidden">("month-day");
  const [showAddress, setShowAddress] = useState<"full" | "city-only" | "hidden">("city-only");
  const [allowSearchIndexing, setAllowSearchIndexing] = useState(true);
  const [allowDataCollection, setAllowDataCollection] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size exceeds 5MB limit.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setAvatarUrl(reader.result as string);
        toast.success("Profile photo updated successfully!");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        toast.error("Cover image exceeds 8MB limit.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setCoverUrl(reader.result as string);
        toast.success("Profile cover updated successfully!");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setAvatarUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast.info("Photo reset to default avatar.");
  };

  const handleRemoveCover = () => {
    setCoverUrl(null);
    if (coverInputRef.current) coverInputRef.current.value = "";
    toast.info("Cover image removed.");
  };

  const addLanguage = (langOverride?: string) => {
    const lang = (langOverride ?? newLanguage).trim();
    if (!lang) return;
    if (languages.some((l) => l.toLowerCase() === lang.toLowerCase())) {
      toast.error("Language already added.");
      return;
    }
    setLanguages((prev) => [...prev, lang]);
    clearError("languages");
    if (!langOverride) setNewLanguage("");
  };

  const removeLanguage = (lang: string) => {
    setLanguages((prev) => prev.filter((l) => l !== lang));
  };

  const addSocialLink = () => {
    const result = validateSocialUrl(newSocialPlatform, newSocialUrl);
    if (!result.valid) {
      const msg = result.error || "Invalid social media URL.";
      setSocialUrlError(msg);
      toast.error(msg);
      return;
    }
    setSocialUrlError(null);
    setSocialLinks((prev) => [
      ...prev,
      { id: `s${Date.now()}`, platform: newSocialPlatform, url: result.normalized },
    ]);
    setNewSocialUrl("");
    toast.success("Social link added.");
  };

  const removeSocialLink = (id: string) => {
    setSocialLinks((prev) => prev.filter((s) => s.id !== id));
  };

  const validateAllMandatoryFields = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      nextErrors.fullName = "Full Legal Name is required.";
    }
    if (!pronouns.trim()) {
      nextErrors.pronouns = "Please select pronouns.";
    }
    if (!gender.trim()) {
      nextErrors.gender = "Please select gender.";
    }
    const dobErr = validateDobValue(dob);
    if (dobErr) {
      nextErrors.dob = dobErr;
    }
    if (!addressLine.trim()) {
      nextErrors.addressLine = "Address Line is required.";
    }
    if (!country.trim()) {
      nextErrors.country = "Please select a country.";
    }
    if (stateOptions.length > 0 && !state.trim()) {
      nextErrors.state = "Please select a state / region.";
    } else if (!state.trim()) {
      nextErrors.state = "State / Region is required.";
    }
    if (!city.trim()) {
      nextErrors.city = "Please select or enter a city.";
    }
    const pinErr = validatePostalCodeForCountry(pincode, selectedCountryObj?.isoCode);
    if (pinErr) {
      nextErrors.pincode = pinErr;
    }
    if (languages.length === 0) {
      nextErrors.languages = "Please add at least one language.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = () => {
    const validMandatory = validateAllMandatoryFields();
    if (!validMandatory) {
      toast.error("Please fill in all mandatory fields.");
      return;
    }
    for (const link of socialLinks) {
      const check = validateSocialUrl(link.platform, link.url);
      if (!check.valid) {
        toast.error(`${link.platform}: ${check.error}`);
        return;
      }
    }
    setIsSaving(true);
    try {
      window.localStorage.setItem(
        personalInfoStorageKey,
        JSON.stringify({
          fullName,
          displayName,
          jobTitle,
          headline,
          pronouns,
          gender,
          dob,
          addressLine,
          country,
          state,
          city,
          pincode,
          landmark,
          areaName,
          languages,
          socialLinks,
          visibility,
          showDob,
          showAddress,
          allowSearchIndexing,
          allowDataCollection,
          avatarUrl,
          coverUrl,
        })
      );
    } catch {
      // ignore storage quota errors
    }
    saveUserData({
      fullName,
      firstName: displayName,
      email,
      phone,
    });
    setTimeout(() => {
      setIsSaving(false);
      toast.success("Personal information updated successfully!");
    }, 300);
  };

  const inputCls = "h-11 w-full rounded-xl border border-border bg-background/80 px-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-600";
  const inputIconCls = "h-11 w-full rounded-xl border border-border bg-background/80 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-600";

  return (
    <div className="space-y-8">
      {/* === 1. Profile Photo, Cover & Identity === */}
      <section className="overflow-hidden rounded-3xl border border-border bg-card/80 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        {/* Cover Photo */}
        <div className="relative h-40 w-full sm:h-48">
          {coverUrl ? (
            <img src={coverUrl} alt="Profile cover" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-cyan-500/30 via-blue-600/20 to-indigo-600/30 dark:from-cyan-500/20 dark:via-blue-600/10 dark:to-indigo-600/20" />
          )}
          {/* Cover overlay actions */}
          <div className="absolute right-3 top-3 flex gap-2">
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-all hover:bg-black/70 cursor-pointer"
            >
              <ImagePlus className="h-3.5 w-3.5" /> {coverUrl ? "Change Cover" : "Upload Cover"}
            </button>
            {coverUrl && (
              <button
                type="button"
                onClick={handleRemoveCover}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black/50 text-white backdrop-blur-sm transition-all hover:bg-black/70 cursor-pointer"
                aria-label="Remove cover"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <input ref={coverInputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleCoverChange} className="hidden" />
        </div>

        {/* Profile Photo + Identity */}
        <div className="px-6 pb-6 sm:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-border/70 bg-card/60 px-3 py-1.5 text-xs font-semibold text-muted-foreground shadow-xs transition-all hover:border-cyan-500/40 hover:bg-muted hover:text-foreground dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" /> Edit Photo
            </button>
          </div>

          <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handleFileChange} className="hidden" />

          {/* Avatar overlapping cover */}
          <div className="mt-[-3rem] flex flex-col gap-6 sm:flex-row sm:items-end">
            <div className="relative group">
              {avatarUrl ? (
                <img src={avatarUrl} alt={fullName || "Profile"} className="h-24 w-24 rounded-2xl object-cover shadow-lg shadow-cyan-500/20 ring-4 ring-card dark:ring-slate-900" />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-600 text-2xl font-bold text-white shadow-lg shadow-cyan-500/20 ring-4 ring-card dark:ring-slate-900">
                  {getInitials(fullName)}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500 text-slate-950 shadow-md transition-all hover:bg-cyan-400 hover:scale-105 active:scale-95 cursor-pointer ring-2 ring-background dark:ring-[#0c1322]"
                title="Edit profile photo"
                aria-label="Edit profile photo"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600/10 px-4 py-2 text-xs font-semibold text-cyan-600 transition-all hover:bg-cyan-600/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5 text-cyan-500 dark:text-cyan-400" /> Upload new image
                </button>
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="rounded-xl border border-border bg-transparent px-4 py-2 text-xs font-semibold text-muted-foreground transition-all hover:bg-muted hover:text-foreground dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white cursor-pointer"
                >
                  Remove photo
                </button>
              </div>
              <p className="text-[11px] text-muted-foreground/80 dark:text-slate-500">Profile photo: JPG, PNG, WebP or SVG up to 5MB (400×400px). Cover: JPG, PNG, WebP up to 8MB (1500×500px recommended).</p>
            </div>
          </div>
        </div>
      </section>

      {/* === 2. Basic Profile Details === */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm sm:p-8 dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <h3 className="text-base font-bold text-foreground dark:text-white">Basic Profile Details</h3>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">
              Full Legal Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-slate-500" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  clearError("fullName");
                }}
                placeholder="Enter Full Legal Name"
                className={cn(inputIconCls, fieldErrors.fullName && "border-rose-500 focus:border-rose-500 focus:ring-rose-500")}
              />
            </div>
            {fieldErrors.fullName && <p className="text-xs text-rose-500">{fieldErrors.fullName}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">Display Name / Alias</label>
            <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Enter Display Name / Alias" className={inputCls} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">Job Title / Designation</label>
            <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Enter Job Title / Designation" className={inputCls} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">
              Pronouns <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-slate-500" />
              <select
                value={pronouns}
                onChange={(e) => {
                  setPronouns(e.target.value);
                  clearError("pronouns");
                }}
                className={cn(
                  inputIconCls,
                  "appearance-none pr-10",
                  fieldErrors.pronouns && "border-rose-500 focus:border-rose-500 focus:ring-rose-500"
                )}
              >
                <option value="">Select Pronouns</option>
                <option value="he/him">he/him</option>
                <option value="she/her">she/her</option>
                <option value="they/them">they/them</option>
                <option value="he/they">he/they</option>
                <option value="she/they">she/they</option>
                <option value="custom">Custom</option>
                <option value="prefer_not">Prefer not to say</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-slate-500" />
            </div>
            {fieldErrors.pronouns && <p className="text-xs text-rose-500">{fieldErrors.pronouns}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">
              Gender <span className="text-rose-500">*</span>
            </label>
            <select
              value={gender}
              onChange={(e) => {
                setGender(e.target.value);
                clearError("gender");
              }}
              className={cn(
                inputCls,
                fieldErrors.gender && "border-rose-500 focus:border-rose-500 focus:ring-rose-500"
              )}
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="nonbinary">Non-binary / Other</option>
              <option value="prefer_not">Prefer not to say</option>
            </select>
            {fieldErrors.gender && <p className="text-xs text-rose-500">{fieldErrors.gender}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">
              Date of Birth <span className="text-rose-500">*</span>
            </label>
            <DatePicker
              value={dob}
              onChange={(val) => {
                setDob(val);
                const err = validateDobValue(val);
                if (err) {
                  setFieldErrors((prev) => ({ ...prev, dob: err }));
                } else {
                  clearError("dob");
                }
              }}
              placeholder="DD - MM - YYYY"
              className={cn(fieldErrors.dob && "border-rose-500")}
            />
            {fieldErrors.dob && <p className="text-xs text-rose-500">{fieldErrors.dob}</p>}
          </div>
        </div>

        {/* Headline — full-width bordered box (label above content), like a LinkedIn-style professional summary */}
        <div className="mt-6 space-y-1.5">
          <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">Headline</label>
          <textarea
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            rows={3}
            placeholder="Enter Headline"
            className="w-full resize-y rounded-xl border border-border bg-background/80 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-600"
          />
          <p className="text-[11px] text-muted-foreground/80 dark:text-slate-500">Your professional headline — separate skills, domains, or value props with a pipe (|). Shown prominently on your profile card.</p>
        </div>
      </section>

      {/* === Contact & Verified Channels === */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm sm:p-8 dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <h3 className="text-base font-bold text-foreground dark:text-white">Contact</h3>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">Email Address (Verified)</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-slate-500" />
              <input type="email" value={email} disabled className="h-11 w-full rounded-xl border border-emerald-500/30 bg-muted/50 pl-10 pr-24 text-sm text-muted-foreground cursor-not-allowed dark:bg-slate-950/40 dark:text-slate-300" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Verified</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">Phone Number (Verified)</label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-slate-500" />
              <input type="text" value={phone} disabled className="h-11 w-full rounded-xl border border-emerald-500/30 bg-muted/50 pl-10 pr-24 text-sm text-muted-foreground cursor-not-allowed dark:bg-slate-950/40 dark:text-slate-300" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Verified</span>
            </div>
          </div>
        </div>
      </section>

      {/* === 3. Address === */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm sm:p-8 dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <h3 className="text-base font-bold text-foreground dark:text-white">Address</h3>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">
              Address Line <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-slate-500" />
              <input
                type="text"
                value={addressLine}
                onChange={(e) => {
                  setAddressLine(e.target.value);
                  clearError("addressLine");
                }}
                placeholder="Enter Address Line"
                className={cn(inputIconCls, fieldErrors.addressLine && "border-rose-500 focus:border-rose-500 focus:ring-rose-500")}
              />
            </div>
            {fieldErrors.addressLine && <p className="text-xs text-rose-500">{fieldErrors.addressLine}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">
              Country <span className="text-rose-500">*</span>
            </label>
            <SearchableCombobox
              options={ORDERED_COUNTRIES.map((c) => ({
                value: c.name,
                label: c.name,
                icon: <CountryFlag isoCode={c.isoCode} fallback={c.flag} />,
              }))}
              value={country}
              onChange={(val) => {
                setCountry(val);
                setState("");
                setCity("");
                setPinSuggestedCities([]);
                lastLookedUpPinRef.current = "";
                clearError("country");
                clearError("state");
                clearError("city");
              }}
              placeholder="Select Country"
              searchPlaceholder="Search country..."
              className={cn(
                "h-11 rounded-xl border-border bg-background/80 dark:border-white/10 dark:bg-slate-950/60",
                fieldErrors.country && "border-rose-500"
              )}
            />
            {fieldErrors.country && <p className="text-xs text-rose-500">{fieldErrors.country}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">
              State / Region <span className="text-rose-500">*</span>
            </label>
            <SearchableCombobox
              options={stateOptions.map((s) => s.name)}
              value={state}
              onChange={(val) => {
                setState(val);
                setCity("");
                setPinSuggestedCities([]);
                clearError("state");
                clearError("city");
              }}
              disabled={!country}
              allowManualEntry
              manualEntryPlaceholder="Enter State / Region..."
              placeholder={country ? "Select State / Region" : "Select Country first"}
              searchPlaceholder="Search state / region..."
              className={cn(
                "h-11 rounded-xl border-border bg-background/80 dark:border-white/10 dark:bg-slate-950/60",
                fieldErrors.state && "border-rose-500"
              )}
            />
            {fieldErrors.state && <p className="text-xs text-rose-500">{fieldErrors.state}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">
              City <span className="text-rose-500">*</span>
            </label>
            <SearchableCombobox
              options={cityOptions}
              value={city}
              onChange={(val) => {
                setCity(val);
                clearError("city");
              }}
              disabled={!country || (stateOptions.length > 0 && !state)}
              allowManualEntry
              manualEntryPlaceholder="Enter City..."
              placeholder={
                !country
                  ? "Select Country first"
                  : stateOptions.length > 0 && !state
                  ? "Select State first"
                  : "Select City"
              }
              searchPlaceholder="Search city..."
              className={cn(
                "h-11 rounded-xl border-border bg-background/80 dark:border-white/10 dark:bg-slate-950/60",
                fieldErrors.city && "border-rose-500"
              )}
            />
            {fieldErrors.city && <p className="text-xs text-rose-500">{fieldErrors.city}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">
              Pincode / ZIP <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={pincode}
                onChange={(e) => {
                  setPincode(e.target.value);
                  clearError("pincode");
                }}
                placeholder={selectedCountryObj?.isoCode === "IN" ? "Enter 6-digit PIN (e.g. 560001)" : "Enter Pincode / ZIP"}
                className={cn(inputCls, "pr-10", fieldErrors.pincode && "border-rose-500 focus:border-rose-500 focus:ring-rose-500")}
              />
              {isLookingUpPin && (
                <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-cyan-500" />
              )}
            </div>
            {fieldErrors.pincode && <p className="text-xs text-rose-500">{fieldErrors.pincode}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">Landmark</label>
            <input type="text" value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Enter Landmark" className={inputCls} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground/80 dark:text-slate-300">Location Name / Area</label>
            <input type="text" value={areaName} onChange={(e) => setAreaName(e.target.value)} placeholder="Enter Location Name / Area" className={inputCls} />
          </div>
        </div>
      </section>

      {/* === 4. Date of Birth & Languages === */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm sm:p-8 dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <h3 className="flex items-center gap-2 text-base font-bold text-foreground dark:text-white">
          <Languages className="h-4.5 w-4.5 text-cyan-600 dark:text-cyan-400" /> Languages Known <span className="text-rose-500">*</span>
        </h3>
        <p className="mt-1 text-xs text-muted-foreground dark:text-slate-400">
          Languages you can speak, read, or write{selectedCountryObj ? ` (suggested for ${selectedCountryObj.flag} ${selectedCountryObj.name})` : ""}.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {languages.map((lang) => (
            <span key={lang} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/60 px-2.5 py-1.5 text-xs font-medium text-foreground dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
              {lang}
              <button type="button" onClick={() => removeLanguage(lang)} className="text-muted-foreground hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400 cursor-pointer" aria-label={`Remove ${lang}`}>
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {languages.length === 0 && <p className="text-xs text-muted-foreground dark:text-slate-400">No languages added yet.</p>}
        </div>

        {/* Country-based quick suggestions */}
        {countryLanguageSuggestions.some(
          (l) => !languages.some((added) => added.toLowerCase() === l.toLowerCase())
        ) && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-muted-foreground dark:text-slate-400">
              Quick add:
            </span>
            {countryLanguageSuggestions
              .filter((l) => !languages.some((added) => added.toLowerCase() === l.toLowerCase()))
              .slice(0, 8)
              .map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => addLanguage(lang)}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-cyan-500/40 bg-cyan-500/5 px-2.5 py-0.5 text-[11px] font-medium text-cyan-700 transition-colors hover:bg-cyan-500/15 dark:text-cyan-300 cursor-pointer"
                >
                  <Plus className="h-2.5 w-2.5" /> {lang}
                </button>
              ))}
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <div className="flex-1">
            <SearchableCombobox
              options={languageComboboxOptions}
              value={newLanguage}
              onChange={(val) => {
                setNewLanguage(val);
                if (val) addLanguage(val);
              }}
              allowManualEntry
              manualEntryPlaceholder="Type a language..."
              placeholder={
                selectedCountryObj
                  ? `Select or search ${selectedCountryObj.name} languages...`
                  : "Add a language e.g. Tamil"
              }
              searchPlaceholder="Search language..."
              className={cn(
                "h-11 rounded-xl border-border bg-background/80 dark:border-white/10 dark:bg-slate-950/60",
                fieldErrors.languages && "border-rose-500"
              )}
            />
          </div>
          <button type="button" onClick={() => addLanguage()} className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-cyan-500 px-4 text-xs font-bold text-slate-950 transition-all hover:bg-cyan-400 cursor-pointer">
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
        {fieldErrors.languages && <p className="mt-1.5 text-xs text-rose-500">{fieldErrors.languages}</p>}
      </section>

      {/* === 5. Social Media Links === */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm sm:p-8 dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <h3 className="flex items-center gap-2 text-base font-bold text-foreground dark:text-white">
          <Link2 className="h-4.5 w-4.5 text-cyan-600 dark:text-cyan-400" /> Social Media Links
        </h3>
        <p className="mt-1 text-xs text-muted-foreground dark:text-slate-400">Add links to your social profiles and online presence.</p>

        <div className="mt-4 space-y-3">
          {socialLinks.map((link) => {
            const existingCheck = link.url ? validateSocialUrl(link.platform, link.url) : { valid: true };
            return (
              <div key={link.id} className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-11 w-32 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/60 px-3 text-xs font-bold text-foreground dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                    {link.platform}
                  </span>
                  <input
                    type="url"
                    value={link.url}
                    onChange={(e) => setSocialLinks((prev) => prev.map((s) => s.id === link.id ? { ...s, url: e.target.value } : s))}
                    className={cn(inputCls, !existingCheck.valid && "border-rose-500 focus:border-rose-500 focus:ring-rose-500")}
                  />
                  <button type="button" onClick={() => removeSocialLink(link.id)} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition-all hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-500 dark:border-white/10 dark:text-slate-400 cursor-pointer" aria-label="Remove link">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {!existingCheck.valid && (
                  <p className="pl-[136px] text-xs text-rose-500">{existingCheck.error}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Add new social link */}
        <div className="mt-4 space-y-1.5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              value={newSocialPlatform}
              onChange={(e) => {
                setNewSocialPlatform(e.target.value);
                setSocialUrlError(null);
              }}
              className={cn(inputCls, "sm:w-44")}
            >
              <option value="">Select Platform</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="X (Twitter)">X (Twitter)</option>
              <option value="GitHub">GitHub</option>
              <option value="Instagram">Instagram</option>
              <option value="Facebook">Facebook</option>
              <option value="YouTube">YouTube</option>
              <option value="Behance">Behance</option>
              <option value="Dribbble">Dribbble</option>
              <option value="Website">Personal Website</option>
            </select>
            <input
              type="url"
              value={newSocialUrl}
              onChange={(e) => {
                setNewSocialUrl(e.target.value);
                if (socialUrlError) setSocialUrlError(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && addSocialLink()}
              placeholder={SOCIAL_PLATFORM_RULES[newSocialPlatform]?.placeholder ?? "Enter Social Media URL"}
              className={cn(inputCls, socialUrlError && "border-rose-500 focus:border-rose-500 focus:ring-rose-500")}
            />
            <button type="button" onClick={addSocialLink} className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-cyan-500 px-4 text-xs font-bold text-slate-950 transition-all hover:bg-cyan-400 cursor-pointer">
              <Plus className="h-3.5 w-3.5" /> Add Link
            </button>
          </div>
          {socialUrlError && (
            <p className="text-xs font-medium text-rose-500">{socialUrlError}</p>
          )}
        </div>
      </section>

      {/* === Profile Visibility & Privacy === */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm sm:p-8 dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <h3 className="flex items-center gap-2 text-base font-bold text-foreground dark:text-white">
          <Lock className="h-4.5 w-4.5 text-purple-600 dark:text-purple-400" /> Profile Visibility & Privacy
        </h3>
        <p className="text-xs text-muted-foreground dark:text-slate-400">Control who can discover and view your personal data.</p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { id: "public", title: "Public", desc: "Visible to all visitors on JOBSONN directory" },
            { id: "network", title: "Verified Network Only", desc: "Only logged-in verified accounts can view" },
            { id: "private", title: "Private / Hidden", desc: "Hidden from public search; only direct links work" },
          ].map((v) => (
            <div
              key={v.id}
              onClick={() => setVisibility(v.id as any)}
              className={cn(
                "flex cursor-pointer flex-col justify-between rounded-2xl border p-4 transition-all",
                visibility === v.id
                  ? "border-cyan-500 bg-cyan-500/10 ring-1 ring-cyan-500/30"
                  : "border-border bg-background/80 hover:border-border/80 dark:border-white/10 dark:bg-slate-950/40 dark:hover:border-white/20",
              )}
            >
              <div>
                <p className="text-sm font-bold text-foreground dark:text-white">{v.title}</p>
                <p className="mt-1 text-xs text-muted-foreground dark:text-slate-400">{v.desc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
                {visibility === v.id && <Check className="h-3.5 w-3.5" />}
                {visibility === v.id ? "Selected" : "Click to select"}
              </span>
            </div>
          ))}
        </div>

        {/* Field-level visibility toggles */}
        <div className="mt-6 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground dark:text-slate-500">Field-level Visibility</p>

          {/* DOB visibility */}
          <div className="flex flex-col gap-2 rounded-2xl border border-border/70 bg-background/80 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:bg-slate-950/40">
            <div>
              <p className="text-sm font-bold text-foreground dark:text-white">Date of Birth</p>
              <p className="text-xs text-muted-foreground dark:text-slate-400">Control how much of your DOB is visible to others.</p>
            </div>
            <select value={showDob} onChange={(e) => setShowDob(e.target.value as any)} className="h-9 rounded-lg border border-border bg-background/80 px-3 text-xs text-foreground dark:border-white/10 dark:bg-slate-950/60 dark:text-white">
              <option value="full">Show full date</option>
              <option value="month-day">Show month & day only</option>
              <option value="hidden">Hide completely</option>
            </select>
          </div>

          {/* Address visibility */}
          <div className="flex flex-col gap-2 rounded-2xl border border-border/70 bg-background/80 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:bg-slate-950/40">
            <div>
              <p className="text-sm font-bold text-foreground dark:text-white">Address</p>
              <p className="text-xs text-muted-foreground dark:text-slate-400">Control how much of your address is visible.</p>
            </div>
            <select value={showAddress} onChange={(e) => setShowAddress(e.target.value as any)} className="h-9 rounded-lg border border-border bg-background/80 px-3 text-xs text-foreground dark:border-white/10 dark:bg-slate-950/60 dark:text-white">
              <option value="full">Show full address</option>
              <option value="city-only">Show city & country only</option>
              <option value="hidden">Hide completely</option>
            </select>
          </div>

          {/* Search indexing toggle */}
          <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/80 p-4 dark:border-white/5 dark:bg-slate-950/40">
            <div>
              <p className="text-sm font-bold text-foreground dark:text-white">Allow search engine indexing</p>
              <p className="text-xs text-muted-foreground dark:text-slate-400">Let Google & other search engines index your profile.</p>
            </div>
            <button
              type="button"
              onClick={() => setAllowSearchIndexing((v) => !v)}
              className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer", allowSearchIndexing ? "bg-cyan-500" : "bg-muted dark:bg-slate-700")}
              aria-pressed={allowSearchIndexing}
              aria-label="Toggle search indexing"
            >
              <span className={cn("absolute left-0 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform", allowSearchIndexing ? "translate-x-5" : "translate-x-0.5")} />
            </button>
          </div>

          {/* Data collection toggle */}
          <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/80 p-4 dark:border-white/5 dark:bg-slate-950/40">
            <div>
              <p className="text-sm font-bold text-foreground dark:text-white">Allow personal data collection</p>
              <p className="text-xs text-muted-foreground dark:text-slate-400">Consent to JOBSONN collecting your personal data for profile services.</p>
            </div>
            <button
              type="button"
              onClick={() => setAllowDataCollection((v) => !v)}
              className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer", allowDataCollection ? "bg-cyan-500" : "bg-muted dark:bg-slate-700")}
              aria-pressed={allowDataCollection}
              aria-label="Toggle data collection"
            >
              <span className={cn("absolute left-0 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform", allowDataCollection ? "translate-x-5" : "translate-x-0.5")} />
            </button>
          </div>
        </div>
      </section>

      {/* === Save Button Bar === */}
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 text-sm font-bold text-slate-950 transition-all hover:bg-cyan-400 hover:shadow-lg hover:shadow-cyan-500/25 disabled:opacity-50 cursor-pointer"
        >
          {isSaving ? "Saving changes..." : "Save Personal Info"}
          <Save className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
