"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Briefcase, CheckCircle2, Clock, FlaskConical, Plus, Sparkles, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { getUniversityDownstreamSuggestions } from "@/lib/university-industry-options";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  regInputCls,
  RegistrationCheckTile,
  RegistrationChip,
  RegistrationField,
  RegistrationGroupLabel,
} from "../registration-shared";
import { SearchableCombobox } from "../education/searchable-combobox";
import {
  ACADEMIC_CALENDARS,
  ACADEMIC_YEARS,
  ACCREDITATION_CLASSIFICATIONS,
  ACCREDITATION_GRADES,
  ACCREDITATION_LEVEL_OPTIONS,
  ACCREDITATION_STATUS_OPTIONS,
  AFFILIATION_STATUS_OPTIONS,
  APPLICANT_DESIGNATIONS,
  APPLICANT_ROLES,
  CAREER_SUPPORT_PROGRAM_OPTIONS,
  COMMON_ACCREDITATION_PROGRAMMES,
  COMMON_DEGREES,
  COMMON_DEPARTMENTS,
  COMMON_PLACED_ROLE_OPTIONS,
  COMMUNICATION_CHANNELS,
  COURSE_ACCREDITATION_STATUS_OPTIONS,
  COURSE_DURATION_OPTIONS,
  DEGREE_LEVELS,
  DEGREE_PROGRAMMES_BY_LEVEL,
  deleteUniversityFileBinary,
  ENTITY_TYPES,
  FUNDING_TYPES,
  getAccreditationValidityLabel,
  HEARD_ABOUT_OPTIONS,
  INNOVATION_CENTRE_STATUS_OPTIONS,
  INSTITUTION_TYPES,
  NAAC_CYCLES,
  OWNERSHIP_TYPES,
  parseCsv,
  PLACEMENT_SECTORS,
  PROGRAMME_MODES,
  readUniversityFileBinary,
  REGISTRATION_AUTHORITIES,
  RESEARCH_FOCUS_AREAS,
  RESEARCH_INDEXING_BODIES,
  saveUniversityFileBinary,
  STUDENT_FACULTY_RATIO_OPTIONS,
  TOP_RECRUITER_SUGGESTIONS,
  validateUploadedDocFile,
  type AccreditationStatus,
  type CampusEntry,
  type CourseAcademicEntry,
  type DegreeLevelOfferingDetail,
  type DepartmentAcademicEntry,
  type NbaProgrammeEntry,
  type OtherAccreditationEntry,
  type UniversityFormState,
  type YesNoNa,
} from "@/lib/university-registration";
import { COUNTRIES_LIST, CountryFlag, findCountryByName } from "./country-flag";

function CountryDropdown({
  id,
  value,
  onChange,
  placeholder = "Select country",
}: {
  id?: string;
  value: string;
  onChange: (countryName: string) => void;
  placeholder?: string;
}) {
  const matched = findCountryByName(value);
  return (
    <Select value={matched ? matched.name : value || ""} onValueChange={onChange}>
      <SelectTrigger id={id} className={cn(regInputCls, "w-full")}>
        <SelectValue placeholder={placeholder}>
          {value ? (
            <span className="inline-flex items-center gap-2">
              <CountryFlag iso={matched?.iso} />
              <span>{value}</span>
            </span>
          ) : (
            placeholder
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {COUNTRIES_LIST.map((c) => (
          <SelectItem key={c.iso} value={c.name}>
            <span className="inline-flex items-center gap-2">
              <CountryFlag iso={c.iso} />
              <span>{c.name}</span>
            </span>
          </SelectItem>
        ))}
        <SelectItem value="Other">
          <span className="inline-flex items-center gap-2">
            <CountryFlag />
            <span>Other Country</span>
          </span>
        </SelectItem>
      </SelectContent>
    </Select>
  );
}

function CountryCodeDropdown({
  id,
  dialCode,
  countryHint,
  onChangeDialCode,
}: {
  id?: string;
  dialCode: string;
  countryHint?: string;
  onChangeDialCode: (nextCode: string, matchedCountryName?: string) => void;
}) {
  const hinted = findCountryByName(countryHint);
  const current =
    (hinted && hinted.dialCode === dialCode ? hinted : undefined) ||
    COUNTRIES_LIST.find((c) => c.dialCode === dialCode) ||
    COUNTRIES_LIST[0];
  const selectVal = dialCode === "OTHER" ? "OTHER:OTHER" : `${current.iso}:${current.dialCode}`;

  return (
    <Select
      value={selectVal}
      onValueChange={(v) => {
        if (v === "OTHER:OTHER") {
          onChangeDialCode("OTHER");
          return;
        }
        const [iso, code] = v.split(":");
        const found = COUNTRIES_LIST.find((c) => c.iso === iso);
        onChangeDialCode(code || "+91", found?.name);
      }}
    >
      <SelectTrigger id={id} className={cn(regInputCls, "w-full")}>
        <SelectValue>
          {dialCode === "OTHER" ? (
            <span className="inline-flex items-center gap-1.5">
              <CountryFlag />
              <span>Other</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <CountryFlag iso={current.iso} />
              <span>{current.dialCode}</span>
            </span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {COUNTRIES_LIST.map((c) => (
          <SelectItem key={c.iso} value={`${c.iso}:${c.dialCode}`}>
            <span className="inline-flex items-center gap-2">
              <CountryFlag iso={c.iso} />
              <span className="font-mono text-xs">{c.dialCode}</span>
              <span className="text-xs text-muted-foreground">{c.name}</span>
            </span>
          </SelectItem>
        ))}
        <SelectItem value="OTHER:OTHER">
          <span className="inline-flex items-center gap-2">
            <CountryFlag />
            <span>Other International Code</span>
          </span>
        </SelectItem>
      </SelectContent>
    </Select>
  );
}

type FieldErrorFn = (field: string) => string | null;
type SetFieldFn = <K extends keyof UniversityFormState>(key: K, value: UniversityFormState[K]) => void;

// ============================================================
// 1. BASIC INFORMATION (Preserved + Requested Options)
// ============================================================
export function UniversityBasicSection({
  form,
  setField,
  showError,
}: {
  form: UniversityFormState;
  setField: SetFieldFn;
  showError: FieldErrorFn;
}) {
  const toggleChannel = (channel: string) => {
    const exists = form.preferredCommunicationChannels.includes(channel);
    setField(
      "preferredCommunicationChannels",
      exists
        ? form.preferredCommunicationChannels.filter((c) => c !== channel)
        : [...form.preferredCommunicationChannels, channel]
    );
  };

  return (
    <div className="space-y-6">
      {/* Existing + Enhanced Applicant Information */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <RegistrationField label="Applicant full name" required error={showError("applicantName")} htmlFor="u-applicant">
          <Input
            id="u-applicant"
            className={regInputCls}
            placeholder="e.g. Dr. Anitha Raghavan"
            value={form.applicantName}
            onChange={(e) => setField("applicantName", e.target.value)}
          />
        </RegistrationField>

        <RegistrationField label="Applicant Designation" htmlFor="u-desig">
          <Select value={form.applicantDesignation} onValueChange={(v) => setField("applicantDesignation", v)}>
            <SelectTrigger id="u-desig" className={cn(regInputCls, "w-full")}>
              <SelectValue placeholder="Select designation" />
            </SelectTrigger>
            <SelectContent>
              {APPLICANT_DESIGNATIONS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </RegistrationField>

        {form.applicantDesignation === "Other" && (
          <RegistrationField label="Specify Designation" htmlFor="u-desig-other" className="md:col-span-2">
            <Input
              id="u-desig-other"
              className={regInputCls}
              placeholder="Enter designation title"
              value={form.applicantDesignationOther}
              onChange={(e) => setField("applicantDesignationOther", e.target.value)}
            />
          </RegistrationField>
        )}

        <RegistrationField label="Department" htmlFor="u-dept">
          <Input
            id="u-dept"
            className={regInputCls}
            placeholder="e.g. Training & Placement / Office of the Registrar"
            value={form.applicantDepartment}
            onChange={(e) => setField("applicantDepartment", e.target.value)}
          />
        </RegistrationField>

        <RegistrationField label="Applicant Role" htmlFor="u-arole">
          <Select value={form.applicantRole} onValueChange={(v) => setField("applicantRole", v)}>
            <SelectTrigger id="u-arole" className={cn(regInputCls, "w-full")}>
              <SelectValue placeholder="Select registration role" />
            </SelectTrigger>
            <SelectContent>
              {APPLICANT_ROLES.map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </RegistrationField>

        <RegistrationField label="Entity type" htmlFor="u-etype">
          <Select value={form.entityType} onValueChange={(v) => setField("entityType", v)}>
            <SelectTrigger id="u-etype" className={cn(regInputCls, "w-full")}>
              <SelectValue placeholder="Select entity type" />
            </SelectTrigger>
            <SelectContent>
              {ENTITY_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </RegistrationField>

        <RegistrationField label="LinkedIn Profile (Optional)" error={showError("linkedinProfile")} htmlFor="u-linkedin">
          <Input
            id="u-linkedin"
            type="url"
            className={regInputCls}
            placeholder="https://www.linkedin.com/in/your-profile"
            value={form.linkedinProfile}
            onChange={(e) => setField("linkedinProfile", e.target.value)}
          />
        </RegistrationField>

        <RegistrationField label="Official email address" required error={showError("email")} htmlFor="u-email">
          <div className="space-y-1.5">
            <Input
              id="u-email"
              type="email"
              className={regInputCls}
              placeholder="registrar@institution.edu"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
            />
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
              {form.emailVerificationStatus === "Verified" ? (
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
              ) : (
                <Clock className="h-3 w-3" />
              )}
              Email Status: {form.emailVerificationStatus}
            </span>
          </div>
        </RegistrationField>

        <RegistrationField label="Alternate Email (Optional)" error={showError("alternateEmail")} htmlFor="u-alt-email">
          <Input
            id="u-alt-email"
            type="email"
            className={regInputCls}
            placeholder="coordinator@institution.edu"
            value={form.alternateEmail}
            onChange={(e) => setField("alternateEmail", e.target.value)}
          />
        </RegistrationField>

        <div className="grid grid-cols-3 gap-2">
          <RegistrationField label="Country Code" htmlFor="u-ccode">
            <CountryCodeDropdown
              id="u-ccode"
              dialCode={form.countryCode}
              countryHint={form.preferredCountry || form.country}
              onChangeDialCode={(code) => setField("countryCode", code)}
            />
          </RegistrationField>
          <RegistrationField
            label="Primary Mobile Number"
            required
            error={showError("phone")}
            htmlFor="u-phone"
            className="col-span-2"
          >
            <div className="space-y-1.5">
              <Input
                id="u-phone"
                type="tel"
                className={regInputCls}
                placeholder="98765 43210"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
              />
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                <Clock className="h-3 w-3" />
                Mobile Status: {form.mobileVerificationStatus}
              </span>
            </div>
          </RegistrationField>
        </div>

        <RegistrationField
          label="Alternate Mobile Number (Optional)"
          error={showError("alternatePhone")}
          htmlFor="u-alt-phone"
        >
          <Input
            id="u-alt-phone"
            type="tel"
            className={regInputCls}
            placeholder="Optional secondary number"
            value={form.alternatePhone}
            onChange={(e) => setField("alternatePhone", e.target.value)}
          />
        </RegistrationField>

        <RegistrationField
          label="Website (optional)"
          error={showError("website")}
          htmlFor="u-web"
          className="md:col-span-2"
        >
          <Input
            id="u-web"
            type="url"
            className={regInputCls}
            placeholder="https://www.institution.edu"
            value={form.website}
            onChange={(e) => setField("website", e.target.value)}
          />
        </RegistrationField>

        <RegistrationField label="Preferred city" required error={showError("preferredCity")} htmlFor="u-pcity">
          <Input
            id="u-pcity"
            className={regInputCls}
            placeholder="e.g. Hyderabad"
            value={form.preferredCity}
            onChange={(e) => setField("preferredCity", e.target.value)}
          />
        </RegistrationField>
        <RegistrationField label="Preferred state" required error={showError("preferredState")} htmlFor="u-pstate">
          <Input
            id="u-pstate"
            className={regInputCls}
            placeholder="e.g. Telangana"
            value={form.preferredState}
            onChange={(e) => setField("preferredState", e.target.value)}
          />
        </RegistrationField>
        <RegistrationField
          label="Country"
          required
          error={showError("preferredCountry")}
          htmlFor="u-pcountry"
          className="md:col-span-2"
        >
          <CountryDropdown
            id="u-pcountry"
            value={form.preferredCountry}
            onChange={(countryName) => {
              setField("preferredCountry", countryName);
              const meta = findCountryByName(countryName);
              if (meta) setField("countryCode", meta.dialCode);
              if (!form.country || form.country === "India") {
                setField("country", countryName);
              }
            }}
          />
        </RegistrationField>
      </div>

      {/* Communication Preferences & Source */}
      <div className="space-y-4 border-t border-border/60 pt-5 dark:border-white/10">
        <div className="space-y-2">
          <RegistrationGroupLabel dotClass="bg-violet-500">
            Preferred Communication Channel
          </RegistrationGroupLabel>
          <div className="flex flex-wrap gap-2">
            {COMMUNICATION_CHANNELS.map((ch) => (
              <RegistrationChip
                key={ch}
                label={ch}
                accent="violet"
                selected={form.preferredCommunicationChannels.includes(ch)}
                onToggle={() => toggleChannel(ch)}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <RegistrationField label="How did you hear about JOBSONN?" htmlFor="u-heard">
            <Select value={form.heardAboutUs} onValueChange={(v) => setField("heardAboutUs", v)}>
              <SelectTrigger id="u-heard" className={cn(regInputCls, "w-full")}>
                <SelectValue placeholder="Select source" />
              </SelectTrigger>
              <SelectContent>
                {HEARD_ABOUT_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </RegistrationField>

          <RegistrationField label="Referral Source / Partner Name (Optional)" htmlFor="u-referral">
            <Input
              id="u-referral"
              className={regInputCls}
              placeholder="e.g. Referral code or coordinator name"
              value={form.referralSource}
              onChange={(e) => setField("referralSource", e.target.value)}
            />
          </RegistrationField>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background/60 p-3.5 text-xs dark:border-white/10">
          <Checkbox
            checked={form.applicantAuthorizationConfirmed}
            onCheckedChange={(v) => setField("applicantAuthorizationConfirmed", v === true)}
            className="mt-0.5 data-[state=checked]:border-violet-600 data-[state=checked]:bg-violet-600"
          />
          <span>
            I confirm that I am authorized by my institution to initiate and submit partner registration details on JOBSONN.
          </span>
        </label>
      </div>
    </div>
  );
}

// ============================================================
// 2. INSTITUTION DETAILS (Preserved + Ownership, IDs, Logo & Campuses)
// ============================================================
export function UniversityInstitutionSection({
  form,
  setField,
  showError,
}: {
  form: UniversityFormState;
  setField: SetFieldFn;
  showError: FieldErrorFn;
}) {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!form.institutionLogoFileId) return;
    let active = true;
    readUniversityFileBinary(form.institutionLogoFileId).then((url) => {
      if (active) setLogoPreviewUrl(url);
    });
    return () => {
      active = false;
    };
  }, [form.institutionLogoFileId]);

  // Filter institution types applicable to selected Entity Type, while preserving any currently selected legacy value
  const applicableInstitutionTypes = INSTITUTION_TYPES.filter(
    (t) =>
      !form.entityType ||
      !t.entities ||
      t.entities.includes(form.entityType) ||
      form.institutionType === t.value
  );

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const err = validateUploadedDocFile(
      { name: file.name, size: file.size, type: file.type },
      { maxSizeMb: 2, isImageOnly: true }
    );
    if (err) {
      toast.error(err);
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || "");
      const fileId = `ulogo-${Date.now()}`;
      await saveUniversityFileBinary(fileId, dataUrl);
      if (form.institutionLogoFileId) await deleteUniversityFileBinary(form.institutionLogoFileId);
      setLogoPreviewUrl(dataUrl);
      setField("institutionLogoFileId", fileId);
      setField("institutionLogoFileName", file.name);
      toast.success("Institution logo uploaded.");
    };
    reader.readAsDataURL(file);
  };

  const addCampus = () => {
    const item: CampusEntry = {
      id: `cmp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      campusName: "",
      campusType: form.campusList.length === 0 ? "Main" : "Branch",
      address: "",
      city: form.city || "",
      state: form.state || "",
      pinCode: form.pinCode || "",
      campusHead: "",
      contactNumber: "",
      departmentsAvailable: "",
      studentStrength: "",
    };
    setField("campusList", [...form.campusList, item]);
  };

  const updateCampus = (id: string, patch: Partial<CampusEntry>) => {
    setField(
      "campusList",
      form.campusList.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  const removeCampus = (id: string) => {
    setField(
      "campusList",
      form.campusList.filter((c) => c.id !== id)
    );
  };

  return (
    <div className="space-y-6">
      {/* Core Institution Identity & Logo */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-background/60 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-slate-950/40">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted">
            {logoPreviewUrl ? (
              <img src={logoPreviewUrl} alt="Institution Logo" className="h-full w-full object-cover" />
            ) : (
              <span className="text-xs font-bold text-muted-foreground">LOGO</span>
            )}
          </div>
          <div>
            <p className="text-xs font-bold text-foreground dark:text-white">Institution Official Logo</p>
            <p className="text-[11px] text-muted-foreground">
              {form.institutionLogoFileName || "PNG, JPG, or WebP up to 2 MB (displayed on partner profile)."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={logoInputRef}
            type="file"
            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handleLogoUpload}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => logoInputRef.current?.click()}
            className="gap-1.5 rounded-xl text-xs cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            {form.institutionLogoFileName ? "Replace Logo" : "Upload Logo"}
          </Button>
          {form.institutionLogoFileId && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={async () => {
                if (form.institutionLogoFileId) await deleteUniversityFileBinary(form.institutionLogoFileId);
                setLogoPreviewUrl(null);
                setField("institutionLogoFileId", undefined);
                setField("institutionLogoFileName", undefined);
              }}
              className="h-8 text-xs text-rose-600 hover:bg-rose-500/10 cursor-pointer"
            >
              Remove
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <RegistrationField label="Institution name" required error={showError("institutionName")} htmlFor="u-inst">
          <Input
            id="u-inst"
            className={regInputCls}
            placeholder="e.g. St. Xavier Institute of Technology"
            value={form.institutionName}
            onChange={(e) => setField("institutionName", e.target.value)}
          />
        </RegistrationField>

        <RegistrationField
          label="Institution type"
          htmlFor="u-itype"
          hint={form.entityType ? `Filtered for Entity Type: ${form.entityType}` : undefined}
        >
          <Select value={form.institutionType} onValueChange={(v) => setField("institutionType", v)}>
            <SelectTrigger id="u-itype" className={cn(regInputCls, "w-full")}>
              <SelectValue placeholder="Select institution type" />
            </SelectTrigger>
            <SelectContent>
              {applicableInstitutionTypes.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </RegistrationField>

        <RegistrationField label="Funding type" htmlFor="u-ftype">
          <Select value={form.fundingType} onValueChange={(v) => setField("fundingType", v)}>
            <SelectTrigger id="u-ftype" className={cn(regInputCls, "w-full")}>
              <SelectValue placeholder="Select funding type" />
            </SelectTrigger>
            <SelectContent>
              {FUNDING_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </RegistrationField>

        <RegistrationField label="Ownership Type" htmlFor="u-ownership-type">
          <Select value={form.ownershipType} onValueChange={(v) => setField("ownershipType", v)}>
            <SelectTrigger id="u-ownership-type" className={cn(regInputCls, "w-full")}>
              <SelectValue placeholder="Select ownership type" />
            </SelectTrigger>
            <SelectContent>
              {OWNERSHIP_TYPES.map((o) => (
                <SelectItem key={o} value={o}>
                  {o}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </RegistrationField>

        <RegistrationField label="AISHE Code" htmlFor="u-aishe" hint="e.g. U-0456 (University) or C-19245 (College)">
          <Input
            id="u-aishe"
            className={regInputCls}
            placeholder="e.g. C-19245"
            value={form.aisheCode}
            onChange={(e) => setField("aisheCode", e.target.value)}
          />
        </RegistrationField>

        <RegistrationField label="Institutional Registration Number" htmlFor="u-reg-no">
          <Input
            id="u-reg-no"
            className={regInputCls}
            placeholder="Trust / Society / Act Registration No."
            value={form.institutionRegNumber}
            onChange={(e) => setField("institutionRegNumber", e.target.value)}
          />
        </RegistrationField>

        <RegistrationField label="Registration Authority" htmlFor="u-reg-auth">
          <Select value={form.registrationAuthority} onValueChange={(v) => setField("registrationAuthority", v)}>
            <SelectTrigger id="u-reg-auth" className={cn(regInputCls, "w-full")}>
              <SelectValue placeholder="Select authority" />
            </SelectTrigger>
            <SelectContent>
              {REGISTRATION_AUTHORITIES.map((a) => (
                <SelectItem key={a} value={a}>
                  {a}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </RegistrationField>

        <RegistrationField label="Year of Establishment" error={showError("establishedYear")} htmlFor="u-est">
          <Input
            id="u-est"
            type="number"
            min={1800}
            max={new Date().getFullYear()}
            className={regInputCls}
            placeholder="e.g. 1998"
            value={form.establishedYear}
            onChange={(e) => setField("establishedYear", e.target.value)}
          />
        </RegistrationField>

        <RegistrationField label="Minority Institution Status" htmlFor="u-minority">
          <Select value={form.minorityStatus} onValueChange={(v) => setField("minorityStatus", v as YesNoNa)}>
            <SelectTrigger id="u-minority" className={cn(regInputCls, "w-full")}>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="YES">Yes — Recognized Minority Institution</SelectItem>
              <SelectItem value="NO">No</SelectItem>
              <SelectItem value="NA">Not Applicable</SelectItem>
            </SelectContent>
          </Select>
        </RegistrationField>

        <RegistrationField label="Autonomous Status" htmlFor="u-auton-status">
          <Select
            value={form.autonomousStatus || (form.autonomous ? "Autonomous" : "")}
            onValueChange={(v) => {
              setField("autonomousStatus", v as UniversityFormState["autonomousStatus"]);
              setField("autonomous", v === "Autonomous");
            }}
          >
            <SelectTrigger id="u-auton-status" className={cn(regInputCls, "w-full")}>
              <SelectValue placeholder="Select autonomous status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Autonomous">Autonomous</SelectItem>
              <SelectItem value="Non-Autonomous">Non-Autonomous</SelectItem>
              <SelectItem value="Autonomous Status Awaited">Autonomous Status Awaited</SelectItem>
            </SelectContent>
          </Select>
        </RegistrationField>

        <RegistrationField label="Affiliation Status" htmlFor="u-affil-status">
          <Select value={form.affiliationStatus} onValueChange={(v) => setField("affiliationStatus", v)}>
            <SelectTrigger id="u-affil-status" className={cn(regInputCls, "w-full")}>
              <SelectValue placeholder="Select affiliation status" />
            </SelectTrigger>
            <SelectContent>
              {AFFILIATION_STATUS_OPTIONS.map((a) => (
                <SelectItem key={a} value={a}>
                  {a}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </RegistrationField>

        <RegistrationField label="Affiliating university" htmlFor="u-affil">
          <Input
            id="u-affil"
            className={regInputCls}
            placeholder="e.g. JNTU Hyderabad (if affiliated)"
            value={form.affiliatingUniversity}
            onChange={(e) => setField("affiliatingUniversity", e.target.value)}
          />
        </RegistrationField>

        <RegistrationField label="Total Number of Campuses" error={showError("campuses")} htmlFor="u-campuses">
          <Input
            id="u-campuses"
            type="number"
            min={1}
            className={regInputCls}
            placeholder="e.g. 1"
            value={form.campuses}
            onChange={(e) => setField("campuses", e.target.value)}
          />
        </RegistrationField>

        <div className="flex items-end">
          <RegistrationCheckTile
            accent="violet"
            checked={form.autonomous}
            onCheckedChange={(v) => {
              setField("autonomous", v);
              setField("autonomousStatus", v ? "Autonomous" : "Non-Autonomous");
            }}
          >
            Autonomous institution
          </RegistrationCheckTile>
        </div>

        <RegistrationField label="Institution Official Address" htmlFor="u-addr" className="md:col-span-2">
          <Textarea
            id="u-addr"
            className="rounded-xl"
            rows={2}
            placeholder="Survey No. / Campus Street Address / Landmark"
            value={form.officialAddress}
            onChange={(e) => setField("officialAddress", e.target.value)}
          />
        </RegistrationField>

        <RegistrationField label="City" required error={showError("city")} htmlFor="u-city">
          <Input
            id="u-city"
            className={regInputCls}
            placeholder="e.g. Hyderabad"
            value={form.city}
            onChange={(e) => setField("city", e.target.value)}
          />
        </RegistrationField>
        <RegistrationField label="State" required error={showError("state")} htmlFor="u-state">
          <Input
            id="u-state"
            className={regInputCls}
            placeholder="e.g. Telangana"
            value={form.state}
            onChange={(e) => setField("state", e.target.value)}
          />
        </RegistrationField>
        <RegistrationField label="PIN Code" error={showError("pinCode")} htmlFor="u-pin">
          <Input
            id="u-pin"
            className={regInputCls}
            placeholder="e.g. 500081"
            value={form.pinCode}
            onChange={(e) => setField("pinCode", e.target.value)}
          />
        </RegistrationField>
        <RegistrationField label="Country" required error={showError("country")} htmlFor="u-country">
          <CountryDropdown
            id="u-country"
            value={form.country}
            onChange={(countryName) => setField("country", countryName)}
          />
        </RegistrationField>
      </div>

      {/* Campus Management (Add Campus repeatable section) */}
      <div className="space-y-3 border-t border-border/60 pt-5 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <RegistrationGroupLabel dotClass="bg-violet-500">
              Campus Management (Optional)
            </RegistrationGroupLabel>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Add Main, Branch, or Regional campuses with campus head, departments and student strength.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addCampus}
            className="gap-1.5 rounded-xl border-violet-500/40 text-violet-700 hover:bg-violet-500/10 dark:text-violet-300 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Campus
          </Button>
        </div>

        {form.campusList.map((cmp, idx) => (
          <div
            key={cmp.id}
            className="space-y-3 rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10 dark:bg-slate-950/40"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground dark:text-white">
                Campus #{idx + 1} · {cmp.campusType}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeCampus(cmp.id)}
                className="h-7 gap-1 px-2 text-xs text-rose-600 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove Campus
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <RegistrationField label="Campus Name" required error={showError(`campus-${cmp.id}-campusName`)}>
                <Input
                  className={regInputCls}
                  placeholder="e.g. North Technology Campus"
                  value={cmp.campusName}
                  onChange={(e) => updateCampus(cmp.id, { campusName: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Campus Type">
                <Select
                  value={cmp.campusType}
                  onValueChange={(v) => updateCampus(cmp.id, { campusType: v as CampusEntry["campusType"] })}
                >
                  <SelectTrigger className={cn(regInputCls, "w-full")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Main">Main</SelectItem>
                    <SelectItem value="Branch">Branch</SelectItem>
                    <SelectItem value="Regional">Regional</SelectItem>
                  </SelectContent>
                </Select>
              </RegistrationField>
              <RegistrationField label="Campus Head">
                <Input
                  className={regInputCls}
                  placeholder="Director / Dean name"
                  value={cmp.campusHead}
                  onChange={(e) => updateCampus(cmp.id, { campusHead: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Address" className="sm:col-span-2 lg:col-span-3">
                <Input
                  className={regInputCls}
                  placeholder="Campus address"
                  value={cmp.address}
                  onChange={(e) => updateCampus(cmp.id, { address: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="City">
                <Input
                  className={regInputCls}
                  value={cmp.city}
                  onChange={(e) => updateCampus(cmp.id, { city: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="State">
                <Input
                  className={regInputCls}
                  value={cmp.state}
                  onChange={(e) => updateCampus(cmp.id, { state: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Country">
                <CountryDropdown
                  value={cmp.country || form.country || "India"}
                  onChange={(countryName) => updateCampus(cmp.id, { country: countryName })}
                />
              </RegistrationField>
              <RegistrationField label="PIN Code">
                <Input
                  className={regInputCls}
                  value={cmp.pinCode}
                  onChange={(e) => updateCampus(cmp.id, { pinCode: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Contact Number">
                <Input
                  type="tel"
                  className={regInputCls}
                  placeholder="+91 98765 43210"
                  value={cmp.contactNumber}
                  onChange={(e) => updateCampus(cmp.id, { contactNumber: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Departments Available">
                <Input
                  className={regInputCls}
                  placeholder="e.g. CSE, AI, MBA"
                  value={cmp.departmentsAvailable}
                  onChange={(e) => updateCampus(cmp.id, { departmentsAvailable: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Student Strength" error={showError(`campus-${cmp.id}-studentStrength`)}>
                <Input
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 1200"
                  value={cmp.studentStrength}
                  onChange={(e) => updateCampus(cmp.id, { studentStrength: e.target.value })}
                />
              </RegistrationField>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// 3. ACCREDITATION (Searchable Level, Classification, Status & Programme Entries)
// ============================================================
const AUTHORITY_DROPDOWN_OPTIONS: {
  value: "NAAC" | "NBA" | "UGC" | "AICTE" | "OTHER";
  label: string;
  badge: string;
  defaultLevel: UniversityFormState["accreditationLevel"];
  defaultClassification: string;
}[] = [
  {
    value: "NAAC",
    label: "NAAC — National Assessment & Accreditation Council",
    badge: "Institutional Quality Accreditation",
    defaultLevel: "Institutional Level",
    defaultClassification: "Quality Accreditation (NAAC / NBA)",
  },
  {
    value: "NBA",
    label: "NBA — National Board of Accreditation",
    badge: "Programme Quality Accreditation",
    defaultLevel: "Programme Level",
    defaultClassification: "Quality Accreditation (NAAC / NBA)",
  },
  {
    value: "UGC",
    label: "UGC — University Grants Commission",
    badge: "Regulatory Recognition (Not Quality Accreditation)",
    defaultLevel: "Regulatory Recognition",
    defaultClassification: "Regulatory Recognition (UGC)",
  },
  {
    value: "AICTE",
    label: "AICTE — All India Council for Technical Education",
    badge: "Statutory Technical Approval (Not Quality Accreditation)",
    defaultLevel: "Statutory Approval",
    defaultClassification: "Statutory Technical Approval (AICTE)",
  },
  {
    value: "OTHER",
    label: "Other Recognized Accreditation / Statutory Agency",
    badge: "Other Agency / Rank / Approval",
    defaultLevel: "Institutional Level",
    defaultClassification: "International Accreditation (ABET / AACSB / ISO)",
  },
];

const UGC_RECOGNITION_STATUS_OPTIONS = [
  "Recognized under Section 2(f) & 12(B)",
  "Recognized under Section 2(f) only",
  "Deemed-to-be University under Section 3",
  "State / Central University Act Recognition",
  "UGC-DEB Distance / Online Approval",
  "Applied / Under Process",
  "Not Applicable",
];

const AICTE_APPROVAL_STATUS_OPTIONS = [
  "Approved (EOA Active)",
  "Extension of Approval in Progress",
  "Partial Technical Approval",
  "Not Applicable (Non-Technical)",
  "Applied",
];

function AuthorityProgrammeList({
  prefix,
  title,
  subtitle,
  buttonLabel,
  itemLabel,
  certLabel,
  showIntake,
  programmes,
  onChange,
  showError,
}: {
  prefix: "nba" | "ugc" | "aicte";
  title: string;
  subtitle: string;
  buttonLabel: string;
  itemLabel: string;
  certLabel: string;
  showIntake?: boolean;
  programmes: NbaProgrammeEntry[];
  onChange: (next: NbaProgrammeEntry[]) => void;
  showError: FieldErrorFn;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const targetIdRef = useRef<string | null>(null);

  const addEntry = () => {
    const item: NbaProgrammeEntry = {
      id: `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      programmeName: "",
      department: "",
      degree: "B.Tech / B.E.",
      accreditationStatus: "Active",
      accreditationValidity: "",
      certificateNumber: "",
      approvedIntake: showIntake ? "" : undefined,
    };
    onChange([...programmes, item]);
  };

  const updateEntry = (id: string, patch: Partial<NbaProgrammeEntry>) => {
    onChange(programmes.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = targetIdRef.current;
    targetIdRef.current = null;
    e.target.value = "";
    if (!file || !targetId) return;
    const err = validateUploadedDocFile({ name: file.name, size: file.size, type: file.type }, { maxSizeMb: 5 });
    if (err) {
      toast.error(err);
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const id = `${prefix}-${Date.now()}`;
      await saveUniversityFileBinary(id, String(reader.result || ""));
      updateEntry(targetId, {
        certificateFileId: id,
        certificateFileName: file.name,
        certificateFileSize: file.size,
        certificateMimeType: file.type,
      });
      toast.success(`Attached "${file.name}".`);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10 dark:bg-slate-950/40">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <RegistrationGroupLabel dotClass="bg-violet-500">{title}</RegistrationGroupLabel>
          <p className="mt-1 text-[11px] text-muted-foreground">{subtitle}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addEntry}
          className="gap-1.5 rounded-xl border-violet-500/40 text-violet-700 hover:bg-violet-500/10 dark:text-violet-300 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> {buttonLabel}
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp"
        className="hidden"
        onChange={handleFileChange}
      />

      {programmes.length === 0 && (
        <p className="text-xs text-muted-foreground">
          Click &ldquo;{buttonLabel}&rdquo; to add programme-level records with searchable course &amp; department options.
        </p>
      )}

      {programmes.map((prog, idx) => (
        <div key={prog.id} className="space-y-3 rounded-xl border border-border/80 bg-card/60 p-3.5 dark:border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">
              {itemLabel} #{idx + 1}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange(programmes.filter((x) => x.id !== prog.id))}
              className="h-7 gap-1 px-2 text-xs text-rose-600 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <RegistrationField
              label="Programme Name"
              required
              error={showError(`${prefix}-${prog.id}-programmeName`)}
            >
              <SearchableCombobox
                options={COMMON_ACCREDITATION_PROGRAMMES}
                value={prog.programmeName}
                onChange={(v) => updateEntry(prog.id, { programmeName: v })}
                placeholder="Search or select programme…"
                searchPlaceholder="Search programme..."
                allowManualEntry
                manualEntryPlaceholder="Enter custom programme..."
                className={cn(regInputCls, "w-full justify-between font-normal")}
              />
            </RegistrationField>
            <RegistrationField label="Department">
              <SearchableCombobox
                options={COMMON_DEPARTMENTS}
                value={prog.department}
                onChange={(v) => updateEntry(prog.id, { department: v })}
                placeholder="Search or select department…"
                searchPlaceholder="Search department..."
                allowManualEntry
                manualEntryPlaceholder="Enter department name..."
                className={cn(regInputCls, "w-full justify-between font-normal")}
              />
            </RegistrationField>
            <RegistrationField label="Degree">
              <SearchableCombobox
                options={COMMON_DEGREES}
                value={prog.degree}
                onChange={(v) => updateEntry(prog.id, { degree: v })}
                placeholder="Search degree…"
                searchPlaceholder="Search degree..."
                allowManualEntry
                manualEntryPlaceholder="Enter custom degree..."
                className={cn(regInputCls, "w-full justify-between font-normal")}
              />
            </RegistrationField>
            <RegistrationField label="Status Level">
              <SearchableCombobox
                options={ACCREDITATION_STATUS_OPTIONS}
                value={prog.accreditationStatus}
                onChange={(v) =>
                  updateEntry(prog.id, { accreditationStatus: v as AccreditationStatus })
                }
                placeholder="Select status…"
                searchPlaceholder="Search status..."
                className={cn(regInputCls, "w-full justify-between font-normal")}
              />
            </RegistrationField>
            <RegistrationField label="Valid Until">
              <Input
                type="date"
                className={regInputCls}
                value={prog.accreditationValidity}
                onChange={(e) => updateEntry(prog.id, { accreditationValidity: e.target.value })}
              />
            </RegistrationField>
            <RegistrationField label={certLabel}>
              <Input
                className={regInputCls}
                placeholder="File / Reference / Certificate No."
                value={prog.certificateNumber}
                onChange={(e) => updateEntry(prog.id, { certificateNumber: e.target.value })}
              />
            </RegistrationField>
            {showIntake && (
              <RegistrationField
                label="Approved Intake"
                error={showError(`${prefix}-${prog.id}-approvedIntake`)}
              >
                <Input
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 120"
                  value={prog.approvedIntake || ""}
                  onChange={(e) => updateEntry(prog.id, { approvedIntake: e.target.value })}
                />
              </RegistrationField>
            )}
            <RegistrationField
              label="Document / Certificate Upload"
              className={showIntake ? "sm:col-span-2" : "sm:col-span-2 lg:col-span-3"}
            >
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    targetIdRef.current = prog.id;
                    fileInputRef.current?.click();
                  }}
                  className="gap-1.5 rounded-xl text-xs cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {prog.certificateFileName ? "Replace PDF/Image" : "Upload Document"}
                </Button>
                {prog.certificateFileName && (
                  <span className="truncate text-xs text-muted-foreground">{prog.certificateFileName}</span>
                )}
              </div>
            </RegistrationField>
          </div>
        </div>
      ))}
    </div>
  );
}

export function UniversityAccreditationSection({
  form,
  setField,
  toggleBody,
  showError,
}: {
  form: UniversityFormState;
  setField: SetFieldFn;
  toggleBody: (body: string) => void;
  showError: FieldErrorFn;
}) {
  const naacInputRef = useRef<HTMLInputElement>(null);
  const ugcInputRef = useRef<HTMLInputElement>(null);
  const aicteInputRef = useRef<HTMLInputElement>(null);

  const activeAuthority: "NAAC" | "NBA" | "UGC" | "AICTE" | "OTHER" =
    form.accreditationAuthorityChoice ||
    ((form.accreditationBodies.find((b) =>
      ["NAAC", "NBA", "UGC", "AICTE", "OTHER"].includes(b)
    ) as "NAAC" | "NBA" | "UGC" | "AICTE" | "OTHER" | undefined) ?? "NAAC");

  const activeAuthorityMeta =
    AUTHORITY_DROPDOWN_OPTIONS.find((o) => o.value === activeAuthority) ?? AUTHORITY_DROPDOWN_OPTIONS[0];

  const handleSelectAuthority = (val: "NAAC" | "NBA" | "UGC" | "AICTE" | "OTHER") => {
    setField("accreditationAuthorityChoice", val);
    const meta = AUTHORITY_DROPDOWN_OPTIONS.find((o) => o.value === val);
    if (meta) {
      setField("accreditationLevel", meta.defaultLevel);
      setField("accreditationClassification", meta.defaultClassification);
    }
    if (!form.accreditationBodies.includes(val)) {
      toggleBody(val);
    }
  };

  const validity = getAccreditationValidityLabel(
    form.naacRenewalDate || form.accreditationValidTill,
    form.accreditationStatus
  );

  const handleSingleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    prefix: string,
    idKey: "naacCertificateFileId" | "ugcCertificateFileId" | "aicteCertificateFileId",
    nameKey: "naacCertificateFileName" | "ugcCertificateFileName" | "aicteCertificateFileName",
    label: string
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const err = validateUploadedDocFile({ name: file.name, size: file.size, type: file.type }, { maxSizeMb: 5 });
    if (err) {
      toast.error(err);
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const id = `${prefix}-${Date.now()}`;
      await saveUniversityFileBinary(id, String(reader.result || ""));
      setField(idKey, id);
      setField(nameKey, file.name);
      setField("accreditationVerificationStatus", "Pending Review");
      toast.success(`Attached ${label} "${file.name}".`);
    };
    reader.readAsDataURL(file);
  };

  const addOtherAccreditation = () => {
    const item: OtherAccreditationEntry = {
      id: `oacc-${Date.now()}`,
      agencyName: "",
      level: "Institutional Level",
      gradeOrRank: "",
      status: "Active",
      validUntil: "",
      certificateNumber: "",
    };
    setField("otherAccreditations", [...form.otherAccreditations, item]);
  };

  return (
    <div className="space-y-6">
      {/* Searchable Unified Selector: Authority, Accreditation Level, Classification, Status Level */}
      <div className="space-y-4 rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10 dark:bg-slate-950/40">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <RegistrationField
            label="Accreditation / Statutory Authority"
            required
            error={showError("accreditationBodies")}
          >
            <SearchableCombobox
              options={AUTHORITY_DROPDOWN_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
              value={form.accreditationAuthorityChoice || (form.accreditationBodies.length > 0 ? activeAuthority : "")}
              onChange={(v) => {
                if (v === "NAAC" || v === "NBA" || v === "UGC" || v === "AICTE" || v === "OTHER") {
                  handleSelectAuthority(v);
                }
              }}
              placeholder="Search authority (NAAC, NBA, UGC, AICTE)…"
              searchPlaceholder="Search NAAC, NBA, UGC, AICTE..."
              showSearchIcon
              className={cn(regInputCls, "w-full justify-between font-normal")}
            />
          </RegistrationField>

          <RegistrationField label="Accreditation Classification">
            <SearchableCombobox
              options={ACCREDITATION_CLASSIFICATIONS}
              value={form.accreditationClassification || activeAuthorityMeta.defaultClassification}
              onChange={(v) => setField("accreditationClassification", v)}
              placeholder="Search classification…"
              searchPlaceholder="Search classification..."
              allowManualEntry
              manualEntryPlaceholder="Enter custom classification..."
              showSearchIcon
              className={cn(regInputCls, "w-full justify-between font-normal")}
            />
          </RegistrationField>

          <RegistrationField label="Accreditation Level">
            <SearchableCombobox
              options={ACCREDITATION_LEVEL_OPTIONS}
              value={form.accreditationLevel || activeAuthorityMeta.defaultLevel}
              onChange={(v) =>
                setField("accreditationLevel", v as UniversityFormState["accreditationLevel"])
              }
              placeholder="Search accreditation level…"
              searchPlaceholder="Search level..."
              allowManualEntry
              manualEntryPlaceholder="Enter level..."
              showSearchIcon
              className={cn(regInputCls, "w-full justify-between font-normal")}
            />
          </RegistrationField>

          <RegistrationField label="Overall Accreditation Status Level">
            <SearchableCombobox
              options={ACCREDITATION_STATUS_OPTIONS}
              value={form.accreditationStatus}
              onChange={(v) => setField("accreditationStatus", v as AccreditationStatus)}
              placeholder="Search status level…"
              searchPlaceholder="Search Active, Expired, Renewal..."
              showSearchIcon
              className={cn(regInputCls, "w-full justify-between font-normal")}
            />
          </RegistrationField>
        </div>

        {/* Selected Authorities Quick Switcher / Removal Pills */}
        {form.accreditationBodies.length > 0 && (() => {
          const bodyHasErrors = (body: string) => {
            if (body === "NAAC") return Boolean(showError("accreditationScore") || showError("naacRenewalDate"));
            if (body === "NBA") return form.nbaProgrammes.some((p) => Boolean(showError(`nba-${p.id}-programmeName`)));
            if (body === "UGC") return form.ugcProgrammes.some((p) => Boolean(showError(`ugc-${p.id}-programmeName`) || showError(`ugc-${p.id}-approvedIntake`)));
            if (body === "AICTE") return form.aicteProgrammes.some((p) => Boolean(showError(`aicte-${p.id}-programmeName`) || showError(`aicte-${p.id}-approvedIntake`)));
            return false;
          };
          const hiddenErrorBodies = form.accreditationBodies.filter(
            (b) => b !== activeAuthority && bodyHasErrors(b)
          );
          return (
            <div className="space-y-2 border-t border-border/50 pt-3 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-muted-foreground">
                  Added in application:
                </span>
                {form.accreditationBodies.map((body) => {
                  const isViewing = activeAuthority === body;
                  const hasErr = bodyHasErrors(body);
                  return (
                    <div
                      key={body}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium",
                        hasErr
                          ? "border-rose-500/60 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                          : isViewing
                            ? "border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300"
                            : "border-border bg-background text-foreground dark:border-white/10"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectAuthority(body as "NAAC" | "NBA" | "UGC" | "AICTE" | "OTHER")}
                        className="cursor-pointer font-semibold"
                      >
                        {body === "OTHER" ? "Other Agency" : body}
                        {hasErr ? " !" : ""}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${body}`}
                        onClick={() => toggleBody(body)}
                        className="ml-1 text-muted-foreground hover:text-rose-600 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
              {hiddenErrorBodies.length > 0 && (
                <p className="text-xs text-rose-600 dark:text-rose-400" role="alert">
                  Incomplete details in:{" "}
                  {hiddenErrorBodies.map((b, i) => (
                    <span key={b}>
                      {i > 0 && ", "}
                      <button
                        type="button"
                        onClick={() => handleSelectAuthority(b as "NAAC" | "NBA" | "UGC" | "AICTE" | "OTHER")}
                        className="font-semibold underline hover:text-rose-500 cursor-pointer"
                      >
                        {b === "OTHER" ? "Other Agency" : b}
                      </button>
                    </span>
                  ))}{" "}
                  (click to open and complete or remove).
                </p>
              )}
            </div>
          );
        })()}
      </div>

      {/* ─── Respective Details Panel Based on Selected Dropdown Option ─── */}

      {activeAuthority === "NAAC" && (
        <div className="space-y-4 rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10 dark:bg-slate-950/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <RegistrationGroupLabel dotClass="bg-violet-500">
                NAAC Institutional Accreditation Details
              </RegistrationGroupLabel>
              <p className="mt-1 text-[11px] text-muted-foreground">{activeAuthorityMeta.badge}</p>
            </div>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
                validity.tone === "rose"
                  ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  : validity.tone === "amber"
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : validity.tone === "emerald"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-muted text-muted-foreground"
              )}
            >
              {validity.label}
            </span>
          </div>

          {validity.isExpired && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Accreditation validity has expired. Select &ldquo;Renewal in Progress&rdquo; if renewal peer visit is scheduled.
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <RegistrationField label="Accreditation grade">
              <SearchableCombobox
                options={ACCREDITATION_GRADES}
                value={form.accreditationGrade}
                onChange={(v) => setField("accreditationGrade", v)}
                placeholder="Search grade (A++, A+, A...)"
                searchPlaceholder="Search NAAC grade..."
                className={cn(regInputCls, "w-full justify-between font-normal")}
              />
            </RegistrationField>

            <RegistrationField
              label="NAAC CGPA score (0–4)"
              htmlFor="u-cgpa"
              error={showError("accreditationScore")}
            >
              <Input
                id="u-cgpa"
                type="number"
                min={0}
                max={4}
                step={0.01}
                disabled={form.accreditationGrade === "Other / Not Applicable"}
                className={regInputCls}
                placeholder="e.g. 3.42"
                value={form.accreditationScore}
                onChange={(e) => setField("accreditationScore", e.target.value)}
              />
            </RegistrationField>

            <RegistrationField label="Accreditation Cycle">
              <SearchableCombobox
                options={NAAC_CYCLES}
                value={form.naacCycle}
                onChange={(v) => setField("naacCycle", v)}
                placeholder="Search cycle (Cycle 1–6)..."
                searchPlaceholder="Search cycle..."
                className={cn(regInputCls, "w-full justify-between font-normal")}
              />
            </RegistrationField>

            <RegistrationField label="Previous Accreditation Grade">
              <SearchableCombobox
                options={["First Cycle / None", ...ACCREDITATION_GRADES]}
                value={form.naacPreviousGrade}
                onChange={(v) => setField("naacPreviousGrade", v)}
                placeholder="Search previous grade..."
                searchPlaceholder="Search grade..."
                className={cn(regInputCls, "w-full justify-between font-normal")}
              />
            </RegistrationField>

            <RegistrationField label="Certificate Number" htmlFor="u-naac-cert">
              <Input
                id="u-naac-cert"
                className={regInputCls}
                placeholder="e.g. NAAC/Cycle-3/2023/118"
                value={form.naacCertificateNumber}
                onChange={(e) => setField("naacCertificateNumber", e.target.value)}
              />
            </RegistrationField>

            <RegistrationField
              label="Accreditation valid till"
              htmlFor="u-valid"
              hint="Format YYYY-MM (legacy summary)"
            >
              <Input
                id="u-valid"
                className={regInputCls}
                placeholder="e.g. 2027-03"
                value={form.accreditationValidTill}
                onChange={(e) => setField("accreditationValidTill", e.target.value)}
              />
            </RegistrationField>

            <RegistrationField label="Issue Date" htmlFor="u-naac-issue">
              <Input
                id="u-naac-issue"
                type="date"
                className={regInputCls}
                value={form.naacIssueDate}
                onChange={(e) => setField("naacIssueDate", e.target.value)}
              />
            </RegistrationField>

            <RegistrationField label="Valid Until / Renewal Date" error={showError("naacRenewalDate")} htmlFor="u-naac-renew">
              <Input
                id="u-naac-renew"
                type="date"
                className={regInputCls}
                value={form.naacRenewalDate}
                onChange={(e) => setField("naacRenewalDate", e.target.value)}
              />
            </RegistrationField>

            <RegistrationField label="NAAC Certificate Upload" className="md:col-span-2">
              <input
                ref={naacInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                className="hidden"
                onChange={(e) =>
                  handleSingleFileUpload(
                    e,
                    "naac",
                    "naacCertificateFileId",
                    "naacCertificateFileName",
                    "NAAC Certificate"
                  )
                }
              />
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => naacInputRef.current?.click()}
                  className="gap-1.5 rounded-xl text-xs cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {form.naacCertificateFileName ? "Replace Certificate" : "Upload NAAC Certificate"}
                </Button>
                {form.naacCertificateFileName && (
                  <span className="text-xs font-medium text-foreground dark:text-white">
                    {form.naacCertificateFileName}
                  </span>
                )}
              </div>
            </RegistrationField>
          </div>
        </div>
      )}

      {activeAuthority === "NBA" && (
        <AuthorityProgrammeList
          prefix="nba"
          title="NBA Programme-Level Accreditation Entries"
          subtitle={activeAuthorityMeta.badge}
          buttonLabel="Add NBA Programme"
          itemLabel="NBA Programme"
          certLabel="Certificate Number"
          programmes={form.nbaProgrammes}
          onChange={(next) => setField("nbaProgrammes", next)}
          showError={showError}
        />
      )}

      {activeAuthority === "UGC" && (
        <div className="space-y-5">
          <div className="space-y-4 rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10 dark:bg-slate-950/40">
            <div>
              <RegistrationGroupLabel dotClass="bg-violet-500">
                UGC Regulatory Recognition Details
              </RegistrationGroupLabel>
              <p className="mt-1 text-[11px] text-muted-foreground">
                UGC recognition confirms statutory university/college recognition and is tracked separately from NAAC/NBA quality accreditation.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="UGC Recognition Status">
                <SearchableCombobox
                  options={UGC_RECOGNITION_STATUS_OPTIONS}
                  value={form.ugcRecognitionStatus}
                  onChange={(v) => setField("ugcRecognitionStatus", v)}
                  placeholder="Search UGC status..."
                  searchPlaceholder="Search Section 2(f), 12(B), Deemed..."
                  allowManualEntry
                  manualEntryPlaceholder="Enter custom UGC status..."
                  className={cn(regInputCls, "w-full justify-between font-normal")}
                />
              </RegistrationField>

              <RegistrationField label="UGC Recognition Reference / F.No." htmlFor="u-ugc-ref">
                <Input
                  id="u-ugc-ref"
                  className={regInputCls}
                  placeholder="e.g. F.8-12/2021(CPP-I/C)"
                  value={form.ugcRecognitionReference}
                  onChange={(e) => setField("ugcRecognitionReference", e.target.value)}
                />
              </RegistrationField>

              <RegistrationField label="UGC Approval / Notification Date" htmlFor="u-ugc-date">
                <Input
                  id="u-ugc-date"
                  type="date"
                  className={regInputCls}
                  value={form.ugcApprovalDate || ""}
                  onChange={(e) => setField("ugcApprovalDate", e.target.value)}
                />
              </RegistrationField>

              <RegistrationField label="State Government Approval (Optional)" htmlFor="u-state-app">
                <Input
                  id="u-state-app"
                  className={regInputCls}
                  placeholder="e.g. G.O.Ms.No. 42 Higher Education Dept"
                  value={form.stateGovtApproval}
                  onChange={(e) => setField("stateGovtApproval", e.target.value)}
                />
              </RegistrationField>

              <RegistrationField label="UGC Recognition Letter Upload" className="md:col-span-2">
                <input
                  ref={ugcInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                  onChange={(e) =>
                    handleSingleFileUpload(
                      e,
                      "ugc",
                      "ugcCertificateFileId",
                      "ugcCertificateFileName",
                      "UGC Recognition Proof"
                    )
                  }
                />
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => ugcInputRef.current?.click()}
                    className="gap-1.5 rounded-xl text-xs cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {form.ugcCertificateFileName ? "Replace UGC Proof" : "Upload UGC Recognition Proof"}
                  </Button>
                  {form.ugcCertificateFileName && (
                    <span className="text-xs font-medium text-foreground dark:text-white">
                      {form.ugcCertificateFileName}
                    </span>
                  )}
                </div>
              </RegistrationField>
            </div>
          </div>

          <AuthorityProgrammeList
            prefix="ugc"
            title="UGC Approved Programmes & Courses"
            subtitle="Add UGC / UGC-DEB recognized programmes, departments, approved intake & validity."
            buttonLabel="Add UGC Programme"
            itemLabel="UGC Programme"
            certLabel="UGC Gazette / Approval Ref No."
            showIntake
            programmes={form.ugcProgrammes}
            onChange={(next) => setField("ugcProgrammes", next)}
            showError={showError}
          />
        </div>
      )}

      {activeAuthority === "AICTE" && (
        <div className="space-y-5">
          <div className="space-y-4 rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10 dark:bg-slate-950/40">
            <div>
              <RegistrationGroupLabel dotClass="bg-violet-500">
                AICTE Statutory Approval Details
              </RegistrationGroupLabel>
              <p className="mt-1 text-[11px] text-muted-foreground">
                AICTE approval covers statutory technical/management programme approvals (EOA) and is distinct from quality accreditation.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <RegistrationField label="AICTE Approval Status">
                <SearchableCombobox
                  options={AICTE_APPROVAL_STATUS_OPTIONS}
                  value={form.aicteApprovalStatus}
                  onChange={(v) => setField("aicteApprovalStatus", v)}
                  placeholder="Search AICTE approval status..."
                  searchPlaceholder="Search EOA status..."
                  allowManualEntry
                  manualEntryPlaceholder="Enter custom AICTE status..."
                  className={cn(regInputCls, "w-full justify-between font-normal")}
                />
              </RegistrationField>

              <RegistrationField label="AICTE Approval Number / Permanent ID" htmlFor="u-aicte-num">
                <Input
                  id="u-aicte-num"
                  className={regInputCls}
                  placeholder="e.g. 1-9318456201"
                  value={form.aicteApprovalNumber}
                  onChange={(e) => setField("aicteApprovalNumber", e.target.value)}
                />
              </RegistrationField>

              <RegistrationField label="EOA Academic Year / Cycle" htmlFor="u-aicte-year">
                <Input
                  id="u-aicte-year"
                  className={regInputCls}
                  placeholder="e.g. 2025-26"
                  value={form.aicteEoaYear || ""}
                  onChange={(e) => setField("aicteEoaYear", e.target.value)}
                />
              </RegistrationField>

              <RegistrationField label="EOA Valid Until" htmlFor="u-aicte-valid">
                <Input
                  id="u-aicte-valid"
                  type="date"
                  className={regInputCls}
                  value={form.aicteValidTill || ""}
                  onChange={(e) => setField("aicteValidTill", e.target.value)}
                />
              </RegistrationField>

              <RegistrationField label="Other Statutory Approval (PCI / BCI / COA / INC)" htmlFor="u-other-stat" className="md:col-span-2">
                <Input
                  id="u-other-stat"
                  className={regInputCls}
                  placeholder="e.g. PCI Approval No. / Council of Architecture"
                  value={form.otherStatutoryApproval}
                  onChange={(e) => setField("otherStatutoryApproval", e.target.value)}
                />
              </RegistrationField>

              <RegistrationField label="AICTE EOA / Approval Letter Upload" className="md:col-span-2">
                <input
                  ref={aicteInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                  onChange={(e) =>
                    handleSingleFileUpload(
                      e,
                      "aicte",
                      "aicteCertificateFileId",
                      "aicteCertificateFileName",
                      "AICTE Approval Letter"
                    )
                  }
                />
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => aicteInputRef.current?.click()}
                    className="gap-1.5 rounded-xl text-xs cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {form.aicteCertificateFileName ? "Replace AICTE Letter" : "Upload AICTE Approval Letter"}
                  </Button>
                  {form.aicteCertificateFileName && (
                    <span className="text-xs font-medium text-foreground dark:text-white">
                      {form.aicteCertificateFileName}
                    </span>
                  )}
                </div>
              </RegistrationField>
            </div>
          </div>

          <AuthorityProgrammeList
            prefix="aicte"
            title="AICTE Approved Programmes & Intake (EOA)"
            subtitle="Add AICTE-approved Engineering, MBA, MCA, Pharmacy, or Diploma programmes with sanctioned intake."
            buttonLabel="Add AICTE Programme"
            itemLabel="AICTE Programme"
            certLabel="AICTE Course / EOA Ref No."
            showIntake
            programmes={form.aicteProgrammes}
            onChange={(next) => setField("aicteProgrammes", next)}
            showError={showError}
          />
        </div>
      )}

      {activeAuthority === "OTHER" && (
        <div className="space-y-3 rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10 dark:bg-slate-950/40">
          <div className="flex items-center justify-between">
            <div>
              <RegistrationGroupLabel dotClass="bg-violet-500">
                Other Recognized Accreditation / Statutory Agencies (ABET, NIRF, ISO, etc.)
              </RegistrationGroupLabel>
              <p className="mt-1 text-[11px] text-muted-foreground">{activeAuthorityMeta.badge}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addOtherAccreditation}
              className="gap-1.5 rounded-xl text-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Agency
            </Button>
          </div>
          {form.otherAccreditations.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Click &ldquo;Add Agency&rdquo; to enter details for ABET, NIRF, ISO 21001, PCI, BCI, or another recognized council.
            </p>
          )}
          {form.otherAccreditations.map((oa) => (
            <div key={oa.id} className="grid grid-cols-1 gap-3 rounded-xl border border-border/70 p-3 sm:grid-cols-3">
              <RegistrationField label="Agency Name">
                <Input
                  className={regInputCls}
                  placeholder="e.g. ABET / ICAR / ISO 21001"
                  value={oa.agencyName}
                  onChange={(e) =>
                    setField(
                      "otherAccreditations",
                      form.otherAccreditations.map((x) => (x.id === oa.id ? { ...x, agencyName: e.target.value } : x))
                    )
                  }
                />
              </RegistrationField>
              <RegistrationField label="Grade / Rank Band">
                <Input
                  className={regInputCls}
                  value={oa.gradeOrRank}
                  onChange={(e) =>
                    setField(
                      "otherAccreditations",
                      form.otherAccreditations.map((x) => (x.id === oa.id ? { ...x, gradeOrRank: e.target.value } : x))
                    )
                  }
                />
              </RegistrationField>
              <div className="flex items-end gap-2">
                <RegistrationField label="Valid Until" className="flex-1">
                  <Input
                    type="date"
                    className={regInputCls}
                    value={oa.validUntil}
                    onChange={(e) =>
                      setField(
                        "otherAccreditations",
                        form.otherAccreditations.map((x) => (x.id === oa.id ? { ...x, validUntil: e.target.value } : x))
                      )
                    }
                  />
                </RegistrationField>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setField(
                      "otherAccreditations",
                      form.otherAccreditations.filter((x) => x.id !== oa.id)
                    )
                  }
                  className="h-10 text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Verification Metadata & Reference URL */}
      <div className="space-y-4 border-t border-border/60 pt-5 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <RegistrationGroupLabel dotClass="bg-violet-500">
            Accreditation Verification Reference
          </RegistrationGroupLabel>
          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
            Verification Status: {form.accreditationVerificationStatus}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <RegistrationField
            label="Official Verification URL"
            error={showError("officialVerificationUrl")}
            htmlFor="u-verify-url"
          >
            <Input
              id="u-verify-url"
              type="url"
              className={regInputCls}
              placeholder="https://naac.gov.in/... or UGC/AICTE portal link"
              value={form.officialVerificationUrl}
              onChange={(e) => setField("officialVerificationUrl", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField label="Verification Remarks / Context (Optional)" htmlFor="u-verify-rem">
            <Input
              id="u-verify-rem"
              className={regInputCls}
              placeholder="Any SSR/IIQA, EOA, or renewal reference notes"
              value={form.accreditationVerificationRemarks}
              onChange={(e) => setField("accreditationVerificationRemarks", e.target.value)}
            />
          </RegistrationField>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 4. ACADEMIC DETAILS (Preserved + Degree Levels, Dept/Course Mgmt, Extended Metrics)
// ============================================================
function MultiTagSearchField({
  label,
  options,
  selected,
  onChange,
  placeholder,
  searchPlaceholder,
  manualPlaceholder,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  searchPlaceholder: string;
  manualPlaceholder: string;
}) {
  const addTag = (val: string) => {
    const clean = val.trim();
    if (!clean) return;
    if (selected.some((s) => s.toLowerCase() === clean.toLowerCase())) return;
    onChange([...selected, clean]);
  };
  const removeTag = (val: string) => {
    onChange(selected.filter((s) => s !== val));
  };
  const mergedOptions = Array.from(new Set([...options, ...selected]));

  return (
    <RegistrationField label={label}>
      <div className="space-y-2">
        <SearchableCombobox
          options={mergedOptions}
          value=""
          selectedValues={selected}
          keepOpenOnSelect
          onChange={(val) => {
            if (selected.some((s) => s.toLowerCase() === val.toLowerCase())) {
              onChange(selected.filter((s) => s.toLowerCase() !== val.toLowerCase()));
            } else {
              addTag(val);
            }
          }}
          placeholder={placeholder}
          searchPlaceholder={searchPlaceholder}
          allowManualEntry
          manualEntryPlaceholder={manualPlaceholder}
          showSearchIcon
          className={cn(regInputCls, "font-normal")}
        />
        {selected.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {selected.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full border border-violet-500/35 bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-medium text-violet-700 dark:text-violet-300"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  aria-label={`Remove ${tag}`}
                  className="rounded-full p-0.5 hover:bg-violet-500/20 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </RegistrationField>
  );
}

export function UniversityAcademicsSection({
  form,
  setField,
  showError,
}: {
  form: UniversityFormState;
  setField: SetFieldFn;
  showError: FieldErrorFn;
}) {
  const allKnownDegreeLevels = Array.from(
    new Set([...DEGREE_LEVELS, ...form.offeredDegreeLevels])
  );

  const toggleDegreeLevel = (lvl: string) => {
    const exists = form.offeredDegreeLevels.includes(lvl);
    setField(
      "offeredDegreeLevels",
      exists ? form.offeredDegreeLevels.filter((x) => x !== lvl) : [...form.offeredDegreeLevels, lvl]
    );
  };

  const getLevelDetail = (lvl: string): DegreeLevelOfferingDetail =>
    form.degreeLevelOfferings?.[lvl] ?? {
      programmes: [],
      totalIntake: "",
      duration: "",
      eligibility: "",
    };

  const updateLevelDetail = (lvl: string, patch: Partial<DegreeLevelOfferingDetail>) => {
    const current = getLevelDetail(lvl);
    setField("degreeLevelOfferings", {
      ...(form.degreeLevelOfferings ?? {}),
      [lvl]: { ...current, ...patch },
    });
  };

  const addDepartment = () => {
    const d: DepartmentAcademicEntry = {
      id: `dept-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      departmentName: "",
      departmentCode: "",
      headOfDepartment: "",
      studentCount: "",
      facultyCount: "",
      availableProgrammes: "",
      annualIntakeCapacity: "",
    };
    setField("departmentEntries", [...form.departmentEntries, d]);
  };

  const updateDepartment = (id: string, patch: Partial<DepartmentAcademicEntry>) => {
    setField(
      "departmentEntries",
      form.departmentEntries.map((d) => (d.id === id ? { ...d, ...patch } : d))
    );
  };

  const defaultDurationForLevel = (lvl: string) => {
    if (lvl === "Postgraduate" || lvl === "Diploma") return "2 Years";
    if (lvl === "Doctoral") return "3 Years";
    if (lvl === "Certificate Programmes" || lvl === "Postdoctoral") return "1 Year";
    if (lvl === "Integrated / Dual Degree") return "5 Years";
    return "4 Years";
  };

  const addCourse = (presetLevel?: string) => {
    const chosenLevel = presetLevel || form.offeredDegreeLevels[0] || "Undergraduate";
    const c: CourseAcademicEntry = {
      id: `crs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      courseName: "",
      courseCode: "",
      degreeLevel: chosenLevel,
      courseDuration: defaultDurationForLevel(chosenLevel),
      approvedIntake: "",
      currentEnrolment: "",
      programmeMode: "Full-time",
      accreditationStatus: "Approved",
    };
    setField("courseEntries", [...form.courseEntries, c]);
  };

  const updateCourse = (id: string, patch: Partial<CourseAcademicEntry>) => {
    setField(
      "courseEntries",
      form.courseEntries.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  const totalStudents =
    Number(form.ugStudents || 0) +
    Number(form.pgStudents || 0) +
    Number(form.diplomaStudents || 0) +
    Number(form.phdStudents || 0);
  const autoRatio =
    Number(form.facultyCount || 0) > 0 && totalStudents > 0
      ? `${Math.round((totalStudents / Number(form.facultyCount)) * 10) / 10} : 1`
      : "";
  const effectiveRatio = form.studentFacultyRatioOverride?.trim() || autoRatio;

  const yearOptions = Array.from(
    new Set([...ACADEMIC_YEARS, ...(form.academicYear ? [form.academicYear] : [])])
  );
  const calendarOptions = Array.from(
    new Set([...ACADEMIC_CALENDARS, ...(form.academicCalendar ? [form.academicCalendar] : [])])
  );
  const ratioSelectOptions = Array.from(
    new Set([
      ...STUDENT_FACULTY_RATIO_OPTIONS,
      ...(form.studentFacultyRatioOverride?.trim() ? [form.studentFacultyRatioOverride.trim()] : []),
    ])
  );

  const selectedRecruiters = parseCsv(form.topRecruitingCompanies);
  const eligibleNum = Number(form.eligibleStudents || 0);
  const placedNum = Number(form.placedStudents || 0);
  const computedPlacementPct =
    form.placementRate.trim() !== ""
      ? `${form.placementRate}%`
      : eligibleNum > 0 && placedNum >= 0
      ? `${Math.min(100, Math.round((placedNum / eligibleNum) * 1000) / 10)}%`
      : "";

  const downstreamSug = getUniversityDownstreamSuggestions(form.primaryIndustry, form.industryDomain);
  const existingDepts = parseCsv(form.departments);
  const missingSugDepts = downstreamSug.departments.filter(
    (d) => !existingDepts.some((ex) => ex.toLowerCase() === d.toLowerCase())
  );

  const handleApplyIndustryAcademicSuggestions = () => {
    const nextDepts = Array.from(new Set([...existingDepts, ...downstreamSug.departments]));
    setField("departments", nextDepts.join(", "));
    const nextLevels = Array.from(
      new Set([
        ...form.offeredDegreeLevels,
        ...(downstreamSug.programmes.some((p) => p.startsWith("M.") || p === "MBA / PGDM") ? ["Postgraduate"] : []),
      ])
    );
    setField("offeredDegreeLevels", nextLevels);
    toast.success("Added suggested departments & programme focus from your Industry Hierarchy.");
  };

  return (
    <div className="space-y-6">
      {(form.industryDomain || form.primaryIndustry) && missingSugDepts.length > 0 && (
        <div className="flex flex-col gap-2.5 rounded-xl border border-violet-500/30 bg-violet-500/[0.04] px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:bg-violet-950/15">
          <div className="space-y-0.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground dark:text-white">
              <Sparkles className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
              Industry Hierarchy Suggestions ({[form.primaryIndustry, form.industryDomain].filter(Boolean).join(" · ")})
            </p>
            <p className="text-[11px] text-muted-foreground">
              Suggested departments &amp; programmes: <strong className="text-foreground dark:text-slate-200">{missingSugDepts.join(", ")}</strong> ({downstreamSug.programmes.join(", ")})
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleApplyIndustryAcademicSuggestions}
            className="h-7 shrink-0 self-start rounded-full border-violet-500/40 px-3 text-xs font-medium text-violet-700 hover:bg-violet-500/10 sm:self-center dark:text-violet-300 cursor-pointer"
          >
            <Plus className="mr-1 h-3 w-3" /> Apply Suggestions
          </Button>
        </div>
      )}
      {/* Academic Overview + Degree Levels */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-3 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_280px]">
          <RegistrationField
            label="Departments"
            required
            error={showError("departments")}
            htmlFor="u-depts"
          >
            <Input
              id="u-depts"
              className={regInputCls}
              placeholder="e.g. Computer Science, Electronics, Mechanical, MBA"
              value={form.departments}
              onChange={(e) => setField("departments", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField label="Quick Add Department">
            <SearchableCombobox
              options={COMMON_DEPARTMENTS}
              value=""
              onChange={(dept) => {
                const list = parseCsv(form.departments);
                if (!list.some((x) => x.toLowerCase() === dept.toLowerCase())) {
                  setField("departments", [...list, dept].join(", "));
                }
              }}
              placeholder="Search department..."
              searchPlaceholder="Search CSE, Mechanical, MBA..."
              allowManualEntry
              manualEntryPlaceholder="Enter department name..."
              showSearchIcon
            />
          </RegistrationField>
        </div>

        <RegistrationField label="Academic Year" htmlFor="u-ayear">
          <SearchableCombobox
            options={yearOptions}
            value={form.academicYear}
            onChange={(v) => setField("academicYear", v)}
            placeholder="Select academic year..."
            searchPlaceholder="Search year (e.g. 2026-27)..."
            allowManualEntry
            manualEntryPlaceholder="e.g. 2030-31"
            showSearchIcon
          />
        </RegistrationField>

        <RegistrationField label="Academic Calendar" htmlFor="u-acal">
          <SearchableCombobox
            options={calendarOptions}
            value={form.academicCalendar}
            onChange={(v) => setField("academicCalendar", v)}
            placeholder="Select calendar..."
            searchPlaceholder="Search Semester, CBCS, NEP..."
            allowManualEntry
            manualEntryPlaceholder="Enter calendar system..."
            showSearchIcon
          />
        </RegistrationField>

        <RegistrationField label="Student-to-Faculty Ratio (Optional)">
          <div className="flex items-center gap-1.5">
            <div className="min-w-0 flex-1">
              <SearchableCombobox
                options={ratioSelectOptions}
                value={effectiveRatio}
                onChange={(v) =>
                  setField("studentFacultyRatioOverride", v === "Auto-calculate from counts" ? "" : v)
                }
                placeholder={autoRatio ? `Auto (${autoRatio})` : "Optional (Auto / Select)..."}
                searchPlaceholder="Search ratio (e.g. 15 : 1)..."
                allowManualEntry
                manualEntryPlaceholder="e.g. 16 : 1"
                showSearchIcon
              />
            </div>
            {form.studentFacultyRatioOverride?.trim() && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setField("studentFacultyRatioOverride", "")}
                title="Reset ratio to auto/optional"
                className="h-10 shrink-0 px-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </RegistrationField>
      </div>

      <div className="space-y-3">
        <div className="space-y-3 rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10 dark:bg-slate-950/40">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:items-end">
            <RegistrationField label="Degree Levels Offered">
              <SearchableCombobox
                options={allKnownDegreeLevels}
                value=""
                selectedValues={form.offeredDegreeLevels}
                keepOpenOnSelect
                onChange={toggleDegreeLevel}
                placeholder="Select degree level(s) (Undergraduate, Postgraduate, Diploma...)"
                searchPlaceholder="Search degree level..."
                allowManualEntry
                manualEntryPlaceholder="e.g. Executive Education"
                showSearchIcon
                className={cn(regInputCls, "w-full justify-between font-normal")}
              />
            </RegistrationField>
          </div>

          {form.offeredDegreeLevels.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-border/50 pt-3 dark:border-white/10">
              <span className="text-[11px] font-semibold text-muted-foreground">
                Selected Degree Levels:
              </span>
              {form.offeredDegreeLevels.map((lvl) => (
                <span
                  key={lvl}
                  className="inline-flex items-center gap-1 rounded-full border border-violet-500/40 bg-violet-500/15 px-2.5 py-1 text-xs font-semibold text-violet-700 dark:text-violet-300"
                >
                  {lvl}
                  <button
                    type="button"
                    aria-label={`Remove ${lvl}`}
                    onClick={() => toggleDegreeLevel(lvl)}
                    className="ml-0.5 rounded-full p-0.5 text-violet-700 hover:bg-violet-500/20 hover:text-rose-600 dark:text-violet-300 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {form.offeredDegreeLevels.length > 0 && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {form.offeredDegreeLevels.map((lvl) => {
              const detail = getLevelDetail(lvl);
              const baseProgrammes =
                DEGREE_PROGRAMMES_BY_LEVEL[lvl] ?? COMMON_ACCREDITATION_PROGRAMMES;
              return (
                <div
                  key={lvl}
                  className="space-y-3 rounded-2xl border border-violet-500/25 bg-violet-500/[0.03] p-4 dark:border-violet-500/20"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs font-bold text-violet-700 dark:text-violet-300">
                        {lvl}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {detail.programmes.length} selected
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addCourse(lvl)}
                      className="h-7 gap-1 rounded-lg border-violet-500/40 px-2.5 text-[11px] font-semibold text-violet-700 hover:bg-violet-500/10 dark:text-violet-300 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" /> Add {lvl} Course
                    </Button>
                  </div>

                  <MultiTagSearchField
                    label={`Programmes under ${lvl}`}
                    options={baseProgrammes}
                    selected={detail.programmes}
                    onChange={(next) => updateLevelDetail(lvl, { programmes: next })}
                    placeholder={`Select ${lvl} programmes...`}
                    searchPlaceholder={`Search ${lvl} programmes...`}
                    manualPlaceholder={`Add custom ${lvl} programme...`}
                  />

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <RegistrationField label="Level Intake (Optional)">
                      <Input
                        type="number"
                        min={0}
                        className={regInputCls}
                        placeholder="e.g. 480"
                        value={detail.totalIntake}
                        onChange={(e) => updateLevelDetail(lvl, { totalIntake: e.target.value })}
                      />
                    </RegistrationField>
                    <RegistrationField label="Typical Duration (Optional)">
                      <Input
                        className={regInputCls}
                        placeholder="e.g. 3 Years"
                        value={detail.duration}
                        onChange={(e) => updateLevelDetail(lvl, { duration: e.target.value })}
                      />
                    </RegistrationField>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Student Information */}
      <div className="space-y-3 border-t border-border/60 pt-5 dark:border-white/10">
        <RegistrationGroupLabel dotClass="bg-violet-500">Student Information</RegistrationGroupLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <RegistrationField label="UG students" htmlFor="u-ug" error={showError("ugStudents")}>
            <Input
              id="u-ug"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 2400"
              value={form.ugStudents}
              onChange={(e) => setField("ugStudents", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField label="PG students" htmlFor="u-pg" error={showError("pgStudents")}>
            <Input
              id="u-pg"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 600"
              value={form.pgStudents}
              onChange={(e) => setField("pgStudents", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField label="Diploma students" htmlFor="u-dip" error={showError("diplomaStudents")}>
            <Input
              id="u-dip"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 300"
              value={form.diplomaStudents}
              onChange={(e) => setField("diplomaStudents", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField label="PhD Student Count" htmlFor="u-phd" error={showError("phdStudents")}>
            <Input
              id="u-phd"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 85"
              value={form.phdStudents}
              onChange={(e) => setField("phdStudents", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField label="Final-Year Student Count" error={showError("finalYearStudents")} htmlFor="u-fy">
            <Input
              id="u-fy"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 720"
              value={form.finalYearStudents}
              onChange={(e) => setField("finalYearStudents", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField
            label="Annual Graduating Student Count"
            error={showError("annualGraduatingStudents")}
            htmlFor="u-grad"
          >
            <Input
              id="u-grad"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 700"
              value={form.annualGraduatingStudents}
              onChange={(e) => setField("annualGraduatingStudents", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField
            label="International Student Count"
            error={showError("internationalStudents")}
            htmlFor="u-intl"
          >
            <Input
              id="u-intl"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 45"
              value={form.internationalStudents}
              onChange={(e) => setField("internationalStudents", e.target.value)}
            />
          </RegistrationField>
        </div>
      </div>

      {/* Faculty Information */}
      <div className="space-y-3 border-t border-border/60 pt-5 dark:border-white/10">
        <RegistrationGroupLabel dotClass="bg-violet-500">Faculty Information</RegistrationGroupLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <RegistrationField label="Faculty count (Total)" htmlFor="u-fac" error={showError("facultyCount")}>
            <Input
              id="u-fac"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 180"
              value={form.facultyCount}
              onChange={(e) => setField("facultyCount", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField label="Permanent Faculty" error={showError("permanentFaculty")} htmlFor="u-fac-perm">
            <Input
              id="u-fac-perm"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 140"
              value={form.permanentFaculty}
              onChange={(e) => setField("permanentFaculty", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField label="Contract Faculty" error={showError("contractFaculty")} htmlFor="u-fac-con">
            <Input
              id="u-fac-con"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 25"
              value={form.contractFaculty}
              onChange={(e) => setField("contractFaculty", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField label="Visiting Faculty" error={showError("visitingFaculty")} htmlFor="u-fac-vis">
            <Input
              id="u-fac-vis"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 15"
              value={form.visitingFaculty}
              onChange={(e) => setField("visitingFaculty", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField label="PhD Qualified Faculty" error={showError("phdQualifiedFaculty")} htmlFor="u-fac-phd">
            <Input
              id="u-fac-phd"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 68"
              value={form.phdQualifiedFaculty}
              onChange={(e) => setField("phdQualifiedFaculty", e.target.value)}
            />
          </RegistrationField>
          <RegistrationField
            label="Industry Experienced Faculty"
            error={showError("industryExperiencedFaculty")}
            htmlFor="u-fac-ind"
          >
            <Input
              id="u-fac-ind"
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 22"
              value={form.industryExperiencedFaculty}
              onChange={(e) => setField("industryExperiencedFaculty", e.target.value)}
            />
          </RegistrationField>
        </div>
      </div>

      {/* Department Management (Add Department) */}
      <div className="space-y-3 border-t border-border/60 pt-5 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <RegistrationGroupLabel dotClass="bg-violet-500">Department Management (Repeatable)</RegistrationGroupLabel>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addDepartment}
            className="gap-1.5 rounded-xl border-violet-500/40 text-violet-700 hover:bg-violet-500/10 dark:text-violet-300 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Department
          </Button>
        </div>

        {form.departmentEntries.map((d, idx) => (
          <div key={d.id} className="space-y-3 rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Department #{idx + 1}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setField(
                    "departmentEntries",
                    form.departmentEntries.filter((x) => x.id !== d.id)
                  )
                }
                className="h-7 gap-1 px-2 text-xs text-rose-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <RegistrationField label="Department Name" required error={showError(`dept-${d.id}-departmentName`)}>
                <SearchableCombobox
                  options={COMMON_DEPARTMENTS}
                  value={d.departmentName}
                  onChange={(val) => updateDepartment(d.id, { departmentName: val })}
                  placeholder="Search or enter department..."
                  searchPlaceholder="Search Computer Science, MBA..."
                  allowManualEntry
                  manualEntryPlaceholder="Enter department name..."
                />
              </RegistrationField>
              <RegistrationField label="Department Code">
                <Input
                  className={regInputCls}
                  placeholder="e.g. CSE-01"
                  value={d.departmentCode}
                  onChange={(e) => updateDepartment(d.id, { departmentCode: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Head of Department">
                <Input
                  className={regInputCls}
                  placeholder="e.g. Dr. K. Rao"
                  value={d.headOfDepartment}
                  onChange={(e) => updateDepartment(d.id, { headOfDepartment: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Number of Students" error={showError(`dept-${d.id}-studentCount`)}>
                <Input
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 420"
                  value={d.studentCount}
                  onChange={(e) => updateDepartment(d.id, { studentCount: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Number of Faculty" error={showError(`dept-${d.id}-facultyCount`)}>
                <Input
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 24"
                  value={d.facultyCount}
                  onChange={(e) => updateDepartment(d.id, { facultyCount: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Annual Intake Capacity" error={showError(`dept-${d.id}-annualIntakeCapacity`)}>
                <Input
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 120"
                  value={d.annualIntakeCapacity}
                  onChange={(e) => updateDepartment(d.id, { annualIntakeCapacity: e.target.value })}
                />
              </RegistrationField>
              <div className="sm:col-span-2 lg:col-span-3">
                <MultiTagSearchField
                  label="Available Programmes"
                  options={COMMON_ACCREDITATION_PROGRAMMES}
                  selected={parseCsv(d.availableProgrammes)}
                  onChange={(next) => updateDepartment(d.id, { availableProgrammes: next.join(", ") })}
                  placeholder="Search & add department programmes..."
                  searchPlaceholder="Search B.Tech, M.Tech, MBA..."
                  manualPlaceholder="Enter programme name..."
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Course Management (Add Course) */}
      <div className="space-y-3 border-t border-border/60 pt-5 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <RegistrationGroupLabel dotClass="bg-violet-500">Course &amp; Programme Management</RegistrationGroupLabel>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addCourse()}
            className="gap-1.5 rounded-xl border-violet-500/40 text-violet-700 hover:bg-violet-500/10 dark:text-violet-300 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Course
          </Button>
        </div>

        {form.courseEntries.map((crs, idx) => (
          <div key={crs.id} className="space-y-3 rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Course #{idx + 1}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setField(
                    "courseEntries",
                    form.courseEntries.filter((x) => x.id !== crs.id)
                  )
                }
                className="h-7 gap-1 px-2 text-xs text-rose-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <RegistrationField label="Course Name" required error={showError(`course-${crs.id}-courseName`)}>
                <SearchableCombobox
                  options={DEGREE_PROGRAMMES_BY_LEVEL[crs.degreeLevel] ?? COMMON_ACCREDITATION_PROGRAMMES}
                  value={crs.courseName}
                  onChange={(v) => updateCourse(crs.id, { courseName: v })}
                  placeholder="Search or enter course..."
                  searchPlaceholder="Search course name..."
                  allowManualEntry
                  manualEntryPlaceholder="e.g. B.Tech Artificial Intelligence"
                />
              </RegistrationField>
              <RegistrationField label="Course Code">
                <Input
                  className={regInputCls}
                  placeholder="e.g. BT-AI-101"
                  value={crs.courseCode}
                  onChange={(e) => updateCourse(crs.id, { courseCode: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Degree Level">
                <SearchableCombobox
                  options={allKnownDegreeLevels}
                  value={crs.degreeLevel}
                  onChange={(v) => updateCourse(crs.id, { degreeLevel: v })}
                  placeholder="Select degree level..."
                  searchPlaceholder="Search degree level..."
                  allowManualEntry
                  manualEntryPlaceholder="Enter degree level..."
                />
              </RegistrationField>
              <RegistrationField label="Course Duration">
                <SearchableCombobox
                  options={COURSE_DURATION_OPTIONS}
                  value={crs.courseDuration}
                  onChange={(v) => updateCourse(crs.id, { courseDuration: v })}
                  placeholder="Select duration..."
                  searchPlaceholder="Search duration..."
                  allowManualEntry
                  manualEntryPlaceholder="e.g. 4 Years / 8 Semesters"
                />
              </RegistrationField>
              <RegistrationField label="Approved Intake" error={showError(`course-${crs.id}-approvedIntake`)}>
                <Input
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 120"
                  value={crs.approvedIntake}
                  onChange={(e) => updateCourse(crs.id, { approvedIntake: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Current Enrolment" error={showError(`course-${crs.id}-currentEnrolment`)}>
                <Input
                  type="number"
                  min={0}
                  className={regInputCls}
                  placeholder="e.g. 112"
                  value={crs.currentEnrolment}
                  onChange={(e) => updateCourse(crs.id, { currentEnrolment: e.target.value })}
                />
              </RegistrationField>
              <RegistrationField label="Programme Mode">
                <SearchableCombobox
                  options={PROGRAMME_MODES}
                  value={crs.programmeMode}
                  onChange={(v) => updateCourse(crs.id, { programmeMode: v as CourseAcademicEntry["programmeMode"] })}
                  placeholder="Select mode..."
                  searchPlaceholder="Search Full-time, Online..."
                />
              </RegistrationField>
              <RegistrationField label="Accreditation Status">
                <SearchableCombobox
                  options={COURSE_ACCREDITATION_STATUS_OPTIONS}
                  value={crs.accreditationStatus}
                  onChange={(v) =>
                    updateCourse(crs.id, { accreditationStatus: v as CourseAcademicEntry["accreditationStatus"] })
                  }
                  placeholder="Select status..."
                  searchPlaceholder="Search NBA, NAAC, Approved..."
                />
              </RegistrationField>
            </div>
          </div>
        ))}
      </div>

      {/* Placement & Research Overview */}
      <div className="space-y-5 border-t border-border/60 pt-5 dark:border-white/10">
        {/* Card 1: Placements & Career Outcomes */}
        <div className="space-y-4 rounded-2xl border border-border bg-background/60 p-4 sm:p-5 dark:border-white/10">
          <div className="flex flex-col gap-3 border-b border-border/60 pb-3 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400">
                <Briefcase className="h-4 w-4" />
              </span>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-foreground dark:text-white">
                  Placements &amp; Career Outcomes
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Track placement conversion, compensation packages, recruiters &amp; hiring sectors.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {computedPlacementPct && (
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  {placedNum > 0 && eligibleNum > 0
                    ? `${placedNum}/${eligibleNum} placed (${computedPlacementPct})`
                    : `Placement: ${computedPlacementPct}`}
                </span>
              )}
              <div className="w-40">
                <SearchableCombobox
                  options={yearOptions}
                  value={form.placementSeasonYear || form.academicYear || ""}
                  onChange={(v) => setField("placementSeasonYear", v)}
                  placeholder="Placement cycle..."
                  searchPlaceholder="Search year..."
                  allowManualEntry
                  manualEntryPlaceholder="e.g. 2025-26"
                  showSearchIcon
                  className={cn(regInputCls, "font-normal")}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <RegistrationField label="Placement rate (%)" htmlFor="u-prate" error={showError("placementRate")}>
              <Input
                id="u-prate"
                type="number"
                min={0}
                max={100}
                className={regInputCls}
                placeholder="e.g. 78"
                value={form.placementRate}
                onChange={(e) => setField("placementRate", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Eligible Students" error={showError("eligibleStudents")} htmlFor="u-pelig">
              <Input
                id="u-pelig"
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 600"
                value={form.eligibleStudents}
                onChange={(e) => setField("eligibleStudents", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Placed Students" error={showError("placedStudents")} htmlFor="u-pplaced">
              <Input
                id="u-pplaced"
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 468"
                value={form.placedStudents}
                onChange={(e) => setField("placedStudents", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField
              label="Internship Participation (%)"
              error={showError("internshipParticipationPct")}
              htmlFor="u-pintern"
            >
              <Input
                id="u-pintern"
                type="number"
                min={0}
                max={100}
                className={regInputCls}
                placeholder="e.g. 65"
                value={form.internshipParticipationPct}
                onChange={(e) => setField("internshipParticipationPct", e.target.value)}
              />
            </RegistrationField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <RegistrationField label="Highest Package (INR LPA)" error={showError("highestPackageLpa")} htmlFor="u-phigh">
              <Input
                id="u-phigh"
                type="number"
                min={0}
                step="0.1"
                className={regInputCls}
                placeholder="e.g. 24.5"
                value={form.highestPackageLpa}
                onChange={(e) => setField("highestPackageLpa", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Average Package (INR LPA)" error={showError("averagePackageLpa")} htmlFor="u-pavg">
              <Input
                id="u-pavg"
                type="number"
                min={0}
                step="0.1"
                className={regInputCls}
                placeholder="e.g. 6.2"
                value={form.averagePackageLpa}
                onChange={(e) => setField("averagePackageLpa", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Median Package (INR LPA)" error={showError("medianPackageLpa")} htmlFor="u-pmed">
              <Input
                id="u-pmed"
                type="number"
                min={0}
                step="0.1"
                className={regInputCls}
                placeholder="e.g. 5.4"
                value={form.medianPackageLpa}
                onChange={(e) => setField("medianPackageLpa", e.target.value)}
              />
            </RegistrationField>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <MultiTagSearchField
              label="Top Recruiting Companies"
              options={TOP_RECRUITER_SUGGESTIONS}
              selected={selectedRecruiters}
              onChange={(next) => setField("topRecruitingCompanies", next.join(", "))}
              placeholder="Search recruiting companies (TCS, Amazon...)..."
              searchPlaceholder="Type to search or add company..."
              manualPlaceholder="Enter company name..."
            />
            <MultiTagSearchField
              label="Primary Hiring Sectors (Optional)"
              options={PLACEMENT_SECTORS}
              selected={form.placementFocusSectors ?? []}
              onChange={(next) => setField("placementFocusSectors", next)}
              placeholder="Search hiring sectors (IT, Core Engg, BFSI...)..."
              searchPlaceholder="Type to search or add sector..."
              manualPlaceholder="Enter industry sector..."
            />
            <MultiTagSearchField
              label="Common Roles &amp; Profiles Offered"
              options={COMMON_PLACED_ROLE_OPTIONS}
              selected={form.commonPlacedRoles ?? []}
              onChange={(next) => setField("commonPlacedRoles", next)}
              placeholder="Search placed roles (GET, SDE, Analyst...)..."
              searchPlaceholder="Type to search or add job role..."
              manualPlaceholder="Enter job role..."
            />
            <MultiTagSearchField
              label="Career Outcomes &amp; Placement Support"
              options={CAREER_SUPPORT_PROGRAM_OPTIONS}
              selected={form.careerSupportPrograms ?? []}
              onChange={(next) => setField("careerSupportPrograms", next)}
              placeholder="Search career support (PPO, Bootcamps, Drives...)..."
              searchPlaceholder="Type to search or add support track..."
              manualPlaceholder="Enter support program..."
            />
          </div>
        </div>

        {/* Card 2: Research, Patents & Innovation Overview */}
        <div className="space-y-4 rounded-2xl border border-border bg-background/60 p-4 sm:p-5 dark:border-white/10">
          <div className="flex flex-col gap-3 border-b border-border/60 pb-3 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400">
                <FlaskConical className="h-4 w-4" />
              </span>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-foreground dark:text-white">
                  Research, Patents &amp; Innovation Overview
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Scholar output, patents, funded R&amp;D centres, journal indexing &amp; focus domains.
                </p>
              </div>
            </div>
            <div className="w-full sm:w-72">
              <SearchableCombobox
                options={INNOVATION_CENTRE_STATUS_OPTIONS}
                value={form.innovationCentresStatus || ""}
                onChange={(v) => setField("innovationCentresStatus", v)}
                placeholder="R&D / Innovation cell status..."
                searchPlaceholder="Search R&D, TBI, IIC status..."
                allowManualEntry
                manualEntryPlaceholder="Describe innovation centre setup..."
                showSearchIcon
                className={cn(regInputCls, "font-normal")}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <RegistrationField label="Research Scholars" error={showError("researchScholarsCount")}>
              <Input
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 42"
                value={form.researchScholarsCount}
                onChange={(e) => setField("researchScholarsCount", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Research Publications" error={showError("researchPublicationsCount")}>
              <Input
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 185"
                value={form.researchPublicationsCount}
                onChange={(e) => setField("researchPublicationsCount", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Patents Filed" error={showError("patentsFiledCount")}>
              <Input
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 24"
                value={form.patentsFiledCount}
                onChange={(e) => setField("patentsFiledCount", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Patents Granted" error={showError("patentsGrantedCount")}>
              <Input
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 11"
                value={form.patentsGrantedCount}
                onChange={(e) => setField("patentsGrantedCount", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Industry Collaborations" error={showError("industryCollaborationsCount")}>
              <Input
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 16"
                value={form.industryCollaborationsCount}
                onChange={(e) => setField("industryCollaborationsCount", e.target.value)}
              />
            </RegistrationField>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <MultiTagSearchField
              label="Publication Indexing &amp; Databases"
              options={RESEARCH_INDEXING_BODIES}
              selected={form.researchIndexingBodies ?? []}
              onChange={(next) => setField("researchIndexingBodies", next)}
              placeholder="Search indexing (e.g. Scopus, IEEE, UGC CARE)..."
              searchPlaceholder="Search Scopus, SCI, IEEE..."
              manualPlaceholder="Enter journal / index name..."
            />
            <MultiTagSearchField
              label="Key Research Focus Domains"
              options={RESEARCH_FOCUS_AREAS}
              selected={form.researchFocusAreas ?? []}
              onChange={(next) => setField("researchFocusAreas", next)}
              placeholder="Search research domain (e.g. AI, EV, Biotech)..."
              searchPlaceholder="Search AI, Robotics, Sustainability..."
              manualPlaceholder="Enter research domain..."
            />
          </div>
        </div>
      </div>

      {/* Preserved Cells & Collaborations */}
      <div className="space-y-3 border-t border-border/60 pt-5 dark:border-white/10">
        <RegistrationGroupLabel dotClass="bg-violet-500">Cells &amp; collaborations</RegistrationGroupLabel>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <RegistrationCheckTile
            accent="violet"
            checked={form.hasTrainingCell}
            onCheckedChange={(v) => setField("hasTrainingCell", v)}
          >
            Dedicated training cell
          </RegistrationCheckTile>
          <RegistrationCheckTile
            accent="violet"
            checked={form.hasPlacementCell}
            onCheckedChange={(v) => setField("hasPlacementCell", v)}
          >
            Dedicated placement cell
          </RegistrationCheckTile>
        </div>
        <RegistrationField label="Existing industry collaborations (optional)" htmlFor="u-collab">
          <Textarea
            id="u-collab"
            className="rounded-xl"
            rows={3}
            placeholder="MoUs with companies, prior training partners, internship programs…"
            value={form.existingCollaborations}
            onChange={(e) => setField("existingCollaborations", e.target.value)}
          />
        </RegistrationField>
      </div>
    </div>
  );
}
