"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Plus, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  UNIVERSITY_PRIMARY_INDUSTRIES,
  getInstitutionCategoriesForType,
  getSuggestedAcademicIndustryProfile,
  getUnivDomainsForSubSector,
  getUnivSpecializationsForDomain,
  getUnivSubSectorsForIndustry,
} from "@/lib/university-industry-options";
import {
  INSTITUTION_TYPES,
  type UniversityFormState,
  type UniversitySectionNavId,
} from "@/lib/university-registration";
import { SearchableCombobox } from "../education/searchable-combobox";
import {
  regInputCls,
  RegistrationChip,
  RegistrationField,
} from "../registration-shared";

interface UniversityIndustrySectionProps {
  form: UniversityFormState;
  setField: <K extends keyof UniversityFormState>(key: K, value: UniversityFormState[K]) => void;
  onChangePrimaryIndustry: (val: string) => void;
  onChangeSubSector: (val: string) => void;
  onChangeDomain: (val: string) => void;
  onToggleSpecialization: (val: string) => void;
  onApplySuggestedProfile: () => void;
  showError: (field: string) => string | null;
  onNavigateSection?: (navId: UniversitySectionNavId) => void;
}

/**
 * University Industry Hierarchy section:
 * Primary Industry -> Industry Sub-sector -> Institution Category -> Domain -> Multi-select Specialization,
 * paired with a non-destructive Suggested Academic Industry Profile panel.
 */
export function UniversityIndustrySection({
  form,
  setField,
  onChangePrimaryIndustry,
  onChangeSubSector,
  onChangeDomain,
  onToggleSpecialization,
  onApplySuggestedProfile,
  showError,
  onNavigateSection,
}: UniversityIndustrySectionProps) {
  const [specFilter, setSpecFilter] = useState("");
  const [customSpecInput, setCustomSpecInput] = useState("");

  const suggested = useMemo(() => getSuggestedAcademicIndustryProfile(form), [form]);
  const institutionTypeLabel =
    INSTITUTION_TYPES.find((t) => t.value === form.institutionType)?.label ?? form.institutionType;

  const subSectorOptions = useMemo(
    () => (form.primaryIndustry ? getUnivSubSectorsForIndustry(form.primaryIndustry) : []),
    [form.primaryIndustry]
  );
  const categoryOptions = useMemo(
    () => getInstitutionCategoriesForType(form.institutionType),
    [form.institutionType]
  );
  const domainOptions = useMemo(
    () => (form.industrySubSector ? getUnivDomainsForSubSector(form.industrySubSector) : []),
    [form.industrySubSector]
  );
  const baseSpecializations = useMemo(
    () => (form.industryDomain ? getUnivSpecializationsForDomain(form.industryDomain) : []),
    [form.industryDomain]
  );

  // Merge custom handwritten specializations alongside preset domain choices right before "Other".
  const mergedSpecializations = useMemo(() => {
    const customAdded = form.industrySpecializations.filter(
      (s) => !baseSpecializations.some((b) => b.toLowerCase() === s.toLowerCase())
    );
    const withoutOther = baseSpecializations.filter((s) => s !== "Other");
    return baseSpecializations.includes("Other")
      ? [...withoutOther, ...customAdded, "Other"]
      : [...baseSpecializations, ...customAdded];
  }, [baseSpecializations, form.industrySpecializations]);

  const filteredSpecializations = useMemo(() => {
    const q = specFilter.trim().toLowerCase();
    if (!q) return mergedSpecializations;
    return mergedSpecializations.filter((s) => s.toLowerCase().includes(q));
  }, [mergedSpecializations, specFilter]);

  const handleAddCustomSpecialization = () => {
    const trimmed = customSpecInput.trim();
    if (!trimmed) return;
    const existing = mergedSpecializations.find((s) => s.toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      if (!form.industrySpecializations.includes(existing)) {
        onToggleSpecialization(existing);
      }
    } else {
      onToggleSpecialization(trimmed);
    }
    setCustomSpecInput("");
    if (specFilter.trim()) setSpecFilter("");
  };

  return (
    <div className="space-y-6">
      {/* Suggested Academic Industry Profile Panel */}
      <div className="space-y-3 rounded-2xl border border-violet-500/30 bg-violet-500/[0.04] p-4 sm:p-5 dark:bg-violet-950/15">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <p className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground dark:text-white">
              <Sparkles className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
              Suggested Academic Industry Profile
            </p>
            <p className="text-xs text-muted-foreground">
              Derived from your Institution Type{form.departments ? ", Departments" : ""}{form.researchFocusAreas?.length ? " and Research areas" : ""}. Review or apply with one click — edits remain fully customizable.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onApplySuggestedProfile}
            className="shrink-0 self-start rounded-full border-violet-500/50 bg-background/90 px-3.5 text-xs font-medium text-violet-700 hover:bg-violet-500/10 sm:self-center dark:text-violet-300 cursor-pointer"
          >
            Apply Suggested Options
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-2 rounded-xl border border-violet-500/20 bg-background/70 p-3 text-xs sm:grid-cols-2 lg:grid-cols-5 dark:bg-slate-950/40">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Primary Industry</p>
            <p className="font-semibold text-foreground dark:text-slate-100">{suggested.primaryIndustry}</p>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Sub-sector</p>
            <p className="font-semibold text-foreground dark:text-slate-100">{suggested.subSector}</p>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Institution Category</p>
            <p className="font-semibold text-foreground dark:text-slate-100">{suggested.institutionCategory}</p>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Domain</p>
            <p className="font-semibold text-foreground dark:text-slate-100">{suggested.domain}</p>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Specializations</p>
            <p className="font-semibold text-foreground dark:text-slate-100">{suggested.specializations.join(", ")}</p>
          </div>
        </div>
      </div>

      {/* Mandatory 5-Level Classification Card */}
      <div className="space-y-5 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/35">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3 dark:border-white/10">
          <div>
            <h3 className="text-sm font-semibold text-foreground dark:text-white">Academic Industry Classification</h3>
            <p className="text-xs text-muted-foreground">
              Primary Industry → Industry Sub-sector → Institution Category → Domain → Specialization
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
            All 5 Required
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <RegistrationField label="1. Primary Industry" required error={showError("primaryIndustry")} htmlFor="u-primary-ind">
            <SearchableCombobox
              options={UNIVERSITY_PRIMARY_INDUSTRIES}
              value={form.primaryIndustry}
              onChange={onChangePrimaryIndustry}
              placeholder="Select primary industry"
              searchPlaceholder="Search primary industry..."
              showSearchIcon
            />
          </RegistrationField>

          <RegistrationField
            label="2. Industry Sub-sector"
            required
            error={showError("industrySubSector")}
            hint={!form.primaryIndustry ? "Select a Primary Industry first" : undefined}
            htmlFor="u-sub-sector"
          >
            <SearchableCombobox
              options={subSectorOptions}
              value={form.industrySubSector}
              onChange={onChangeSubSector}
              placeholder={form.primaryIndustry ? "Select industry sub-sector" : "Select Primary Industry first"}
              searchPlaceholder="Search sub-sector..."
              emptyText="Select a Primary Industry first."
              disabled={!form.primaryIndustry}
              showSearchIcon
            />
          </RegistrationField>

          <RegistrationField
            label="3. Institution Category"
            required
            error={showError("institutionCategory")}
            hint={institutionTypeLabel ? `Filtered for Institution Type: ${institutionTypeLabel}` : "Select category matching your institution type"}
            htmlFor="u-inst-category"
          >
            <SearchableCombobox
              options={categoryOptions}
              value={form.institutionCategory}
              onChange={(v) => setField("institutionCategory", v)}
              placeholder="Select institution category"
              searchPlaceholder="Search institution category..."
              showSearchIcon
            />
          </RegistrationField>

          <RegistrationField
            label="4. Domain"
            required
            error={showError("industryDomain")}
            hint={!form.industrySubSector ? "Select an Industry Sub-sector first" : undefined}
            htmlFor="u-ind-domain"
          >
            <SearchableCombobox
              options={domainOptions}
              value={form.industryDomain}
              onChange={onChangeDomain}
              placeholder={form.industrySubSector ? "Select primary domain" : "Select Sub-sector first"}
              searchPlaceholder="Search domain..."
              emptyText="Select an Industry Sub-sector first."
              disabled={!form.industrySubSector}
              showSearchIcon
            />
          </RegistrationField>
        </div>

        {/* 5. Multi-select Specializations */}
        <RegistrationField label="5. Specialization (select at least one)" required error={showError("industrySpecializations")}>
          {!form.industryDomain ? (
            <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-3 text-xs text-muted-foreground dark:border-white/10">
              Select a Domain in step 4 above to view matching specializations.
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-border/70 bg-background/70 p-3.5 dark:border-white/10 dark:bg-slate-950/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative min-w-[200px] flex-1 max-w-xs">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={specFilter}
                    onChange={(e) => setSpecFilter(e.target.value)}
                    placeholder={`Filter ${form.industryDomain} specializations...`}
                    className="h-8 w-full rounded-lg border border-border/70 bg-background pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-violet-500 focus:outline-none dark:border-white/10 dark:bg-slate-900"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 font-medium",
                      form.industrySpecializations.length > 0
                        ? "bg-violet-500/15 text-violet-700 dark:text-violet-300"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {form.industrySpecializations.length} selected
                  </span>
                  {form.industrySpecializations.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setField("industrySpecializations", []);
                        setField("customIndustrySpecialization", "");
                      }}
                      className="text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {filteredSpecializations.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {filteredSpecializations.map((spec) => (
                    <RegistrationChip
                      key={spec}
                      label={spec}
                      accent="violet"
                      selected={form.industrySpecializations.includes(spec)}
                      onToggle={() => onToggleSpecialization(spec)}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No specializations match &ldquo;{specFilter}&rdquo;.</p>
              )}

              <div className="flex items-center gap-2 border-t border-border/50 pt-2.5 dark:border-white/10">
                <Input
                  value={customSpecInput}
                  onChange={(e) => setCustomSpecInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAddCustomSpecialization();
                    }
                  }}
                  placeholder={`Add custom ${form.industryDomain} specialization...`}
                  className="h-8 flex-1 rounded-lg bg-background text-xs dark:border-white/10 dark:bg-slate-900"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddCustomSpecialization}
                  disabled={!customSpecInput.trim()}
                  className="h-8 shrink-0 rounded-lg border-violet-500/40 px-3 text-xs font-medium text-violet-700 hover:bg-violet-500/10 dark:text-violet-300 cursor-pointer"
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  Add
                </Button>
              </div>

              {form.industrySpecializations.includes("Other") && (
                <RegistrationField
                  label="Specify Other Specialization"
                  required
                  error={showError("customIndustrySpecialization")}
                  htmlFor="u-custom-spec"
                  className="pt-1"
                >
                  <Input
                    id="u-custom-spec"
                    className={regInputCls}
                    placeholder="Enter your custom academic specialization"
                    value={form.customIndustrySpecialization}
                    onChange={(e) => setField("customIndustrySpecialization", e.target.value)}
                  />
                </RegistrationField>
              )}
            </div>
          )}
        </RegistrationField>
      </div>

      {/* Connected Registration Sections Note */}
      {onNavigateSection && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 px-4 py-3 text-xs text-muted-foreground dark:border-white/10 dark:bg-slate-950/30">
          <span>
            Connected with Institution Details{institutionTypeLabel ? ` (${institutionTypeLabel})` : ""}, Academic Details &amp; Partnership Objectives.
          </span>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigateSection("university-academics")}
              className="inline-flex items-center gap-1 font-medium text-violet-700 hover:underline dark:text-violet-300 cursor-pointer"
            >
              View programme suggestions in Academics <ArrowRight className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection("university-objectives")}
              className="inline-flex items-center gap-1 font-medium text-violet-700 hover:underline dark:text-violet-300 cursor-pointer"
            >
              View objective suggestions <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
