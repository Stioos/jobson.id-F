import type { UniversityFormState } from "./university-registration";

export const UNIVERSITY_PRIMARY_INDUSTRIES: string[] = [
  "Education & Training",
  "Research & Development",
  "Healthcare & Medical Education",
  "Science & Technology",
  "Agriculture & Allied Education",
  "Management & Professional Education",
];

export const UNIVERSITY_SUBSECTORS_BY_PRIMARY: Record<string, string[]> = {
  "Education & Training": [
    "Higher Education",
    "Technical Education",
    "Professional Education",
    "General Education",
    "Distance Education",
    "Online Education",
    "Vocational Education",
  ],
  "Research & Development": [
    "Academic Research",
    "Applied Research",
    "Industrial Research",
    "Innovation & Incubation",
    "Scientific Research",
  ],
  "Healthcare & Medical Education": [
    "Medical Education",
    "Nursing Education",
    "Pharmacy Education",
    "Allied Health Sciences",
    "Public Health",
  ],
  "Science & Technology": [
    "Computer Science",
    "Information Technology",
    "Engineering & Technology",
    "Basic Sciences",
    "Emerging Technologies",
  ],
  "Agriculture & Allied Education": [
    "Agricultural Sciences",
    "Horticulture",
    "Veterinary Sciences",
    "Dairy Technology",
    "Food Technology",
  ],
  "Management & Professional Education": [
    "Business Management",
    "Financial Studies",
    "Legal Education",
    "Professional Studies",
    "Entrepreneurship",
  ],
};

export const UNIVERSITY_INSTITUTION_CATEGORIES: string[] = [
  "Central University",
  "State University",
  "Private University",
  "Deemed-to-be University",
  "Institution of National Importance",
  "Autonomous College",
  "Government College",
  "Private College",
  "Affiliated College",
  "Constituent College",
  "Specialized Institution",
];

const CATEGORIES_BY_INSTITUTION_TYPE: Record<string, string[]> = {
  CENTRAL_UNIVERSITY: ["Central University", "Institution of National Importance", "Specialized Institution"],
  STATE_UNIVERSITY: ["State University", "Specialized Institution"],
  PRIVATE_UNIVERSITY: ["Private University", "Specialized Institution"],
  DEEMED_UNIVERSITY: ["Deemed-to-be University", "Specialized Institution"],
  DEEMED: ["Deemed-to-be University", "Specialized Institution"],
  UNIVERSITY: [
    "Central University",
    "State University",
    "Private University",
    "Deemed-to-be University",
    "Institution of National Importance",
    "Specialized Institution",
  ],
  AUTONOMOUS_COLLEGE: ["Autonomous College", "Affiliated College", "Constituent College", "Specialized Institution"],
  AFFILIATED_COLLEGE: ["Affiliated College", "Constituent College", "Government College", "Private College"],
  GOVERNMENT_COLLEGE: ["Government College", "Autonomous College", "Affiliated College", "Constituent College"],
  PRIVATE_COLLEGE: ["Private College", "Autonomous College", "Affiliated College"],
  COLLEGE: ["Autonomous College", "Government College", "Private College", "Affiliated College", "Constituent College"],
  ENGINEERING_COLLEGE: [
    "Autonomous College",
    "Affiliated College",
    "Constituent College",
    "Private College",
    "Government College",
    "Institution of National Importance",
    "Specialized Institution",
  ],
  POLYTECHNIC: ["Government College", "Private College", "Autonomous College", "Specialized Institution"],
  INSTITUTE: [
    "Institution of National Importance",
    "Autonomous College",
    "Deemed-to-be University",
    "Specialized Institution",
  ],
};

/** Filter relevant Institution Categories based on existing `institutionType` without locking out "OTHER" / blank states. */
export function getInstitutionCategoriesForType(institutionType?: string): string[] {
  const norm = (institutionType || "").trim().toUpperCase();
  if (!norm || norm === "OTHER") return UNIVERSITY_INSTITUTION_CATEGORIES;
  return CATEGORIES_BY_INSTITUTION_TYPE[norm] ?? UNIVERSITY_INSTITUTION_CATEGORIES;
}

const ENGINEERING_DOMAINS = [
  "Computer Science Engineering",
  "Electrical Engineering",
  "Electronics & Communication",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Artificial Intelligence & Machine Learning",
  "Data Science",
];

const CS_IT_DOMAINS = [
  "Software Development",
  "Information Systems",
  "Cybersecurity",
  "Cloud Computing",
  "Data Analytics",
  "Artificial Intelligence",
  "Machine Learning",
];

const MANAGEMENT_DOMAINS = [
  "Finance",
  "Marketing",
  "Human Resources",
  "Business Analytics",
  "International Business",
  "Operations Management",
  "Entrepreneurship",
];

const MEDICAL_DOMAINS = [
  "Medicine",
  "Nursing",
  "Pharmacy",
  "Physiotherapy",
  "Biotechnology",
  "Public Health",
];

const SCIENCE_DOMAINS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Microbiology",
  "Biotechnology",
  "Environmental Science",
];

const ARTS_DOMAINS = [
  "English",
  "History",
  "Economics",
  "Psychology",
  "Sociology",
  "Political Science",
];

const LAW_DOMAINS = [
  "Corporate Law",
  "Criminal Law",
  "Constitutional Law",
  "Intellectual Property Law",
];

const AGRICULTURE_DOMAINS = [
  "Agronomy",
  "Horticulture",
  "Soil Science",
  "Agricultural Biotechnology",
  "Food Science",
];

export const UNIVERSITY_DOMAINS_BY_SUBSECTOR: Record<string, string[]> = {
  "Higher Education": Array.from(new Set([...ENGINEERING_DOMAINS, ...CS_IT_DOMAINS, ...MANAGEMENT_DOMAINS, ...SCIENCE_DOMAINS, ...ARTS_DOMAINS, ...LAW_DOMAINS])),
  "Technical Education": Array.from(new Set([...ENGINEERING_DOMAINS, ...CS_IT_DOMAINS])),
  "Professional Education": Array.from(new Set([...MANAGEMENT_DOMAINS, ...LAW_DOMAINS, ...CS_IT_DOMAINS])),
  "General Education": Array.from(new Set([...SCIENCE_DOMAINS, ...ARTS_DOMAINS])),
  "Distance Education": Array.from(new Set([...ARTS_DOMAINS, ...MANAGEMENT_DOMAINS, ...CS_IT_DOMAINS])),
  "Online Education": Array.from(new Set([...CS_IT_DOMAINS, ...MANAGEMENT_DOMAINS, ...ARTS_DOMAINS])),
  "Vocational Education": Array.from(new Set([...CS_IT_DOMAINS, "Electrical Engineering", "Mechanical Engineering", "Human Resources", "Digital Marketing"].filter((d) => d !== "Digital Marketing"))),
  "Academic Research": Array.from(new Set([...SCIENCE_DOMAINS, ...ARTS_DOMAINS, ...ENGINEERING_DOMAINS])),
  "Applied Research": Array.from(new Set([...ENGINEERING_DOMAINS, ...CS_IT_DOMAINS, ...MEDICAL_DOMAINS, ...AGRICULTURE_DOMAINS])),
  "Industrial Research": Array.from(new Set([...ENGINEERING_DOMAINS, ...CS_IT_DOMAINS, "Operations Management"])),
  "Innovation & Incubation": Array.from(new Set([...CS_IT_DOMAINS, "Artificial Intelligence & Machine Learning", "Entrepreneurship", "Business Analytics"])),
  "Scientific Research": Array.from(new Set([...SCIENCE_DOMAINS, "Biotechnology", "Artificial Intelligence & Machine Learning"])),
  "Medical Education": MEDICAL_DOMAINS,
  "Nursing Education": ["Nursing", "Public Health", "Physiotherapy", "Medicine"],
  "Pharmacy Education": ["Pharmacy", "Biotechnology", "Medicine", "Public Health"],
  "Allied Health Sciences": ["Physiotherapy", "Public Health", "Biotechnology", "Nursing"],
  "Public Health": ["Public Health", "Environmental Science", "Medicine", "Biotechnology"],
  "Computer Science": CS_IT_DOMAINS,
  "Information Technology": CS_IT_DOMAINS,
  "Engineering & Technology": ENGINEERING_DOMAINS,
  "Basic Sciences": SCIENCE_DOMAINS,
  "Emerging Technologies": [
    "Artificial Intelligence & Machine Learning",
    "Artificial Intelligence",
    "Machine Learning",
    "Data Science",
    "Cybersecurity",
    "Cloud Computing",
    "Computer Science Engineering",
  ],
  "Agricultural Sciences": AGRICULTURE_DOMAINS,
  Horticulture: ["Horticulture", "Agronomy", "Soil Science", "Agricultural Biotechnology"],
  "Veterinary Sciences": ["Biology", "Microbiology", "Biotechnology", "Agricultural Biotechnology", "Public Health"],
  "Dairy Technology": ["Food Science", "Agricultural Biotechnology", "Microbiology", "Biotechnology"],
  "Food Technology": ["Food Science", "Agricultural Biotechnology", "Chemistry", "Microbiology"],
  "Business Management": MANAGEMENT_DOMAINS,
  "Financial Studies": ["Finance", "Business Analytics", "International Business", "Economics"],
  "Legal Education": LAW_DOMAINS,
  "Professional Studies": Array.from(new Set([...MANAGEMENT_DOMAINS, ...LAW_DOMAINS])),
  Entrepreneurship: ["Entrepreneurship", "Business Management".replace("Business Management", "Business Analytics"), "Marketing", "Finance", "Software Development"],
};

export function getUnivSubSectorsForIndustry(primaryIndustry: string): string[] {
  return UNIVERSITY_SUBSECTORS_BY_PRIMARY[primaryIndustry] ?? [];
}

export function getUnivDomainsForSubSector(subSector: string): string[] {
  return UNIVERSITY_DOMAINS_BY_SUBSECTOR[subSector] ?? [];
}

export const UNIVERSITY_SPECIALIZATIONS_BY_DOMAIN: Record<string, string[]> = {
  "Computer Science Engineering": ["Full Stack Development", "AI & Machine Learning", "Cloud Architecture", "Cybersecurity", "Data Engineering", "Embedded Systems", "Other"],
  "Electrical Engineering": ["Power Systems", "Renewable Energy", "Embedded Systems", "Robotics", "VLSI Design", "Other"],
  "Electronics & Communication": ["Embedded Systems", "VLSI Design", "Robotics", "AI & Machine Learning", "Computer Vision", "Other"],
  "Mechanical Engineering": ["Robotics", "Renewable Energy", "Environmental Management", "Embedded Systems", "Other"],
  "Civil Engineering": ["Environmental Management", "Renewable Energy", "Structural & Sustainable Infrastructure", "Other"],
  "Chemical Engineering": ["Environmental Management", "Renewable Energy", "Biotechnology", "Process Engineering", "Other"],
  "Artificial Intelligence & Machine Learning": ["AI & Machine Learning", "Deep Learning", "Natural Language Processing", "Computer Vision", "Data Engineering", "Robotics", "Other"],
  "Data Science": ["Data Engineering", "AI & Machine Learning", "Deep Learning", "Financial Analytics", "Cybersecurity", "Other"],
  "Software Development": ["Full Stack Development", "Cloud Architecture", "Cybersecurity", "Data Engineering", "Embedded Systems", "Other"],
  "Information Systems": ["Cloud Architecture", "Data Engineering", "Cybersecurity", "Financial Analytics", "Other"],
  Cybersecurity: ["Cybersecurity", "Cloud Architecture", "Full Stack Development", "Data Engineering", "Other"],
  "Cloud Computing": ["Cloud Architecture", "Cybersecurity", "Data Engineering", "Full Stack Development", "Other"],
  "Data Analytics": ["Data Engineering", "Financial Analytics", "AI & Machine Learning", "Digital Marketing", "Other"],
  "Artificial Intelligence": ["AI & Machine Learning", "Deep Learning", "Natural Language Processing", "Computer Vision", "Robotics", "Other"],
  "Machine Learning": ["AI & Machine Learning", "Deep Learning", "Natural Language Processing", "Computer Vision", "Data Engineering", "Other"],
  Finance: ["Financial Analytics", "Corporate Finance & Risk", "FinTech & Risk Analytics", "Other"],
  Marketing: ["Digital Marketing", "Consumer Analytics", "Brand & Growth Strategy", "Other"],
  "Human Resources": ["Human Resource Management", "Talent Acquisition & Campus Relations", "People Analytics", "Other"],
  "Business Analytics": ["Financial Analytics", "Data Engineering", "Digital Marketing", "AI & Machine Learning", "Other"],
  "International Business": ["Global Trade & Supply Chain", "Digital Marketing", "Financial Analytics", "Other"],
  "Operations Management": ["Supply Chain & Operations", "Data Engineering", "Environmental Management", "Other"],
  Entrepreneurship: ["Venture Incubation & Product Strategy", "Digital Marketing", "Financial Analytics", "Other"],
  Medicine: ["Clinical Research", "Biotechnology", "Genomics & Precision Medicine", "Other"],
  Nursing: ["Clinical Research", "Patient Care & Community Health", "Clinical Informatics", "Other"],
  Pharmacy: ["Clinical Research", "Biotechnology", "Pharmacology & Drug Discovery", "Other"],
  Physiotherapy: ["Clinical Research", "Sports Rehabilitation & Biomechanics", "Other"],
  Biotechnology: ["Biotechnology", "Clinical Research", "Environmental Management", "AI & Machine Learning", "Other"],
  "Public Health": ["Clinical Research", "Environmental Management", "Epidemiology & Health Analytics", "Other"],
  Mathematics: ["Financial Analytics", "AI & Machine Learning", "Data Engineering", "Computational Modeling", "Other"],
  Physics: ["Renewable Energy", "VLSI Design", "Robotics", "Computational Physics", "Other"],
  Chemistry: ["Biotechnology", "Environmental Management", "Materials & Polymer Science", "Other"],
  Biology: ["Biotechnology", "Clinical Research", "Environmental Management", "Other"],
  Microbiology: ["Biotechnology", "Clinical Research", "Environmental Management", "Other"],
  "Environmental Science": ["Environmental Management", "Renewable Energy", "Biotechnology", "Other"],
  English: ["Academic Communication & Media", "Digital Marketing", "Other"],
  History: ["Archival Studies & Public Policy", "Heritage & Cultural Studies", "Other"],
  Economics: ["Financial Analytics", "Data Engineering", "Public Policy & Econometrics", "Other"],
  Psychology: ["Human Resource Management", "Behavioural Research & Counselling", "Other"],
  Sociology: ["Human Resource Management", "Social Policy & Development Research", "Other"],
  "Political Science": ["Public Policy & Governance", "International Relations", "Other"],
  "Corporate Law": ["Corporate Governance & M&A", "Financial Analytics", "Regulatory Compliance", "Other"],
  "Criminal Law": ["Cyber Law & Forensics", "Criminology & Justice Studies", "Other"],
  "Constitutional Law": ["Public Policy & Constitutional Litigation", "Human Rights Law", "Other"],
  "Intellectual Property Law": ["Patent Filing & Deep-Tech IP", "Technology & Media Licensing", "Other"],
  Agronomy: ["Environmental Management", "Precision Agriculture & IoT", "Other"],
  Horticulture: ["Biotechnology", "Environmental Management", "Protected Cultivation", "Other"],
  "Soil Science": ["Environmental Management", "Soil Health & Carbon Management", "Other"],
  "Agricultural Biotechnology": ["Biotechnology", "Clinical Research", "Genomics & Crop Improvement", "Other"],
  "Food Science": ["Biotechnology", "Environmental Management", "Food Quality & Processing Safety", "Other"],
};

export function getUnivSpecializationsForDomain(domain: string): string[] {
  return UNIVERSITY_SPECIALIZATIONS_BY_DOMAIN[domain] ?? [
    "AI & Machine Learning",
    "Data Engineering",
    "Full Stack Development",
    "Cloud Architecture",
    "Environmental Management",
    "Other",
  ];
}

export interface SuggestedUniversityIndustryProfile {
  primaryIndustry: string;
  subSector: string;
  institutionCategory: string;
  domain: string;
  specializations: string[];
}

/** Suggest a cohesive Academic Industry Profile from collected University Basic/Institution/Academic inputs without overwriting user edits. */
export function getSuggestedAcademicIndustryProfile(
  f: UniversityFormState
): SuggestedUniversityIndustryProfile {
  const deptText = `${f.departments || ""} ${(f.departmentEntries ?? []).map((d) => d.departmentName).join(" ")}`.toLowerCase();
  const allowedCategories = getInstitutionCategoriesForType(f.institutionType);
  const institutionCategory = allowedCategories[0] ?? "Autonomous College";

  let primaryIndustry = "Education & Training";
  let subSector = "Higher Education";
  let domain = "Computer Science Engineering";

  if (deptText.includes("medical") || deptText.includes("pharma") || deptText.includes("nursing")) {
    primaryIndustry = "Healthcare & Medical Education";
    subSector = deptText.includes("pharma") ? "Pharmacy Education" : deptText.includes("nursing") ? "Nursing Education" : "Medical Education";
    domain = deptText.includes("pharma") ? "Pharmacy" : "Medicine";
  } else if (deptText.includes("agri") || deptText.includes("food") || deptText.includes("horti")) {
    primaryIndustry = "Agriculture & Allied Education";
    subSector = "Agricultural Sciences";
    domain = "Agricultural Biotechnology";
  } else if (deptText.includes("mba") || deptText.includes("management") || deptText.includes("commerce") || deptText.includes("finance") || deptText.includes("law")) {
    primaryIndustry = "Management & Professional Education";
    subSector = deptText.includes("law") ? "Legal Education" : "Business Management";
    domain = deptText.includes("law") ? "Corporate Law" : "Business Analytics";
  } else if (deptText.includes("cse") || deptText.includes("computer") || deptText.includes("ai") || deptText.includes("it")) {
    primaryIndustry = "Science & Technology";
    subSector = "Engineering & Technology";
    domain = "Computer Science Engineering";
  } else if (f.institutionType === "ENGINEERING_COLLEGE" || f.institutionType === "POLYTECHNIC") {
    primaryIndustry = "Education & Training";
    subSector = "Technical Education";
    domain = "Computer Science Engineering";
  } else if (f.researchFocusAreas && f.researchFocusAreas.length > 0) {
    primaryIndustry = "Research & Development";
    subSector = "Applied Research";
    domain = "Artificial Intelligence & Machine Learning";
  }

  const specializations = getUnivSpecializationsForDomain(domain)
    .filter((s) => s !== "Other")
    .slice(0, 3);

  return {
    primaryIndustry,
    subSector,
    institutionCategory,
    domain,
    specializations,
  };
}

export interface UniversityIndustryDownstreamSuggestions {
  departments: string[];
  programmes: string[];
  objectives: string[];
}

/** Map selected Industry Hierarchy (`primaryIndustry`, `industryDomain`) to non-destructive suggestions for Academic Details and Partnership Objectives. */
export function getUniversityDownstreamSuggestions(
  primaryIndustry: string,
  domain: string
): UniversityIndustryDownstreamSuggestions {
  const departments = new Set<string>();
  const programmes = new Set<string>();
  const objectives = new Set<string>();

  if (
    domain.includes("Computer") ||
    domain.includes("Software") ||
    domain.includes("Cloud") ||
    domain.includes("Cyber") ||
    domain.includes("Artificial Intelligence") ||
    domain.includes("AI") ||
    domain.includes("Machine") ||
    domain.includes("Data") ||
    domain === "Information Systems"
  ) {
    departments.add("Dept. of Computer Science & Engineering");
    departments.add("Dept. of Artificial Intelligence & Data Science");
    programmes.add("B.Tech / B.E.");
    programmes.add("M.Tech / M.E.");
    objectives.add("AI & Tech Training");
    objectives.add("Hackathons");
    objectives.add("Live Industry Projects");
    objectives.add("Placement");
  } else if (
    domain.includes("Electrical") ||
    domain.includes("Electronics") ||
    domain.includes("Mechanical") ||
    domain.includes("Civil") ||
    domain.includes("Chemical")
  ) {
    departments.add("Dept. of Electronics & Communication Engineering");
    departments.add("Dept. of Mechanical Engineering");
    programmes.add("B.Tech / B.E.");
    objectives.add("Apprenticeship Programmes");
    objectives.add("Industry Visits");
    objectives.add("Industry Projects");
  } else if (
    domain === "Finance" ||
    domain === "Marketing" ||
    domain === "Human Resources" ||
    domain === "Business Analytics" ||
    domain === "Entrepreneurship"
  ) {
    departments.add("School of Management & Commerce");
    programmes.add("MBA / PGDM");
    programmes.add("BBA / BMS");
    objectives.add("Pre-placement Training");
    objectives.add("Corporate Mentorship");
    objectives.add("Entrepreneurship");
  } else if (
    domain === "Medicine" ||
    domain === "Nursing" ||
    domain === "Pharmacy" ||
    domain === "Biotechnology" ||
    domain === "Public Health"
  ) {
    departments.add("Dept. of Biotechnology");
    programmes.add("B.Pharm");
    programmes.add("M.Sc");
    objectives.add("Research Collaboration");
    objectives.add("Internships");
  } else if (domain.includes("Law")) {
    departments.add("School of Law");
    programmes.add("LL.B");
    objectives.add("Internships");
    objectives.add("Corporate Mentorship");
  } else {
    departments.add("Dept. of Mathematics");
    programmes.add("B.Sc (Honours / General)");
    programmes.add("M.Sc");
    objectives.add("Student Training");
    objectives.add("Career Development");
  }

  if (primaryIndustry === "Research & Development") {
    objectives.add("Research Collaboration");
    objectives.add("Faculty Industry Immersion");
    objectives.add("Curriculum Co-development");
  } else {
    objectives.add("Student Training");
    objectives.add("Campus Hiring");
  }

  return {
    departments: Array.from(departments),
    programmes: Array.from(programmes),
    objectives: Array.from(objectives),
  };
}
