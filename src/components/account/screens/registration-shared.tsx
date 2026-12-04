"use client";

import type { ReactNode } from "react";
import {
  AlertCircle, ArrowLeft, ArrowRight, Check, CheckCircle2,
  Pencil, RotateCcw, Save, Send, ShieldCheck, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const regInputCls =
  "h-10 rounded-xl border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-cyan-500 focus-visible:ring-cyan-500/20 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-500";

export function parseCsvList(v: string): string[] {
  return v
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function isNonNegInput(v: string): boolean {
  if (!v.trim()) return true;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0;
}

export function RegistrationField({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string | null;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-xs font-semibold text-foreground dark:text-slate-200">
        {label}
        {required && (
          <span className="ml-0.5 text-amber-500" aria-hidden="true">
            *
          </span>
        )}
      </Label>
      {children}
      {hint && !error && (
        <p className="text-[11px] text-muted-foreground dark:text-slate-400">{hint}</p>
      )}
      {error && (
        <p className="flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400" role="alert">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export function RegistrationGroupLabel({
  children,
  dotClass = "bg-cyan-500",
}: {
  children: ReactNode;
  dotClass?: string;
}) {
  return (
    <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground dark:text-slate-400">
      <span className={cn("h-1.5 w-1.5 rounded-full", dotClass)} aria-hidden="true" />
      {children}
    </p>
  );
}

export function RegistrationCheckTile({
  checked,
  onCheckedChange,
  children,
  accent = "cyan",
}: {
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  children: ReactNode;
  accent?: "cyan" | "violet";
}) {
  return (
    <label
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm transition-colors",
        checked
          ? accent === "violet"
            ? "border-violet-500/60 bg-violet-500/10 text-foreground dark:text-white"
            : "border-cyan-500/60 bg-cyan-500/10 text-foreground dark:text-white"
          : "border-border bg-background/80 text-muted-foreground hover:border-cyan-500/40 hover:text-foreground dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-300 dark:hover:border-white/20"
      )}
    >
      <Checkbox
        checked={checked}
        onCheckedChange={(v) => onCheckedChange(v === true)}
        className={cn(
          accent === "violet"
            ? "data-[state=checked]:border-violet-600 data-[state=checked]:bg-violet-600"
            : "data-[state=checked]:border-cyan-600 data-[state=checked]:bg-cyan-600"
        )}
      />
      <span className="select-none">{children}</span>
    </label>
  );
}

export function RegistrationChip({
  label,
  selected,
  onToggle,
  accent = "cyan",
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
  accent?: "cyan" | "violet";
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
        selected
          ? accent === "violet"
            ? "border-violet-500/60 bg-violet-500/15 text-violet-700 dark:text-violet-300"
            : "border-cyan-500/60 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300"
          : "border-border bg-background/80 text-muted-foreground hover:border-cyan-500/40 hover:text-foreground dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-300 dark:hover:bg-white/5"
      )}
    >
      <Check className={cn("h-3.5 w-3.5 shrink-0", !selected && "opacity-0")} aria-hidden="true" />
      {label}
    </button>
  );
}

export function RegistrationReviewRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-border/60 py-2 last:border-0 sm:flex-row sm:items-baseline sm:gap-4 dark:border-white/10">
      <span className="w-44 shrink-0 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground dark:text-slate-400">
        {label}
      </span>
      <span className="min-w-0 break-words text-xs sm:text-sm text-foreground dark:text-slate-100">
        {children}
      </span>
    </div>
  );
}

export function RegistrationReviewSection({
  title,
  icon: Icon,
  onEdit,
  accent = "cyan",
  children,
}: {
  title: string;
  icon: LucideIcon;
  onEdit: () => void;
  accent?: "cyan" | "violet";
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10 dark:bg-slate-950/40">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground dark:text-white">
          <Icon
            className={cn("h-4 w-4", accent === "violet" ? "text-violet-600 dark:text-violet-400" : "text-cyan-600 dark:text-cyan-400")}
            aria-hidden="true"
          />
          {title}
        </h3>
        <button
          type="button"
          onClick={onEdit}
          className={cn(
            "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
            accent === "violet"
              ? "text-violet-700 hover:bg-violet-500/10 dark:text-violet-400"
              : "text-cyan-700 hover:bg-cyan-500/10 dark:text-cyan-400"
          )}
        >
          <Pencil className="h-3 w-3" />
          Edit
        </button>
      </div>
      {children}
    </div>
  );
}

export function RegistrationStepCard({
  sectionTitle,
  sectionSubtitle,
  accent = "cyan",
  hasBack,
  isLast,
  onBack,
  onNext,
  onSaveDraft,
  onResetDraft,
  onSubmit,
  isNextDisabled,
  hint,
  children,
}: {
  sectionTitle: string;
  sectionSubtitle: string;
  accent?: "cyan" | "violet";
  hasBack: boolean;
  isLast: boolean;
  onBack: () => void;
  onNext: () => void;
  onSaveDraft: () => void;
  onResetDraft: () => void;
  onSubmit: () => void;
  isNextDisabled: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (isLast) onSubmit();
          else onNext();
        }}
        className="space-y-6"
      >
        <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
          {/* Screen title & description render in the dashboard sticky header on md+; keep on mobile only */}
          <div className="mb-5 border-b border-border/60 pb-4 md:hidden dark:border-white/10">
            <h3 className="text-base font-bold text-foreground dark:text-white">{sectionTitle}</h3>
            <p className="mt-1 text-xs text-muted-foreground dark:text-slate-400">
              {sectionSubtitle}
            </p>
          </div>

          {children}
        </section>

        {/* Action Row matching Business Profile / Legal & Tax Info footer */}
        <div className="flex flex-col-reverse gap-3 rounded-2xl border border-border bg-card/80 p-4 shadow-soft backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
          <div className="flex flex-wrap items-center gap-2">
            {hasBack && (
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                className="gap-1.5 rounded-xl cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              onClick={onSaveDraft}
              className="gap-1.5 rounded-xl text-xs cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              Save draft
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={onResetDraft}
              className="gap-1.5 rounded-xl text-xs text-muted-foreground hover:text-rose-600 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          </div>

          <div className="flex flex-col items-stretch gap-1.5 sm:items-end">
            {!isLast && isNextDisabled && hint && (
              <p className="text-[11px] text-muted-foreground dark:text-slate-400 sm:text-right">
                {hint}
              </p>
            )}
            <Button
              type="submit"
              className={cn(
                "min-w-44 gap-1.5 rounded-xl font-semibold text-white cursor-pointer",
                accent === "violet"
                  ? "bg-violet-600 hover:bg-violet-500"
                  : "bg-cyan-600 hover:bg-cyan-500"
              )}
            >
              {isLast ? (
                <>
                  <Send className="h-4 w-4" />
                  Submit Application
                </>
              ) : (
                <>
                  Save &amp; Continue
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </form>

      <p className="flex flex-wrap items-center justify-center gap-2 text-center text-xs text-muted-foreground dark:text-slate-400">
        <ShieldCheck
          className={cn("h-4 w-4 shrink-0", accent === "violet" ? "text-violet-500" : "text-cyan-500")}
        />
        Every application is reviewed within 2 business days · Commercial terms as per your signed partnership agreement.
      </p>
    </div>
  );
}

const NEXT_STEPS = [
  "Application Review",
  "Interview",
  "Commercial Approval",
  "Agreement",
  "KYC / Documentation",
  "Onboarding",
  "Activation",
];

export function RegistrationSuccessView({
  applicationNo,
  score,
  scoreGrade,
  portalLabel,
  accent = "cyan",
  onEditAgain,
  onSwitchPortal,
}: {
  applicationNo: string;
  score: number;
  scoreGrade: string;
  portalLabel: string;
  accent?: "cyan" | "violet";
  onEditAgain: () => void;
  onSwitchPortal: () => void;
}) {
  return (
    <section className="rounded-3xl border border-border bg-card/80 p-6 text-center shadow-soft backdrop-blur-sm sm:p-10 dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
      <div
        className={cn(
          "mx-auto flex h-16 w-16 items-center justify-center rounded-full",
          accent === "violet" ? "bg-violet-500/15 text-violet-600 dark:text-violet-400" : "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400"
        )}
      >
        <CheckCircle2 className="h-9 w-9" />
      </div>

      <p className="mt-4 text-xs font-bold uppercase tracking-wider text-muted-foreground dark:text-slate-400">
        {portalLabel} Application Received
      </p>
      <h2 className="mt-1 text-2xl font-bold text-foreground dark:text-white">
        Application {applicationNo} submitted!
      </h2>
      <p className="mx-auto mt-2 max-w-md text-xs sm:text-sm text-muted-foreground dark:text-slate-400">
        Your registration details are saved. Our partnership team will review your submission and reach out within 2 business days.
      </p>

      <div className="mx-auto mt-5 inline-flex items-center gap-2.5 rounded-xl border border-border bg-background/80 px-4 py-2.5 text-xs sm:text-sm dark:border-white/10 dark:bg-slate-950/60">
        <span className="text-muted-foreground dark:text-slate-400">Qualification score</span>
        <span className="font-bold tabular-nums text-foreground dark:text-white">{score}/100</span>
        <span className="text-muted-foreground">—</span>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {scoreGrade}
        </span>
      </div>

      <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-border bg-background/60 p-4 text-left dark:border-white/10 dark:bg-slate-950/40">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground dark:text-slate-400">
          What happens next
        </p>
        <ol className="space-y-2">
          {NEXT_STEPS.map((label, idx) => (
            <li key={label} className="flex items-center gap-2.5 text-xs">
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                  idx === 0
                    ? accent === "violet"
                      ? "bg-violet-600 text-white"
                      : "bg-cyan-600 text-white"
                    : "border border-border text-muted-foreground dark:border-white/15"
                )}
              >
                {idx + 1}
              </span>
              <span className={idx === 0 ? "font-semibold text-foreground dark:text-white" : "text-muted-foreground dark:text-slate-400"}>
                {label}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button type="button" variant="outline" onClick={onEditAgain} className="rounded-xl cursor-pointer">
          Submit Another / Edit
        </Button>
        <Button
          type="button"
          onClick={onSwitchPortal}
          className={cn(
            "rounded-xl text-white cursor-pointer",
            accent === "violet" ? "bg-violet-600 hover:bg-violet-500" : "bg-cyan-600 hover:bg-cyan-500"
          )}
        >
          Back to Account Type
        </Button>
      </div>
    </section>
  );
}
