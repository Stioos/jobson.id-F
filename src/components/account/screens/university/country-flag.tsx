"use client";

import { Globe } from "lucide-react";

export interface CountryMeta {
  iso: string;
  name: string;
  dialCode: string;
}

export const COUNTRIES_LIST: CountryMeta[] = [
  { iso: "IN", name: "India", dialCode: "+91" },
  { iso: "US", name: "United States", dialCode: "+1" },
  { iso: "GB", name: "United Kingdom", dialCode: "+44" },
  { iso: "AE", name: "United Arab Emirates", dialCode: "+971" },
  { iso: "SG", name: "Singapore", dialCode: "+65" },
  { iso: "AU", name: "Australia", dialCode: "+61" },
  { iso: "CA", name: "Canada", dialCode: "+1" },
  { iso: "DE", name: "Germany", dialCode: "+49" },
  { iso: "FR", name: "France", dialCode: "+33" },
  { iso: "JP", name: "Japan", dialCode: "+81" },
  { iso: "KR", name: "South Korea", dialCode: "+82" },
  { iso: "NL", name: "Netherlands", dialCode: "+31" },
  { iso: "CH", name: "Switzerland", dialCode: "+41" },
  { iso: "SE", name: "Sweden", dialCode: "+46" },
  { iso: "IE", name: "Ireland", dialCode: "+353" },
  { iso: "NZ", name: "New Zealand", dialCode: "+64" },
  { iso: "MY", name: "Malaysia", dialCode: "+60" },
  { iso: "ID", name: "Indonesia", dialCode: "+62" },
  { iso: "TH", name: "Thailand", dialCode: "+66" },
  { iso: "VN", name: "Vietnam", dialCode: "+84" },
  { iso: "PH", name: "Philippines", dialCode: "+63" },
  { iso: "SA", name: "Saudi Arabia", dialCode: "+966" },
  { iso: "QA", name: "Qatar", dialCode: "+974" },
  { iso: "OM", name: "Oman", dialCode: "+968" },
  { iso: "KW", name: "Kuwait", dialCode: "+965" },
  { iso: "BH", name: "Bahrain", dialCode: "+973" },
  { iso: "BD", name: "Bangladesh", dialCode: "+880" },
  { iso: "LK", name: "Sri Lanka", dialCode: "+94" },
  { iso: "NP", name: "Nepal", dialCode: "+977" },
  { iso: "ZA", name: "South Africa", dialCode: "+27" },
  { iso: "KE", name: "Kenya", dialCode: "+254" },
  { iso: "NG", name: "Nigeria", dialCode: "+234" },
  { iso: "BR", name: "Brazil", dialCode: "+55" },
  { iso: "MX", name: "Mexico", dialCode: "+52" },
  { iso: "IT", name: "Italy", dialCode: "+39" },
  { iso: "ES", name: "Spain", dialCode: "+34" },
  { iso: "PL", name: "Poland", dialCode: "+48" },
  { iso: "IL", name: "Israel", dialCode: "+972" },
];

export function findCountryByName(name?: string): CountryMeta | undefined {
  const norm = (name || "").trim().toLowerCase();
  if (!norm) return undefined;
  return COUNTRIES_LIST.find((c) => c.name.toLowerCase() === norm);
}

/**
 * Renders crisp colored inline SVG country flags across Windows, macOS, and Linux
 * (since Windows desktop browsers omit colored regional indicator emoji glyphs).
 */
export function CountryFlag({ iso, className = "h-3.5 w-5" }: { iso?: string; className?: string }) {
  switch (iso) {
    case "IN":
      return (
        <svg viewBox="0 0 24 16" className={`${className} shrink-0 rounded-[2px] border border-black/10`} aria-hidden="true">
          <rect width="24" height="5.33" y="0" fill="#FF9933" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.33" y="10.67" fill="#138808" />
          <circle cx="12" cy="8" r="1.9" fill="none" stroke="#000080" strokeWidth="0.7" />
        </svg>
      );
    case "US":
      return (
        <svg viewBox="0 0 24 16" className={`${className} shrink-0 rounded-[2px] border border-black/10`} aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="24" height="2.3" y="0" fill="#B22234" />
          <rect width="24" height="2.3" y="4.6" fill="#B22234" />
          <rect width="24" height="2.3" y="9.2" fill="#B22234" />
          <rect width="24" height="2.2" y="13.8" fill="#B22234" />
          <rect width="11" height="9" fill="#3C3B6E" />
        </svg>
      );
    case "GB":
      return (
        <svg viewBox="0 0 24 16" className={`${className} shrink-0 rounded-[2px] border border-black/10`} aria-hidden="true">
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.4" />
          <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.4" />
        </svg>
      );
    case "AE":
      return (
        <svg viewBox="0 0 24 16" className={`${className} shrink-0 rounded-[2px] border border-black/10`} aria-hidden="true">
          <rect width="24" height="5.33" y="0" fill="#00732F" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.33" y="10.67" fill="#000000" />
          <rect width="6" height="16" fill="#FF0000" />
        </svg>
      );
    case "SG":
      return (
        <svg viewBox="0 0 24 16" className={`${className} shrink-0 rounded-[2px] border border-black/10`} aria-hidden="true">
          <rect width="24" height="8" y="0" fill="#EF3340" />
          <rect width="24" height="8" y="8" fill="#FFFFFF" />
          <circle cx="6.5" cy="4" r="2.2" fill="#FFFFFF" />
          <circle cx="7.4" cy="4" r="1.9" fill="#EF3340" />
        </svg>
      );
    case "AU":
    case "NZ":
      return (
        <svg viewBox="0 0 24 16" className={`${className} shrink-0 rounded-[2px] border border-black/10`} aria-hidden="true">
          <rect width="24" height="16" fill="#00008B" />
          <rect width="10" height="7" fill="#FFFFFF" />
          <path d="M5 0V7M0 3.5H10" stroke="#C8102E" strokeWidth="1.6" />
          <circle cx="18" cy="5" r="1" fill="#FFFFFF" />
          <circle cx="16" cy="10" r="1" fill="#FFFFFF" />
          <circle cx="20" cy="11" r="1" fill="#FFFFFF" />
        </svg>
      );
    case "CA":
      return (
        <svg viewBox="0 0 24 16" className={`${className} shrink-0 rounded-[2px] border border-black/10`} aria-hidden="true">
          <rect width="6" height="16" x="0" fill="#FF0000" />
          <rect width="12" height="16" x="6" fill="#FFFFFF" />
          <rect width="6" height="16" x="18" fill="#FF0000" />
          <circle cx="12" cy="8" r="2.6" fill="#FF0000" />
        </svg>
      );
    case "DE":
      return (
        <svg viewBox="0 0 24 16" className={`${className} shrink-0 rounded-[2px] border border-black/10`} aria-hidden="true">
          <rect width="24" height="5.33" y="0" fill="#000000" />
          <rect width="24" height="5.34" y="5.33" fill="#DD0000" />
          <rect width="24" height="5.33" y="10.67" fill="#FFCE00" />
        </svg>
      );
    case "FR":
      return (
        <svg viewBox="0 0 24 16" className={`${className} shrink-0 rounded-[2px] border border-black/10`} aria-hidden="true">
          <rect width="8" height="16" x="0" fill="#002395" />
          <rect width="8" height="16" x="8" fill="#FFFFFF" />
          <rect width="8" height="16" x="16" fill="#ED2939" />
        </svg>
      );
    case "JP":
      return (
        <svg viewBox="0 0 24 16" className={`${className} shrink-0 rounded-[2px] border border-black/10`} aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="4" fill="#BC002D" />
        </svg>
      );
    default:
      if (iso) {
        return (
          <span
            className="inline-flex h-4 w-5 shrink-0 items-center justify-center rounded-[3px] border border-border bg-muted text-[9px] font-bold tracking-tight text-foreground dark:border-white/15 dark:bg-slate-800 dark:text-slate-200"
            aria-hidden="true"
          >
            {iso}
          </span>
        );
      }
      return <Globe className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
  }
}
