"use client";

import { useState, useEffect } from "react";
import { Mail, Phone, ShieldCheck, Plus, CheckCircle2, Clock, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getStoredUser } from "@/lib/auth-store";

interface CommunicationScreenProps {
  email: string;
  phone: string;
}

const COMMUNICATION_STORAGE_KEY = "jobsonn_communication_prefs_v1";

export function CommunicationScreen({ email: initialEmail, phone: initialPhone }: CommunicationScreenProps) {
  const [primaryEmail, setPrimaryEmail] = useState(initialEmail);
  const [primaryPhone, setPrimaryPhone] = useState(initialPhone);
  const [backupEmail, setBackupEmail] = useState("");
  const [backupEmailStatus, setBackupEmailStatus] = useState<"none" | "pending" | "verified">("none");
  const [sentCode, setSentCode] = useState("");
  const [verifyCodeInput, setVerifyCodeInput] = useState("");
  const [backupError, setBackupError] = useState<string | null>(null);
  const [isAddingBackup, setIsAddingBackup] = useState(false);
  const [whatsappAlerts, setWhatsappAlerts] = useState(true);
  const [smsInquiries, setSmsInquiries] = useState(true);
  const [emailDigest, setEmailDigest] = useState(true);
  const [marketTrends, setMarketTrends] = useState(false);
  const [autoReply, setAutoReply] = useState(true);
  const [autoReplyText, setAutoReplyText] = useState(
    "Thank you for contacting JOBSONN Tech. Our team will review your inquiry and respond within 2 business hours."
  );

  useEffect(() => {
    const stored = getStoredUser();
    if (stored?.email) setPrimaryEmail(stored.email);
    else if (initialEmail) setPrimaryEmail(initialEmail);
    if (stored?.phone) setPrimaryPhone(stored.phone);
    else if (initialPhone) setPrimaryPhone(initialPhone);

    try {
      const raw = window.localStorage.getItem(COMMUNICATION_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Record<string, unknown>;
      if (typeof saved.backupEmail === "string") setBackupEmail(saved.backupEmail);
      if (saved.backupEmailStatus === "none" || saved.backupEmailStatus === "pending" || saved.backupEmailStatus === "verified") {
        setBackupEmailStatus(saved.backupEmailStatus);
      }
      if (typeof saved.sentCode === "string") setSentCode(saved.sentCode);
      if (typeof saved.whatsappAlerts === "boolean") setWhatsappAlerts(saved.whatsappAlerts);
      if (typeof saved.smsInquiries === "boolean") setSmsInquiries(saved.smsInquiries);
      if (typeof saved.emailDigest === "boolean") setEmailDigest(saved.emailDigest);
      if (typeof saved.marketTrends === "boolean") setMarketTrends(saved.marketTrends);
      if (typeof saved.autoReply === "boolean") setAutoReply(saved.autoReply);
      if (typeof saved.autoReplyText === "string") setAutoReplyText(saved.autoReplyText);
    } catch {
      // ignore storage errors
    }
  }, [initialEmail, initialPhone]);

  const persistPreferences = (overrides?: Partial<{
    backupEmail: string;
    backupEmailStatus: "none" | "pending" | "verified";
    sentCode: string;
    whatsappAlerts: boolean;
    smsInquiries: boolean;
    emailDigest: boolean;
    marketTrends: boolean;
    autoReply: boolean;
    autoReplyText: string;
  }>) => {
    try {
      window.localStorage.setItem(
        COMMUNICATION_STORAGE_KEY,
        JSON.stringify({
          backupEmail,
          backupEmailStatus,
          sentCode,
          whatsappAlerts,
          smsInquiries,
          emailDigest,
          marketTrends,
          autoReply,
          autoReplyText,
          ...overrides,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  };

  const handleSaveNotifications = () => {
    if (autoReply && !autoReplyText.trim()) {
      toast.error("Please enter an automated inquiry response message.");
      return;
    }
    persistPreferences();
    toast.success("Communication & alert preferences saved!");
  };

  const handleAddBackupEmail = () => {
    const trimmed = backupEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      const msg = "Please enter a valid backup email address.";
      setBackupError(msg);
      toast.error(msg);
      return;
    }
    if (trimmed.toLowerCase() === primaryEmail.trim().toLowerCase()) {
      const msg = "Backup email must be different from your primary email.";
      setBackupError(msg);
      toast.error(msg);
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setBackupError(null);
    setBackupEmail(trimmed);
    setSentCode(code);
    setVerifyCodeInput("");
    setBackupEmailStatus("pending");
    setIsAddingBackup(false);
    persistPreferences({
      backupEmail: trimmed,
      backupEmailStatus: "pending",
      sentCode: code,
    });
    toast.success(`Verification link & code (${code}) sent to ${trimmed}`);
  };

  const handleVerifyBackupCode = () => {
    if (!verifyCodeInput.trim()) {
      toast.error("Please enter the 6-digit verification code.");
      return;
    }
    if (verifyCodeInput.trim() !== sentCode) {
      toast.error("Invalid verification code. Please check and try again.");
      return;
    }
    setBackupEmailStatus("verified");
    setVerifyCodeInput("");
    persistPreferences({ backupEmailStatus: "verified" });
    toast.success("Backup recovery email verified and saved!");
  };

  const handleRemoveBackupEmail = () => {
    setBackupEmail("");
    setSentCode("");
    setVerifyCodeInput("");
    setBackupEmailStatus("none");
    setIsAddingBackup(false);
    setBackupError(null);
    persistPreferences({
      backupEmail: "",
      backupEmailStatus: "none",
      sentCode: "",
    });
    toast.info("Backup email removed.");
  };

  return (
    <div className="space-y-8">
      {/* Screen title & description now render in the dashboard header */}

      {/* Verified Channels */}
      <section className="rounded-3xl border border-emerald-500/30 bg-emerald-500/[0.04] p-6 shadow-soft backdrop-blur-sm sm:p-8 dark:shadow-none">
        <div className="flex items-center justify-between pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-foreground dark:text-white">Verified Primary Channels</h3>
              <p className="text-xs text-muted-foreground dark:text-slate-400">Used for signing in and securing your JOBSONN account</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            2/2 Active
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Email */}
          <div className="rounded-2xl border border-border bg-card/80 p-5 shadow-soft dark:border-white/10 dark:bg-slate-950/60 dark:shadow-none">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground dark:text-slate-400">Primary Email</p>
                  <p className="text-sm font-bold text-foreground dark:text-white">{primaryEmail}</p>
                  <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> OTP Verified at Registration
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toast.info("Email change verification code initiated.")}
                className="text-xs font-semibold text-cyan-600 hover:underline dark:text-cyan-400"
              >
                Change
              </button>
            </div>
          </div>

          {/* Phone */}
          <div className="rounded-2xl border border-border bg-card/80 p-5 shadow-soft dark:border-white/10 dark:bg-slate-950/60 dark:shadow-none">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground dark:text-slate-400">Primary Mobile Number</p>
                  <p className="text-sm font-bold text-foreground dark:text-white">{primaryPhone}</p>
                  <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> OTP Verified at Registration
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toast.info("Phone change verification code initiated.")}
                className="text-xs font-semibold text-cyan-600 hover:underline dark:text-cyan-400"
              >
                Change
              </button>
            </div>
          </div>
        </div>

        {/* Secondary / Backup email */}
        <div className="mt-5 border-t border-border pt-5 dark:border-white/10">
          {backupEmailStatus !== "none" && backupEmail && !isAddingBackup ? (
            <div className="space-y-3 rounded-2xl border border-border bg-card/80 p-4 dark:border-white/10 dark:bg-slate-950/60">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold text-muted-foreground dark:text-slate-400">
                        Backup Recovery Email
                      </p>
                      {backupEmailStatus === "verified" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                          <Clock className="h-3 w-3" /> Pending Verification
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-foreground dark:text-white">{backupEmail}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddingBackup(true)}
                    className="text-xs font-semibold text-cyan-600 hover:underline dark:text-cyan-400 cursor-pointer"
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveBackupEmail}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>

              {backupEmailStatus === "pending" && (
                <div className="space-y-2 border-t border-border/70 pt-3 dark:border-white/10">
                  <p className="text-[11px] text-muted-foreground dark:text-slate-400">
                    Enter the 6-digit verification code sent to <span className="font-semibold text-foreground dark:text-white">{backupEmail}</span>
                    {sentCode ? <> (demo code: <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">{sentCode}</span>)</> : null}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="Enter 6-digit code"
                      value={verifyCodeInput}
                      onChange={(e) => setVerifyCodeInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleVerifyBackupCode()}
                      className="h-9 w-44 rounded-xl border border-border bg-muted/60 px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-cyan-500 focus:outline-none dark:border-white/10 dark:bg-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyBackupCode}
                      className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                    >
                      Verify Email
                    </button>
                    <button
                      type="button"
                      onClick={handleAddBackupEmail}
                      className="rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground dark:border-white/10 dark:text-slate-300 cursor-pointer"
                    >
                      Resend Code
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : !isAddingBackup ? (
            <button
              type="button"
              onClick={() => setIsAddingBackup(true)}
              className="inline-flex items-center gap-2 text-xs font-bold text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add backup email for emergency recovery
            </button>
          ) : (
            <div className="space-y-1.5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="email"
                  placeholder="Enter recovery email address..."
                  value={backupEmail}
                  onChange={(e) => {
                    setBackupEmail(e.target.value);
                    if (backupError) setBackupError(null);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleAddBackupEmail()}
                  className={`h-10 flex-1 rounded-xl border bg-muted/60 px-4 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none dark:bg-slate-950/80 dark:text-white dark:placeholder:text-slate-600 ${
                    backupError ? "border-rose-500 focus:border-rose-500" : "border-border focus:border-cyan-500 dark:border-white/10"
                  }`}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleAddBackupEmail}
                    className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 cursor-pointer"
                  >
                    Send Verification
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingBackup(false);
                      setBackupError(null);
                    }}
                    className="rounded-xl border border-border px-4 py-2 text-xs text-muted-foreground hover:text-foreground dark:border-white/10 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
              {backupError && <p className="text-xs text-rose-500">{backupError}</p>}
            </div>
          )}
        </div>
      </section>

      {/* Notification Dispatch Preferences */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm sm:p-8 dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <h3 className="text-base font-bold text-foreground dark:text-white">Inquiry & Alert Preferences</h3>
        <p className="text-xs text-muted-foreground dark:text-slate-400">Choose how you want to be notified when buyers submit RFQs or contact you.</p>

        <div className="mt-6 space-y-4">
          {[
            {
              id: "wa",
              title: "Instant WhatsApp Inquiries",
              desc: "Receive real-time lead alerts & buyer RFQ messages directly on WhatsApp",
              state: whatsappAlerts,
              setState: setWhatsappAlerts,
            },
            {
              id: "sms",
              title: "SMS Urgent Alerts",
              desc: "Get critical system notifications and urgent trade alerts via SMS",
              state: smsInquiries,
              setState: setSmsInquiries,
            },
            {
              id: "digest",
              title: "Daily Trade & Inquiry Digest",
              desc: "Summary email every morning with all profile views and new product inquiries",
              state: emailDigest,
              setState: setEmailDigest,
            },
            {
              id: "trends",
              title: "JOBSONN Ecosystem Trend Reports",
              desc: "Weekly industrial demand analytics and price trend intelligence reports",
              state: marketTrends,
              setState: setMarketTrends,
            },
          ].map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/80 p-4 transition-all hover:border-border dark:border-white/5 dark:bg-slate-950/40 dark:hover:border-white/10"
            >
              <div>
                <p className="text-sm font-semibold text-foreground dark:text-white">{item.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-400">{item.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => item.setState(!item.state)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  item.state ? "bg-cyan-500" : "bg-muted dark:bg-slate-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    item.state ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Auto-Responder for Buyer Inquiries */}
      <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-soft backdrop-blur-sm sm:p-8 dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-foreground dark:text-white">Automated Inquiry Response</h3>
            <p className="text-xs text-muted-foreground dark:text-slate-400">Instantly send an acknowledgment message when buyers request quotes</p>
          </div>
          <button
            type="button"
            onClick={() => setAutoReply(!autoReply)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              autoReply ? "bg-cyan-500" : "bg-muted dark:bg-slate-700"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                autoReply ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {autoReply && (
          <div className="mt-5 space-y-2">
            <textarea
              rows={3}
              value={autoReplyText}
              onChange={(e) => setAutoReplyText(e.target.value)}
              className="w-full rounded-xl border border-border bg-muted/50 p-4 text-xs text-foreground focus:border-cyan-500 focus:outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
            />
            <p className="text-[11px] text-muted-foreground dark:text-slate-500">Variables available: [Buyer Name], [Inquiry Product], [Estimated Time]</p>
          </div>
        )}
      </section>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSaveNotifications}
          className="rounded-xl bg-cyan-500 px-6 py-3 text-sm font-bold text-slate-950 transition-all hover:bg-cyan-400 hover:shadow-lg hover:shadow-cyan-500/20"
        >
          Save Communication Settings
        </button>
      </div>
    </div>
  );
}
