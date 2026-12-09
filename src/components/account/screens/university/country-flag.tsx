"use client";

import { useState } from "react";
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
  { iso: "AF", name: "Afghanistan", dialCode: "+93" },
  { iso: "AL", name: "Albania", dialCode: "+355" },
  { iso: "DZ", name: "Algeria", dialCode: "+213" },
  { iso: "AD", name: "Andorra", dialCode: "+376" },
  { iso: "AO", name: "Angola", dialCode: "+244" },
  { iso: "AG", name: "Antigua and Barbuda", dialCode: "+1-268" },
  { iso: "AR", name: "Argentina", dialCode: "+54" },
  { iso: "AM", name: "Armenia", dialCode: "+374" },
  { iso: "AT", name: "Austria", dialCode: "+43" },
  { iso: "AZ", name: "Azerbaijan", dialCode: "+994" },
  { iso: "BS", name: "Bahamas", dialCode: "+1-242" },
  { iso: "BB", name: "Barbados", dialCode: "+1-246" },
  { iso: "BY", name: "Belarus", dialCode: "+375" },
  { iso: "BE", name: "Belgium", dialCode: "+32" },
  { iso: "BZ", name: "Belize", dialCode: "+501" },
  { iso: "BJ", name: "Benin", dialCode: "+229" },
  { iso: "BT", name: "Bhutan", dialCode: "+975" },
  { iso: "BO", name: "Bolivia", dialCode: "+591" },
  { iso: "BA", name: "Bosnia and Herzegovina", dialCode: "+387" },
  { iso: "BW", name: "Botswana", dialCode: "+267" },
  { iso: "BN", name: "Brunei", dialCode: "+673" },
  { iso: "BG", name: "Bulgaria", dialCode: "+359" },
  { iso: "BF", name: "Burkina Faso", dialCode: "+226" },
  { iso: "BI", name: "Burundi", dialCode: "+257" },
  { iso: "CV", name: "Cabo Verde", dialCode: "+238" },
  { iso: "KH", name: "Cambodia", dialCode: "+855" },
  { iso: "CM", name: "Cameroon", dialCode: "+237" },
  { iso: "CF", name: "Central African Republic", dialCode: "+236" },
  { iso: "TD", name: "Chad", dialCode: "+235" },
  { iso: "CL", name: "Chile", dialCode: "+56" },
  { iso: "CN", name: "China", dialCode: "+86" },
  { iso: "CO", name: "Colombia", dialCode: "+57" },
  { iso: "KM", name: "Comoros", dialCode: "+269" },
  { iso: "CG", name: "Congo", dialCode: "+242" },
  { iso: "CD", name: "Congo (DRC)", dialCode: "+243" },
  { iso: "CR", name: "Costa Rica", dialCode: "+506" },
  { iso: "CI", name: "Côte d'Ivoire", dialCode: "+225" },
  { iso: "HR", name: "Croatia", dialCode: "+385" },
  { iso: "CU", name: "Cuba", dialCode: "+53" },
  { iso: "CY", name: "Cyprus", dialCode: "+357" },
  { iso: "CZ", name: "Czechia", dialCode: "+420" },
  { iso: "DK", name: "Denmark", dialCode: "+45" },
  { iso: "DJ", name: "Djibouti", dialCode: "+253" },
  { iso: "DM", name: "Dominica", dialCode: "+1-767" },
  { iso: "DO", name: "Dominican Republic", dialCode: "+1-809" },
  { iso: "EC", name: "Ecuador", dialCode: "+593" },
  { iso: "EG", name: "Egypt", dialCode: "+20" },
  { iso: "SV", name: "El Salvador", dialCode: "+503" },
  { iso: "GQ", name: "Equatorial Guinea", dialCode: "+240" },
  { iso: "ER", name: "Eritrea", dialCode: "+291" },
  { iso: "EE", name: "Estonia", dialCode: "+372" },
  { iso: "SZ", name: "Eswatini", dialCode: "+268" },
  { iso: "ET", name: "Ethiopia", dialCode: "+251" },
  { iso: "FJ", name: "Fiji", dialCode: "+679" },
  { iso: "FI", name: "Finland", dialCode: "+358" },
  { iso: "GA", name: "Gabon", dialCode: "+241" },
  { iso: "GM", name: "Gambia", dialCode: "+220" },
  { iso: "GE", name: "Georgia", dialCode: "+995" },
  { iso: "GH", name: "Ghana", dialCode: "+233" },
  { iso: "GR", name: "Greece", dialCode: "+30" },
  { iso: "GD", name: "Grenada", dialCode: "+1-473" },
  { iso: "GT", name: "Guatemala", dialCode: "+502" },
  { iso: "GN", name: "Guinea", dialCode: "+224" },
  { iso: "GW", name: "Guinea-Bissau", dialCode: "+245" },
  { iso: "GY", name: "Guyana", dialCode: "+592" },
  { iso: "HT", name: "Haiti", dialCode: "+509" },
  { iso: "HN", name: "Honduras", dialCode: "+504" },
  { iso: "HK", name: "Hong Kong", dialCode: "+852" },
  { iso: "HU", name: "Hungary", dialCode: "+36" },
  { iso: "IS", name: "Iceland", dialCode: "+354" },
  { iso: "IR", name: "Iran", dialCode: "+98" },
  { iso: "IQ", name: "Iraq", dialCode: "+964" },
  { iso: "JM", name: "Jamaica", dialCode: "+1-876" },
  { iso: "JO", name: "Jordan", dialCode: "+962" },
  { iso: "KZ", name: "Kazakhstan", dialCode: "+7" },
  { iso: "KI", name: "Kiribati", dialCode: "+686" },
  { iso: "KP", name: "North Korea", dialCode: "+850" },
  { iso: "KG", name: "Kyrgyzstan", dialCode: "+996" },
  { iso: "LA", name: "Laos", dialCode: "+856" },
  { iso: "LV", name: "Latvia", dialCode: "+371" },
  { iso: "LB", name: "Lebanon", dialCode: "+961" },
  { iso: "LS", name: "Lesotho", dialCode: "+266" },
  { iso: "LR", name: "Liberia", dialCode: "+231" },
  { iso: "LY", name: "Libya", dialCode: "+218" },
  { iso: "LI", name: "Liechtenstein", dialCode: "+423" },
  { iso: "LT", name: "Lithuania", dialCode: "+370" },
  { iso: "LU", name: "Luxembourg", dialCode: "+352" },
  { iso: "MO", name: "Macao", dialCode: "+853" },
  { iso: "MG", name: "Madagascar", dialCode: "+261" },
  { iso: "MW", name: "Malawi", dialCode: "+265" },
  { iso: "MV", name: "Maldives", dialCode: "+960" },
  { iso: "ML", name: "Mali", dialCode: "+223" },
  { iso: "MT", name: "Malta", dialCode: "+356" },
  { iso: "MH", name: "Marshall Islands", dialCode: "+692" },
  { iso: "MR", name: "Mauritania", dialCode: "+222" },
  { iso: "MU", name: "Mauritius", dialCode: "+230" },
  { iso: "FM", name: "Micronesia", dialCode: "+691" },
  { iso: "MD", name: "Moldova", dialCode: "+373" },
  { iso: "MC", name: "Monaco", dialCode: "+377" },
  { iso: "MN", name: "Mongolia", dialCode: "+976" },
  { iso: "ME", name: "Montenegro", dialCode: "+382" },
  { iso: "MA", name: "Morocco", dialCode: "+212" },
  { iso: "MZ", name: "Mozambique", dialCode: "+258" },
  { iso: "MM", name: "Myanmar", dialCode: "+95" },
  { iso: "NA", name: "Namibia", dialCode: "+264" },
  { iso: "NR", name: "Nauru", dialCode: "+674" },
  { iso: "NI", name: "Nicaragua", dialCode: "+505" },
  { iso: "NE", name: "Niger", dialCode: "+227" },
  { iso: "MK", name: "North Macedonia", dialCode: "+389" },
  { iso: "NO", name: "Norway", dialCode: "+47" },
  { iso: "PK", name: "Pakistan", dialCode: "+92" },
  { iso: "PW", name: "Palau", dialCode: "+680" },
  { iso: "PS", name: "Palestine", dialCode: "+970" },
  { iso: "PA", name: "Panama", dialCode: "+507" },
  { iso: "PG", name: "Papua New Guinea", dialCode: "+675" },
  { iso: "PY", name: "Paraguay", dialCode: "+595" },
  { iso: "PE", name: "Peru", dialCode: "+51" },
  { iso: "PT", name: "Portugal", dialCode: "+351" },
  { iso: "RO", name: "Romania", dialCode: "+40" },
  { iso: "RU", name: "Russia", dialCode: "+7" },
  { iso: "RW", name: "Rwanda", dialCode: "+250" },
  { iso: "KN", name: "Saint Kitts and Nevis", dialCode: "+1-869" },
  { iso: "LC", name: "Saint Lucia", dialCode: "+1-758" },
  { iso: "VC", name: "Saint Vincent and the Grenadines", dialCode: "+1-784" },
  { iso: "WS", name: "Samoa", dialCode: "+685" },
  { iso: "SM", name: "San Marino", dialCode: "+378" },
  { iso: "ST", name: "Sao Tome and Principe", dialCode: "+239" },
  { iso: "SN", name: "Senegal", dialCode: "+221" },
  { iso: "RS", name: "Serbia", dialCode: "+381" },
  { iso: "SC", name: "Seychelles", dialCode: "+248" },
  { iso: "SL", name: "Sierra Leone", dialCode: "+232" },
  { iso: "SK", name: "Slovakia", dialCode: "+421" },
  { iso: "SI", name: "Slovenia", dialCode: "+386" },
  { iso: "SB", name: "Solomon Islands", dialCode: "+677" },
  { iso: "SO", name: "Somalia", dialCode: "+252" },
  { iso: "SS", name: "South Sudan", dialCode: "+211" },
  { iso: "SD", name: "Sudan", dialCode: "+249" },
  { iso: "SR", name: "Suriname", dialCode: "+597" },
  { iso: "SY", name: "Syria", dialCode: "+963" },
  { iso: "TW", name: "Taiwan", dialCode: "+886" },
  { iso: "TJ", name: "Tajikistan", dialCode: "+992" },
  { iso: "TZ", name: "Tanzania", dialCode: "+255" },
  { iso: "TL", name: "Timor-Leste", dialCode: "+670" },
  { iso: "TG", name: "Togo", dialCode: "+228" },
  { iso: "TO", name: "Tonga", dialCode: "+676" },
  { iso: "TT", name: "Trinidad and Tobago", dialCode: "+1-868" },
  { iso: "TN", name: "Tunisia", dialCode: "+216" },
  { iso: "TR", name: "Turkey", dialCode: "+90" },
  { iso: "TM", name: "Turkmenistan", dialCode: "+993" },
  { iso: "TV", name: "Tuvalu", dialCode: "+688" },
  { iso: "UG", name: "Uganda", dialCode: "+256" },
  { iso: "UA", name: "Ukraine", dialCode: "+380" },
  { iso: "UY", name: "Uruguay", dialCode: "+598" },
  { iso: "UZ", name: "Uzbekistan", dialCode: "+998" },
  { iso: "VU", name: "Vanuatu", dialCode: "+678" },
  { iso: "VA", name: "Vatican City", dialCode: "+379" },
  { iso: "VE", name: "Venezuela", dialCode: "+58" },
  { iso: "YE", name: "Yemen", dialCode: "+967" },
  { iso: "ZM", name: "Zambia", dialCode: "+260" },
  { iso: "ZW", name: "Zimbabwe", dialCode: "+263" },
];

export function findCountryByName(name?: string): CountryMeta | undefined {
  const norm = (name || "").trim().toLowerCase();
  if (!norm) return undefined;
  return COUNTRIES_LIST.find((c) => c.name.toLowerCase() === norm);
}

function RemoteFlag({ iso, className }: { iso: string; className: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        className="inline-flex h-4 w-5 shrink-0 items-center justify-center rounded-[3px] border border-border bg-muted text-[9px] font-bold tracking-tight text-foreground dark:border-white/15 dark:bg-slate-800 dark:text-slate-200"
        aria-hidden="true"
      >
        {iso}
      </span>
    );
  }
  return (
    <img
      src={`https://flagcdn.com/w40/${iso.toLowerCase()}.png`}
      alt=""
      className={`${className} shrink-0 rounded-[2px] border border-black/10 object-cover`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

/**
 * Renders crisp colored country flags across Windows, macOS, and Linux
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
        return <RemoteFlag iso={iso} className={className} />;
      }
      return <Globe className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
  }
}
