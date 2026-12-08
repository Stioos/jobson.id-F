export type UniversitySectionNavId =
  | "university-basic"
  | "university-institution"
  | "university-accreditation"
  | "university-academics"
  | "university-contacts"
  | "university-objectives"
  | "university-industry"
  | "university-documents"
  | "university-review";

export type UniversityStepId =
  | "basic"
  | "institution"
  | "accreditation"
  | "academics"
  | "contacts"
  | "objectives"
  | "industry"
  | "documents"
  | "review";

export type YesNoNa = "YES" | "NO" | "NA" | "";
export type VerificationStatus =
  | "Not Uploaded"
  | "Uploaded"
  | "Pending"
  | "Pending Verification"
  | "Verified"
  | "Rejected";
export type ContactVerificationStatus = "Pending" | "Verified" | "Unverified";
export type AccreditationStatus =
  | "Active"
  | "Expired"
  | "Renewal in Progress"
  | "Not Accredited"
  | "Not Applicable";

export type ContactRole =
  | "PRINCIPAL"
  | "PLACEMENT_OFFICER"
  | "TP_HEAD"
  | "SIGNATORY"
  | "VICE_CHANCELLOR"
  | "REGISTRAR"
  | "DEAN_ACADEMICS"
  | "HOD"
  | "TRAINING_COORDINATOR"
  | "INTERNSHIP_COORDINATOR"
  | "INDUSTRY_RELATIONS"
  | "FINANCE_OFFICER"
  | "IT_ADMIN"
  | "DEPARTMENT_COORDINATOR"
  | "NODAL_OFFICER"
  | "OTHER";

export interface ContactEntry {
  name: string;
  designation: string;
  customDesignation?: string;
  department?: string;
  email: string;
  phone: string;
  alternateContact?: string;
  contactPriority?: "Primary" | "Secondary";
  responsibility?: string;
  isAuthorizedSignatory?: "YES" | "NO";
  preferredCommunicationMethod?: "Email" | "Phone" | "WhatsApp" | "SMS";
  verificationStatus?: ContactVerificationStatus;
  authorizationLetterFileId?: string;
  authorizationLetterFileName?: string;
  authorizationLetterFileSize?: number;
}

export interface ExtraContactEntry {
  id: string;
  roleLabel: string;
  name: string;
  designation: string;
  customDesignation?: string;
  department: string;
  email: string;
  phone: string;
  alternateContact: string;
  contactPriority: "Primary" | "Secondary";
  responsibility: string;
  isAuthorizedSignatory: "YES" | "NO";
  preferredCommunicationMethod: "Email" | "Phone" | "WhatsApp" | "SMS";
  verificationStatus: ContactVerificationStatus;
  authorizationLetterFileId?: string;
  authorizationLetterFileName?: string;
  authorizationLetterFileSize?: number;
}

export interface CampusEntry {
  id: string;
  campusName: string;
  campusType: "Main" | "Branch" | "Regional";
  address: string;
  city: string;
  state: string;
  country?: string;
  pinCode: string;
  campusHead: string;
  contactNumber: string;
  departmentsAvailable: string;
  studentStrength: string;
}

export interface NbaProgrammeEntry {
  id: string;
  programmeName: string;
  department: string;
  degree: string;
  accreditationStatus: AccreditationStatus;
  accreditationValidity: string;
  certificateNumber: string;
  approvedIntake?: string;
  certificateFileId?: string;
  certificateFileName?: string;
  certificateFileSize?: number;
  certificateMimeType?: string;
}

export interface OtherAccreditationEntry {
  id: string;
  agencyName: string;
  level: "Institutional Level" | "Programme Level";
  gradeOrRank: string;
  status: AccreditationStatus;
  validUntil: string;
  certificateNumber: string;
}

export interface DepartmentAcademicEntry {
  id: string;
  departmentName: string;
  departmentCode: string;
  headOfDepartment: string;
  studentCount: string;
  facultyCount: string;
  availableProgrammes: string;
  annualIntakeCapacity: string;
}

export interface DegreeLevelOfferingDetail {
  programmes: string[];
  totalIntake: string;
  duration: string;
  eligibility?: string;
}

export interface CourseAcademicEntry {
  id: string;
  courseName: string;
  courseCode: string;
  degreeLevel: string;
  courseDuration: string;
  approvedIntake: string;
  currentEnrolment: string;
  programmeMode: "Full-time" | "Part-time" | "Online" | "Distance Learning" | "Hybrid";
  accreditationStatus: "NBA Accredited" | "NAAC Covered" | "Approved" | "Under Process" | "Not Accredited";
}

export interface UploadedUniversityDoc {
  id: string;
  category: string;
  documentName: string;
  documentNumber: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate: string;
  programmeName?: string;
  academicYear?: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: string;
  verificationStatus: VerificationStatus;
  verificationRemarks?: string;
}

export interface ObjectiveDetails {
  // Conditional: Student Training
  trainingStudentCount: string;
  trainingPreferredTechnologies: string;
  trainingSkillLevel: "Beginner" | "Intermediate" | "Advanced" | "Mixed Cohort" | "";
  trainingDuration: string;
  trainingMode: "On-Campus" | "Online" | "Hybrid" | "";
  // Conditional: Internships
  internshipStudentCount: string;
  internshipDuration: string;
  internshipPreferredDomain: string;
  internshipStipendType: "Paid" | "Unpaid" | "Either" | "";
  internshipPreferredStartDate: string;
  // Conditional: Placement
  placementTargetStudents: string;
  placementPreferredRoles: string;
  placementRequiredSkills: string;
  placementSalaryExpectations: string;
  placementTimeline: string;
  // Conditional: Faculty Development
  fdpFacultyCount: string;
  fdpTopics: string;
  fdpDuration: string;
  fdpMode: "On-Campus" | "Online" | "Hybrid" | "";
  // Conditional: Industry Projects
  projectDomain: string;
  projectCount: string;
  projectIndustryRequirements: string;
  projectExpectedDeliverables: string;
  // Partnership Planning
  primaryObjective: string;
  secondaryObjectives: string[];
  expectedOutcomes: string;
  partnershipDuration: string;
  preferredStartDate: string;
  collaborationModel: string;
  expectedStudentParticipation: string;
  implementationPriority: string;
}

export interface UniversityFormState {
  // ─── Existing Preserved Fields (DO NOT rename or remove) ───
  partnershipModelId: string;
  applicantName: string;
  entityType: string;
  website: string;
  email: string;
  phone: string;
  preferredCity: string;
  preferredState: string;
  preferredCountry: string;
  institutionName: string;
  institutionType: string;
  fundingType: string;
  affiliatingUniversity: string;
  establishedYear: string;
  campuses: string;
  autonomous: boolean;
  city: string;
  state: string;
  country: string;
  accreditationBodies: string[];
  accreditationGrade: string;
  accreditationScore: string;
  accreditationValidTill: string;
  departments: string;
  ugStudents: string;
  pgStudents: string;
  diplomaStudents: string;
  facultyCount: string;
  placementRate: string;
  hasTrainingCell: boolean;
  hasPlacementCell: boolean;
  existingCollaborations: string;
  contacts: Record<"PRINCIPAL" | "PLACEMENT_OFFICER" | "TP_HEAD" | "SIGNATORY", ContactEntry> &
    Partial<Record<ContactRole, ContactEntry>>;
  partnershipObjectives: string[];
  documents: string[];
  declaration: boolean;

  // ─── 1. Basic Information Additions ───
  applicantDesignation: string;
  applicantDesignationOther: string;
  applicantDepartment: string;
  applicantRole: string;
  alternateEmail: string;
  countryCode: string;
  alternatePhone: string;
  preferredCommunicationChannels: string[];
  heardAboutUs: string;
  referralSource: string;
  linkedinProfile: string;
  applicantAuthorizationConfirmed: boolean;
  emailVerificationStatus: "Pending Verification" | "Verified";
  mobileVerificationStatus: "Pending Verification" | "Verified";

  // ─── 2. Institution Details Additions ───
  ownershipType: string;
  aisheCode: string;
  institutionRegNumber: string;
  registrationAuthority: string;
  minorityStatus: YesNoNa;
  autonomousStatus: "Autonomous" | "Non-Autonomous" | "Autonomous Status Awaited" | "";
  affiliationStatus: string;
  officialAddress: string;
  pinCode: string;
  institutionLogoFileId?: string;
  institutionLogoFileName?: string;
  campusList: CampusEntry[];

  // ─── 3. Accreditation Additions (Accreditation vs Regulatory Approval) ───
  accreditationAuthorityChoice: "NAAC" | "NBA" | "UGC" | "AICTE" | "OTHER" | "";
  accreditationLevel:
    | "Institutional Level"
    | "Programme Level"
    | "Departmental Level"
    | "Multi-Campus Level"
    | "Regulatory Recognition"
    | "Statutory Approval"
    | "";
  accreditationClassification: string;
  naacCycle: string;
  naacCertificateNumber: string;
  naacIssueDate: string;
  naacCertificateFileId?: string;
  naacCertificateFileName?: string;
  naacPreviousGrade: string;
  naacRenewalDate: string;
  nbaProgrammes: NbaProgrammeEntry[];
  ugcProgrammes: NbaProgrammeEntry[];
  aicteProgrammes: NbaProgrammeEntry[];
  otherAccreditations: OtherAccreditationEntry[];
  // Regulatory Recognition & Approval (distinct from accreditation)
  ugcRecognitionStatus: string;
  ugcRecognitionReference: string;
  ugcApprovalDate?: string;
  ugcCertificateFileId?: string;
  ugcCertificateFileName?: string;
  aicteApprovalStatus: string;
  aicteApprovalNumber: string;
  aicteEoaYear?: string;
  aicteValidTill?: string;
  aicteCertificateFileId?: string;
  aicteCertificateFileName?: string;
  stateGovtApproval: string;
  otherStatutoryApproval: string;
  // Additional Accreditation Governance
  accreditationStatus: AccreditationStatus;
  accreditationVerificationStatus: "Pending Review" | "Verified" | "Rejected";
  accreditationVerificationRemarks: string;
  officialVerificationUrl: string;

  // ─── 4. Academic Details Additions ───
  offeredDegreeLevels: string[];
  degreeLevelOfferings?: Record<string, DegreeLevelOfferingDetail>;
  academicYear: string;
  academicCalendar: string;
  studentFacultyRatioOverride?: string;
  departmentEntries: DepartmentAcademicEntry[];
  courseEntries: CourseAcademicEntry[];
  // Extended Student Info
  phdStudents: string;
  finalYearStudents: string;
  annualGraduatingStudents: string;
  internationalStudents: string;
  // Extended Faculty Info
  permanentFaculty: string;
  contractFaculty: string;
  visitingFaculty: string;
  phdQualifiedFaculty: string;
  industryExperiencedFaculty: string;
  // Extended Placement Info
  placementSeasonYear?: string;
  placementVerificationStatus?: string;
  placementFocusSectors?: string[];
  careerSupportPrograms?: string[];
  commonPlacedRoles?: string[];
  eligibleStudents: string;
  placedStudents: string;
  highestPackageLpa: string;
  averagePackageLpa: string;
  medianPackageLpa: string;
  topRecruitingCompanies: string;
  internshipParticipationPct: string;
  // Additional Research & Industry counts
  innovationCentresStatus?: string;
  researchFocusAreas?: string[];
  researchIndexingBodies?: string[];
  researchScholarsCount: string;
  researchPublicationsCount: string;
  patentsFiledCount: string;
  patentsGrantedCount: string;
  industryCollaborationsCount: string;

  // ─── 5. Authorized Contacts Additions ───
  enabledOptionalContactRoles: ContactRole[];
  additionalContacts: ExtraContactEntry[];
  primaryNodalOfficerKey: string;

  // ─── 6. Partnership Objectives Additions ───
  objectiveDetails: ObjectiveDetails;

  // ─── 6B. Industry Hierarchy Classification ───
  primaryIndustry: string;
  industrySubSector: string;
  institutionCategory: string;
  industryDomain: string;
  industrySpecializations: string[];
  customIndustrySpecialization: string;

  // ─── 7. Documents & Declarations Additions ───
  maxDocSizeMb: 2 | 5 | 10;
  uploadedDocuments: UploadedUniversityDoc[];

  // ─── 8. Review & Submit Additions ───
  accuracyConfirmed: boolean;
  termsAccepted: boolean;
  authorizedSignatoryName: string;
  applicationNo?: string;
  submittedAt?: string;
}

export const DRAFT_KEY = "jobsonn_account_university_registration_v1";

export const UNIVERSITY_NAV_ORDER: UniversitySectionNavId[] = [
  "university-basic",
  "university-institution",
  "university-accreditation",
  "university-academics",
  "university-contacts",
  "university-objectives",
  "university-industry",
  "university-documents",
  "university-review",
];

export const UNIVERSITY_META: Record<
  UniversitySectionNavId,
  { stepId: UniversityStepId; title: string; description: string }
> = {
  "university-basic": {
    stepId: "basic",
    title: "Basic Information",
    description: "Primary coordinator, designation, communication channels and contact details.",
  },
  "university-institution": {
    stepId: "institution",
    title: "Institution Details",
    description: "Institution classification, ownership, statutory registration, logo and campuses.",
  },
  "university-accreditation": {
    stepId: "accreditation",
    title: "Accreditation",
    description: "Distinguish institutional/programme accreditations (NAAC/NBA) from regulatory approvals (UGC/AICTE).",
  },
  "university-academics": {
    stepId: "academics",
    title: "Academic Details",
    description: "Degree levels, repeatable departments & courses, students, faculty, placement & research.",
  },
  "university-contacts": {
    stepId: "contacts",
    title: "Authorized Contacts",
    description: "Leadership, optional institutional coordinators, nodal officer assignment and signatories.",
  },
  "university-objectives": {
    stepId: "objectives",
    title: "Partnership Objectives",
    description: "Select goals, configure programme-specific scope and set partnership timeline.",
  },
  "university-industry": {
    stepId: "industry",
    title: "Industry Hierarchy",
    description: "Primary industry, dependent sub-sector, institution category, domain and specializations.",
  },
  "university-documents": {
    stepId: "documents",
    title: "Documents & Declarations",
    description: "Document checklist, metadata-backed file uploads and statutory declaration.",
  },
  "university-review": {
    stepId: "review",
    title: "Review & Submit",
    description: "Review completion percentage, summaries, application preview and final confirmation.",
  },
};

// ============================================================
// Dropdown Options & Checklists
// ============================================================
export const ENTITY_TYPES = ["Society", "Trust", "Private Limited", "Government", "Other"];

export const APPLICANT_DESIGNATIONS = [
  "Principal",
  "Vice Chancellor",
  "Registrar",
  "Director",
  "Dean",
  "Placement Officer",
  "Training and Placement Head",
  "Administrative Officer",
  "Authorized Representative",
  "Other",
];

export const APPLICANT_ROLES = [
  "Institutional Decision Maker",
  "Registration Coordinator",
  "Academic Representative",
  "Placement Representative",
  "Administrative Representative",
  "Authorized Signatory",
  "Other",
];

export const COMMUNICATION_CHANNELS = ["Email", "Phone", "WhatsApp", "SMS"];

export const COUNTRY_CODES = [
  { value: "+91", label: "+91 (India)" },
  { value: "+1", label: "+1 (US / Canada)" },
  { value: "+44", label: "+44 (UK)" },
  { value: "+65", label: "+65 (Singapore)" },
  { value: "+971", label: "+971 (UAE)" },
  { value: "+61", label: "+61 (Australia)" },
  { value: "OTHER", label: "Other International Code" },
];

export const HEARD_ABOUT_OPTIONS = [
  "Direct Outreach by JOBSONN Team",
  "LinkedIn",
  "Partner / University Referral",
  "Campus Hiring Summit / Conclave",
  "Web Search",
  "News / Press Release",
  "Other",
];

// Preserve original values ("UNIVERSITY", "COLLEGE", "INSTITUTE", "DEEMED") + add expanded real-world options
export const INSTITUTION_TYPES: {
  value: string;
  label: string;
  entities?: string[];
}[] = [
  { value: "CENTRAL_UNIVERSITY", label: "Central University", entities: ["Government"] },
  { value: "STATE_UNIVERSITY", label: "State University", entities: ["Government", "Society", "Trust"] },
  { value: "PRIVATE_UNIVERSITY", label: "Private University", entities: ["Trust", "Society", "Private Limited"] },
  { value: "DEEMED_UNIVERSITY", label: "Deemed-to-be University", entities: ["Trust", "Society", "Government", "Private Limited"] },
  { value: "AUTONOMOUS_COLLEGE", label: "Autonomous College", entities: ["Trust", "Society", "Government", "Private Limited"] },
  { value: "AFFILIATED_COLLEGE", label: "Affiliated College", entities: ["Trust", "Society", "Government", "Private Limited"] },
  { value: "GOVERNMENT_COLLEGE", label: "Government College", entities: ["Government"] },
  { value: "PRIVATE_COLLEGE", label: "Private College", entities: ["Trust", "Society", "Private Limited"] },
  { value: "ENGINEERING_COLLEGE", label: "Engineering College", entities: ["Trust", "Society", "Government", "Private Limited"] },
  { value: "POLYTECHNIC", label: "Polytechnic", entities: ["Trust", "Society", "Government", "Private Limited"] },
  // Preserved legacy values
  { value: "UNIVERSITY", label: "University (General)" },
  { value: "COLLEGE", label: "College (General)" },
  { value: "INSTITUTE", label: "Institute (General)" },
  { value: "DEEMED", label: "Deemed University (General)" },
  { value: "OTHER", label: "Other" },
];

// Preserve original values ("GOVERNMENT", "PRIVATE", "DEEMED") + add expanded options
export const FUNDING_TYPES = [
  { value: "CENTRAL_GOVT_FUNDED", label: "Central Government Funded" },
  { value: "STATE_GOVT_FUNDED", label: "State Government Funded" },
  { value: "PRIVATE_FUNDED", label: "Private Funded" },
  { value: "GOVT_AIDED", label: "Government Aided" },
  { value: "SELF_FINANCED", label: "Self Financed" },
  { value: "PPP", label: "Public-Private Partnership" },
  // Preserved legacy values
  { value: "GOVERNMENT", label: "Government" },
  { value: "PRIVATE", label: "Private" },
  { value: "DEEMED", label: "Deemed" },
];

export const OWNERSHIP_TYPES = [
  "Government",
  "Private Trust",
  "Society",
  "Section 8 Company",
  "Private Corporate Entity",
  "Other",
];

export const REGISTRATION_AUTHORITIES = [
  "State / Central University Act",
  "Registrar of Societies",
  "Charity Commissioner / Public Trust Office",
  "Ministry of Corporate Affairs (Section 8 / Company)",
  "State Department of Higher / Technical Education",
  "UGC / AICTE Statutory Act",
  "Other",
];

export const AFFILIATION_STATUS_OPTIONS = [
  "Affiliated to State / Central University",
  "Constituent College",
  "Unitary / Independent University",
  "Autonomous Status Granted",
  "Standalone Approved Institute",
  "Not Applicable",
];

export const ACCREDITATION_BODIES = ["NAAC", "NBA", "UGC", "AICTE", "OTHER"];
export const ACCREDITATION_GRADES = [
  "A++",
  "A+",
  "A",
  "B++",
  "B+",
  "B",
  "C",
  "Other / Not Applicable",
];
export const NAAC_CYCLES = ["Cycle 1", "Cycle 2", "Cycle 3", "Cycle 4", "Cycle 5", "Cycle 6+"];
export const ACCREDITATION_STATUS_OPTIONS: AccreditationStatus[] = [
  "Active",
  "Expired",
  "Renewal in Progress",
  "Not Accredited",
  "Not Applicable",
];

export const ACCREDITATION_LEVEL_OPTIONS = [
  "Institutional Level",
  "Programme Level",
  "Departmental Level",
  "Multi-Campus Level",
  "Regulatory Recognition",
  "Statutory Approval",
];

export const ACCREDITATION_CLASSIFICATIONS = [
  "Quality Accreditation (NAAC / NBA)",
  "Regulatory Recognition (UGC)",
  "Statutory Technical Approval (AICTE)",
  "International Accreditation (ABET / AACSB / ISO)",
  "Statutory Council Approval (PCI / BCI / COA / INC / NCTE)",
  "National Ranking & Institutional Benchmark (NIRF)",
];

export const COMMON_ACCREDITATION_PROGRAMMES = [
  "Computer Science & Engineering",
  "Artificial Intelligence & Machine Learning",
  "Data Science & Engineering",
  "Information Technology",
  "Electronics & Communication Engineering",
  "Electrical & Electronics Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Master of Business Administration (MBA)",
  "Master of Computer Applications (MCA)",
  "Bachelor of Pharmacy (B.Pharm)",
  "Bachelor of Architecture (B.Arch)",
  "Biotechnology",
  "Aerospace Engineering",
  "Cyber Security",
  "Cloud Computing",
];

export const COMMON_DEPARTMENTS = [
  "Dept. of Computer Science & Engineering",
  "Dept. of Artificial Intelligence & Data Science",
  "Dept. of Information Technology",
  "Dept. of Electronics & Communication",
  "Dept. of Electrical & Electronics",
  "Dept. of Mechanical Engineering",
  "Dept. of Civil Engineering",
  "School of Management / MBA",
  "Dept. of Computer Applications",
  "Dept. of Sciences & Humanities",
  "Dept. of Pharmacy",
  "Dept. of Architecture",
];

export const COMMON_DEGREES = [
  "B.Tech / B.E.",
  "M.Tech / M.E.",
  "MBA",
  "MCA",
  "BBA",
  "BCA",
  "B.Sc / B.A / B.Com",
  "M.Sc / M.A / M.Com",
  "Diploma / Polytechnic",
  "B.Pharm / M.Pharm",
  "B.Arch",
  "Ph.D / Doctoral",
];

export const DEGREE_LEVELS = [
  "Undergraduate",
  "Postgraduate",
  "Diploma",
  "Doctoral",
  "Postdoctoral",
  "Certificate Programmes",
  "Integrated / Dual Degree",
  "Vocational / Skill Diploma",
];

export const DEGREE_PROGRAMMES_BY_LEVEL: Record<string, string[]> = {
  Undergraduate: [
    "B.Tech / B.E.",
    "B.Sc (Honours / General)",
    "B.Com",
    "B.A.",
    "BBA / BMS",
    "BCA",
    "B.Arch",
    "B.Des",
    "B.Pharm",
    "LL.B",
    "MBBS / B.D.S.",
    "B.Ed",
    "B.Voc",
  ],
  Postgraduate: [
    "M.Tech / M.E.",
    "MBA / PGDM",
    "M.Sc",
    "M.Com",
    "M.A.",
    "MCA",
    "M.Arch",
    "M.Des",
    "M.Pharm",
    "LL.M",
    "M.Ed",
  ],
  Diploma: [
    "Polytechnic Diploma (Engineering)",
    "Postgraduate Diploma (PGD / PGDCA)",
    "Advanced Diploma",
    "Diploma in Pharmacy (D.Pharm)",
    "Vocational / ITI Skill Diploma",
  ],
  Doctoral: [
    "Ph.D. (Full-time)",
    "Ph.D. (Part-time / Executive)",
    "Integrated M.Tech + Ph.D.",
    "D.Phil / D.Sc / D.Litt",
  ],
  Postdoctoral: [
    "Postdoctoral Fellowship (PDF)",
    "Research Associate Fellowship",
    "Visiting Postdoctoral Researcher",
  ],
  "Certificate Programmes": [
    "Industry Certification Programme",
    "SWAYAM / MOOC Credit Certificate",
    "Micro-Credential / Skill Bootcamp",
    "Bridge / Foundation Certificate",
  ],
  "Integrated / Dual Degree": [
    "B.Tech + M.Tech (5-Year Dual Degree)",
    "BBA + MBA Integrated (5-Year)",
    "B.A. LL.B / BBA LL.B (5-Year)",
    "Integrated B.Sc + M.Sc (5-Year)",
    "Integrated B.Ed / M.Ed",
  ],
  "Vocational / Skill Diploma": [
    "B.Voc / M.Voc Skill Track",
    "NSQF Level 4–7 Certification",
    "Apprenticeship Embedded Degree Programme (AEDP)",
  ],
};

export const PROGRAMME_MODES: CourseAcademicEntry["programmeMode"][] = [
  "Full-time",
  "Part-time",
  "Online",
  "Distance Learning",
  "Hybrid",
];
export const ACADEMIC_CALENDARS = [
  "Semester",
  "Trimester",
  "Quarter / Modular System",
  "Annual",
  "CBCS (Choice-Based Credit System)",
  "NEP 2020 Flexible Credit & Multidisciplinary System",
  "Credit-Based Odd / Even Semester",
  "Dual / Integrated Academic Term",
  "Continuous / Rolling Intake",
];
export const ACADEMIC_YEARS = [
  "2020-21",
  "2021-22",
  "2022-23",
  "2023-24",
  "2024-25",
  "2025-26",
  "2026-27",
  "2027-28",
  "2028-29",
  "2029-30",
  "Multi-Year / Rolling Cycle",
];
export const STUDENT_FACULTY_RATIO_OPTIONS = [
  "Auto-calculate from counts",
  "10 : 1",
  "12 : 1",
  "15 : 1",
  "18 : 1",
  "20 : 1",
  "25 : 1",
  "30 : 1",
  "Not Applicable",
];
export const COURSE_DURATION_OPTIONS = [
  "6 Months",
  "1 Year",
  "18 Months",
  "2 Years",
  "3 Years",
  "4 Years",
  "5 Years",
  "6 Years",
  "Flexible / Self-paced",
];
export const COURSE_ACCREDITATION_STATUS_OPTIONS: CourseAcademicEntry["accreditationStatus"][] = [
  "NBA Accredited",
  "NAAC Covered",
  "Approved",
  "Under Process",
  "Not Accredited",
];
export const TOP_RECRUITER_SUGGESTIONS = [
  "TCS",
  "Infosys",
  "Wipro",
  "Accenture",
  "Cognizant",
  "Capgemini",
  "Deloitte",
  "Amazon",
  "Microsoft",
  "Google",
  "IBM",
  "HCLTech",
  "Tech Mahindra",
  "L&T",
  "Bosch",
  "Zoho",
  "Flipkart",
  "PwC",
  "EY",
  "KPMG",
  "Goldman Sachs",
  "Oracle",
];
export const PLACEMENT_SECTORS = [
  "IT Services & Software",
  "Core Engineering & Manufacturing",
  "AI, Data Science & Cloud",
  "BFSI & FinTech",
  "Consulting & Audit",
  "Healthcare, Biotech & Pharma",
  "Telecom & Semiconductors",
  "E-Commerce & Retail",
  "Public Sector & Government",
  "Startups & Product Companies",
];
export const CAREER_SUPPORT_PROGRAM_OPTIONS = [
  "Dedicated Campus Placement Drives",
  "Summer & Final-Year Internships",
  "Internship-to-PPO Pipeline",
  "Aptitude, Coding & Technical Bootcamps",
  "Mock Interviews & Resume Clinics",
  "Industry Mentorship & Alumni Network",
  "Higher Studies / Competitive Exam Cell",
  "Entrepreneurship & Startup Support",
  "International / Global Placements",
];
export const COMMON_PLACED_ROLE_OPTIONS = [
  "Software Engineer / Full-Stack Developer",
  "Graduate Engineer Trainee (GET)",
  "Data Analyst / Data Scientist",
  "AI / ML Engineer",
  "Cloud / DevOps Engineer",
  "Cybersecurity Analyst",
  "Management Trainee / Business Analyst",
  "Core Mechanical / Electrical / Civil Engineer",
  "QA / Test Automation Engineer",
  "Consulting / Finance / Audit Associate",
  "R&D / Product Design Engineer",
];
export const PLACEMENT_VERIFICATION_STATUS_OPTIONS = [
  "Audited / NIRF & Statutory Reported",
  "Internal T&P Cell Verified",
  "Season In Progress (Provisional)",
  "Not Applicable",
];
export const RESEARCH_FOCUS_AREAS = [
  "Artificial Intelligence & Machine Learning",
  "Cloud, Cybersecurity & IoT",
  "Renewable Energy, EV & Sustainability",
  "Biotechnology, Pharma & Healthcare",
  "Robotics, Automation & Embedded Systems",
  "Materials Science & Manufacturing",
  "FinTech, Management & Public Policy",
  "Quantum & High-Performance Computing",
];
export const RESEARCH_INDEXING_BODIES = [
  "Scopus",
  "Web of Science (SCI / SCIE)",
  "UGC CARE Listed",
  "IEEE Xplore",
  "Springer / Elsevier",
  "PubMed / MEDLINE",
  "ABDC / FT50 (Management)",
  "Patent Databases (IPO / WIPO)",
];
export const INNOVATION_CENTRE_STATUS_OPTIONS = [
  "Dedicated R&D Cell + TBI + IIC Active",
  "Dedicated R&D Cell Active",
  "Institution's Innovation Council (IIC) Active",
  "Technology Business Incubator (TBI) / Startup Cell",
  "Center of Excellence (Industry Co-hosted)",
  "Under Development",
  "Not Applicable",
];

export const CONTACT_DESIGNATION_OPTIONS = [
  "Principal / Director",
  "Registrar",
  "Dean / Academic Coordinator",
  "Training & Placement Officer",
  "Finance / Accounts Officer",
  "IT / Technical Coordinator",
  "Department Coordinator",
  "Other",
] as const;

export const CONTACT_RESPONSIBILITY_OPTIONS = [
  "Academic & Institutional Oversight",
  "Campus Drives & Recruiter Coordination",
  "Student Readiness & Training",
  "MoU & Legal Signatory",
  "Internship & Apprenticeship Coordination",
  "Industry Collaborations & Co-Labs",
  "IT & Technical Portal Access",
  "Finance & Accounts Operations",
  "Departmental Coordination",
] as const;

export const CORE_CONTACT_BLOCKS: {
  role: "PRINCIPAL" | "PLACEMENT_OFFICER" | "TP_HEAD" | "SIGNATORY";
  label: string;
  requiredName?: boolean;
  requiredPhone?: boolean;
  requiredFull?: boolean;
}[] = [
  { role: "PRINCIPAL", label: "Principal / Director", requiredName: true, requiredPhone: true, requiredFull: true },
  { role: "PLACEMENT_OFFICER", label: "Training & Placement Officer" },
  { role: "TP_HEAD", label: "T&P Head" },
  { role: "SIGNATORY", label: "Authorized Signatory", requiredName: true, requiredPhone: true },
];

export const OPTIONAL_CONTACT_ROLES: { role: ContactRole; label: string }[] = [
  { role: "REGISTRAR", label: "Registrar" },
  { role: "DEAN_ACADEMICS", label: "Dean / Academic Coordinator" },
  { role: "FINANCE_OFFICER", label: "Finance / Accounts Officer" },
  { role: "IT_ADMIN", label: "IT / Technical Coordinator" },
  { role: "DEPARTMENT_COORDINATOR", label: "Department Coordinator" },
  { role: "VICE_CHANCELLOR", label: "Vice Chancellor" },
  { role: "HOD", label: "Head of Department" },
  { role: "TRAINING_COORDINATOR", label: "Training Coordinator" },
  { role: "INTERNSHIP_COORDINATOR", label: "Internship Coordinator" },
  { role: "INDUSTRY_RELATIONS", label: "Industry Relations Manager" },
  { role: "NODAL_OFFICER", label: "Partnership Nodal Officer" },
  { role: "OTHER", label: "Other" },
];

export const CORE_DOCUMENT_TYPES = [
  "Institution registration certificate",
  "Accreditation certificates (NAAC / NBA)",
  "Authorisation letter from Principal / Registrar",
  "Institution proof (affiliation / approval letter)",
  "Tax & PAN details",
  "Existing MoUs / collaboration letters (if any)",
  "Other supporting documents",
];

export const OPTIONAL_DOCUMENT_TYPES = [
  "AISHE Institutional Profile",
  "UGC Recognition Proof",
  "AICTE Approval Letter",
  "NAAC Certificate",
  "NBA Programme Certificate",
  "Latest Annual Report",
  "Placement Report",
  "Faculty Details",
  "Research Reports",
  "Infrastructure Details",
  "Authorized Signatory Proof",
];

export const ADDITIONAL_UNIVERSITY_DOCUMENT_TYPES = [
  "University Establishment / Registration Certificate",
  "University Act / Charter",
  "Affiliation Certificate",
  "AICTE Extension of Approval (EOA)",
  "NAAC Accreditation Letter",
  "NBA Programme Accreditation Letter",
  "NIRF Ranking Report",
  "ISO Certificate",
  "Authorization Letter",
];

export const ALL_DOCUMENT_TYPES = Array.from(
  new Set([
    ...CORE_DOCUMENT_TYPES,
    ...OPTIONAL_DOCUMENT_TYPES,
    ...ADDITIONAL_UNIVERSITY_DOCUMENT_TYPES,
  ])
);

export type DocumentGroupId =
  | "INSTITUTIONAL"
  | "ACCREDITATION"
  | "ACADEMIC_PERFORMANCE"
  | "AUTHORIZATION";

export interface DocumentChecklistItem {
  id: string;
  label: string;
  required: boolean;
  optional: boolean;
  applicableNote?: string;
  allowMultiple?: "programme" | "year";
}

export interface DocumentChecklistGroup {
  id: DocumentGroupId;
  title: string;
  subtitle: string;
  items: DocumentChecklistItem[];
}

export function getDynamicUniversityChecklist(f: UniversityFormState): DocumentChecklistGroup[] {
  const itype = (f.institutionType || "").toUpperCase();
  const isUniversityEntity =
    ["CENTRAL_UNIVERSITY", "STATE_UNIVERSITY", "PRIVATE_UNIVERSITY", "DEEMED_UNIVERSITY", "UNIVERSITY", "DEEMED"].includes(itype) ||
    f.entityType === "University";
  const isAffiliatedEntity =
    ["AFFILIATED_COLLEGE", "GOVERNMENT_COLLEGE", "PRIVATE_COLLEGE", "ENGINEERING_COLLEGE", "POLYTECHNIC", "COLLEGE", "AUTONOMOUS_COLLEGE"].includes(itype) ||
    Boolean(f.affiliatingUniversity.trim());

  const hasNaac = f.accreditationBodies.includes("NAAC");
  const hasNba = f.accreditationBodies.includes("NBA");
  const hasUgc = f.accreditationBodies.includes("UGC");
  const hasAicte =
    f.accreditationBodies.includes("AICTE") ||
    ["ENGINEERING_COLLEGE", "POLYTECHNIC"].includes(itype);

  const hasSignatory =
    f.contacts.SIGNATORY?.isAuthorizedSignatory === "YES" ||
    f.contacts.PRINCIPAL?.isAuthorizedSignatory === "YES" ||
    f.additionalContacts.some((c) => c.isAuthorizedSignatory === "YES");

  const makeItem = (
    id: string,
    opts: { required?: boolean; applicableNote?: string; allowMultiple?: "programme" | "year" } = {}
  ): DocumentChecklistItem => ({
    id,
    label: id,
    required: Boolean(opts.required),
    optional: !opts.required,
    applicableNote: opts.applicableNote,
    allowMultiple: opts.allowMultiple,
  });

  return [
    {
      id: "INSTITUTIONAL",
      title: "Institutional Documents",
      subtitle: "Legal registration, establishment charter, affiliation proof and statutory profiles.",
      items: [
        makeItem("Institution registration certificate", { required: true }),
        makeItem("University Establishment / Registration Certificate", {
          required: isUniversityEntity,
          applicableNote: isUniversityEntity ? "Required for University" : "Optional / University entities",
        }),
        makeItem("University Act / Charter", {
          required: isUniversityEntity,
          applicableNote: isUniversityEntity ? "Required for University" : "Optional / University Charter",
        }),
        makeItem("Affiliation Certificate", {
          required: isAffiliatedEntity,
          applicableNote: isAffiliatedEntity ? "Required for Affiliated Colleges" : "For Affiliated Colleges",
        }),
        makeItem("Institution proof (affiliation / approval letter)", {
          required: Boolean(f.autonomous || f.autonomousStatus === "Autonomous"),
          applicableNote:
            f.autonomous || f.autonomousStatus === "Autonomous"
              ? "Autonomous status declared"
              : "If applicable",
        }),
        makeItem("AISHE Institutional Profile"),
        makeItem("Tax & PAN details"),
      ],
    },
    {
      id: "ACCREDITATION",
      title: "Accreditation & Regulatory Documents",
      subtitle: "Dynamic checklist based on NAAC, NBA, UGC & AICTE selected in Accreditation.",
      items: [
        makeItem("Accreditation certificates (NAAC / NBA)", {
          required: Boolean(hasNaac && f.naacCertificateNumber.trim()),
          applicableNote: hasNaac || hasNba ? "Active in Accreditation" : undefined,
        }),
        makeItem("NAAC Accreditation Letter", {
          required: hasNaac,
          applicableNote: hasNaac ? "NAAC selected" : "If NAAC accredited",
        }),
        makeItem("NAAC Certificate", {
          applicableNote: hasNaac ? "NAAC selected" : undefined,
        }),
        makeItem("NBA Programme Accreditation Letter", {
          required: hasNba,
          allowMultiple: "programme",
          applicableNote: hasNba ? "NBA selected · Multiple programmes supported" : "Multiple programmes supported",
        }),
        makeItem("NBA Programme Certificate", { allowMultiple: "programme" }),
        makeItem("UGC Recognition Proof", {
          required: hasUgc,
          applicableNote: hasUgc ? "UGC selected" : undefined,
        }),
        makeItem("AICTE Extension of Approval (EOA)", {
          required: hasAicte,
          allowMultiple: "year",
          applicableNote: hasAicte ? "AICTE selected · Year-wise upload" : "Academic-year-wise upload",
        }),
        makeItem("AICTE Approval Letter", { allowMultiple: "year" }),
        makeItem("ISO Certificate"),
      ],
    },
    {
      id: "ACADEMIC_PERFORMANCE",
      title: "Academic & Performance Documents",
      subtitle: "Optional rankings, annual reports, placement outcomes, faculty & research records.",
      items: [
        makeItem("NIRF Ranking Report"),
        makeItem("Latest Annual Report"),
        makeItem("Placement Report"),
        makeItem("Faculty Details"),
        makeItem("Research Reports"),
        makeItem("Infrastructure Details"),
        makeItem("Existing MoUs / collaboration letters (if any)"),
      ],
    },
    {
      id: "AUTHORIZATION",
      title: "Authorization Documents",
      subtitle: "Institutional authorization letters and designated signatory verification.",
      items: [
        makeItem("Authorisation letter from Principal / Registrar", { required: true }),
        makeItem("Authorization Letter", {
          required: hasSignatory,
          applicableNote: hasSignatory ? "Authorized Signatory marked Yes" : "If applicable",
        }),
        makeItem("Authorized Signatory Proof"),
        makeItem("Other supporting documents"),
      ],
    },
  ];
}

export const INITIAL_UNIVERSITY_FORM: UniversityFormState = {
  partnershipModelId: "COLLEGE_A",
  applicantName: "",
  entityType: "",
  website: "",
  email: "",
  phone: "",
  preferredCity: "",
  preferredState: "",
  preferredCountry: "India",
  institutionName: "",
  institutionType: "",
  fundingType: "",
  affiliatingUniversity: "",
  establishedYear: "",
  campuses: "",
  autonomous: false,
  city: "",
  state: "",
  country: "India",
  accreditationBodies: [],
  accreditationGrade: "",
  accreditationScore: "",
  accreditationValidTill: "",
  departments: "",
  ugStudents: "",
  pgStudents: "",
  diplomaStudents: "",
  facultyCount: "",
  placementRate: "",
  hasTrainingCell: false,
  hasPlacementCell: false,
  existingCollaborations: "",
  contacts: {
    PRINCIPAL: {
      name: "",
      designation: "Principal / Director",
      customDesignation: "",
      department: "",
      email: "",
      phone: "",
      alternateContact: "",
      contactPriority: "Primary",
      responsibility: "Academic & Institutional Oversight",
      isAuthorizedSignatory: "NO",
      preferredCommunicationMethod: "Email",
      verificationStatus: "Pending",
    },
    PLACEMENT_OFFICER: {
      name: "",
      designation: "Training & Placement Officer",
      customDesignation: "",
      department: "Training & Placement",
      email: "",
      phone: "",
      alternateContact: "",
      contactPriority: "Secondary",
      responsibility: "Campus Drives & Recruiter Coordination",
      isAuthorizedSignatory: "NO",
      preferredCommunicationMethod: "Email",
      verificationStatus: "Pending",
    },
    TP_HEAD: {
      name: "",
      designation: "Training & Placement Officer",
      customDesignation: "",
      department: "Training & Placement",
      email: "",
      phone: "",
      alternateContact: "",
      contactPriority: "Secondary",
      responsibility: "Student Readiness & Training",
      isAuthorizedSignatory: "NO",
      preferredCommunicationMethod: "Phone",
      verificationStatus: "Pending",
    },
    SIGNATORY: {
      name: "",
      designation: "Registrar",
      customDesignation: "",
      department: "Administration",
      email: "",
      phone: "",
      alternateContact: "",
      contactPriority: "Secondary",
      responsibility: "MoU & Legal Signatory",
      isAuthorizedSignatory: "YES",
      preferredCommunicationMethod: "Email",
      verificationStatus: "Pending",
    },
  },
  partnershipObjectives: [],
  documents: [],
  declaration: false,

  // 1. Basic Information Additions
  applicantDesignation: "",
  applicantDesignationOther: "",
  applicantDepartment: "",
  applicantRole: "",
  alternateEmail: "",
  countryCode: "+91",
  alternatePhone: "",
  preferredCommunicationChannels: ["Email"],
  heardAboutUs: "",
  referralSource: "",
  linkedinProfile: "",
  applicantAuthorizationConfirmed: false,
  emailVerificationStatus: "Pending Verification",
  mobileVerificationStatus: "Pending Verification",

  // 2. Institution Details Additions
  ownershipType: "",
  aisheCode: "",
  institutionRegNumber: "",
  registrationAuthority: "",
  minorityStatus: "NA",
  autonomousStatus: "",
  affiliationStatus: "",
  officialAddress: "",
  pinCode: "",
  campusList: [],

  // 3. Accreditation Additions
  accreditationAuthorityChoice: "",
  accreditationLevel: "",
  accreditationClassification: "",
  naacCycle: "",
  naacCertificateNumber: "",
  naacIssueDate: "",
  naacPreviousGrade: "",
  naacRenewalDate: "",
  nbaProgrammes: [],
  ugcProgrammes: [],
  aicteProgrammes: [],
  otherAccreditations: [],
  ugcRecognitionStatus: "",
  ugcRecognitionReference: "",
  aicteApprovalStatus: "",
  aicteApprovalNumber: "",
  stateGovtApproval: "",
  otherStatutoryApproval: "",
  accreditationStatus: "Not Applicable",
  accreditationVerificationStatus: "Pending Review",
  accreditationVerificationRemarks: "",
  officialVerificationUrl: "",

  // 4. Academic Details Additions
  offeredDegreeLevels: ["Undergraduate"],
  degreeLevelOfferings: {},
  academicYear: "2025-26",
  academicCalendar: "Semester",
  studentFacultyRatioOverride: "",
  departmentEntries: [],
  courseEntries: [],
  phdStudents: "",
  finalYearStudents: "",
  annualGraduatingStudents: "",
  internationalStudents: "",
  permanentFaculty: "",
  contractFaculty: "",
  visitingFaculty: "",
  phdQualifiedFaculty: "",
  industryExperiencedFaculty: "",
  placementSeasonYear: "2025-26",
  placementVerificationStatus: "",
  placementFocusSectors: [],
  careerSupportPrograms: [],
  commonPlacedRoles: [],
  eligibleStudents: "",
  placedStudents: "",
  highestPackageLpa: "",
  averagePackageLpa: "",
  medianPackageLpa: "",
  topRecruitingCompanies: "",
  internshipParticipationPct: "",
  innovationCentresStatus: "",
  researchFocusAreas: [],
  researchIndexingBodies: [],
  researchScholarsCount: "",
  researchPublicationsCount: "",
  patentsFiledCount: "",
  patentsGrantedCount: "",
  industryCollaborationsCount: "",

  // 5. Authorized Contacts Additions
  enabledOptionalContactRoles: [],
  additionalContacts: [],
  primaryNodalOfficerKey: "PRINCIPAL",

  // 6. Partnership Objectives Additions
  objectiveDetails: {
    trainingStudentCount: "",
    trainingPreferredTechnologies: "",
    trainingSkillLevel: "",
    trainingDuration: "",
    trainingMode: "",
    internshipStudentCount: "",
    internshipDuration: "",
    internshipPreferredDomain: "",
    internshipStipendType: "",
    internshipPreferredStartDate: "",
    placementTargetStudents: "",
    placementPreferredRoles: "",
    placementRequiredSkills: "",
    placementSalaryExpectations: "",
    placementTimeline: "",
    fdpFacultyCount: "",
    fdpTopics: "",
    fdpDuration: "",
    fdpMode: "",
    projectDomain: "",
    projectCount: "",
    projectIndustryRequirements: "",
    projectExpectedDeliverables: "",
    primaryObjective: "",
    secondaryObjectives: [],
    expectedOutcomes: "",
    partnershipDuration: "3 Years",
    preferredStartDate: "",
    collaborationModel: "",
    expectedStudentParticipation: "",
    implementationPriority: "",
  },

  // 6B. Industry Hierarchy Classification
  primaryIndustry: "",
  industrySubSector: "",
  institutionCategory: "",
  industryDomain: "",
  industrySpecializations: [],
  customIndustrySpecialization: "",

  // 7. Documents Additions
  maxDocSizeMb: 5,
  uploadedDocuments: [],

  // 8. Review Additions
  accuracyConfirmed: false,
  termsAccepted: false,
  authorizedSignatoryName: "",
};

/**
 * Safely merges older saved localStorage drafts without deleting or renaming existing data.
 */
export function hydrateUniversityForm(raw?: Partial<UniversityFormState> | null): UniversityFormState {
  if (!raw || typeof raw !== "object") return INITIAL_UNIVERSITY_FORM;
  return {
    ...INITIAL_UNIVERSITY_FORM,
    ...raw,
    contacts: {
      ...INITIAL_UNIVERSITY_FORM.contacts,
      ...(raw.contacts ?? {}),
      PRINCIPAL: { ...INITIAL_UNIVERSITY_FORM.contacts.PRINCIPAL, ...(raw.contacts?.PRINCIPAL ?? {}) },
      PLACEMENT_OFFICER: {
        ...INITIAL_UNIVERSITY_FORM.contacts.PLACEMENT_OFFICER,
        ...(raw.contacts?.PLACEMENT_OFFICER ?? {}),
      },
      TP_HEAD: { ...INITIAL_UNIVERSITY_FORM.contacts.TP_HEAD, ...(raw.contacts?.TP_HEAD ?? {}) },
      SIGNATORY: { ...INITIAL_UNIVERSITY_FORM.contacts.SIGNATORY, ...(raw.contacts?.SIGNATORY ?? {}) },
    },
    objectiveDetails: {
      ...INITIAL_UNIVERSITY_FORM.objectiveDetails,
      ...(raw.objectiveDetails ?? {}),
      secondaryObjectives: Array.isArray(raw.objectiveDetails?.secondaryObjectives)
        ? raw.objectiveDetails.secondaryObjectives
        : [],
    },
    preferredCommunicationChannels: Array.isArray(raw.preferredCommunicationChannels)
      ? raw.preferredCommunicationChannels
      : ["Email"],
    campusList: Array.isArray(raw.campusList) ? raw.campusList : [],
    accreditationBodies: Array.isArray(raw.accreditationBodies) ? raw.accreditationBodies : [],
    nbaProgrammes: Array.isArray(raw.nbaProgrammes) ? raw.nbaProgrammes : [],
    ugcProgrammes: Array.isArray(raw.ugcProgrammes) ? raw.ugcProgrammes : [],
    aicteProgrammes: Array.isArray(raw.aicteProgrammes) ? raw.aicteProgrammes : [],
    otherAccreditations: Array.isArray(raw.otherAccreditations) ? raw.otherAccreditations : [],
    offeredDegreeLevels: Array.isArray(raw.offeredDegreeLevels)
      ? raw.offeredDegreeLevels
      : ["Undergraduate"],
    degreeLevelOfferings:
      raw.degreeLevelOfferings && typeof raw.degreeLevelOfferings === "object"
        ? raw.degreeLevelOfferings
        : {},
    placementFocusSectors: Array.isArray(raw.placementFocusSectors) ? raw.placementFocusSectors : [],
    careerSupportPrograms: Array.isArray(raw.careerSupportPrograms) ? raw.careerSupportPrograms : [],
    commonPlacedRoles: Array.isArray(raw.commonPlacedRoles) ? raw.commonPlacedRoles : [],
    researchFocusAreas: Array.isArray(raw.researchFocusAreas) ? raw.researchFocusAreas : [],
    researchIndexingBodies: Array.isArray(raw.researchIndexingBodies) ? raw.researchIndexingBodies : [],
    departmentEntries: Array.isArray(raw.departmentEntries) ? raw.departmentEntries : [],
    courseEntries: Array.isArray(raw.courseEntries) ? raw.courseEntries : [],
    enabledOptionalContactRoles: Array.isArray(raw.enabledOptionalContactRoles)
      ? raw.enabledOptionalContactRoles
      : [],
    additionalContacts: Array.isArray(raw.additionalContacts) ? raw.additionalContacts : [],
    partnershipObjectives: Array.isArray(raw.partnershipObjectives) ? raw.partnershipObjectives : [],
    industrySpecializations: Array.isArray(raw.industrySpecializations) ? raw.industrySpecializations : [],
    documents: Array.isArray(raw.documents) ? raw.documents : [],
    uploadedDocuments: Array.isArray(raw.uploadedDocuments) ? raw.uploadedDocuments : [],
    maxDocSizeMb: raw.maxDocSizeMb === 2 || raw.maxDocSizeMb === 10 ? raw.maxDocSizeMb : 5,
  };
}

// ============================================================
// Validators
// ============================================================
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const INDIAN_PIN_REGEX = /^[1-9][0-9]{5}$/;

export function parseCsv(v: string): string[] {
  return v
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function isNonNegIntString(v: string): boolean {
  if (!v.trim()) return true;
  return /^\d+$/.test(v.trim()) && Number.isSafeInteger(Number(v.trim()));
}

export function isNonNegNumString(v: string): boolean {
  if (!v.trim()) return true;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0;
}

export function validateUrlField(raw: string, label = "URL"): string | null {
  const val = raw.trim();
  if (!val) return null;
  try {
    const parsed = new URL(val);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return `${label} must begin with https:// or http://.`;
    }
    if (!parsed.hostname.includes(".")) {
      return `Enter a valid ${label} domain.`;
    }
    return null;
  } catch {
    return `Enter a valid ${label} (e.g. https://www.institution.edu).`;
  }
}

export function validatePhoneWithCode(phone: string, countryCode = "+91", country = "India"): string | null {
  const trimmed = phone.trim();
  if (!trimmed) return null;
  const digits = trimmed.replace(/\D/g, "");
  const isIndia = countryCode === "+91" || (!country.trim() || country.trim().toLowerCase() === "india") && countryCode === "+91";
  if (isIndia) {
    let national = digits;
    if (national.startsWith("91") && national.length === 12) national = national.slice(2);
    else if (national.startsWith("0") && national.length === 11) national = national.slice(1);
    if (national.length !== 10) return "Enter a valid 10-digit mobile number.";
    return null;
  }
  if (digits.length < 7 || digits.length > 15) {
    return "Enter a valid phone number (7–15 digits).";
  }
  return null;
}

export function validateUploadedDocFile(
  file: { name: string; size: number; type: string },
  options: { maxSizeMb?: number; isImageOnly?: boolean; isPdfRecommended?: boolean } = {}
): string | null {
  const maxBytes = (options.maxSizeMb ?? 5) * 1024 * 1024;
  const lower = file.name.toLowerCase();
  const dot = lower.lastIndexOf(".");
  const ext = dot >= 0 ? lower.slice(dot) : "";
  const allowedExts = options.isImageOnly
    ? new Set([".png", ".jpg", ".jpeg", ".webp"])
    : new Set([".pdf", ".png", ".jpg", ".jpeg", ".webp"]);
  const allowedMimes = options.isImageOnly
    ? new Set(["image/png", "image/jpeg", "image/jpg", "image/webp"])
    : new Set(["application/pdf", "image/png", "image/jpeg", "image/jpg", "image/webp"]);

  if (!allowedExts.has(ext) || (file.type && !allowedMimes.has(file.type.toLowerCase()))) {
    return options.isImageOnly
      ? "Logo must be PNG, JPG, or WebP."
      : "Only PDF, PNG, JPG, and WebP files are permitted.";
  }
  if (file.size <= 0) return "Selected file is empty (0 bytes).";
  if (file.size > maxBytes) return `File exceeds maximum allowed size (${options.maxSizeMb ?? 5} MB).`;
  return null;
}

export function getAccreditationValidityLabel(validUntil: string, status: AccreditationStatus): {
  isExpired: boolean;
  label: string;
  tone: "emerald" | "amber" | "rose" | "slate";
} {
  if (status === "Not Applicable" || status === "Not Accredited") {
    return { isExpired: false, label: status, tone: "slate" };
  }
  if (!validUntil.trim()) {
    return {
      isExpired: status === "Expired",
      label: status,
      tone: status === "Expired" ? "rose" : status === "Renewal in Progress" ? "amber" : "slate",
    };
  }
  const todayStr = new Date().toISOString().slice(0, 10);
  const expMs = Date.parse(`${validUntil.slice(0, 10)}T00:00:00Z`);
  const todayMs = Date.parse(`${todayStr}T00:00:00Z`);
  if (!Number.isFinite(expMs)) return { isExpired: false, label: status, tone: "slate" };
  const days = Math.round((expMs - todayMs) / 86400000);
  if (days < 0 || status === "Expired") {
    return {
      isExpired: true,
      label: days < 0 ? `Expired (${Math.abs(days)}d ago)` : "Expired",
      tone: "rose",
    };
  }
  if (status === "Renewal in Progress") return { isExpired: false, label: `Renewal in Progress (${days}d left)`, tone: "amber" };
  if (days <= 90) return { isExpired: false, label: `Expiring in ${days}d`, tone: "amber" };
  return { isExpired: false, label: `Active (${days}d remaining)`, tone: "emerald" };
}

export function validateUniversityStep(stepId: UniversityStepId, f: UniversityFormState): Record<string, string> {
  const e: Record<string, string> = {};
  const currentYear = new Date().getFullYear();

  if (stepId === "basic") {
    if (!f.applicantName.trim()) e.applicantName = "Applicant name is required.";
    if (!f.email.trim()) e.email = "Official email is required.";
    else if (!EMAIL_REGEX.test(f.email.trim())) e.email = "Enter a valid email address.";
    if (f.alternateEmail.trim() && !EMAIL_REGEX.test(f.alternateEmail.trim())) {
      e.alternateEmail = "Enter a valid alternate email address.";
    }
    const phoneDigits = f.phone.replace(/\D/g, "");
    if (!phoneDigits) e.phone = "Phone number is required.";
    else {
      const pErr = validatePhoneWithCode(f.phone, f.countryCode, f.country);
      if (pErr) e.phone = pErr;
    }
    if (f.alternatePhone.trim()) {
      const apErr = validatePhoneWithCode(f.alternatePhone, f.countryCode, f.country);
      if (apErr) e.alternatePhone = apErr;
    }
    const webErr = validateUrlField(f.website, "Website URL");
    if (webErr) e.website = webErr;
    const liErr = validateUrlField(f.linkedinProfile, "LinkedIn URL");
    if (liErr) e.linkedinProfile = liErr;
    if (!f.preferredCity.trim()) e.preferredCity = "Preferred city is required.";
    if (!f.preferredState.trim()) e.preferredState = "Preferred state is required.";
    if (!f.preferredCountry.trim()) e.preferredCountry = "Country is required.";
  } else if (stepId === "institution") {
    if (!f.institutionName.trim()) e.institutionName = "Institution name is required.";
    if (!f.city.trim()) e.city = "City is required.";
    if (!f.state.trim()) e.state = "State is required.";
    if (!f.country.trim()) e.country = "Country is required.";
    if (f.establishedYear.trim()) {
      const yr = Number(f.establishedYear);
      if (!/^\d{4}$/.test(f.establishedYear.trim()) || yr < 1800 || yr > currentYear) {
        e.establishedYear = `Year of establishment must be between 1800 and ${currentYear}.`;
      }
    }
    if (f.campuses.trim() && (!isNonNegIntString(f.campuses) || Number(f.campuses) < 1)) {
      e.campuses = "Total campuses must be at least 1.";
    }
    if (
      f.pinCode.trim() &&
      (!f.country.trim() || f.country.trim().toLowerCase() === "india") &&
      !INDIAN_PIN_REGEX.test(f.pinCode.trim())
    ) {
      e.pinCode = "Enter a valid 6-digit Indian PIN code.";
    }
    for (const c of f.campusList) {
      if (!c.campusName.trim()) e[`campus-${c.id}-campusName`] = "Campus name is required.";
      if (!isNonNegIntString(c.studentStrength)) e[`campus-${c.id}-studentStrength`] = "Must be 0 or more.";
    }
  } else if (stepId === "accreditation") {
    if (f.accreditationBodies.length === 0) {
      e.accreditationBodies = "Select at least one recognition or accreditation body.";
    }
    if (f.accreditationScore.trim()) {
      const n = Number(f.accreditationScore);
      if (!Number.isFinite(n) || n < 0 || n > 4) e.accreditationScore = "NAAC CGPA must be between 0 and 4.";
    }
    if (f.naacIssueDate && f.naacRenewalDate && f.naacRenewalDate < f.naacIssueDate) {
      e.naacRenewalDate = "Renewal/validity date cannot precede issue date.";
    }
    const urlErr = validateUrlField(f.officialVerificationUrl, "Verification URL");
    if (urlErr) e.officialVerificationUrl = urlErr;
    if (f.accreditationBodies.includes("NBA")) {
      for (const p of f.nbaProgrammes) {
        if (!p.programmeName.trim()) e[`nba-${p.id}-programmeName`] = "NBA programme name is required.";
      }
    }
    if (f.accreditationBodies.includes("UGC")) {
      for (const p of f.ugcProgrammes) {
        if (!p.programmeName.trim()) e[`ugc-${p.id}-programmeName`] = "UGC programme name is required.";
        if (p.approvedIntake && !isNonNegIntString(p.approvedIntake)) {
          e[`ugc-${p.id}-approvedIntake`] = "Intake must be 0 or more.";
        }
      }
    }
    if (f.accreditationBodies.includes("AICTE")) {
      for (const p of f.aicteProgrammes) {
        if (!p.programmeName.trim()) e[`aicte-${p.id}-programmeName`] = "AICTE programme name is required.";
        if (p.approvedIntake && !isNonNegIntString(p.approvedIntake)) {
          e[`aicte-${p.id}-approvedIntake`] = "Intake must be 0 or more.";
        }
      }
    }
  } else if (stepId === "academics") {
    if (parseCsv(f.departments).length === 0 && f.departmentEntries.length === 0) {
      e.departments = "Add at least one department.";
    }
    const nonNegFields: (keyof UniversityFormState)[] = [
      "ugStudents",
      "pgStudents",
      "diplomaStudents",
      "phdStudents",
      "finalYearStudents",
      "annualGraduatingStudents",
      "internationalStudents",
      "facultyCount",
      "permanentFaculty",
      "contractFaculty",
      "visitingFaculty",
      "phdQualifiedFaculty",
      "industryExperiencedFaculty",
      "eligibleStudents",
      "placedStudents",
      "researchScholarsCount",
      "researchPublicationsCount",
      "patentsFiledCount",
      "patentsGrantedCount",
      "industryCollaborationsCount",
    ];
    for (const k of nonNegFields) {
      if (!isNonNegIntString(String(f[k] || ""))) e[k] = "Must be a non-negative integer.";
    }
    if (
      f.patentsFiledCount.trim() &&
      f.patentsGrantedCount.trim() &&
      Number(f.patentsGrantedCount) > Number(f.patentsFiledCount)
    ) {
      e.patentsGrantedCount = "Patents granted cannot exceed patents filed.";
    }
    if (f.placementRate.trim() !== "" && (!isNonNegNumString(f.placementRate) || Number(f.placementRate) > 100)) {
      e.placementRate = "Placement rate must be between 0 and 100.";
    }
    if (
      f.internshipParticipationPct.trim() !== "" &&
      (!isNonNegNumString(f.internshipParticipationPct) || Number(f.internshipParticipationPct) > 100)
    ) {
      e.internshipParticipationPct = "Must be between 0 and 100%.";
    }
    if (!isNonNegNumString(f.highestPackageLpa)) e.highestPackageLpa = "Must be 0 or more.";
    if (!isNonNegNumString(f.averagePackageLpa)) e.averagePackageLpa = "Must be 0 or more.";
    if (!isNonNegNumString(f.medianPackageLpa)) e.medianPackageLpa = "Must be 0 or more.";
    for (const d of f.departmentEntries) {
      if (!d.departmentName.trim()) e[`dept-${d.id}-departmentName`] = "Department name is required.";
      if (!isNonNegIntString(d.studentCount)) e[`dept-${d.id}-studentCount`] = "Must be 0 or more.";
      if (!isNonNegIntString(d.facultyCount)) e[`dept-${d.id}-facultyCount`] = "Must be 0 or more.";
      if (!isNonNegIntString(d.annualIntakeCapacity)) e[`dept-${d.id}-annualIntakeCapacity`] = "Must be 0 or more.";
    }
    for (const c of f.courseEntries) {
      if (!c.courseName.trim()) e[`course-${c.id}-courseName`] = "Course name is required.";
      if (!isNonNegIntString(c.approvedIntake)) e[`course-${c.id}-approvedIntake`] = "Must be 0 or more.";
      if (!isNonNegIntString(c.currentEnrolment)) e[`course-${c.id}-currentEnrolment`] = "Must be 0 or more.";
    }
  } else if (stepId === "contacts") {
    const validateContactFields = (
      prefix: string,
      c: {
        name?: string;
        designation?: string;
        customDesignation?: string;
        email?: string;
        phone?: string;
        contactPriority?: string;
        responsibility?: string;
      },
      requireEssential: boolean
    ) => {
      const name = (c.name || "").trim();
      const designation = (c.designation || "").trim();
      const customDesignation = (c.customDesignation || "").trim();
      const email = (c.email || "").trim();
      const phone = (c.phone || "").trim();
      const priority = (c.contactPriority || "").trim();
      const responsibility = (c.responsibility || "").trim();

      if (requireEssential && !name) e[`${prefix}-name`] = "Full name is required.";
      if (requireEssential && !designation) e[`${prefix}-designation`] = "Designation is required.";
      if (designation === "Other" && !customDesignation) {
        e[`${prefix}-customDesignation`] = "Custom designation is required.";
      }
      if (requireEssential && !email) {
        e[`${prefix}-email`] = "Official email is required.";
      } else if (email && !EMAIL_REGEX.test(email)) {
        e[`${prefix}-email`] = "Enter a valid email address.";
      }
      if (requireEssential && !phone) {
        e[`${prefix}-phone`] = "Mobile number is required.";
      } else if (phone) {
        const pErr = validatePhoneWithCode(phone, f.countryCode, f.country);
        if (pErr) e[`${prefix}-phone`] = pErr;
      }
      if (requireEssential && !priority) {
        e[`${prefix}-contactPriority`] = "Contact type (Primary/Secondary) is required.";
      }
      if (requireEssential && !responsibility) {
        e[`${prefix}-responsibility`] = "Contact responsibility is required.";
      }
    };

    validateContactFields("contact-PRINCIPAL", f.contacts.PRINCIPAL, true);

    for (const coreRole of ["SIGNATORY", "PLACEMENT_OFFICER", "TP_HEAD"] as const) {
      const c = f.contacts[coreRole];
      const hasDetails = Boolean(
        c.name.trim() || c.email.trim() || c.phone.trim() || c.customDesignation?.trim()
      );
      validateContactFields(`contact-${coreRole}`, c, hasDetails);
    }

    for (const role of f.enabledOptionalContactRoles) {
      const c = f.contacts[role];
      if (!c) continue;
      validateContactFields(`contact-${role}`, c, true);
    }
    for (const ac of f.additionalContacts) {
      const hasDetails = Boolean(ac.name.trim() || ac.email.trim() || ac.phone.trim());
      if (hasDetails) validateContactFields(`extra-${ac.id}`, ac, true);
    }

    const activePrimaryKeys: string[] = [];
    if (f.contacts.PRINCIPAL.contactPriority === "Primary") activePrimaryKeys.push("PRINCIPAL");
    for (const role of ["PLACEMENT_OFFICER", "TP_HEAD", "SIGNATORY"] as const) {
      const c = f.contacts[role];
      const hasDetails = Boolean(c.name.trim() || c.email.trim() || c.phone.trim());
      if (c.contactPriority === "Primary" && (hasDetails || f.primaryNodalOfficerKey === role)) {
        activePrimaryKeys.push(role);
      }
    }
    for (const role of f.enabledOptionalContactRoles) {
      if (f.contacts[role]?.contactPriority === "Primary") activePrimaryKeys.push(role);
    }
    for (const ac of f.additionalContacts) {
      const hasDetails = Boolean(ac.name.trim() || ac.email.trim() || ac.phone.trim());
      if (hasDetails && ac.contactPriority === "Primary") activePrimaryKeys.push(`EXTRA:${ac.id}`);
    }
    if (activePrimaryKeys.length > 1) {
      e.primaryNodalOfficerKey = "Only one contact can be designated as Primary Nodal Officer.";
    }
  } else if (stepId === "objectives") {
    if (f.partnershipObjectives.length === 0) e.partnershipObjectives = "Select at least one partnership objective.";
    const numKeys: (keyof ObjectiveDetails)[] = [
      "trainingStudentCount",
      "internshipStudentCount",
      "placementTargetStudents",
      "fdpFacultyCount",
      "projectCount",
      "expectedStudentParticipation",
    ];
    for (const nk of numKeys) {
      if (!isNonNegIntString(String(f.objectiveDetails[nk] || ""))) e[nk] = "Must be 0 or more.";
    }
  } else if (stepId === "industry") {
    if (!f.primaryIndustry.trim()) e.primaryIndustry = "Primary industry is required.";
    if (!f.industrySubSector.trim()) e.industrySubSector = "Industry sub-sector is required.";
    if (!f.institutionCategory.trim()) e.institutionCategory = "Institution category is required.";
    if (!f.industryDomain.trim()) e.industryDomain = "Domain is required.";
    if (f.industrySpecializations.length === 0) {
      e.industrySpecializations = "Select at least one specialization.";
    } else if (f.industrySpecializations.includes("Other") && !f.customIndustrySpecialization.trim()) {
      e.customIndustrySpecialization = "Please specify your custom specialization.";
    }
  } else if (stepId === "documents") {
    if (f.documents.length === 0 && f.uploadedDocuments.length === 0) {
      e.documents = "Mark at least one document in the checklist or upload a document.";
    }
    const groups = getDynamicUniversityChecklist(f);
    for (const grp of groups) {
      for (const item of grp.items) {
        if (!item.required) continue;
        const checked = f.documents.includes(item.id);
        const uploaded = f.uploadedDocuments.some(
          (d) => d.category === item.id && d.verificationStatus !== "Rejected"
        );
        if (!checked && !uploaded) {
          e[`docreq-${item.id}`] = `${item.label} is mandatory for your institution / accreditation selection.`;
        }
      }
    }
    const hasMandatorySkill =
      (f.industrySpecializations?.length ?? 0) > 0 ||
      Boolean(f.customIndustrySpecialization?.trim());
    if (hasMandatorySkill) {
      const skillUploaded = f.uploadedDocuments.some(
        (d) => d.category === "Domain & Skill Readiness Proof" && d.verificationStatus !== "Rejected"
      );
      const skillChecked = f.documents.includes("Domain & Skill Readiness Proof");
      if (!skillUploaded && !skillChecked) {
        e["docreq-Domain & Skill Readiness Proof"] =
          "Upload supporting proof for your filled Domain & Specialization skills.";
      }
    }
    for (const doc of f.uploadedDocuments) {
      if (doc.issueDate && doc.expiryDate && doc.expiryDate < doc.issueDate) {
        e[`doc-${doc.id}-expiryDate`] = "Expiry date cannot precede issue date.";
      }
      if (doc.verificationStatus === "Rejected") {
        e[`doc-${doc.id}-rejected`] = `Replace rejected "${doc.documentName || doc.fileName}".`;
      }
    }
    if (!f.declaration) e.declaration = "You must accept the declaration before submitting.";
  } else if (stepId === "review") {
    if (!f.accuracyConfirmed) e.accuracyConfirmed = "Please confirm information accuracy.";
    if (!f.termsAccepted) e.termsAccepted = "Please accept Terms and Conditions.";
    if (!f.authorizedSignatoryName.trim()) e.authorizedSignatoryName = "Authorized signatory name is required.";
  }

  return e;
}

export function computeUniversityCompletion(f: UniversityFormState): {
  overallPercent: number;
  score: number;
  grade: string;
  sectionStatuses: {
    navId: UniversitySectionNavId;
    title: string;
    status: "Complete" | "Partial" | "Missing Required";
    missingItems: string[];
  }[];
  missingSummary: string[];
} {
  const sectionStatuses: {
    navId: UniversitySectionNavId;
    title: string;
    status: "Complete" | "Partial" | "Missing Required";
    missingItems: string[];
  }[] = [];
  const missingSummary: string[] = [];

  for (const navId of UNIVERSITY_NAV_ORDER) {
    if (navId === "university-review") continue;
    const meta = UNIVERSITY_META[navId];
    const errs = validateUniversityStep(meta.stepId, f);
    const msgs = Object.values(errs);

    let hasData = false;
    if (navId === "university-basic") hasData = Boolean(f.applicantName || f.email);
    if (navId === "university-institution") hasData = Boolean(f.institutionName || f.city || f.aisheCode);
    if (navId === "university-accreditation") hasData = f.accreditationBodies.length > 0 || f.nbaProgrammes.length > 0;
    if (navId === "university-academics") hasData = Boolean(f.departments || f.departmentEntries.length > 0);
    if (navId === "university-contacts") hasData = Boolean(f.contacts.PRINCIPAL.name || f.contacts.SIGNATORY.name);
    if (navId === "university-objectives") hasData = f.partnershipObjectives.length > 0;
    if (navId === "university-industry") {
      hasData = Boolean(f.primaryIndustry || f.industryDomain || f.industrySpecializations.length > 0);
    }
    if (navId === "university-documents") hasData = f.documents.length > 0 || f.uploadedDocuments.length > 0;

    const status: "Complete" | "Partial" | "Missing Required" =
      msgs.length > 0 ? "Missing Required" : hasData ? "Complete" : "Partial";
    if (msgs.length > 0) missingSummary.push(`${meta.title}: ${msgs[0]}`);
    sectionStatuses.push({ navId, title: meta.title, status, missingItems: msgs });
  }

  const complete = sectionStatuses.filter((s) => s.status === "Complete").length;
  const partial = sectionStatuses.filter((s) => s.status === "Partial").length;
  const overallPercent = Math.round(((complete + partial * 0.4) / sectionStatuses.length) * 100);

  let score = 45;
  if (f.accreditationBodies.length >= 2) score += 10;
  if (f.hasTrainingCell || f.hasPlacementCell) score += 10;
  if (Number(f.placementRate) >= 70) score += 10;
  if (f.partnershipObjectives.length >= 3) score += 10;
  if (f.documents.length + f.uploadedDocuments.length >= 4) score += 15;
  const clamped = Math.min(score, 100);
  const grade =
    clamped >= 85 ? "Campus Tier A — Priority MoU" : clamped >= 70 ? "MoU Eligible" : "Standard Campus Review";

  return { overallPercent, score: clamped, grade, sectionStatuses, missingSummary };
}

// ============================================================
// Browser IndexedDB Binary Preview Helpers (Temporary Session Cache)
// ============================================================
const UNIV_IDB_NAME = "jobsonn_university_docs_db";
const UNIV_IDB_STORE = "files";

function openUnivDocDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(UNIV_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(UNIV_IDB_STORE)) {
        db.createObjectStore(UNIV_IDB_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveUniversityFileBinary(id: string, dataUrl: string): Promise<void> {
  const db = await openUnivDocDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(UNIV_IDB_STORE, "readwrite");
    tx.objectStore(UNIV_IDB_STORE).put({ id, dataUrl });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function readUniversityFileBinary(id: string): Promise<string | null> {
  try {
    const db = await openUnivDocDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(UNIV_IDB_STORE, "readonly");
      const req = tx.objectStore(UNIV_IDB_STORE).get(id);
      req.onsuccess = () => resolve((req.result as { dataUrl?: string } | undefined)?.dataUrl ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function deleteUniversityFileBinary(id: string): Promise<void> {
  try {
    const db = await openUnivDocDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(UNIV_IDB_STORE, "readwrite");
      tx.objectStore(UNIV_IDB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

// ============================================================
// Frontend Application Preview PDF Download
// ============================================================
function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, "-")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

export function buildUniversityApplicationPdfBlob(form: UniversityFormState): Blob {
  const lines: string[] = [
    "JOBSONN UNIVERSITY / COLLEGE PARTNER REGISTRATION PREVIEW",
    `Reference: ${form.applicationNo || "LOCAL DRAFT"}`,
    "--------------------------------------------------------------------------------",
    "1. BASIC INFORMATION",
    `Applicant: ${form.applicantName || "-"} (${form.applicantDesignation || "-"} / ${form.applicantRole || "-"})`,
    `Email: ${form.email || "-"}   Alt: ${form.alternateEmail || "-"}`,
    `Phone: ${form.countryCode} ${form.phone || "-"}   Channels: ${form.preferredCommunicationChannels.join(", ") || "-"}`,
    "",
    "2. INSTITUTION DETAILS",
    `Institution: ${form.institutionName || "-"} (${form.institutionType || "-"} | Ownership: ${form.ownershipType || "-"})`,
    `AISHE: ${form.aisheCode || "-"}   Reg No: ${form.institutionRegNumber || "-"}   Established: ${form.establishedYear || "-"}`,
    `Campuses: ${form.campuses || form.campusList.length || "-"}   Location: ${[form.city, form.state, form.country].filter(Boolean).join(", ")}`,
    "",
    "3. ACCREDITATION & REGULATORY APPROVALS",
    `Accreditation Bodies: ${form.accreditationBodies.join(", ") || "-"} | Grade: ${form.accreditationGrade || "-"} | CGPA: ${form.accreditationScore || "-"}`,
    `UGC: ${form.ugcRecognitionStatus || "-"} (${form.ugcRecognitionReference || "-"})   AICTE: ${form.aicteApprovalStatus || "-"}`,
    `NBA Accredited Programmes: ${form.nbaProgrammes.length}`,
    "",
    "4. ACADEMIC DETAILS",
    `Academic Year: ${form.academicYear} | Departments: ${form.departments || form.departmentEntries.length}`,
    `Students -> UG: ${form.ugStudents || 0}, PG: ${form.pgStudents || 0}, Diploma: ${form.diplomaStudents || 0}, PhD: ${form.phdStudents || 0}`,
    `Faculty Total: ${form.facultyCount || 0}   Placement Rate: ${form.placementRate || 0}%`,
    "",
    "5. AUTHORIZED CONTACTS",
    `Principal/Director: ${form.contacts.PRINCIPAL.name || "-"}   Signatory: ${form.contacts.SIGNATORY.name || "-"}`,
    `Primary Nodal Officer Key: ${form.primaryNodalOfficerKey || "-"}   Additional Contacts: ${form.additionalContacts.length}`,
    "",
    "6. PARTNERSHIP OBJECTIVES",
    `Objectives (${form.partnershipObjectives.length}): ${form.partnershipObjectives.join(", ") || "-"}`,
    `Primary Objective: ${form.objectiveDetails.primaryObjective || "-"}`,
    "",
    "7. INDUSTRY HIERARCHY",
    `Primary Industry: ${form.primaryIndustry || "-"} | Sub-sector: ${form.industrySubSector || "-"}`,
    `Institution Category: ${form.institutionCategory || "-"} | Domain: ${form.industryDomain || "-"}`,
    `Specializations: ${form.industrySpecializations.join(", ") || "-"}`,
    "",
    "8. DOCUMENTS & SIGNATORY",
    `Checklist: ${form.documents.length}   Uploaded Files: ${form.uploadedDocuments.length}`,
    `Signatory Confirmation Name: ${form.authorizedSignatoryName || "-"}`,
  ];

  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += 44) pages.push(lines.slice(i, i + 44));
  if (pages.length === 0) pages.push(["Empty Preview"]);

  const objects: string[] = [];
  const pageIds: number[] = [];
  objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  objects.push("");
  objects.push("3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n");

  let nextId = 4;
  for (const pageLines of pages) {
    const ops = ["BT", "/F1 9.5 Tf", "40 760 Td", "14 TL"];
    for (const line of pageLines) ops.push(`(${escapePdfText(line)}) Tj T*`);
    ops.push("ET");
    const stream = ops.join("\n");
    const cId = nextId++;
    const pId = nextId++;
    pageIds.push(pId);
    objects.push(`${cId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`);
    objects.push(
      `${pId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${cId} 0 R >>\nendobj\n`
    );
  }
  objects[1] = `2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>\nendobj\n`;

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}
