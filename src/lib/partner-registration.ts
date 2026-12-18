import { buildPartnerDocumentRequirements } from "./partner-document-rules";
import { validatePinCodesInput } from "./partner-geo-options";
import {
  HEARD_ABOUT_OPTIONS,
  isNonNegIntString,
  isNonNegNumString,
  validatePhoneWithCode,
  validateUrlField,
} from "./university-registration";

export type PartnerRegModel = "CENTRE" | "SERVICE" | "TECHNOLOGY" | "AI" | "RECRUITMENT";

export type PartnerSectionNavId =
  | "partner-basic"
  | "partner-profile"
  | "partner-financial"
  | "partner-territory"
  | "partner-experience"
  | "partner-specific"
  | "partner-industry"
  | "partner-documents"
  | "partner-review";

export type PartnerStepId =
  | "basic"
  | "profile"
  | "financial"
  | "territory"
  | "experience"
  | "centre"
  | "services"
  | "technology"
  | "aifocus"
  | "hiring"
  | "industry"
  | "documents"
  | "review";

export type PartnerDocStatus =
  | "Not Uploaded"
  | "Marked Ready"
  | "Uploaded"
  | "Pending Verification"
  | "Verified"
  | "Rejected";

export interface UploadedPartnerDoc {
  id: string;
  docName: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  status: PartnerDocStatus;
  rejectionReason?: string;
}

export type ExperienceLevel = "Beginner" | "Intermediate" | "Advanced" | "Expert";

export interface DomainExperienceEntry {
  years: string;
  level: ExperienceLevel | "";
}

export interface ExperienceCategoryGroup {
  id: string;
  label: string;
  description: string;
  categories: readonly string[];
}

export interface PartnerFormState {
  model: PartnerRegModel;
  applicantName: string;
  applicantDesignation: string;
  customApplicantDesignation: string;
  businessName: string;
  businessType: string;
  customBusinessType: string;
  email: string;
  alternateEmail: string;
  countryCode: string;
  phone: string;
  alternatePhone: string;
  website: string;
  linkedinUrl: string;
  gstin: string;
  panNumber: string;
  heardAbout: string;
  customHeardAbout: string;
  city: string;
  state: string;
  country: string;
  yearsInBusiness: string;
  employeeCount: string;
  annualTurnover: string;
  industryVerticals: string[];
  companySummary: string;
  marketingCapability: "" | "NONE" | "BASIC" | "LOW" | "MODERATE" | "STRONG" | "DEDICATED";
  educationBusiness: boolean;
  studentNetwork: boolean;
  corporateNetwork: boolean;
  collegeNetwork: boolean;
  placementBackground: boolean;
  govtSkillingExperience: boolean;
  salesTeam: boolean;
  marketingTeam: boolean;
  counsellingTeam: boolean;
  technicalTeam: boolean;
  placementTeam: boolean;
  complianceTeam: boolean;
  supportTeam: boolean;
  financeTeam: boolean;
  investmentCapacity: string;
  fundingSource: string;
  commercialModel: string;
  launchTimeline: string;
  gstRegistered: boolean;
  workingCapitalReady: boolean;
  expectedMonthlyRevenue: string;
  expectedStudents: string;
  preferredCity: string;
  preferredState: string;
  preferredCountry: string;
  district: string;
  pinCodes: string;
  targetMarket: string;
  targetMarketCategories: string[];
  territoryAudience: string;
  territoryScope: string;
  exclusivityPreference: string;
  localOfficeStatus: string;
  additionalTargetCities: string[];
  languagesSupported: string[];
  experienceAreas: string[];
  customExperienceArea: string;
  domainExperienceDetails: Record<string, DomainExperienceEntry>;
  overallExperienceLevel: ExperienceLevel | "";
  isNewEntrant: boolean;
  domainExperienceYears: string;
  candidatesImpactedBand: string;
  operatedFranchiseBefore: boolean;
  previousFranchiseChoice: "YES" | "NO" | "";
  previousBrandReference: string;
  previousFranchiseYears: string;
  previousFranchiseCity: string;
  notableAchievements: string;
  awardsRecognition: string;
  notableClients: string;
  previousPartnerships: string;
  centreName: string;
  centreAddress: string;
  centreArea: string;
  centreOwnership: string;
  centreSeats: string;
  centreClassrooms: string;
  centreLabs: string;
  centreReadiness: string;
  centreAmenities: string[];
  centreBatchModes: string[];
  inspectionAvailability: string;
  serviceDeliveryModel: string;
  serviceSlaWindow: string;
  serviceClientCoverage: string;
  techPartnerTier: string;
  techCloudInfra: string[];
  techSupportModel: string;
  certifiedEngineersCount: string;
  aiDeploymentPreference: string;
  aiComplianceStandards: string[];
  aiPortfolioUrl: string;
  customModelOtherNote: string;
  hiringDomains: string[];
  sourcingChannels: string[];
  recruiterTeamSize: string;
  annualPlacements: string;
  employerNetworkSize: string;
  avgTimeToFill: string;
  hiringSeniorityLevels: string[];
  atsPlatformUsed: string;
  placementGuarantee: boolean;
  rpoCapability: boolean;
  primaryIndustry: string;
  customPrimaryIndustry: string;
  industrySubSector: string;
  customIndustrySubSector: string;
  businessServiceCategory: string;
  customBusinessServiceCategory: string;
  industryDomain: string;
  customIndustryDomain: string;
  specializations: string[];
  customSpecialization: string;
  associatedTechnologies: string[];
  customAssociatedTechnology: string;
  targetCustomerSegments: string[];
  customTargetCustomerSegment: string;
  documents: string[];
  uploadedDocs: Record<string, UploadedPartnerDoc>;
  authorizedSignatoryName: string;
  declaration: boolean;
}

export const PARTNER_DRAFT_KEY = "jobsonn_account_partner_registration_v1";

export const INITIAL_PARTNER_FORM: PartnerFormState = {
  model: "CENTRE",
  applicantName: "",
  applicantDesignation: "",
  customApplicantDesignation: "",
  businessName: "",
  businessType: "",
  customBusinessType: "",
  email: "",
  alternateEmail: "",
  countryCode: "+91",
  phone: "",
  alternatePhone: "",
  website: "",
  linkedinUrl: "",
  gstin: "",
  panNumber: "",
  heardAbout: "",
  customHeardAbout: "",
  city: "",
  state: "",
  country: "India",
  yearsInBusiness: "",
  employeeCount: "",
  annualTurnover: "",
  industryVerticals: [],
  companySummary: "",
  marketingCapability: "MODERATE",
  educationBusiness: false,
  studentNetwork: false,
  corporateNetwork: false,
  collegeNetwork: false,
  placementBackground: false,
  govtSkillingExperience: false,
  salesTeam: false,
  marketingTeam: false,
  counsellingTeam: false,
  technicalTeam: false,
  placementTeam: false,
  complianceTeam: false,
  supportTeam: false,
  financeTeam: false,
  investmentCapacity: "",
  fundingSource: "",
  commercialModel: "",
  launchTimeline: "",
  gstRegistered: false,
  workingCapitalReady: false,
  expectedMonthlyRevenue: "",
  expectedStudents: "",
  preferredCity: "",
  preferredState: "",
  preferredCountry: "India",
  district: "",
  pinCodes: "",
  targetMarket: "",
  targetMarketCategories: [],
  territoryAudience: "",
  territoryScope: "",
  exclusivityPreference: "",
  localOfficeStatus: "",
  additionalTargetCities: [],
  languagesSupported: [],
  experienceAreas: [],
  customExperienceArea: "",
  domainExperienceDetails: {},
  overallExperienceLevel: "",
  isNewEntrant: false,
  domainExperienceYears: "",
  candidatesImpactedBand: "",
  operatedFranchiseBefore: false,
  previousFranchiseChoice: "",
  previousBrandReference: "",
  previousFranchiseYears: "",
  previousFranchiseCity: "",
  notableAchievements: "",
  awardsRecognition: "",
  notableClients: "",
  previousPartnerships: "",
  centreName: "",
  centreAddress: "",
  centreArea: "",
  centreOwnership: "Leased",
  centreSeats: "",
  centreClassrooms: "",
  centreLabs: "",
  centreReadiness: "",
  centreAmenities: [],
  centreBatchModes: [],
  inspectionAvailability: "",
  serviceDeliveryModel: "",
  serviceSlaWindow: "",
  serviceClientCoverage: "",
  techPartnerTier: "",
  techCloudInfra: [],
  techSupportModel: "",
  certifiedEngineersCount: "",
  aiDeploymentPreference: "",
  aiComplianceStandards: [],
  aiPortfolioUrl: "",
  customModelOtherNote: "",
  hiringDomains: [],
  sourcingChannels: [],
  recruiterTeamSize: "",
  annualPlacements: "",
  employerNetworkSize: "",
  avgTimeToFill: "",
  hiringSeniorityLevels: [],
  atsPlatformUsed: "",
  placementGuarantee: false,
  rpoCapability: false,
  primaryIndustry: "",
  customPrimaryIndustry: "",
  industrySubSector: "",
  customIndustrySubSector: "",
  businessServiceCategory: "",
  customBusinessServiceCategory: "",
  industryDomain: "",
  customIndustryDomain: "",
  specializations: [],
  customSpecialization: "",
  associatedTechnologies: [],
  customAssociatedTechnology: "",
  targetCustomerSegments: [],
  customTargetCustomerSegment: "",
  documents: [],
  uploadedDocs: {},
  authorizedSignatoryName: "",
  declaration: false,
};

export const PARTNER_MODEL_OPTIONS: {
  value: PartnerRegModel;
  label: string;
  shortDesc: string;
}[] = [
  { value: "CENTRE", label: "Training Centre", shortDesc: "Authorized skill & career campus" },
  { value: "SERVICE", label: "Service Partner", shortDesc: "Delivery, consulting & IT services" },
  { value: "TECHNOLOGY", label: "Technology Partner", shortDesc: "OEM, cloud & enterprise stack" },
  { value: "AI", label: "AI Solutions Partner", shortDesc: "Agentic AI, LLM & data systems" },
  { value: "RECRUITMENT", label: "Recruitment Partner", shortDesc: "Talent sourcing, RPO & hiring" },
];

export const BUSINESS_TYPES = [
  "Proprietorship",
  "Partnership",
  "Private Limited",
  "LLP",
  "One Person Company (OPC)",
  "Public Limited",
  "Section 8 / Trust / NGO",
  "Other",
];

export const PARTNER_DESIGNATION_OPTIONS = [
  "Founder / CEO",
  "Managing Director",
  "Co-Founder / Partner",
  "Director — Partnerships",
  "Centre Head / Principal",
  "Head of Delivery / Operations",
  "Head of Talent & Recruitment",
  "Authorized Signatory",
  "Other",
];

export { HEARD_ABOUT_OPTIONS };

export const YEARS_IN_BUSINESS_OPTIONS = [
  "Less than 1 year",
  "1–3 years",
  "3–5 years",
  "5–10 years",
  "10+ years",
];

export const EMPLOYEE_SIZE_OPTIONS = [
  { value: "1–5", label: "1–5 employees" },
  { value: "6–10", label: "6–10 employees" },
  { value: "11–25", label: "11–25 employees" },
  { value: "26–50", label: "26–50 employees" },
  { value: "51–100", label: "51–100 employees" },
  { value: "100+", label: "100+ employees" },
];

export const ANNUAL_TURNOVER_OPTIONS = [
  "Pre-revenue",
  "Below ₹10 lakh",
  "₹10–25 lakh",
  "₹25–50 lakh",
  "₹50 lakh–₹1 crore",
  "₹1–5 crore",
  "₹5 crore+",
];

export const INDUSTRY_VERTICAL_OPTIONS = [
  "EdTech & Higher Education",
  "IT Services & Software",
  "BFSI & FinTech",
  "Healthcare & Life Sciences",
  "Manufacturing & Automotive",
  "Retail & E-Commerce",
  "Telecom & Global Capability Centres",
  "Government & Public Sector",
  "Engineering & R&D",
];

export const INVESTMENT_OPTIONS = [
  { value: "Below ₹1 lakh", label: "Below ₹1 lakh" },
  { value: "₹1–5 lakh", label: "₹1–5 lakh" },
  { value: "₹5–10 lakh", label: "₹5–10 lakh" },
  { value: "₹10–25 lakh", label: "₹10–25 lakh" },
  { value: "₹25–50 lakh", label: "₹25–50 lakh" },
  { value: "₹50 lakh–₹1 crore", label: "₹50 lakh–₹1 crore" },
  { value: "₹1 crore+", label: "₹1 crore+" },
];

const LEGACY_INVESTMENT_MAP: Record<string, string> = {
  "<5L": "₹1–5 lakh",
  "5L-10L": "₹5–10 lakh",
  "10L-25L": "₹10–25 lakh",
  "25L-50L": "₹25–50 lakh",
  "50L+": "₹50 lakh–₹1 crore",
};

export function formatInvestmentLabel(val: string): string {
  return LEGACY_INVESTMENT_MAP[val] ?? val;
}

export const FUNDING_SOURCE_OPTIONS = [
  "Self-funded",
  "Business Revenue",
  "Bank Loan",
  "Investor Funding",
  "Government Grant",
  "Mixed Funding",
];

export const COMMERCIAL_MODEL_OPTIONS = [
  "Revenue Sharing",
  "Fixed Fee",
  "Subscription",
  "Per Candidate",
  "Per Student",
  "Project-based",
  "Hybrid",
];

export const LAUNCH_TIMELINE_OPTIONS = [
  "Immediately",
  "Within 30 Days",
  "1–3 Months",
  "3–6 Months",
  "6+ Months",
];

export const OWNERSHIP_OPTIONS = [
  { value: "Owned", label: "Owned" },
  { value: "Leased", label: "Leased" },
  { value: "Rented", label: "Rented" },
  { value: "Shared", label: "Shared" },
  { value: "Franchise", label: "Franchise" },
];

const LEGACY_OWNERSHIP_MAP: Record<string, string> = {
  OWNED: "Owned",
  LEASE: "Leased",
  RENTAL: "Rented",
};

export function normalizeOwnershipValue(val: string): string {
  return LEGACY_OWNERSHIP_MAP[val] ?? val;
}

export const MARKETING_OPTIONS: { value: PartnerFormState["marketingCapability"]; label: string; desc: string }[] = [
  { value: "NONE", label: "None", desc: "No active marketing activity yet" },
  { value: "BASIC", label: "Basic", desc: "Word-of-mouth & foundational outreach" },
  { value: "MODERATE", label: "Moderate", desc: "Local promotions, digital ads & references" },
  { value: "STRONG", label: "Strong", desc: "Consistent lead-gen campaigns & funnel" },
  { value: "DEDICATED", label: "Dedicated Marketing Team", desc: "Full-time marketing team & budget" },
];

export function formatMarketingLabel(val: PartnerFormState["marketingCapability"]): string {
  if (val === "LOW") return "Basic";
  return MARKETING_OPTIONS.find((m) => m.value === val)?.label ?? val;
}

export const TERRITORY_SCOPE_OPTIONS = [
  "Local City",
  "District",
  "State",
  "Multiple States",
  "Pan India",
  "International",
];

export const EXCLUSIVITY_OPTIONS = [
  "Exclusive",
  "Non-exclusive",
  "Open to Discussion",
];

export const TARGET_MARKET_CATEGORIES = [
  "B2B",
  "B2C",
  "B2G",
  "Educational Institutions",
  "Enterprises",
  "Government",
];

export const LOCAL_OFFICE_STATUS_OPTIONS = [
  "Existing Office Operational",
  "Premises Shortlisted / Under Negotiation",
  "New Setup Planned Post-Approval",
  "Remote / Distributed Operations",
];

export const COMMON_CITY_SUGGESTIONS = [
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Mumbai",
  "Pune",
  "Delhi NCR",
  "Kolkata",
  "Ahmedabad",
  "Coimbatore",
  "Jaipur",
  "Kochi",
  "Chandigarh",
  "Indore",
  "Visakhapatnam",
];

export const LANGUAGE_OPTIONS = [
  "English",
  "Hindi",
  "Tamil",
  "Telugu",
  "Kannada",
  "Malayalam",
  "Marathi",
  "Bengali",
  "Gujarati",
  "Punjabi",
  "Odia",
];

export const OTHER_EXPERIENCE_CATEGORY = "Other" as const;

export const EXPERIENCE_LEVEL_OPTIONS: readonly {
  value: ExperienceLevel;
  label: string;
  description: string;
}[] = [
  { value: "Beginner", label: "Beginner", description: "0–1 yrs · Foundational" },
  { value: "Intermediate", label: "Intermediate", description: "1–3 yrs · Independent" },
  { value: "Advanced", label: "Advanced", description: "3–7 yrs · Senior track record" },
  { value: "Expert", label: "Expert", description: "7+ yrs · Practice leader" },
];

/**
 * Scalable registry of experience category groups.
 * Add new industries or service verticals here and `EXPERIENCE_AREAS` updates automatically.
 */
export const EXPERIENCE_CATEGORY_GROUPS: readonly ExperienceCategoryGroup[] = [
  {
    id: "recruitment-workforce",
    label: "Recruitment & Workforce Management",
    description: "Talent acquisition, staffing models, campus pipelines, and global hiring",
    categories: [
      "Recruitment",
      "Staffing & RPO",
      "Executive Search",
      "International Recruitment",
      "Campus Recruitment",
      "Gig Workforce",
      "Contract & Temp Staffing",
      "Volume & Bulk Hiring",
      "Workforce Management",
    ],
  },
  {
    id: "emerging-tech",
    label: "Technology & Emerging Tech",
    description: "Software, cloud, AI, data science, deep tech, and digital modernization",
    categories: [
      "IT",
      "Technology",
      "Cloud & Cybersecurity",
      "AI & Automation",
      "Data Science",
      "Robotics & IoT",
      "Semiconductor",
      "Digital Transformation",
      "SaaS & Enterprise Software",
    ],
  },
  {
    id: "industry-verticals",
    label: "Industry-Specific Sectors",
    description: "Specialized recruitment and delivery across regulated and high-growth verticals",
    categories: [
      "Healthcare",
      "FinTech",
      "Manufacturing",
      "Logistics",
      "BFSI & Insurance",
      "Pharma & Life Sciences",
      "Retail & E-Commerce",
      "Automotive & EV",
      "Telecom & 5G",
      "Energy & CleanTech",
      "GCC & Global Capability Centres",
    ],
  },
  {
    id: "consulting-services",
    label: "Business Consulting & Professional Services",
    description: "Advisory, outsourcing, commercial growth, and venture ecosystems",
    categories: [
      "Business Consulting",
      "HR Consulting",
      "BPO & KPO",
      "Startup & Venture Building",
      "Sales",
      "Marketing",
      "Enterprise B2B Sales",
      "Finance & Accounting Services",
      "Legal & Compliance Advisory",
    ],
  },
  {
    id: "education-skilling",
    label: "Education & Skilling",
    description: "Academic delivery, vocational training, EdTech, and government skilling",
    categories: [
      "Education",
      "Training",
      "EdTech & LMS Delivery",
      "Government / NSDC / CSR Skilling",
      "Corporate L&D",
    ],
  },
];

export const EXPERIENCE_AREAS: string[] = Array.from(
  new Set([
    ...EXPERIENCE_CATEGORY_GROUPS.flatMap((group) => group.categories),
    OTHER_EXPERIENCE_CATEGORY,
  ])
);

export const DOMAIN_EXPERIENCE_YEARS_OPTIONS = [
  "Less than 1 year",
  "1–3 years",
  "3–5 years",
  "5–10 years",
  "10+ years",
];

export const CANDIDATES_IMPACTED_OPTIONS = [
  "0",
  "1–100",
  "101–500",
  "501–1,000",
  "1,001–5,000",
  "5,000+",
];

export const CENTRE_READINESS_OPTIONS = [
  "Fully Operational",
  "Partially Ready",
  "Under Development",
  "Planned",
];

export const CENTRE_AMENITIES = [
  "High-Speed Fiber Wi-Fi",
  "Smart Board / Projector",
  "CCTV & Biometric Access",
  "UPS / Power Backup",
  "Dedicated Counselling Cabin",
  "Air Conditioning",
  "Wheelchair Accessibility",
  "Near Transit / Metro",
];

export const CENTRE_BATCH_MODES = [
  "Classroom-based",
  "Online / Virtual",
  "Hybrid",
  "Weekend Batches",
  "Weekday Batches",
  "Corporate / On-site Training",
];

export const BASE_DOCS = [
  "PAN card",
  "Aadhaar of proprietors / partners",
  "GST certificate",
  "Business registration proof",
];

export const CENTRE_DOCS = ["Photos of premises", "Lease deed or ownership proof"];

export const EXTRA_DOCS: Record<Exclude<PartnerRegModel, "CENTRE">, string[]> = {
  SERVICE: ["Client contracts or SLA templates sample"],
  TECHNOLOGY: ["OEM partner certificates"],
  AI: ["Solution portfolio or POC writeups"],
  RECRUITMENT: ["Client mandates or placement agreements sample"],
};

export function getRequiredDocsForModel(model: PartnerRegModel): string[] {
  return [...BASE_DOCS, ...(model === "CENTRE" ? CENTRE_DOCS : EXTRA_DOCS[model])];
}

export const OPTIONAL_SUPPORTING_DOCS = [
  "Cancelled Cheque / Bank NEFT Mandate",
  "Company Profile / Capability Deck",
  "MSME / Udyam Certificate (if applicable)",
  "Signed Partner NDA / Commercial Term Sheet",
];

export const SERVICE_CATEGORIES = [
  "Managed IT Support",
  "Cloud Migration & DevOps",
  "Cybersecurity Audit",
  "IT Staff Augmentation",
  "Application Development",
  "Data & Analytics",
  "Helpdesk Outsourcing",
  "Other",
];

export const SERVICE_CAPACITY_OPTIONS = ["Early stage", "Growing", "Established", "Large-scale"];
export const SERVICE_DELIVERY_MODELS = ["Managed SLA", "Dedicated Pod / Retainer", "Time & Material", "Fixed-Scope Milestone"];
export const SERVICE_SLA_WINDOWS = ["24x7 Critical SLA", "Extended Business Hours (12x6)", "Standard Business Hours (9–6)"];

export const TECHNOLOGY_OEMS = ["Microsoft", "AWS", "Google Cloud", "Salesforce", "Atlassian", "Oracle", "SAP", "Zoho", "Other"];
export const TECHNOLOGY_STACKS = ["Cloud & DevOps", "Networking & Security", "ERP & CRM", "Data Platform", "Developer Tools"];
export const TECH_PARTNER_TIERS = ["Registered / Authorised", "Silver / Select Tier", "Gold / Premier Tier", "Platinum / Strategic Tier"];

export const AI_FOCUS_AREAS = [
  "Generative AI",
  "LLMs",
  "AI Agents",
  "NLP",
  "Computer Vision",
  "RAG & Vector Databases",
  "MLOps",
  "Predictive Analytics",
];

export const TECH_CLOUD_INFRA_OPTIONS = [
  "AWS",
  "Azure",
  "Google Cloud",
  "Hybrid Cloud / On-Premise",
  "Kubernetes & Containers",
  "Private VPC",
];

export const TECH_SUPPORT_MODEL_OPTIONS = [
  "24x7 Enterprise Support",
  "Dedicated Technical Account Manager",
  "L1 / L2 Managed Helpdesk",
  "Project / SLA Based",
];

export const SERVICE_CLIENT_COVERAGE_OPTIONS = [
  "Startups & SMBs",
  "Mid-Market Enterprises",
  "Large Enterprises & GCCs",
  "Universities & Educational Institutions",
  "Government & Public Sector",
  "Multi-Segment Coverage",
];

export const EMPLOYER_NETWORK_SIZE_OPTIONS = [
  "Under 10 active employers",
  "10–50 active employers",
  "50–200 active employers",
  "200+ active employers",
];

export const AI_READINESS = [
  "Production deployments",
  "Research/POC portfolio",
  "GPU compute access",
  "Labeled datasets",
  "MLOps pipelines",
];

export const AI_DEPLOYMENT_PREFERENCES = [
  "Cloud Managed / SaaS",
  "Private VPC / Hybrid",
  "On-Premise / Air-Gapped",
];

export const AI_COMPLIANCE_STANDARDS = [
  "ISO/IEC 27001",
  "SOC 2 Type II",
  "GDPR Ready",
  "DPDP Act Compliant",
  "HIPAA / Healthcare",
];

export const HIRING_DOMAINS = [
  "IT & Software",
  "BFSI",
  "Pharma & Healthcare",
  "Manufacturing",
  "FMCG Sales",
  "Retail & E-commerce",
  "Engineering",
  "GCC & Global Caps",
];

export const SOURCING_CHANNELS = [
  "Job portals",
  "LinkedIn Recruiter",
  "Internal database",
  "Referral network",
  "Campus tie-ups",
  "Walk-in drives",
  "Headhunter network",
];

export const RECRUITER_TEAM_OPTIONS = [
  { value: "1", label: "1 recruiter" },
  { value: "2-4", label: "2–4 recruiters" },
  { value: "5-9", label: "5–9 recruiters" },
  { value: "10-24", label: "10–24 recruiters" },
  { value: "25+", label: "25+ recruiters" },
];

export const ANNUAL_PLACEMENT_OPTIONS = [
  { value: "Under 20", label: "Under 20 placements / year" },
  { value: "20-50", label: "20–50 placements / year" },
  { value: "50-100", label: "50–100 placements / year" },
  { value: "100-200", label: "100–200 placements / year" },
  { value: "200+", label: "200+ placements / year" },
];

export const TIME_TO_FILL_OPTIONS = [
  "Under 7 days (Rapid Bench)",
  "7–14 days",
  "15–30 days",
  "30–45 days",
];

export const HIRING_SENIORITY_LEVELS = [
  "Freshers & Campus",
  "Early Career (1–3 yrs)",
  "Mid-Senior (3–8 yrs)",
  "Principal / Architects",
  "Executive & Leadership",
];

export const ATS_PLATFORM_OPTIONS = [
  "Zoho Recruit",
  "Lever / Greenhouse",
  "Darwinbox / Keka",
  "Naukri RMS",
  "Custom / In-house ATS",
  "Spreadsheets / Manual",
];

export const PARTNER_NAV_ORDER: PartnerSectionNavId[] = [
  "partner-basic",
  "partner-profile",
  "partner-financial",
  "partner-territory",
  "partner-experience",
  "partner-specific",
  "partner-industry",
  "partner-documents",
  "partner-review",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function safeStringArray(val: unknown): string[] {
  return Array.isArray(val) ? val.filter((x): x is string => typeof x === "string") : [];
}

const VALID_EXPERIENCE_LEVELS = new Set<string>(["Beginner", "Intermediate", "Advanced", "Expert"]);

function sanitizeExperienceLevel(val: unknown): ExperienceLevel | "" {
  return typeof val === "string" && VALID_EXPERIENCE_LEVELS.has(val) ? (val as ExperienceLevel) : "";
}

function sanitizeDomainExperienceDetails(raw: unknown): Record<string, DomainExperienceEntry> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, DomainExperienceEntry> = {};
  for (const [key, entry] of Object.entries(raw as Record<string, unknown>)) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const obj = entry as Record<string, unknown>;
    const years =
      typeof obj.years === "string"
        ? obj.years
        : typeof obj.years === "number" && Number.isFinite(obj.years)
          ? String(obj.years)
          : "";
    const level = sanitizeExperienceLevel(obj.level);
    result[key] = { years, level };
  }
  return result;
}

/** Hydrate legacy or partial localStorage Partner drafts safely without dropping any existing user data. */
export function hydratePartnerForm(raw?: Partial<PartnerFormState> | null, preserveEmpty = false): PartnerFormState {
  const baseDefaults: PartnerFormState = preserveEmpty
    ? { ...INITIAL_PARTNER_FORM, countryCode: "", country: "", marketingCapability: "", centreOwnership: "" }
    : INITIAL_PARTNER_FORM;
  if (!raw || typeof raw !== "object") return baseDefaults;
  const merged = { ...baseDefaults, ...raw };
  return {
    ...merged,
    industryVerticals: safeStringArray(raw.industryVerticals),
    targetMarketCategories: safeStringArray(raw.targetMarketCategories),
    additionalTargetCities: safeStringArray(raw.additionalTargetCities),
    languagesSupported: safeStringArray(raw.languagesSupported),
    experienceAreas: safeStringArray(raw.experienceAreas),
    customExperienceArea: typeof raw.customExperienceArea === "string" ? raw.customExperienceArea : "",
    domainExperienceDetails: sanitizeDomainExperienceDetails(raw.domainExperienceDetails),
    overallExperienceLevel: sanitizeExperienceLevel(raw.overallExperienceLevel),
    centreAmenities: safeStringArray(raw.centreAmenities),
    centreBatchModes: safeStringArray(raw.centreBatchModes),
    techCloudInfra: safeStringArray(raw.techCloudInfra),
    aiComplianceStandards: safeStringArray(raw.aiComplianceStandards),
    hiringDomains: safeStringArray(raw.hiringDomains),
    sourcingChannels: safeStringArray(raw.sourcingChannels),
    hiringSeniorityLevels: safeStringArray(raw.hiringSeniorityLevels),
    specializations: safeStringArray(raw.specializations),
    associatedTechnologies: safeStringArray(raw.associatedTechnologies),
    targetCustomerSegments: safeStringArray(raw.targetCustomerSegments),
    documents: safeStringArray(raw.documents),
    centreOwnership: raw.centreOwnership ? normalizeOwnershipValue(raw.centreOwnership) : (preserveEmpty ? "" : "Leased"),
    previousFranchiseChoice:
      raw.previousFranchiseChoice === "YES" || raw.previousFranchiseChoice === "NO"
        ? raw.previousFranchiseChoice
        : raw.operatedFranchiseBefore
          ? "YES"
          : "",
    uploadedDocs:
      raw.uploadedDocs && typeof raw.uploadedDocs === "object" && !Array.isArray(raw.uploadedDocs)
        ? raw.uploadedDocs
        : {},
    countryCode: typeof raw.countryCode === "string" && raw.countryCode.trim() ? raw.countryCode : (preserveEmpty ? "" : "+91"),
    country: typeof raw.country === "string" && raw.country.trim() ? raw.country : (preserveEmpty ? "" : "India"),
  };
}

export function resolvePartnerStepMeta(
  navId: PartnerSectionNavId,
  model: PartnerRegModel
): {
  stepId: PartnerStepId;
  title: string;
  description: string;
} {
  switch (navId) {
    case "partner-basic":
      return { stepId: "basic", title: "Basic Information", description: "Tell us about yourself, partnership track and organisation." };
    case "partner-profile":
      return { stepId: "profile", title: "Business Profile", description: "Help us understand your team scale, verticals and market reach." };
    case "partner-financial":
      return { stepId: "financial", title: "Financial Capability", description: "Indicative figures and commercial readiness to tailor your plan." };
    case "partner-territory":
      return { stepId: "territory", title: "Territory", description: "Where you want to operate, coverage scope and local presence." };
    case "partner-experience":
      return { stepId: "experience", title: "Experience", description: "Prior domains, scale delivered and relevant track record." };
    case "partner-specific":
      if (model === "SERVICE") return { stepId: "services", title: "Service Capabilities", description: "Service lines, delivery SLAs and engineering capacity." };
      if (model === "TECHNOLOGY") return { stepId: "technology", title: "Technology Partnerships", description: "Your OEM ecosystem, partner tiers and certified stack expertise." };
      if (model === "AI") return { stepId: "aifocus", title: "AI Focus & Readiness", description: "AI practice capabilities, deployment security and production readiness." };
      if (model === "RECRUITMENT") return { stepId: "hiring", title: "Hiring Network & Capability", description: "Hiring domains, sourcing channels, turnaround time and recruiter bench." };
      return { stepId: "centre", title: "Centre Requirements", description: "Details of the physical training centre, amenities and batch modes." };
    case "partner-industry":
      return {
        stepId: "industry",
        title: "Industry Hierarchy",
        description: "Classify your primary industry, sub-sector, service category, domain and specializations.",
      };
    case "partner-documents":
      return { stepId: "documents", title: "Documents & Declarations", description: "Verification checklist, optional uploads and final declaration." };
    case "partner-review":
      return { stepId: "review", title: "Review & Submit", description: "Review your complete partner application before submission." };
  }
}

function parseCsvList(v: string): string[] {
  return v
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}

/** Validate a single Partner Registration step; optional new fields never block unless invalid format is entered. */
const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

const PAN_ENTITY_TYPES: Record<string, string> = {
  P: "Individual",
  C: "Company",
  H: "Hindu Undivided Family (HUF)",
  F: "Firm / LLP",
  A: "Association of Persons (AOP)",
  T: "Trust",
  B: "Body of Individuals (BOI)",
  L: "Local Authority",
  J: "Artificial Juridical Person",
  G: "Government",
};

export function validateGstinValue(raw: string): {
  valid: boolean;
  normalized: string;
  stateCode?: string;
  embeddedPan?: string;
  error?: string;
} {
  const normalized = (raw || "").trim().toUpperCase();
  if (!normalized) {
    return { valid: false, normalized, error: "GSTIN / Tax Registration No. is required." };
  }
  if (!GSTIN_RE.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: "Invalid GSTIN format. Expected 15 characters (e.g. 07AABCU9603R1ZV).",
    };
  }
  const stateNum = Number(normalized.slice(0, 2));
  if ((stateNum < 1 || stateNum > 38) && stateNum !== 97 && stateNum !== 99) {
    return {
      valid: false,
      normalized,
      error: "Invalid GSTIN state code (must be 01–38, 97, or 99).",
    };
  }
  return {
    valid: true,
    normalized,
    stateCode: normalized.slice(0, 2),
    embeddedPan: normalized.slice(2, 12),
  };
}

export function validatePanValue(raw: string): {
  valid: boolean;
  normalized: string;
  entityType?: string;
  error?: string;
} {
  const normalized = (raw || "").trim().toUpperCase();
  if (!normalized) {
    return { valid: false, normalized, error: "Company PAN is required." };
  }
  if (!PAN_RE.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: "Invalid PAN format. Expected 10 characters (e.g. AABCU9603R).",
    };
  }
  const entityChar = normalized[3];
  const entityType = PAN_ENTITY_TYPES[entityChar] || "Registered Entity";
  return { valid: true, normalized, entityType };
}

export function validatePartnerStep(stepId: PartnerStepId, f: PartnerFormState): Record<string, string> {
  const e: Record<string, string> = {};
  if (stepId === "basic") {
    if (!f.applicantName.trim()) e.applicantName = "Applicant name is required.";
    if (!f.businessName.trim()) e.businessName = "Business name is required.";
    if (!f.email.trim()) e.email = "Email is required.";
    else if (!EMAIL_RE.test(f.email.trim())) e.email = "Enter a valid email address.";
    if (f.alternateEmail.trim() && !EMAIL_RE.test(f.alternateEmail.trim())) {
      e.alternateEmail = "Enter a valid alternate email address.";
    }
    const phoneDigits = f.phone.replace(/\D/g, "");
    if (!phoneDigits) e.phone = "Phone number is required.";
    else {
      const phoneErr = validatePhoneWithCode(f.phone, f.countryCode || "+91", f.country || "India");
      if (phoneErr) e.phone = phoneErr;
    }
    if (f.alternatePhone.trim()) {
      const altErr = validatePhoneWithCode(f.alternatePhone, f.countryCode || "+91", f.country || "India");
      if (altErr) e.alternatePhone = altErr;
    }
    const websiteErr = validateUrlField(f.website, "Website URL");
    if (websiteErr) e.website = websiteErr;
    const linkedinErr = validateUrlField(f.linkedinUrl, "LinkedIn profile URL");
    if (linkedinErr) e.linkedinUrl = linkedinErr;
    if (!f.country.trim()) e.country = "Country is required.";
    if (!f.city.trim()) e.city = "City is required.";
    if (!f.state.trim()) e.state = "State is required.";
  } else if (stepId === "profile") {
    const yrs = f.yearsInBusiness.trim();
    if (yrs && !YEARS_IN_BUSINESS_OPTIONS.includes(yrs) && !isNonNegIntString(yrs)) {
      e.yearsInBusiness = "Select a business tenure bracket or enter a whole non-negative number.";
    }
  } else if (stepId === "financial") {
    if (f.expectedMonthlyRevenue.trim() && !isNonNegNumString(f.expectedMonthlyRevenue)) {
      e.expectedMonthlyRevenue = "Expected monthly business volume must be a non-negative number.";
    }
    if (f.model === "CENTRE" && f.expectedStudents.trim() && !isNonNegIntString(f.expectedStudents)) {
      e.expectedStudents = "Expected students must be a whole non-negative number.";
    }
    if (f.gstRegistered) {
      if (!f.gstin.trim()) {
        e.gstin = "GSTIN / Tax Registration No. is required when GST Registered is checked.";
      } else {
        const gstCheck = validateGstinValue(f.gstin);
        if (!gstCheck.valid && gstCheck.error) e.gstin = gstCheck.error;
      }
    } else if (f.gstin.trim()) {
      const gstCheck = validateGstinValue(f.gstin);
      if (!gstCheck.valid && gstCheck.error) e.gstin = gstCheck.error;
    }
    if (f.panNumber.trim()) {
      const panCheck = validatePanValue(f.panNumber);
      if (!panCheck.valid && panCheck.error) e.panNumber = panCheck.error;
    }
  } else if (stepId === "territory") {
    if (!(f.preferredCountry || f.country || "India").trim()) e.country = "Country is required.";
    if (!f.preferredCity.trim()) e.preferredCity = "Preferred city is required.";
    if (!f.preferredState.trim()) e.preferredState = "Preferred state is required.";
    const pinErr = validatePinCodesInput(f.pinCodes, f.preferredCountry || f.country);
    if (pinErr) e.pinCodes = pinErr;
  } else if (stepId === "experience") {
    if (!f.isNewEntrant && f.experienceAreas.length === 0) {
      e.experienceAreas = "Select at least one area of experience, or check 'New Entrant' below.";
    }
    if (f.experienceAreas.includes(OTHER_EXPERIENCE_CATEGORY) && !f.customExperienceArea.trim()) {
      e.customExperienceArea = "Please specify your other experience category.";
    }
    for (const area of f.experienceAreas) {
      const yrs = f.domainExperienceDetails?.[area]?.years?.trim() ?? "";
      if (yrs) {
        const parsed = Number(yrs);
        if (!Number.isFinite(parsed) || parsed < 0 || parsed > 60) {
          e[`domainYears-${area}`] = `Enter valid years of experience (0–60) for ${area}.`;
        }
      }
    }
    if ((f.previousFranchiseChoice === "YES" || f.operatedFranchiseBefore) && !f.previousBrandReference.trim()) {
      e.previousBrandReference = "Please provide previous franchise / centre brand details.";
    }
  } else if (stepId === "centre") {
    if (!f.centreName.trim()) e.centreName = "Centre name is required.";
    if (!f.centreAddress.trim()) e.centreAddress = "Centre address is required.";
    if (!f.centreOwnership.trim()) e.centreOwnership = "Ownership type is required.";
    if (f.centreArea.trim() && !isNonNegIntString(f.centreArea)) e.centreArea = "Enter area as a whole number (sq ft).";
    if (f.centreSeats.trim() && !isNonNegIntString(f.centreSeats)) e.centreSeats = "Enter seating capacity as a whole number.";
    if (f.centreClassrooms.trim() && !isNonNegIntString(f.centreClassrooms)) e.centreClassrooms = "Enter classroom count as a whole number.";
    if (f.centreLabs.trim() && !isNonNegIntString(f.centreLabs)) e.centreLabs = "Enter lab count as a whole number.";
  } else if (stepId === "services") {
    if (parseCsvList(f.targetMarket).length === 0) e.targetMarket = "Select at least one service category.";
  } else if (stepId === "technology") {
    if (parseCsvList(f.targetMarket).length === 0) e.targetMarket = "Select at least one OEM partnership.";
    if (f.experienceAreas.length === 0) e.experienceAreas = "Select at least one certification / stack area.";
    if (f.certifiedEngineersCount.trim() && !isNonNegIntString(f.certifiedEngineersCount)) {
      e.certifiedEngineersCount = "Enter a whole non-negative engineer count.";
    }
  } else if (stepId === "aifocus") {
    if (parseCsvList(f.targetMarket).length === 0) e.targetMarket = "Select at least one AI focus area.";
    if (f.experienceAreas.length === 0) e.experienceAreas = "Select at least one readiness signal.";
    const aiUrlErr = validateUrlField(f.aiPortfolioUrl, "Portfolio / POC URL");
    if (aiUrlErr) e.aiPortfolioUrl = aiUrlErr;
  } else if (stepId === "hiring") {
    if (f.hiringDomains.length === 0) e.hiringDomains = "Select at least one hiring domain.";
    if (f.sourcingChannels.length === 0) e.sourcingChannels = "Select at least one sourcing channel.";
    if (!f.recruiterTeamSize) e.recruiterTeamSize = "Select your recruiter team size.";
    if (!f.annualPlacements) e.annualPlacements = "Select your approximate annual placements.";
  } else if (stepId === "industry") {
    if (!f.primaryIndustry.trim()) e.primaryIndustry = "Primary industry is required.";
    else if (f.primaryIndustry === "Other" && !f.customPrimaryIndustry.trim()) {
      e.customPrimaryIndustry = "Please specify your primary industry.";
    }
    if (!f.industrySubSector.trim()) e.industrySubSector = "Industry sub-sector is required.";
    else if (f.industrySubSector === "Other" && !f.customIndustrySubSector.trim()) {
      e.customIndustrySubSector = "Please specify your industry sub-sector.";
    }
    if (!f.businessServiceCategory.trim()) e.businessServiceCategory = "Business / service category is required.";
    else if (f.businessServiceCategory === "Other" && !f.customBusinessServiceCategory.trim()) {
      e.customBusinessServiceCategory = "Please specify your business / service category.";
    }
    if (!f.industryDomain.trim()) e.industryDomain = "Domain is required.";
    else if (f.industryDomain === "Other" && !f.customIndustryDomain.trim()) {
      e.customIndustryDomain = "Please specify your domain.";
    }
    if (f.specializations.length === 0) e.specializations = "Select at least one specialization.";
    else if (f.specializations.includes("Other") && !f.customSpecialization.trim()) {
      e.customSpecialization = "Please specify your custom specialization.";
    }
  } else if (stepId === "documents") {
    const reqs = buildPartnerDocumentRequirements(f);
    let missingMandatory = 0;
    for (const req of reqs) {
      if (!req.applicable || req.requirementType !== "Mandatory") continue;
      const doc = f.uploadedDocs[req.id];
      const satisfied = (doc && doc.status !== "Rejected") || f.documents.includes(req.id);
      if (!satisfied) {
        missingMandatory += 1;
        e[`docreq-${req.id}`] = `${req.name} is mandatory based on your registration details.`;
      }
    }
    let rejectedCount = 0;
    for (const [docKey, doc] of Object.entries(f.uploadedDocs)) {
      if (doc.status === "Rejected") {
        rejectedCount += 1;
        e[`docreq-${docKey}`] = `Replace rejected "${doc.fileName}" before submitting.`;
      }
    }
    if (missingMandatory > 0 || rejectedCount > 0) {
      const parts: string[] = [];
      if (missingMandatory > 0) parts.push(`${missingMandatory} mandatory document(s) pending`);
      if (rejectedCount > 0) parts.push(`${rejectedCount} rejected document(s) need replacement`);
      e.documents = `Complete document requirements: ${parts.join("; ")}.`;
    } else if (f.documents.length === 0 && Object.keys(f.uploadedDocs).length === 0) {
      e.documents = "Mark or upload at least one document to continue.";
    }
    if (!f.declaration) e.declaration = "You must accept all declarations before submitting.";
  }
  return e;
}

export function computePartnerScore(f: PartnerFormState): { score: number; grade: string } {
  let score = 40;
  const experiencedTenure =
    f.yearsInBusiness === "3–5 years" ||
    f.yearsInBusiness === "5–10 years" ||
    f.yearsInBusiness === "10+ years" ||
    Number(f.yearsInBusiness) >= 3;
  if (experiencedTenure) score += 10;
  if (f.educationBusiness || f.corporateNetwork || f.studentNetwork || f.placementBackground) score += 10;
  if (f.salesTeam || f.marketingTeam || f.counsellingTeam || f.technicalTeam || f.placementTeam) score += 10;
  if (f.marketingCapability === "STRONG" || f.marketingCapability === "DEDICATED") score += 10;
  else if (f.marketingCapability === "MODERATE") score += 5;
  if (f.investmentCapacity) score += 10;
  if (f.documents.length >= 3) score += 10;
  const clamped = Math.min(score, 100);
  const grade = clamped >= 85 ? "Tier A — Fast Track" : clamped >= 70 ? "Tier B — Qualified" : "Standard Review";
  return { score: clamped, grade };
}

export function computePartnerCompletion(f: PartnerFormState): {
  completedSteps: number;
  totalSteps: number;
  percent: number;
  missingSections: { navId: PartnerSectionNavId; title: string; count: number }[];
} {
  const actionable = PARTNER_NAV_ORDER.filter((n) => n !== "partner-review");
  const missingSections: { navId: PartnerSectionNavId; title: string; count: number }[] = [];
  for (const navId of actionable) {
    const meta = resolvePartnerStepMeta(navId, f.model);
    const errs = validatePartnerStep(meta.stepId, f);
    const count = Object.keys(errs).length;
    if (count > 0) missingSections.push({ navId, title: meta.title, count });
  }
  const completedSteps = actionable.length - missingSections.length;
  return {
    completedSteps,
    totalSteps: actionable.length,
    percent: Math.round((completedSteps / actionable.length) * 100),
    missingSections,
  };
}
