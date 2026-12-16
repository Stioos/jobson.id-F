"use client";

import { useState, useEffect } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { getStoredUser } from "@/lib/auth-store";

const PRIVACY_STORAGE_KEY = "jobsonn_privacy_prefs_v1";

function readJsonFromStorage(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function PrivacyScreen() {
  const [searchIndexable, setSearchIndexable] = useState(true);
  const [aiAgentsIndexable, setAiAgentsIndexable] = useState(true);
  const [showDirectContact, setShowDirectContact] = useState(true);
  const [analyticsConsent, setAnalyticsConsent] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const saved = readJsonFromStorage(PRIVACY_STORAGE_KEY) as Record<string, unknown> | null;
    if (!saved) return;
    if (typeof saved.searchIndexable === "boolean") setSearchIndexable(saved.searchIndexable);
    if (typeof saved.aiAgentsIndexable === "boolean") setAiAgentsIndexable(saved.aiAgentsIndexable);
    if (typeof saved.showDirectContact === "boolean") setShowDirectContact(saved.showDirectContact);
    if (typeof saved.analyticsConsent === "boolean") setAnalyticsConsent(saved.analyticsConsent);
  }, []);

  const persistPrivacy = (next: {
    searchIndexable: boolean;
    aiAgentsIndexable: boolean;
    showDirectContact: boolean;
    analyticsConsent: boolean;
  }) => {
    try {
      window.localStorage.setItem(PRIVACY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleExportData = () => {
    setIsExporting(true);
    try {
      const archive = {
        exportedAt: new Date().toISOString(),
        account: getStoredUser(),
        personalInfo: readJsonFromStorage("jobsonn_personal_info_v1"),
        recruiterPersonalInfo: readJsonFromStorage("jobsonn_recruiter_personal_info_v1"),
        recruiterRegistration: readJsonFromStorage("jobsonn_recruiter_reg_v1"),
        partnerRegistration: readJsonFromStorage("jobsonn_partner_reg_v1"),
        communicationPreferences: readJsonFromStorage("jobsonn_communication_prefs_v1"),
        privacyPreferences: {
          searchIndexable,
          aiAgentsIndexable,
          showDirectContact,
          analyticsConsent,
        },
      };

      const json = JSON.stringify(archive, null, 2);
      const blob = new Blob([json], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `jobsonn-account-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("Account data exported successfully!");
    } catch {
      toast.error("Unable to export account data. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const toggleItems = [
    {
      key: "searchIndexable" as const,
      title: "Index Company in JOBSONN Global Search",
      desc: "Allow verified enterprise buyers to discover your products and services via keyword & filter search",
      state: searchIndexable,
      onToggle: () => {
        const next = !searchIndexable;
        setSearchIndexable(next);
        persistPrivacy({ searchIndexable: next, aiAgentsIndexable, showDirectContact, analyticsConsent });
        toast.success(`${next ? "Enabled" : "Disabled"}: Index Company in JOBSONN Global Search`);
      },
    },
    {
      key: "aiAgentsIndexable" as const,
      title: "Allow AI Agents & Procurement Bots to Match RFQs",
      desc: "Enable JOBSONN AI procurement agents to automatically suggest your company for matching industrial purchase orders",
      state: aiAgentsIndexable,
      onToggle: () => {
        const next = !aiAgentsIndexable;
        setAiAgentsIndexable(next);
        persistPrivacy({ searchIndexable, aiAgentsIndexable: next, showDirectContact, analyticsConsent });
        toast.success(`${next ? "Enabled" : "Disabled"}: AI Agents & Procurement Bots`);
      },
    },
    {
      key: "showDirectContact" as const,
      title: "Display Direct Executive Contact Info",
      desc: "Show phone number and email to verified buyers on your profile page",
      state: showDirectContact,
      onToggle: () => {
        const next = !showDirectContact;
        setShowDirectContact(next);
        persistPrivacy({ searchIndexable, aiAgentsIndexable, showDirectContact: next, analyticsConsent });
        toast.success(`${next ? "Enabled" : "Disabled"}: Display Direct Executive Contact Info`);
      },
    },
    {
      key: "analyticsConsent" as const,
      title: "Anonymous Market Analytics & Benchmarking",
      desc: "Contribute aggregated sector trend data to receive industry pricing benchmarks",
      state: analyticsConsent,
      onToggle: () => {
        const next = !analyticsConsent;
        setAnalyticsConsent(next);
        persistPrivacy({ searchIndexable, aiAgentsIndexable, showDirectContact, analyticsConsent: next });
        toast.success(`${next ? "Enabled" : "Disabled"}: Anonymous Market Analytics & Benchmarking`);
      },
    },
  ];

  return (
    <div className="space-y-8">
      {/* Discovery & Indexing Preferences */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm sm:p-8 dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <h3 className="text-base font-bold text-foreground dark:text-white">Marketplace & Search Indexing</h3>
        <p className="text-xs text-muted-foreground dark:text-slate-400">Configure your visibility on JOBSONN and external partner search engines.</p>

        <div className="mt-6 space-y-4">
          {toggleItems.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-background/80 p-4 transition-all hover:border-border dark:border-white/5 dark:bg-slate-950/40 dark:hover:border-white/10"
            >
              <div>
                <p className="text-sm font-semibold text-foreground dark:text-white">{item.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-400">{item.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={item.state}
                aria-label={item.title}
                onClick={item.onToggle}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ease-in-out ${
                  item.state ? "bg-cyan-500" : "bg-muted-foreground/30 dark:bg-slate-700"
                }`}
              >
                <span
                  className={`pointer-events-none absolute left-0 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ease-in-out ${
                    item.state ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Data Export Center */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm sm:p-8 dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              <Download className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-foreground dark:text-white">Export Your Account Data</h3>
              <p className="text-xs text-muted-foreground dark:text-slate-400">
                Download a complete portable archive (JSON) of your account, registration details, communication, and privacy settings.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportData}
            disabled={isExporting}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-muted/60 px-5 py-2.5 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-50 dark:border-transparent dark:bg-white/10 dark:text-white dark:hover:bg-white/15 cursor-pointer"
          >
            {isExporting ? "Exporting..." : "Download Full Archive"}
            <Download className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
