"use client";

import { Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  ASSOCIATED_TECHNOLOGIES,
  PRIMARY_INDUSTRIES,
  TARGET_CUSTOMER_SEGMENTS,
  TRACK_INDUSTRY_RECOMMENDATIONS,
  getCategoriesForSubSector,
  getDomainsForCategory,
  getSpecializationsForDomain,
  getSubSectorsForIndustry,
} from "@/lib/partner-industry-options";
import { PARTNER_MODEL_OPTIONS, type PartnerFormState } from "@/lib/partner-registration";
import { SearchableCombobox } from "../education/searchable-combobox";
import { MultiSelectChipBox } from "./partner-helpers";
import type { PartnerArrayFieldKey } from "./partner-model-fields";
import { regInputCls, RegistrationField } from "../registration-shared";

interface PartnerIndustryStepProps {
  form: PartnerFormState;
  setField: <K extends keyof PartnerFormState>(key: K, value: PartnerFormState[K]) => void;
  toggleArrayField: (key: PartnerArrayFieldKey, value: string) => void;
  onChangePrimaryIndustry: (value: string) => void;
  onChangeSubSector: (value: string) => void;
  onChangeServiceCategory: (value: string) => void;
  onChangeDomain: (value: string) => void;
  onApplyTrackRecommendations: () => void;
  showError: (field: string) => string | null;
}

/**
 * Industry Hierarchy step for Partner Registration.
 * Implements strict 4-level dependency cascade:
 * Primary Industry -> Sub-sector -> Business / Service Category -> Domain -> Specializations.
 */
export function PartnerIndustryStep({
  form,
  setField,
  toggleArrayField,
  onChangePrimaryIndustry,
  onChangeSubSector,
  onChangeServiceCategory,
  onChangeDomain,
  onApplyTrackRecommendations,
  showError,
}: PartnerIndustryStepProps) {
  const modelLabel = PARTNER_MODEL_OPTIONS.find((m) => m.value === form.model)?.label ?? form.model;
  const trackRec = TRACK_INDUSTRY_RECOMMENDATIONS[form.model];
  const subSectorOptions = form.primaryIndustry ? getSubSectorsForIndustry(form.primaryIndustry) : [];
  const categoryOptions = form.industrySubSector ? getCategoriesForSubSector(form.industrySubSector, form.primaryIndustry) : [];
  const domainOptions = form.businessServiceCategory ? getDomainsForCategory(form.businessServiceCategory) : [];
  const domainSpecializations = form.industryDomain ? getSpecializationsForDomain(form.industryDomain) : [];

  return (
    <div className="space-y-6">
      {/* Compact Partnership Track guidance bar (uses active track from Basic Information; no duplicate selector) */}
      <div className="flex flex-col gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/[0.04] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between dark:bg-cyan-950/15">
        <div className="space-y-0.5">
          <p className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground dark:text-white">
            <Sparkles className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
            Track Suggestion: {modelLabel}
          </p>
          <p className="text-xs text-muted-foreground">{trackRec.summary}</p>
        </div>
        <button
          type="button"
          onClick={onApplyTrackRecommendations}
          className="shrink-0 self-start rounded-full border border-cyan-500/50 bg-background/90 px-3.5 py-1.5 text-xs font-medium text-cyan-700 transition-colors hover:bg-cyan-500/10 sm:self-center dark:text-cyan-300"
        >
          Fill suggested options
        </button>
      </div>

      {/* Card 1: Mandatory Industry Classification */}
      <div className="space-y-5 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/35">
        <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3 dark:border-white/10">
          <div>
            <h3 className="text-sm font-semibold text-foreground dark:text-white">Core Industry Classification</h3>
            <p className="text-xs text-muted-foreground">Select your primary industry, dependent sub-sector, business category, domain and specializations.</p>
          </div>
          <span className="shrink-0 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
            Required
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <RegistrationField label="1. Primary Industry" required error={showError("primaryIndustry")} htmlFor="p-primary-ind">
            <SearchableCombobox
              options={PRIMARY_INDUSTRIES}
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
            hint={!form.primaryIndustry ? "Choose Primary Industry first" : undefined}
            htmlFor="p-sub-sector"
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

          {form.primaryIndustry === "Other" && (
            <RegistrationField label="Specify Primary Industry" required error={showError("customPrimaryIndustry")} htmlFor="p-custom-ind">
              <Input
                id="p-custom-ind"
                className={regInputCls}
                placeholder="Enter your primary industry"
                value={form.customPrimaryIndustry}
                onChange={(e) => setField("customPrimaryIndustry", e.target.value)}
              />
            </RegistrationField>
          )}

          {form.industrySubSector === "Other" && (
            <RegistrationField label="Specify Industry Sub-sector" required error={showError("customIndustrySubSector")} htmlFor="p-custom-sub">
              <Input
                id="p-custom-sub"
                className={regInputCls}
                placeholder="Enter your industry sub-sector"
                value={form.customIndustrySubSector}
                onChange={(e) => setField("customIndustrySubSector", e.target.value)}
              />
            </RegistrationField>
          )}

          <RegistrationField
            label="3. Business / Service Category"
            required
            error={showError("businessServiceCategory")}
            hint={!form.industrySubSector ? "Choose Industry Sub-sector first" : undefined}
            htmlFor="p-biz-cat"
          >
            <SearchableCombobox
              options={categoryOptions}
              value={form.businessServiceCategory}
              onChange={onChangeServiceCategory}
              placeholder={form.industrySubSector ? "Select business / service category" : "Select Sub-sector first"}
              searchPlaceholder="Search service category..."
              emptyText="Select an Industry Sub-sector first."
              disabled={!form.industrySubSector}
              showSearchIcon
            />
          </RegistrationField>

          <RegistrationField
            label="4. Domain"
            required
            error={showError("industryDomain")}
            hint={!form.businessServiceCategory ? "Choose Business / Service Category first" : undefined}
            htmlFor="p-ind-domain"
          >
            <SearchableCombobox
              options={domainOptions}
              value={form.industryDomain}
              onChange={onChangeDomain}
              placeholder={form.businessServiceCategory ? "Select primary domain" : "Select Category first"}
              searchPlaceholder="Search domain..."
              emptyText="Select a Business / Service Category first."
              disabled={!form.businessServiceCategory}
              showSearchIcon
            />
          </RegistrationField>

          {form.businessServiceCategory === "Other" && (
            <RegistrationField label="Specify Business / Service Category" required error={showError("customBusinessServiceCategory")} htmlFor="p-custom-cat">
              <Input
                id="p-custom-cat"
                className={regInputCls}
                placeholder="Enter your business / service category"
                value={form.customBusinessServiceCategory}
                onChange={(e) => setField("customBusinessServiceCategory", e.target.value)}
              />
            </RegistrationField>
          )}

          {form.industryDomain === "Other" && (
            <RegistrationField label="Specify Domain" required error={showError("customIndustryDomain")} htmlFor="p-custom-dom">
              <Input
                id="p-custom-dom"
                className={regInputCls}
                placeholder="Enter your domain"
                value={form.customIndustryDomain}
                onChange={(e) => setField("customIndustryDomain", e.target.value)}
              />
            </RegistrationField>
          )}
        </div>

        <RegistrationField label="5. Specialization (multi-select)" required error={showError("specializations")}>
          <MultiSelectChipBox
            options={domainSpecializations}
            selectedValues={form.specializations}
            onToggle={(val) => toggleArrayField("specializations", val)}
            onClearAll={() => {
              setField("specializations", []);
              setField("customSpecialization", "");
            }}
            searchPlaceholder={`Filter ${form.industryDomain || "domain"} specializations...`}
            addPlaceholder={`Add custom ${form.industryDomain || "domain"} specialization / skill...`}
            emptyMessage="Select a Domain in step 4 above to unlock matching specializations."
            disabled={!form.industryDomain}
            otherValue={form.customSpecialization}
            onOtherChange={(v) => setField("customSpecialization", v)}
            otherLabel="Specify Custom Specialization"
            otherPlaceholder="e.g. Embedded Rust / Quantitative Trading Systems"
            otherRequired
            otherError={showError("customSpecialization")}
          />
        </RegistrationField>
      </div>

      {/* Card 2: Optional Stack & Target Customer Segments */}
      <div className="space-y-5 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/35">
        <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3 dark:border-white/10">
          <div>
            <h3 className="text-sm font-semibold text-foreground dark:text-white">Technology Stack &amp; Target Market</h3>
            <p className="text-xs text-muted-foreground">Help us match relevant partner opportunities, enterprise leads and talent pools.</p>
          </div>
          <span className="shrink-0 rounded-full border border-border bg-background/70 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground dark:border-white/10">
            Optional
          </span>
        </div>

        <RegistrationField label="6. Associated Technologies">
          <MultiSelectChipBox
            options={ASSOCIATED_TECHNOLOGIES}
            selectedValues={form.associatedTechnologies}
            onToggle={(val) => toggleArrayField("associatedTechnologies", val)}
            onClearAll={() => {
              setField("associatedTechnologies", []);
              setField("customAssociatedTechnology", "");
            }}
            searchPlaceholder="Filter technologies..."
            addPlaceholder="Add custom technology or tool (e.g. FastAPI, Kafka)..."
            otherValue={form.customAssociatedTechnology}
            onOtherChange={(v) => setField("customAssociatedTechnology", v)}
            otherLabel="Specify Other Technology"
            otherPlaceholder="e.g. Snowflake, Apache Kafka, FastAPI"
          />
        </RegistrationField>

        <RegistrationField label="7. Target Customer Segment">
          <MultiSelectChipBox
            options={TARGET_CUSTOMER_SEGMENTS}
            selectedValues={form.targetCustomerSegments}
            onToggle={(val) => toggleArrayField("targetCustomerSegments", val)}
            onClearAll={() => {
              setField("targetCustomerSegments", []);
              setField("customTargetCustomerSegment", "");
            }}
            searchPlaceholder="Filter customer segments..."
            addPlaceholder="Add custom target customer segment..."
            otherValue={form.customTargetCustomerSegment}
            onOtherChange={(v) => setField("customTargetCustomerSegment", v)}
            otherLabel="Specify Other Customer Segment"
            otherPlaceholder="e.g. Global Capability Centres / Co-operatives"
          />
        </RegistrationField>
      </div>
    </div>
  );
}
