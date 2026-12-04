"use client";

import { ArrowUpRight, CheckCircle2, FileCheck2, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AI_COMPLIANCE_STANDARDS, AI_DEPLOYMENT_PREFERENCES, AI_FOCUS_AREAS, AI_READINESS,
  ANNUAL_PLACEMENT_OPTIONS, ATS_PLATFORM_OPTIONS, CENTRE_AMENITIES, CENTRE_BATCH_MODES,
  CENTRE_READINESS_OPTIONS, EMPLOYER_NETWORK_SIZE_OPTIONS, HIRING_DOMAINS, HIRING_SENIORITY_LEVELS,
  OWNERSHIP_OPTIONS, PARTNER_MODEL_OPTIONS, RECRUITER_TEAM_OPTIONS,
  SERVICE_CAPACITY_OPTIONS, SERVICE_CATEGORIES, SERVICE_CLIENT_COVERAGE_OPTIONS,
  SERVICE_DELIVERY_MODELS, SERVICE_SLA_WINDOWS, SOURCING_CHANNELS,
  TECH_CLOUD_INFRA_OPTIONS, TECH_PARTNER_TIERS, TECH_SUPPORT_MODEL_OPTIONS,
  TECHNOLOGY_OEMS, TECHNOLOGY_STACKS, TIME_TO_FILL_OPTIONS,
  getRequiredDocsForModel,
  type PartnerFormState,
} from "@/lib/partner-registration";
import { getIndustryCrossPageSuggestions } from "@/lib/partner-industry-options";
import { SearchableCombobox } from "../education/searchable-combobox";
import { IndustrySuggestionBanner } from "./partner-helpers";
import {
  parseCsvList, regInputCls, RegistrationCheckTile, RegistrationChip,
  RegistrationField, RegistrationGroupLabel,
} from "../registration-shared";

export type PartnerArrayFieldKey =
  | "industryVerticals"
  | "targetMarketCategories"
  | "additionalTargetCities"
  | "languagesSupported"
  | "experienceAreas"
  | "centreAmenities"
  | "centreBatchModes"
  | "techCloudInfra"
  | "aiComplianceStandards"
  | "hiringDomains"
  | "sourcingChannels"
  | "hiringSeniorityLevels"
  | "specializations"
  | "associatedTechnologies"
  | "targetCustomerSegments"
  | "documents";

interface PartnerModelFieldsProps {
  form: PartnerFormState;
  variant: "inline-required" | "full";
  setField: <K extends keyof PartnerFormState>(key: K, value: PartnerFormState[K]) => void;
  toggleArrayField: (key: PartnerArrayFieldKey, value: string) => void;
  toggleCsvTargetMarket: (value: string) => void;
  showError: (field: string) => string | null;
  onOpenFullSection?: () => void;
}

/**
 * Shared model-specific field renderer used both inline beneath Partnership Track (on Basic Info)
 * and in the full Centre / Model Details step so both stay 100% in sync with zero duplicated JSX.
 */
export function PartnerModelFields({
  form,
  variant,
  setField,
  toggleArrayField,
  toggleCsvTargetMarket,
  showError,
  onOpenFullSection,
}: PartnerModelFieldsProps) {
  const isFull = variant === "full";
  const modelMeta = PARTNER_MODEL_OPTIONS.find((m) => m.value === form.model);
  const requiredDocs = getRequiredDocsForModel(form.model);
  const selectedCsvTags = parseCsvList(form.targetMarket);
  const showCustomOther =
    (form.model === "SERVICE" || form.model === "TECHNOLOGY") && selectedCsvTags.includes("Other");
  const industrySug = getIndustryCrossPageSuggestions(
    form.primaryIndustry,
    form.businessServiceCategory,
    form.industryDomain
  );
  const pendingModelSuggestions =
    form.model === "SERVICE"
      ? industrySug.serviceCategories.filter((x) => !selectedCsvTags.includes(x))
      : form.model === "AI"
        ? industrySug.aiFocusAreas.filter((x) => !selectedCsvTags.includes(x))
        : form.model === "RECRUITMENT"
          ? industrySug.hiringDomains.filter((x) => !form.hiringDomains.includes(x))
          : [];

  const handleApplyIndustryModelSuggestions = () => {
    if (form.model === "RECRUITMENT") {
      setField("hiringDomains", Array.from(new Set([...form.hiringDomains, ...industrySug.hiringDomains])));
    } else if (form.model === "SERVICE" || form.model === "AI") {
      const additions = form.model === "SERVICE" ? industrySug.serviceCategories : industrySug.aiFocusAreas;
      setField("targetMarket", Array.from(new Set([...selectedCsvTags, ...additions])).join(", "));
    }
  };

  const fieldsBody = (
    <>
      {form.model === "CENTRE" && (
        <div className="space-y-4">
          {isFull && (
            <Alert className="rounded-xl border-amber-500/30 bg-amber-500/5">
              <Info className="h-4 w-4 text-amber-500" />
              <AlertTitle className="text-sm font-medium text-foreground dark:text-slate-100">Infrastructure note</AlertTitle>
              <AlertDescription className="text-xs text-muted-foreground dark:text-slate-400">
                Infrastructure requirements are configurable by JOBSONN. Final checklist is shared during onboarding; an inspection is mandatory before centre launch.
              </AlertDescription>
            </Alert>
          )}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <RegistrationField label="Centre name" required error={showError("centreName")} htmlFor={`p-cname-${variant}`}>
              <Input
                id={`p-cname-${variant}`}
                className={regInputCls}
                placeholder="e.g. JOBSONN Learning Centre — Anna Nagar"
                value={form.centreName}
                onChange={(e) => setField("centreName", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Ownership type" required error={showError("centreOwnership")} htmlFor={`p-cown-${variant}`}>
              <SearchableCombobox
                options={OWNERSHIP_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                value={form.centreOwnership}
                onChange={(v) => setField("centreOwnership", v)}
                placeholder="Select ownership type"
                searchPlaceholder="Search ownership..."
                showSearchIcon
              />
            </RegistrationField>
            <RegistrationField label="Centre address" required error={showError("centreAddress")} htmlFor={`p-caddr-${variant}`} className="md:col-span-2">
              <Textarea
                id={`p-caddr-${variant}`}
                rows={isFull ? 3 : 2}
                className="rounded-xl bg-background/70 dark:border-white/10 dark:bg-slate-950/60"
                placeholder="Full address with locality, city and PIN"
                value={form.centreAddress}
                onChange={(e) => setField("centreAddress", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Centre area (sq ft)" error={showError("centreArea")} htmlFor={`p-carea-${variant}`}>
              <Input id={`p-carea-${variant}`} type="number" min={0} className={regInputCls} placeholder="e.g. 1200" value={form.centreArea} onChange={(e) => setField("centreArea", e.target.value)} />
            </RegistrationField>
            <RegistrationField label="Seating capacity" error={showError("centreSeats")} htmlFor={`p-cseats-${variant}`}>
              <Input id={`p-cseats-${variant}`} type="number" min={0} className={regInputCls} placeholder="e.g. 40" value={form.centreSeats} onChange={(e) => setField("centreSeats", e.target.value)} />
            </RegistrationField>
            {isFull && (
              <>
                <RegistrationField label="Facility readiness status (optional)">
                  <SearchableCombobox
                    options={CENTRE_READINESS_OPTIONS}
                    value={form.centreReadiness}
                    onChange={(v) => setField("centreReadiness", v)}
                    placeholder="Select readiness status"
                    searchPlaceholder="Search status..."
                    showSearchIcon
                  />
                </RegistrationField>
                <RegistrationField label="Preferred inspection availability (optional)" htmlFor="p-inspect-date">
                  <Input id="p-inspect-date" type="date" className={regInputCls} value={form.inspectionAvailability} onChange={(e) => setField("inspectionAvailability", e.target.value)} />
                </RegistrationField>
                <RegistrationField label="Classrooms" error={showError("centreClassrooms")} htmlFor="p-cclass">
                  <Input id="p-cclass" type="number" min={0} className={regInputCls} placeholder="e.g. 2" value={form.centreClassrooms} onChange={(e) => setField("centreClassrooms", e.target.value)} />
                </RegistrationField>
                <RegistrationField label="Labs" error={showError("centreLabs")} htmlFor="p-clabs">
                  <Input id="p-clabs" type="number" min={0} className={regInputCls} placeholder="e.g. 1" value={form.centreLabs} onChange={(e) => setField("centreLabs", e.target.value)} />
                </RegistrationField>
              </>
            )}
          </div>
          {isFull && (
            <>
              <div className="space-y-2.5">
                <RegistrationGroupLabel>Centre amenities available</RegistrationGroupLabel>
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
              <div className="space-y-2.5">
                <RegistrationGroupLabel>Planned batch delivery modes</RegistrationGroupLabel>
                <div className="flex flex-wrap gap-2">
                  {CENTRE_BATCH_MODES.map((mode) => (
                    <RegistrationChip
                      key={mode}
                      label={mode}
                      selected={form.centreBatchModes.includes(mode)}
                      onToggle={() => toggleArrayField("centreBatchModes", mode)}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {form.model === "SERVICE" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <RegistrationGroupLabel>Service categories *</RegistrationGroupLabel>
            <div className="flex flex-wrap gap-2">
              {SERVICE_CATEGORIES.map((c) => (
                <RegistrationChip key={c} label={c} selected={selectedCsvTags.includes(c)} onToggle={() => toggleCsvTargetMarket(c)} />
              ))}
            </div>
            {showError("targetMarket") && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{showError("targetMarket")}</p>}
          </div>
          {showCustomOther && (
            <RegistrationField label="Specify other service category (optional)" htmlFor={`p-other-svc-${variant}`}>
              <Input
                id={`p-other-svc-${variant}`}
                className={regInputCls}
                placeholder="e.g. ERP Integration & Compliance QA"
                value={form.customModelOtherNote}
                onChange={(e) => setField("customModelOtherNote", e.target.value)}
              />
            </RegistrationField>
          )}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <RegistrationField label="Monthly delivery capacity" htmlFor={`p-svc-cap-${variant}`}>
              <SearchableCombobox
                options={SERVICE_CAPACITY_OPTIONS}
                value={form.expectedMonthlyRevenue}
                onChange={(v) => setField("expectedMonthlyRevenue", v)}
                placeholder="Select monthly delivery capacity"
                searchPlaceholder="Search capacity..."
                showSearchIcon
              />
            </RegistrationField>
            {isFull && (
              <>
                <RegistrationField label="Primary engagement model (optional)">
                  <SearchableCombobox
                    options={SERVICE_DELIVERY_MODELS}
                    value={form.serviceDeliveryModel}
                    onChange={(v) => setField("serviceDeliveryModel", v)}
                    placeholder="Select engagement model"
                    searchPlaceholder="Search model..."
                    showSearchIcon
                  />
                </RegistrationField>
                <RegistrationField label="SLA & support coverage window (optional)">
                  <SearchableCombobox
                    options={SERVICE_SLA_WINDOWS}
                    value={form.serviceSlaWindow}
                    onChange={(v) => setField("serviceSlaWindow", v)}
                    placeholder="Select support SLA window"
                    searchPlaceholder="Search SLA..."
                    showSearchIcon
                  />
                </RegistrationField>
                <RegistrationField label="Client coverage segment (optional)">
                  <SearchableCombobox
                    options={SERVICE_CLIENT_COVERAGE_OPTIONS}
                    value={form.serviceClientCoverage}
                    onChange={(v) => setField("serviceClientCoverage", v)}
                    placeholder="Select client coverage"
                    searchPlaceholder="Search client coverage..."
                    showSearchIcon
                  />
                </RegistrationField>
              </>
            )}
          </div>
          {isFull && (
            <RegistrationCheckTile checked={form.technicalTeam} onCheckedChange={(v) => setField("technicalTeam", v)}>
              Dedicated technical delivery team available
            </RegistrationCheckTile>
          )}
        </div>
      )}

      {form.model === "TECHNOLOGY" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <RegistrationGroupLabel>OEM partnerships *</RegistrationGroupLabel>
            <div className="flex flex-wrap gap-2">
              {TECHNOLOGY_OEMS.map((o) => (
                <RegistrationChip key={o} label={o} selected={selectedCsvTags.includes(o)} onToggle={() => toggleCsvTargetMarket(o)} />
              ))}
            </div>
            {showError("targetMarket") && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{showError("targetMarket")}</p>}
          </div>
          {showCustomOther && (
            <RegistrationField label="Specify other OEM partner (optional)" htmlFor={`p-other-oem-${variant}`}>
              <Input
                id={`p-other-oem-${variant}`}
                className={regInputCls}
                placeholder="e.g. ServiceNow / Databricks / Palo Alto"
                value={form.customModelOtherNote}
                onChange={(e) => setField("customModelOtherNote", e.target.value)}
              />
            </RegistrationField>
          )}
          <div className="space-y-2">
            <RegistrationGroupLabel>Certifications &amp; stack expertise *</RegistrationGroupLabel>
            <div className="flex flex-wrap gap-2">
              {TECHNOLOGY_STACKS.map((s) => (
                <RegistrationChip key={s} label={s} selected={form.experienceAreas.includes(s)} onToggle={() => toggleArrayField("experienceAreas", s)} />
              ))}
            </div>
            {showError("experienceAreas") && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{showError("experienceAreas")}</p>}
          </div>
          {isFull && (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <RegistrationField label="Current OEM partner tier (optional)">
                  <SearchableCombobox
                    options={TECH_PARTNER_TIERS}
                    value={form.techPartnerTier}
                    onChange={(v) => setField("techPartnerTier", v)}
                    placeholder="Select OEM tier"
                    searchPlaceholder="Search tier..."
                    showSearchIcon
                  />
                </RegistrationField>
                <RegistrationField label="Certified engineers on bench (optional)" error={showError("certifiedEngineersCount")} htmlFor="p-cert-eng">
                  <Input
                    id="p-cert-eng"
                    type="number"
                    min={0}
                    className={regInputCls}
                    placeholder="e.g. 12"
                    value={form.certifiedEngineersCount}
                    onChange={(e) => setField("certifiedEngineersCount", e.target.value)}
                  />
                </RegistrationField>
                <RegistrationField label="Technical support model (optional)">
                  <SearchableCombobox
                    options={TECH_SUPPORT_MODEL_OPTIONS}
                    value={form.techSupportModel}
                    onChange={(v) => setField("techSupportModel", v)}
                    placeholder="Select technical support model"
                    searchPlaceholder="Search support model..."
                    showSearchIcon
                  />
                </RegistrationField>
              </div>
              <div className="space-y-2">
                <RegistrationGroupLabel>Cloud infrastructure capabilities (optional)</RegistrationGroupLabel>
                <div className="flex flex-wrap gap-2">
                  {TECH_CLOUD_INFRA_OPTIONS.map((cloud) => (
                    <RegistrationChip
                      key={cloud}
                      label={cloud}
                      selected={form.techCloudInfra.includes(cloud)}
                      onToggle={() => toggleArrayField("techCloudInfra", cloud)}
                    />
                  ))}
                </div>
              </div>
              <RegistrationCheckTile checked={form.corporateNetwork} onCheckedChange={(v) => setField("corporateNetwork", v)}>
                Hold current active OEM partner certifications &amp; tiers
              </RegistrationCheckTile>
            </>
          )}
        </div>
      )}

      {form.model === "AI" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <RegistrationGroupLabel>AI focus areas *</RegistrationGroupLabel>
            <div className="flex flex-wrap gap-2">
              {AI_FOCUS_AREAS.map((a) => (
                <RegistrationChip key={a} label={a} selected={selectedCsvTags.includes(a)} onToggle={() => toggleCsvTargetMarket(a)} />
              ))}
            </div>
            {showError("targetMarket") && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{showError("targetMarket")}</p>}
          </div>
          <div className="space-y-2">
            <RegistrationGroupLabel>Readiness signals *</RegistrationGroupLabel>
            <div className="flex flex-wrap gap-2">
              {AI_READINESS.map((r) => (
                <RegistrationChip key={r} label={r} selected={form.experienceAreas.includes(r)} onToggle={() => toggleArrayField("experienceAreas", r)} />
              ))}
            </div>
            {showError("experienceAreas") && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{showError("experienceAreas")}</p>}
          </div>
          {isFull && (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <RegistrationField label="Preferred deployment architecture (optional)">
                  <SearchableCombobox
                    options={AI_DEPLOYMENT_PREFERENCES}
                    value={form.aiDeploymentPreference}
                    onChange={(v) => setField("aiDeploymentPreference", v)}
                    placeholder="Select deployment mode"
                    searchPlaceholder="Search deployment mode..."
                    showSearchIcon
                  />
                </RegistrationField>
                <RegistrationField label="Sample POC / GitHub / case study URL (optional)" error={showError("aiPortfolioUrl")} htmlFor="p-ai-url">
                  <Input
                    id="p-ai-url"
                    type="url"
                    className={regInputCls}
                    placeholder="https://github.com/your-org/ai-showcase"
                    value={form.aiPortfolioUrl}
                    onChange={(e) => setField("aiPortfolioUrl", e.target.value)}
                  />
                </RegistrationField>
              </div>
              <div className="space-y-2.5">
                <RegistrationGroupLabel>Security &amp; AI governance compliance (optional)</RegistrationGroupLabel>
                <div className="flex flex-wrap gap-2">
                  {AI_COMPLIANCE_STANDARDS.map((std) => (
                    <RegistrationChip
                      key={std}
                      label={std}
                      selected={form.aiComplianceStandards.includes(std)}
                      onToggle={() => toggleArrayField("aiComplianceStandards", std)}
                    />
                  ))}
                </div>
              </div>
              <RegistrationCheckTile checked={form.technicalTeam} onCheckedChange={(v) => setField("technicalTeam", v)}>
                Team of 3+ AI/ML engineers
              </RegistrationCheckTile>
            </>
          )}
        </div>
      )}

      {form.model === "RECRUITMENT" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <RegistrationGroupLabel>Hiring domains *</RegistrationGroupLabel>
            <div className="flex flex-wrap gap-2">
              {HIRING_DOMAINS.map((d) => (
                <RegistrationChip key={d} label={d} selected={form.hiringDomains.includes(d)} onToggle={() => toggleArrayField("hiringDomains", d)} />
              ))}
            </div>
            {showError("hiringDomains") && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{showError("hiringDomains")}</p>}
          </div>
          <div className="space-y-2">
            <RegistrationGroupLabel>Sourcing channels *</RegistrationGroupLabel>
            <div className="flex flex-wrap gap-2">
              {SOURCING_CHANNELS.map((c) => (
                <RegistrationChip key={c} label={c} selected={form.sourcingChannels.includes(c)} onToggle={() => toggleArrayField("sourcingChannels", c)} />
              ))}
            </div>
            {showError("sourcingChannels") && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{showError("sourcingChannels")}</p>}
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <RegistrationField label="Recruiter team size" required error={showError("recruiterTeamSize")} htmlFor={`p-rc-team-${variant}`}>
              <SearchableCombobox
                options={RECRUITER_TEAM_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                value={form.recruiterTeamSize}
                onChange={(v) => setField("recruiterTeamSize", v)}
                placeholder="Select recruiter team size"
                searchPlaceholder="Search team size..."
                showSearchIcon
              />
            </RegistrationField>
            <RegistrationField label="Annual placements" required error={showError("annualPlacements")} htmlFor={`p-rc-placed-${variant}`}>
              <SearchableCombobox
                options={ANNUAL_PLACEMENT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                value={form.annualPlacements}
                onChange={(v) => setField("annualPlacements", v)}
                placeholder="Select annual placements"
                searchPlaceholder="Search annual volume..."
                showSearchIcon
              />
            </RegistrationField>
            {isFull && (
              <>
                <RegistrationField label="Average time-to-fill (optional)">
                  <SearchableCombobox
                    options={TIME_TO_FILL_OPTIONS}
                    value={form.avgTimeToFill}
                    onChange={(v) => setField("avgTimeToFill", v)}
                    placeholder="Select average turnaround"
                    searchPlaceholder="Search timeframe..."
                    showSearchIcon
                  />
                </RegistrationField>
                <RegistrationField label="ATS / hiring platform used (optional)">
                  <SearchableCombobox
                    options={ATS_PLATFORM_OPTIONS}
                    value={form.atsPlatformUsed}
                    onChange={(v) => setField("atsPlatformUsed", v)}
                    placeholder="Select ATS / CRM tool"
                    searchPlaceholder="Search ATS..."
                    showSearchIcon
                    allowManualEntry
                    manualEntryPlaceholder="Enter custom ATS"
                  />
                </RegistrationField>
                <RegistrationField label="Active employer network size (optional)">
                  <SearchableCombobox
                    options={EMPLOYER_NETWORK_SIZE_OPTIONS}
                    value={form.employerNetworkSize}
                    onChange={(v) => setField("employerNetworkSize", v)}
                    placeholder="Select employer network scale"
                    searchPlaceholder="Search employer scale..."
                    showSearchIcon
                  />
                </RegistrationField>
              </>
            )}
          </div>
          {isFull && (
            <>
              <div className="space-y-2.5">
                <RegistrationGroupLabel>Target candidate seniority bands (optional)</RegistrationGroupLabel>
                <div className="flex flex-wrap gap-2">
                  {HIRING_SENIORITY_LEVELS.map((lvl) => (
                    <RegistrationChip
                      key={lvl}
                      label={lvl}
                      selected={form.hiringSeniorityLevels.includes(lvl)}
                      onToggle={() => toggleArrayField("hiringSeniorityLevels", lvl)}
                    />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <RegistrationCheckTile checked={form.placementGuarantee} onCheckedChange={(v) => setField("placementGuarantee", v)}>
                  90-day placement guarantee offered
                </RegistrationCheckTile>
                <RegistrationCheckTile checked={form.rpoCapability} onCheckedChange={(v) => setField("rpoCapability", v)}>
                  Full RPO / dedicated recruiter pods
                </RegistrationCheckTile>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );

  if (isFull) {
    return (
      <div className="space-y-5">
        {pendingModelSuggestions.length > 0 && (
          <IndustrySuggestionBanner
            contextLabel={`${modelMeta?.label ?? form.model}`}
            suggestions={pendingModelSuggestions}
            onApply={handleApplyIndustryModelSuggestions}
          />
        )}
        {fieldsBody}
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl border border-cyan-500/30 bg-cyan-500/[0.04] p-4 dark:bg-cyan-950/15">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 pb-2.5">
        <div>
          <p className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground dark:text-white">
            <CheckCircle2 className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            {modelMeta?.label} — Required Setup
          </p>
          <p className="text-[11px] text-muted-foreground">
            Synced automatically with Centre / Model Details &amp; Documents.
          </p>
        </div>
        {onOpenFullSection && (
          <button
            type="button"
            onClick={onOpenFullSection}
            className="inline-flex items-center gap-1 rounded-full border border-cyan-500/40 bg-background/80 px-2.5 py-1 text-[11px] font-medium text-cyan-700 hover:bg-cyan-500/10 dark:text-cyan-300"
          >
            Open full {modelMeta?.label} step
            <ArrowUpRight className="h-3 w-3" />
          </button>
        )}
      </div>

      {fieldsBody}

      <p className="flex items-start gap-1.5 rounded-lg border border-border/60 bg-background/70 px-3 py-2 text-[11px] text-muted-foreground dark:border-white/10 dark:bg-slate-950/40">
        <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-600" />
        <span>
          <strong className="font-medium text-foreground dark:text-slate-200">Required docs:</strong>{" "}
          {requiredDocs.join(" · ")}
        </span>
      </p>
    </div>
  );
}
