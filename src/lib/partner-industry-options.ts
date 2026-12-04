import type { PartnerRegModel } from "./partner-registration";

export const PRIMARY_INDUSTRIES: string[] = [
  "Information Technology",
  "Education & Training",
  "Banking & Financial Services",
  "Healthcare & Pharmaceuticals",
  "Manufacturing & Engineering",
  "Automotive & Aerospace",
  "Retail & E-commerce",
  "Telecommunications",
  "Agriculture & Food Processing",
  "Construction & Infrastructure",
  "Media & Entertainment",
  "Government & Public Sector",
  "Energy & Utilities",
  "Logistics & Supply Chain",
  "Hospitality & Tourism",
  "Other",
];

export const INDUSTRY_SUBSECTORS_BY_PRIMARY: Record<string, string[]> = {
  "Information Technology": [
    "Software Development",
    "Cloud Computing",
    "Cybersecurity",
    "AI & ML",
    "Data Analytics",
    "IT Infrastructure",
    "Enterprise ERP & SaaS",
    "Other",
  ],
  "Education & Training": [
    "Universities",
    "Engineering Colleges",
    "Degree Colleges",
    "Schools",
    "Training Institutes",
    "EdTech",
    "Corporate L&D",
    "Other",
  ],
  "Banking & Financial Services": [
    "Banking",
    "Insurance",
    "FinTech",
    "Investment Services",
    "Wealth & Asset Management",
    "NBFC & Microfinance",
    "Other",
  ],
  "Healthcare & Pharmaceuticals": [
    "Hospitals",
    "Medical Colleges",
    "Diagnostics",
    "Pharmaceuticals",
    "Medical Technology",
    "Digital Health & Telemedicine",
    "Other",
  ],
  "Manufacturing & Engineering": [
    "Automotive",
    "Electronics",
    "Industrial Equipment",
    "Production",
    "Precision Engineering",
    "Smart Factory & Industry 4.0",
    "Other",
  ],
  "Automotive & Aerospace": [
    "OEM Manufacturing",
    "EV & Mobility Systems",
    "Auto Components",
    "Aerospace & Defense",
    "Avionics & Testing",
    "Other",
  ],
  "Retail & E-commerce": [
    "E-commerce",
    "Supermarkets",
    "Consumer Goods",
    "Digital Commerce",
    "Omnichannel Retail",
    "Quick Commerce & D2C",
    "Other",
  ],
  Telecommunications: [
    "Telecom Operators",
    "5G & Network Infrastructure",
    "ISP & Broadband",
    "Telecom Equipment & IoT",
    "Tower & Fiber Operations",
    "Other",
  ],
  "Agriculture & Food Processing": [
    "AgriTech",
    "Food & Beverage Processing",
    "Dairy & Cold Chain",
    "Crop Sciences & Inputs",
    "Agri Supply & Export",
    "Other",
  ],
  "Construction & Infrastructure": [
    "Commercial & Residential Real Estate",
    "Civil & Highways Infrastructure",
    "Smart Cities & Urban Transit",
    "MEP & Engineering Services",
    "Green Building Materials",
    "Other",
  ],
  "Media & Entertainment": [
    "Digital Media & OTT",
    "Gaming & Animation",
    "Advertising & AdTech",
    "Broadcasting & Publishing",
    "Live Events & Creator Economy",
    "Other",
  ],
  "Government & Public Sector": [
    "Central & State Ministries",
    "Smart City & e-Governance",
    "Public Sector Undertakings (PSU)",
    "Skill India / NSDC Missions",
    "Defence & Civic Services",
    "Other",
  ],
  "Energy & Utilities": [
    "Solar & Renewable Energy",
    "Power Generation & Grids",
    "Oil, Gas & Petrochemicals",
    "EV Charging & Storage",
    "Water & Waste Utilities",
    "Other",
  ],
  "Logistics & Supply Chain": [
    "3PL & Warehousing",
    "Freight & Fleet Management",
    "Cold Chain Logistics",
    "Port & Maritime Cargo",
    "Supply Chain Tech",
    "Other",
  ],
  "Hospitality & Tourism": [
    "Hotels & Resorts",
    "Travel Tech & Aviation",
    "Food Service & QSR",
    "Event & MICE Management",
    "Eco & Wellness Tourism",
    "Other",
  ],
  Other: [
    "Cross-Industry / Multi-Sector",
    "Emerging Technology Ventures",
    "Non-Profit / Social Enterprise",
    "Other",
  ],
};

export const BUSINESS_SERVICE_CATEGORIES: string[] = [
  "Consulting Services",
  "Software Development",
  "Training & Skill Development",
  "Recruitment & Staffing",
  "IT Infrastructure Services",
  "Digital Transformation",
  "AI Solutions & Automation",
  "Research & Development",
  "System Integration",
  "Managed Services",
  "Product Development",
  "Technical Support",
  "Other",
];

export const INDUSTRY_DOMAINS: string[] = [
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
  "Embedded Systems",
  "Artificial Intelligence",
  "Machine Learning",
  "Data Science",
  "Cloud & DevOps",
  "Cybersecurity",
  "UI/UX Design",
  "Digital Marketing",
  "Business Analytics",
  "Human Resources",
  "Finance & Accounting",
  "Mechanical Engineering",
  "Electrical & Electronics Engineering",
  "Other",
];

export const SPECIALIZATIONS_BY_DOMAIN: Record<string, string[]> = {
  "Frontend Development": [
    "React",
    "Angular",
    "Next.js",
    "Vue.js",
    "TypeScript",
    "Tailwind CSS & Design Systems",
    "Web Performance & Accessibility",
    "Other",
  ],
  "Backend Development": [
    "Python",
    "Java",
    "Node.js",
    "Go",
    ".NET Core",
    "Microservices & APIs",
    "Distributed Systems",
    "Other",
  ],
  "Full Stack Development": [
    "React",
    "Angular",
    "Next.js",
    "Python",
    "Java",
    "MERN / MEAN Stack",
    "System Architecture",
    "Other",
  ],
  "Embedded Systems": [
    "Embedded C",
    "RTOS",
    "Embedded Linux",
    "IoT",
    "ARM Cortex / Firmware",
    "Automotive AUTOSAR",
    "PCB & Hardware Testing",
    "Other",
  ],
  "Artificial Intelligence": [
    "Generative AI",
    "LLMs",
    "AI Agents",
    "NLP",
    "Computer Vision",
    "RAG & Vector Databases",
    "Prompt & Evaluation Engineering",
    "Other",
  ],
  "Machine Learning": [
    "Supervised & Unsupervised ML",
    "Deep Learning",
    "Predictive Modeling",
    "MLOps & Model Serving",
    "Recommender Systems",
    "Time-Series Forecasting",
    "Other",
  ],
  "Data Science": [
    "Python Analytics",
    "Power BI",
    "SQL",
    "Statistical Modeling",
    "Apache Spark & Databricks",
    "Tableau",
    "Data Engineering",
    "Other",
  ],
  "Cloud & DevOps": [
    "AWS",
    "Azure",
    "Google Cloud",
    "Kubernetes",
    "Docker",
    "Terraform & IaC",
    "CI/CD Pipelines",
    "Other",
  ],
  Cybersecurity: [
    "Network Security",
    "Ethical Hacking",
    "SOC",
    "Cloud Security",
    "Identity & Access Management (IAM)",
    "VAPT & Compliance Audits",
    "Other",
  ],
  "UI/UX Design": [
    "Figma & Prototyping",
    "User Research & Usability",
    "Design Systems",
    "Interaction & Motion Design",
    "Mobile App UI",
    "Accessibility (WCAG)",
    "Other",
  ],
  "Digital Marketing": [
    "SEO & SEM",
    "Performance Marketing",
    "Content & Brand Strategy",
    "Social Media Growth",
    "Marketing Automation & CRM",
    "Conversion Rate Optimization",
    "Other",
  ],
  "Business Analytics": [
    "SQL & BI Reporting",
    "Power BI",
    "Tableau",
    "Product & Funnel Analytics",
    "Financial Modeling",
    "Forecasting & KPI Dashboards",
    "Other",
  ],
  "Human Resources": [
    "IT Hiring",
    "Non-IT Hiring",
    "Campus Hiring",
    "Executive Search",
    "RPO & Talent Advisory",
    "L&D & Performance Management",
    "HR Operations & Compliance",
    "Other",
  ],
  "Finance & Accounting": [
    "Corporate Finance & FP&A",
    "GST & Direct Taxation",
    "Statutory Audit & IFRS",
    "FinTech Risk & Compliance",
    "Treasury & Valuations",
    "Other",
  ],
  "Mechanical Engineering": [
    "CAD / CAM / SolidWorks",
    "FEA & CFD Simulation",
    "Robotics & Mechatronics",
    "HVAC & Thermal Systems",
    "Manufacturing Process Automation",
    "Other",
  ],
  "Electrical & Electronics Engineering": [
    "VLSI & ASIC Design",
    "PLC / SCADA Automation",
    "Power Electronics & Drives",
    "PCB Design & Testing",
    "Renewable Grid Systems",
    "Other",
  ],
  Other: [
    "Custom Domain Specialization",
    "Cross-Functional Consulting",
    "Industry-Specific Operations",
    "Other",
  ],
};

export const ASSOCIATED_TECHNOLOGIES: string[] = [
  "React",
  "Angular",
  "Next.js",
  "Python",
  "Java",
  "C / C++",
  "AWS",
  "Azure",
  "Docker",
  "Kubernetes",
  "TensorFlow",
  "PyTorch",
  "PostgreSQL",
  "MongoDB",
  "Other",
];

export const TARGET_CUSTOMER_SEGMENTS: string[] = [
  "Startups",
  "Small & Medium Enterprises",
  "Large Enterprises",
  "Universities & Colleges",
  "Government Organisations",
  "MNCs",
  "Individual Professionals",
  "Other",
];

export interface TrackIndustryRecommendation {
  primaryIndustry: string;
  subSector: string;
  serviceCategory: string;
  domain: string;
  specializations: string[];
  technologies: string[];
  customerSegments: string[];
  summary: string;
}

/** Curated default suggestions keyed by the partner's active Partnership Track (`form.model`). */
export const TRACK_INDUSTRY_RECOMMENDATIONS: Record<PartnerRegModel, TrackIndustryRecommendation> = {
  CENTRE: {
    primaryIndustry: "Education & Training",
    subSector: "Training Institutes",
    serviceCategory: "Training & Skill Development",
    domain: "Full Stack Development",
    specializations: ["React", "Next.js", "Python", "Java"],
    technologies: ["React", "Next.js", "Python", "Java", "PostgreSQL"],
    customerSegments: ["Universities & Colleges", "Individual Professionals"],
    summary: "Ideal for career skilling campuses delivering job-ready software, data & job-oriented cohorts.",
  },
  SERVICE: {
    primaryIndustry: "Information Technology",
    subSector: "Software Development",
    serviceCategory: "Consulting Services",
    domain: "Cloud & DevOps",
    specializations: ["AWS", "Azure", "Kubernetes", "Docker"],
    technologies: ["React", "Python", "AWS", "Azure", "Docker", "Kubernetes"],
    customerSegments: ["Small & Medium Enterprises", "Large Enterprises", "MNCs"],
    summary: "Tailored for IT consulting, managed services, digital transformation & delivery partners.",
  },
  TECHNOLOGY: {
    primaryIndustry: "Information Technology",
    subSector: "Cloud Computing",
    serviceCategory: "System Integration",
    domain: "Cloud & DevOps",
    specializations: ["AWS", "Azure", "Google Cloud", "Kubernetes"],
    technologies: ["AWS", "Azure", "Docker", "Kubernetes", "PostgreSQL", "MongoDB"],
    customerSegments: ["Startups", "Small & Medium Enterprises", "Large Enterprises"],
    summary: "Aligned with OEM ecosystems, enterprise cloud rollouts, cybersecurity & infrastructure.",
  },
  AI: {
    primaryIndustry: "Information Technology",
    subSector: "AI & ML",
    serviceCategory: "AI Solutions & Automation",
    domain: "Artificial Intelligence",
    specializations: ["Generative AI", "LLMs", "AI Agents", "NLP", "Computer Vision"],
    technologies: ["Python", "Next.js", "TensorFlow", "PyTorch", "Docker", "PostgreSQL"],
    customerSegments: ["Startups", "Large Enterprises", "MNCs"],
    summary: "Built for LLM applications, agentic AI workflows, predictive analytics & ML engineering.",
  },
  RECRUITMENT: {
    primaryIndustry: "Information Technology",
    subSector: "Software Development",
    serviceCategory: "Recruitment & Staffing",
    domain: "Human Resources",
    specializations: ["IT Hiring", "Non-IT Hiring", "Campus Hiring", "Executive Search"],
    technologies: ["React", "Python", "Java", "AWS"],
    customerSegments: ["Startups", "Small & Medium Enterprises", "MNCs", "Universities & Colleges"],
    summary: "Optimized for talent acquisition agencies, RPO pods, campus hiring drives & GCC staffing.",
  },
};

export function getSubSectorsForIndustry(primaryIndustry: string): string[] {
  return INDUSTRY_SUBSECTORS_BY_PRIMARY[primaryIndustry] ?? INDUSTRY_SUBSECTORS_BY_PRIMARY.Other;
}

const CATEGORIES_BY_SUBSECTOR: Record<string, string[]> = {
  "Software Development": ["Software Development", "Product Development", "Consulting Services", "Digital Transformation", "Managed Services", "Technical Support", "Other"],
  "Cloud Computing": ["IT Infrastructure Services", "Managed Services", "System Integration", "Consulting Services", "Digital Transformation", "Other"],
  Cybersecurity: ["IT Infrastructure Services", "Consulting Services", "Managed Services", "System Integration", "Technical Support", "Other"],
  "AI & ML": ["AI Solutions & Automation", "Research & Development", "Product Development", "Software Development", "Consulting Services", "Other"],
  "Data Analytics": ["AI Solutions & Automation", "Consulting Services", "Software Development", "Research & Development", "Other"],
  "IT Infrastructure": ["IT Infrastructure Services", "System Integration", "Managed Services", "Technical Support", "Consulting Services", "Other"],
  Universities: ["Training & Skill Development", "Recruitment & Staffing", "Consulting Services", "Research & Development", "Digital Transformation", "Other"],
  "Engineering Colleges": ["Training & Skill Development", "Recruitment & Staffing", "Research & Development", "Consulting Services", "Other"],
  "Degree Colleges": ["Training & Skill Development", "Recruitment & Staffing", "Consulting Services", "Other"],
  Schools: ["Training & Skill Development", "Digital Transformation", "Product Development", "Consulting Services", "Other"],
  "Training Institutes": ["Training & Skill Development", "Recruitment & Staffing", "Consulting Services", "Other"],
  EdTech: ["Training & Skill Development", "Product Development", "Software Development", "AI Solutions & Automation", "Other"],
  "Corporate L&D": ["Training & Skill Development", "Consulting Services", "Managed Services", "Other"],
};

export function getCategoriesForSubSector(subSector: string, primaryIndustry = ""): string[] {
  if (!subSector) return [];
  if (CATEGORIES_BY_SUBSECTOR[subSector]) return CATEGORIES_BY_SUBSECTOR[subSector];
  if (primaryIndustry === "Education & Training") {
    return ["Training & Skill Development", "Recruitment & Staffing", "Consulting Services", "Digital Transformation", "Research & Development", "Other"];
  }
  if (primaryIndustry === "Information Technology") {
    return BUSINESS_SERVICE_CATEGORIES;
  }
  if (subSector === "Other" || primaryIndustry === "Other") {
    return BUSINESS_SERVICE_CATEGORIES;
  }
  return [
    "Consulting Services",
    "Digital Transformation",
    "Training & Skill Development",
    "Recruitment & Staffing",
    "Software Development",
    "AI Solutions & Automation",
    "Managed Services",
    "System Integration",
    "Other",
  ];
}

const DOMAINS_BY_CATEGORY: Record<string, string[]> = {
  "Consulting Services": ["Business Analytics", "Cloud & DevOps", "Cybersecurity", "Artificial Intelligence", "Human Resources", "Finance & Accounting", "Digital Marketing", "Other"],
  "Software Development": ["Frontend Development", "Backend Development", "Full Stack Development", "Embedded Systems", "UI/UX Design", "Cloud & DevOps", "Cybersecurity", "Other"],
  "Training & Skill Development": ["Full Stack Development", "Frontend Development", "Backend Development", "Artificial Intelligence", "Data Science", "Cloud & DevOps", "Cybersecurity", "Digital Marketing", "Human Resources", "Mechanical Engineering", "Electrical & Electronics Engineering", "Other"],
  "Recruitment & Staffing": ["Human Resources", "Full Stack Development", "Data Science", "Cloud & DevOps", "Finance & Accounting", "Digital Marketing", "Mechanical Engineering", "Other"],
  "IT Infrastructure Services": ["Cloud & DevOps", "Cybersecurity", "Backend Development", "Embedded Systems", "Other"],
  "Digital Transformation": ["Cloud & DevOps", "Full Stack Development", "Data Science", "Business Analytics", "UI/UX Design", "Digital Marketing", "Other"],
  "AI Solutions & Automation": ["Artificial Intelligence", "Machine Learning", "Data Science", "Cloud & DevOps", "Business Analytics", "Other"],
  "Research & Development": ["Artificial Intelligence", "Machine Learning", "Data Science", "Embedded Systems", "Mechanical Engineering", "Electrical & Electronics Engineering", "Other"],
  "System Integration": ["Cloud & DevOps", "Backend Development", "Cybersecurity", "Embedded Systems", "Electrical & Electronics Engineering", "Other"],
  "Managed Services": ["Cloud & DevOps", "Cybersecurity", "Backend Development", "Digital Marketing", "Human Resources", "Other"],
  "Product Development": ["Full Stack Development", "Frontend Development", "Backend Development", "UI/UX Design", "Artificial Intelligence", "Embedded Systems", "Other"],
  "Technical Support": ["Cloud & DevOps", "Cybersecurity", "Backend Development", "Embedded Systems", "Other"],
};

export function getDomainsForCategory(category: string): string[] {
  if (!category) return [];
  if (category === "Other") return INDUSTRY_DOMAINS;
  return DOMAINS_BY_CATEGORY[category] ?? INDUSTRY_DOMAINS;
}

export function getSpecializationsForDomain(domain: string): string[] {
  return SPECIALIZATIONS_BY_DOMAIN[domain] ?? SPECIALIZATIONS_BY_DOMAIN.Other;
}

export interface IndustryCrossPageSuggestions {
  profileVerticals: string[];
  experienceAreas: string[];
  serviceCategories: string[];
  aiFocusAreas: string[];
  hiringDomains: string[];
}

/** Suggest relevant options across Business Profile, Experience, and Centre / Model Details from Industry Hierarchy without mutating user selections automatically. */
export function getIndustryCrossPageSuggestions(
  primaryIndustry: string,
  businessServiceCategory: string,
  industryDomain: string
): IndustryCrossPageSuggestions {
  const profileVerticals = new Set<string>();
  const experienceAreas = new Set<string>();
  const serviceCategories = new Set<string>();
  const aiFocusAreas = new Set<string>();
  const hiringDomains = new Set<string>();

  if (primaryIndustry === "Information Technology") profileVerticals.add("IT Services & Software");
  if (primaryIndustry === "Education & Training") {
    profileVerticals.add("EdTech & Higher Education");
    experienceAreas.add("Education");
    experienceAreas.add("Training");
    experienceAreas.add("EdTech & LMS Delivery");
  }
  if (primaryIndustry === "Banking & Financial Services") {
    profileVerticals.add("BFSI & FinTech");
    hiringDomains.add("BFSI");
  }
  if (primaryIndustry === "Healthcare & Pharmaceuticals") {
    profileVerticals.add("Healthcare & Life Sciences");
    hiringDomains.add("Pharma & Healthcare");
  }
  if (primaryIndustry === "Manufacturing & Engineering" || primaryIndustry === "Automotive & Aerospace") {
    profileVerticals.add("Manufacturing & Automotive");
    hiringDomains.add("Manufacturing");
    hiringDomains.add("Engineering");
  }
  if (primaryIndustry === "Retail & E-commerce") {
    profileVerticals.add("Retail & E-Commerce");
    hiringDomains.add("Retail & E-commerce");
  }
  if (primaryIndustry === "Government & Public Sector") {
    profileVerticals.add("Government & Public Sector");
    experienceAreas.add("Government / NSDC / CSR Skilling");
  }

  if (businessServiceCategory === "Training & Skill Development") {
    experienceAreas.add("Education");
    experienceAreas.add("Training");
  }
  if (businessServiceCategory === "Recruitment & Staffing") {
    experienceAreas.add("Recruitment");
    experienceAreas.add("Staffing & RPO");
    hiringDomains.add("IT & Software");
  }
  if (businessServiceCategory === "Consulting Services" || businessServiceCategory === "Digital Transformation") {
    experienceAreas.add("Enterprise B2B Sales");
    serviceCategories.add("Cloud Migration & DevOps");
  }
  if (businessServiceCategory === "Software Development" || businessServiceCategory === "Product Development") {
    experienceAreas.add("IT");
    experienceAreas.add("Technology");
    serviceCategories.add("Application Development");
    hiringDomains.add("IT & Software");
  }
  if (businessServiceCategory === "AI Solutions & Automation") {
    experienceAreas.add("AI & Automation");
    experienceAreas.add("Technology");
    aiFocusAreas.add("Agentic AI / LLM Apps");
    aiFocusAreas.add("NLP & Document Intelligence");
    serviceCategories.add("Data & Analytics");
  }

  if (industryDomain === "Artificial Intelligence" || industryDomain === "Machine Learning") {
    experienceAreas.add("AI & Automation");
    experienceAreas.add("Technology");
    aiFocusAreas.add("Generative AI");
    aiFocusAreas.add("LLMs");
    aiFocusAreas.add("AI Agents");
    aiFocusAreas.add("NLP");
    aiFocusAreas.add("Computer Vision");
  }
  if (industryDomain === "Cloud & DevOps" || industryDomain === "Cybersecurity") {
    experienceAreas.add("Cloud & Cybersecurity");
    experienceAreas.add("IT");
    serviceCategories.add("Cloud Migration & DevOps");
    serviceCategories.add("Cybersecurity Audit");
  }
  if (industryDomain === "Human Resources") {
    experienceAreas.add("Recruitment");
    experienceAreas.add("Staffing & RPO");
    hiringDomains.add("IT & Software");
  }
  if (industryDomain === "Digital Marketing") experienceAreas.add("Marketing");
  if (industryDomain === "Business Analytics" || industryDomain === "Data Science") {
    serviceCategories.add("Data & Analytics");
    aiFocusAreas.add("Predictive Analytics");
  }

  return {
    profileVerticals: Array.from(profileVerticals),
    experienceAreas: Array.from(experienceAreas),
    serviceCategories: Array.from(serviceCategories),
    aiFocusAreas: Array.from(aiFocusAreas),
    hiringDomains: Array.from(hiringDomains),
  };
}
