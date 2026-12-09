"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  CANDIDATES_IMPACTED_OPTIONS,
  DOMAIN_EXPERIENCE_YEARS_OPTIONS,
  EXPERIENCE_AREAS,
  EXPERIENCE_CATEGORY_GROUPS,
  EXPERIENCE_LEVEL_OPTIONS,
  OTHER_EXPERIENCE_CATEGORY,
  type DomainExperienceEntry,
  type ExperienceLevel,
  type PartnerFormState,
} from "@/lib/partner-registration";
import type { IndustryCrossPageSuggestions } from "@/lib/partner-industry-options";
import { SearchableCombobox } from "../education/searchable-combobox";
import { IndustrySuggestionBanner } from "./partner-helpers";
import type { PartnerArrayFieldKey } from "./partner-model-fields";
import {
  regInputCls,
  RegistrationCheckTile,
  RegistrationField,
  RegistrationGroupLabel,
} from "../registration-shared";

interface PartnerExperienceStepProps {
  form: PartnerFormState;
  industrySuggestions: IndustryCrossPageSuggestions;
  setField: <K extends keyof PartnerFormState>(key: K, value: PartnerFormState[K]) => void;
  toggleArrayField: (key: PartnerArrayFieldKey, value: string) => void;
  showError: (field: string) => string | null;
  isRecruiter?: boolean;
}

export function PartnerExperienceStep({
  form,
  industrySuggestions,
  setField,
  toggleArrayField,
  showError,
  isRecruiter = false,
}: PartnerExperienceStepProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeGroupId, setActiveGroupId] = useState<string>("all");

  const pendingSuggestions = industrySuggestions.experienceAreas.filter(
    (area) => !form.experienceAreas.includes(area)
  );

  // Preserve any custom/legacy saved entries that do not belong to the predefined list
  const customSavedAreas = useMemo(
    () =>
      form.experienceAreas.filter(
        (area) => area !== OTHER_EXPERIENCE_CATEGORY && !EXPERIENCE_AREAS.includes(area)
      ),
    [form.experienceAreas]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleGroups = useMemo(() => {
    return EXPERIENCE_CATEGORY_GROUPS.filter(
      (group) => activeGroupId === "all" || group.id === activeGroupId
    )
      .map((group) => {
        const groupMatches = group.label.toLowerCase().includes(normalizedQuery);
        const filteredCategories = !normalizedQuery || groupMatches
          ? group.categories
          : group.categories.filter((cat) => cat.toLowerCase().includes(normalizedQuery));
        return {
          ...group,
          filteredCategories,
        };
      })
      .filter((group) => group.filteredCategories.length > 0);
  }, [activeGroupId, normalizedQuery]);

  const showOtherCard =
    activeGroupId === "all" ||
    activeGroupId === "other" ||
    (normalizedQuery.length > 0 && "other custom specify".includes(normalizedQuery));

  const visibleCustomSaved = useMemo(() => {
    if (activeGroupId !== "all" && activeGroupId !== "other") return [];
    if (!normalizedQuery) return customSavedAreas;
    return customSavedAreas.filter((area) => area.toLowerCase().includes(normalizedQuery));
  }, [activeGroupId, customSavedAreas, normalizedQuery]);

  const totalVisibleCategories =
    visibleGroups.reduce((sum, g) => sum + g.filteredCategories.length, 0) +
    visibleCustomSaved.length +
    (showOtherCard && (!normalizedQuery || "other custom specify".includes(normalizedQuery)) ? 1 : 0);

  const updateDomainDetail = (area: string, patch: Partial<DomainExperienceEntry>) => {
    const current = form.domainExperienceDetails?.[area] ?? { years: "", level: "" };
    setField("domainExperienceDetails", {
      ...form.domainExperienceDetails,
      [area]: { ...current, ...patch },
    });
  };

  const handleClearSelections = () => {
    setField("experienceAreas", []);
    setField("customExperienceArea", "");
  };

  const configuredCount = form.experienceAreas.filter((area) => {
    const entry = form.domainExperienceDetails?.[area];
    return Boolean(entry && (entry.years.trim() || entry.level));
  }).length;

  const renderTileLabel = (area: string) => {
    const entry = form.domainExperienceDetails?.[area];
    const yrs = entry?.years?.trim();
    const lvl = entry?.level;
    const summaryParts = [yrs ? `${yrs}y` : "", lvl || ""].filter(Boolean);
    return (
      <span className="flex flex-wrap items-center justify-between gap-1.5">
        <span>{area === OTHER_EXPERIENCE_CATEGORY ? "Other (Specify)" : area}</span>
        {summaryParts.length > 0 && (
          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium text-cyan-700 dark:text-cyan-300">
            {summaryParts.join(" · ")}
          </span>
        )}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {pendingSuggestions.length > 0 && (
        <IndustrySuggestionBanner
          contextLabel="Experience"
          suggestions={pendingSuggestions}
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

      {/* Searchable & Categorized Experience Categories */}
      <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/35">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <RegistrationGroupLabel>
            {isRecruiter
              ? `Industry & Recruitment Experience Categories ${!form.isNewEntrant ? "*" : "(Optional for New Entrants)"}`
              : `Areas of Experience ${!form.isNewEntrant ? "*" : "(Optional for New Entrants)"}`}
          </RegistrationGroupLabel>

          <div className="flex items-center gap-2 text-xs">
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 font-semibold",
                form.experienceAreas.length > 0
                  ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300"
                  : "bg-muted text-muted-foreground dark:bg-white/5 dark:text-slate-400"
              )}
            >
              {form.experienceAreas.length} selected
            </span>
            {form.experienceAreas.length > 0 && (
              <button
                type="button"
                onClick={handleClearSelections}
                className="text-[11px] font-medium text-muted-foreground hover:text-foreground dark:hover:text-white cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Search & Group Filter Toolbar */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-slate-400" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search experience categories (e.g. Healthcare, FinTech, Data Science, Executive Search)..."
              aria-label="Search experience categories"
              className={cn(regInputCls, "pl-9 pr-9")}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear experience search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter experience categories by group">
            <button
              type="button"
              role="tab"
              aria-selected={activeGroupId === "all"}
              onClick={() => setActiveGroupId("all")}
              className={cn(
                "rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                activeGroupId === "all"
                  ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300"
                  : "border-border bg-background/70 text-muted-foreground hover:border-cyan-500/40 hover:text-foreground dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-300"
              )}
            >
              All ({EXPERIENCE_AREAS.length})
            </button>
            {EXPERIENCE_CATEGORY_GROUPS.map((group) => {
              const selectedInGroup = group.categories.filter((c) =>
                form.experienceAreas.includes(c)
              ).length;
              const isActive = activeGroupId === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveGroupId(group.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                    isActive
                      ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300"
                      : "border-border bg-background/70 text-muted-foreground hover:border-cyan-500/40 hover:text-foreground dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-300"
                  )}
                >
                  <span>{group.label}</span>
                  {selectedInGroup > 0 && (
                    <span className="rounded-full bg-cyan-500/20 px-1.5 py-0.2 text-[10px] font-bold text-cyan-700 dark:text-cyan-200">
                      {selectedInGroup}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Categorized Checkbox-Card Grid */}
        {totalVisibleCategories > 0 ? (
          <div className="space-y-5 pt-1">
            {visibleGroups.map((group) => (
              <div key={group.id} className="space-y-2.5">
                <h4 className="text-xs font-semibold text-foreground dark:text-slate-200">
                  {group.label}
                </h4>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {group.filteredCategories.map((area) => (
                    <RegistrationCheckTile
                      key={area}
                      checked={form.experienceAreas.includes(area)}
                      onCheckedChange={() => toggleArrayField("experienceAreas", area)}
                    >
                      {renderTileLabel(area)}
                    </RegistrationCheckTile>
                  ))}
                </div>
              </div>
            ))}

            {(visibleCustomSaved.length > 0 ||
              (showOtherCard && (!normalizedQuery || "other custom specify".includes(normalizedQuery)))) && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-foreground dark:text-slate-200">
                  Other / Custom Categories
                </h4>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleCustomSaved.map((area) => (
                    <RegistrationCheckTile
                      key={area}
                      checked={form.experienceAreas.includes(area)}
                      onCheckedChange={() => toggleArrayField("experienceAreas", area)}
                    >
                      {renderTileLabel(area)}
                    </RegistrationCheckTile>
                  ))}
                  {showOtherCard && (!normalizedQuery || "other custom specify".includes(normalizedQuery)) && (
                    <RegistrationCheckTile
                      checked={form.experienceAreas.includes(OTHER_EXPERIENCE_CATEGORY)}
                      onCheckedChange={() => toggleArrayField("experienceAreas", OTHER_EXPERIENCE_CATEGORY)}
                    >
                      {renderTileLabel(OTHER_EXPERIENCE_CATEGORY)}
                    </RegistrationCheckTile>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border/80 bg-background/50 p-6 text-center dark:border-white/10 dark:bg-slate-950/40">
            <p className="text-xs text-muted-foreground dark:text-slate-400">
              No experience categories matched &ldquo;{searchQuery}&rdquo;.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveGroupId("all");
                }}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!form.experienceAreas.includes(OTHER_EXPERIENCE_CATEGORY)) {
                    toggleArrayField("experienceAreas", OTHER_EXPERIENCE_CATEGORY);
                  }
                  if (!form.customExperienceArea.trim() && searchQuery.trim()) {
                    setField("customExperienceArea", searchQuery.trim());
                  }
                  setSearchQuery("");
                  setActiveGroupId("all");
                }}
                className="rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-700 hover:bg-cyan-500/25 dark:text-cyan-300 cursor-pointer"
              >
                Select &ldquo;Other&rdquo; and use &ldquo;{searchQuery.trim()}&rdquo;
              </button>
            </div>
          </div>
        )}

        {/* Custom "Other" Text Field */}
        {form.experienceAreas.includes(OTHER_EXPERIENCE_CATEGORY) && (
          <RegistrationField
            label="Specify Other Experience Category"
            required
            error={showError("customExperienceArea")}
            htmlFor="p-custom-exp-area"
          >
            <Input
              id="p-custom-exp-area"
              className={regInputCls}
              placeholder={form.model === "RECRUITMENT" ? "Enter Custom experience category" : "e.g. Aerospace & Defense Recruitment, Maritime Staffing, ESG Advisory"}
              value={form.customExperienceArea}
              onChange={(e) => setField("customExperienceArea", e.target.value)}
            />
          </RegistrationField>
        )}

        {showError("experienceAreas") && (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            {showError("experienceAreas")}
          </p>
        )}
      </div>

      {/* Years of Experience & Experience Level per Selected Domain */}
      {form.experienceAreas.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/35">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <RegistrationGroupLabel>
              Selected Domains — Years &amp; Experience Level
            </RegistrationGroupLabel>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
              {configuredCount}/{form.experienceAreas.length} configured
            </span>
          </div>

          <div className="space-y-3">
            {form.experienceAreas.map((area) => {
              const entry = form.domainExperienceDetails?.[area] ?? { years: "", level: "" };
              const displayLabel =
                area === OTHER_EXPERIENCE_CATEGORY && form.customExperienceArea.trim()
                  ? `Other — ${form.customExperienceArea.trim()}`
                  : area;
              const yearsError = showError(`domainYears-${area}`);

              return (
                <div
                  key={area}
                  className="space-y-3 rounded-xl border border-border/70 bg-background/80 p-3.5 dark:border-white/10 dark:bg-slate-950/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-semibold text-foreground dark:text-white">
                      {displayLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleArrayField("experienceAreas", area)}
                      aria-label={`Remove ${area}`}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-start">
                    <div className="space-y-1.5 md:col-span-4">
                      <Label
                        htmlFor={`exp-years-${area}`}
                        className="text-[11px] font-semibold text-muted-foreground dark:text-slate-300"
                      >
                        Years of Experience
                      </Label>
                      <div className="relative">
                        <Input
                          id={`exp-years-${area}`}
                          type="number"
                          min={0}
                          max={60}
                          step="0.5"
                          placeholder={form.model === "RECRUITMENT" ? "Enter Years" : "e.g. 4"}
                          value={entry.years}
                          onChange={(e) => updateDomainDetail(area, { years: e.target.value })}
                          className={cn(regInputCls, "h-9 pr-11 text-xs sm:text-sm")}
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-muted-foreground dark:text-slate-400">
                          yrs
                        </span>
                      </div>
                      {yearsError && (
                        <p role="alert" className="text-[11px] text-rose-600 dark:text-rose-400">
                          {yearsError}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5 md:col-span-8">
                      <Label className="text-[11px] font-semibold text-muted-foreground dark:text-slate-300">
                        Experience Level
                      </Label>
                      <div
                        className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
                        role="group"
                        aria-label={`Experience level for ${displayLabel}`}
                      >
                        {EXPERIENCE_LEVEL_OPTIONS.map((opt) => {
                          const selected = entry.level === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              aria-pressed={selected}
                              title={opt.description}
                              onClick={() =>
                                updateDomainDetail(area, {
                                  level: selected ? "" : opt.value,
                                })
                              }
                              className={cn(
                                "flex flex-col items-start rounded-lg border px-2.5 py-1.5 text-left transition-colors cursor-pointer",
                                selected
                                  ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-700 dark:text-cyan-200"
                                  : "border-border bg-background/70 text-muted-foreground hover:border-cyan-500/40 hover:text-foreground dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-white/20"
                              )}
                            >
                              <span className="text-xs font-semibold leading-tight">{opt.label}</span>
                              <span className="text-[10px] opacity-75 leading-tight">
                                {opt.description.split(" · ")[0]}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Overall Tenure, Level & Historical Scale */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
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
        <RegistrationField label="Overall Experience Level (optional)">
          <SearchableCombobox
            options={EXPERIENCE_LEVEL_OPTIONS.map((opt) => ({
              value: opt.value,
              label: `${opt.label} (${opt.description})`,
            }))}
            value={form.overallExperienceLevel}
            onChange={(v) => setField("overallExperienceLevel", v as ExperienceLevel | "")}
            placeholder="Select overall level"
            searchPlaceholder="Search level..."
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

      {/* Previous Franchise / Centre Experience */}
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
                    "rounded-full border px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer",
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
            <RegistrationField
              label="Previous franchise / partner brand"
              required
              error={showError("previousBrandReference")}
              htmlFor="p-prev-brand"
            >
              <Input
                id="p-prev-brand"
                className={regInputCls}
                placeholder={form.model === "RECRUITMENT" ? "Enter Previous franchise / partner brand" : "e.g. NIIT / Aptech / AWS Partner"}
                value={form.previousBrandReference}
                onChange={(e) => setField("previousBrandReference", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Years operated (optional)" htmlFor="p-prev-yrs">
              <Input
                id="p-prev-yrs"
                className={regInputCls}
                placeholder={form.model === "RECRUITMENT" ? "Enter Years operated" : "e.g. 2020–2024 (4 years)"}
                value={form.previousFranchiseYears}
                onChange={(e) => setField("previousFranchiseYears", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="City / location (optional)" htmlFor="p-prev-city">
              <Input
                id="p-prev-city"
                className={regInputCls}
                placeholder={form.model === "RECRUITMENT" ? "Enter City / location" : "e.g. Chennai"}
                value={form.previousFranchiseCity}
                onChange={(e) => setField("previousFranchiseCity", e.target.value)}
              />
            </RegistrationField>
          </div>
        )}
      </div>

      {/* Narrative Track Record */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <RegistrationField label="Key Milestones (optional)" htmlFor="p-achievements">
          <Textarea
            id="p-achievements"
            rows={3}
            className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
            placeholder={form.model === "RECRUITMENT" ? "Enter Key Milestones" : "Highlight key placement metrics, scale milestones or cohorts delivered..."}
            value={form.notableAchievements}
            onChange={(e) => setField("notableAchievements", e.target.value)}
          />
        </RegistrationField>
        <RegistrationField label="Awards & Recognition (optional)" htmlFor="p-awards">
          <Textarea
            id="p-awards"
            rows={3}
            className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
            placeholder={form.model === "RECRUITMENT" ? "Enter Awards & Recognition" : "Share industry awards, partner excellence honors or accreditations..."}
            value={form.awardsRecognition}
            onChange={(e) => setField("awardsRecognition", e.target.value)}
          />
        </RegistrationField>
        <RegistrationField label="Notable Clients (optional)" htmlFor="p-clients">
          <Textarea
            id="p-clients"
            rows={3}
            className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
            placeholder={form.model === "RECRUITMENT" ? "Enter Notable Clients" : "List marquee enterprise, university or institutional clients..."}
            value={form.notableClients}
            onChange={(e) => setField("notableClients", e.target.value)}
          />
        </RegistrationField>
        <RegistrationField label="Previous Partnerships (optional)" htmlFor="p-prev-partnerships">
          <Textarea
            id="p-prev-partnerships"
            rows={3}
            className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
            placeholder={form.model === "RECRUITMENT" ? "Enter Previous Partnerships" : "Describe prior EdTech, OEM, NSDC or corporate alliances..."}
            value={form.previousPartnerships}
            onChange={(e) => setField("previousPartnerships", e.target.value)}
          />
        </RegistrationField>
      </div>
    </div>
  );
}
