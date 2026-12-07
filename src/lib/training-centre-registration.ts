import { getStoredUser } from "@/lib/auth-store";
import { getPortalDocSlots, SLOT_SPECS, type PortalDocSlotKey } from "@/lib/compliance-doc-versions";
import type { DeclarationChecklistItem } from "@/components/account/screens/shared/declarations-panel";

export type TrainingCentreSectionNavId =
  | "tc-basic"
  | "tc-organization"
  | "tc-financial"
  | "tc-experience"
  | "tc-courses"
  | "tc-infrastructure"
  | "tc-trainers"
  | "tc-affiliations"
  | "tc-documents"
  | "tc-review";

export type TrainingCentreStepId =
  | "basic"
  | "organization"
  | "financial"
  | "experience"
  | "courses"
  | "infrastructure"
  | "trainers"
  | "affiliations"
  | "documents"
  | "review";

export const TRAINING_CENTRE_DRAFT_KEY = "jobsonn_partner_app_training_centre_v3";
export const TRAINING_CENTRE_UPDATED_EVENT = "training-centre-registration-updated";

export const TRAINING_CENTRE_NAV_ORDER: TrainingCentreSectionNavId[] = [
  "tc-basic",
  "tc-organization",
  "tc-financial",
  "tc-experience",
  "tc-courses",
  "tc-infrastructure",
  "tc-trainers",
  "tc-affiliations",
  "tc-documents",
  "tc-review",
];

export interface TrainingCentreFormState {
  // 1. Basic Information
  applicantName: string;
  designation: string;
  email: string;
  phone: string;
  alternatePhone: string;
  website: string;

  // 2. Organization Profile
  organizationName: string;
  legalName: string;
  organizationType: string;
  establishedYear: string;
  headquarterCity: string;
  headquarterState: string;
  registrationNumber: string;
  gstNumber: string;
  panNumber: string;

  // 3. Financial Capability
  investmentCapacity: string;
  fundingSource: string;
  commercialModel: string;
  gstRegistered: boolean;
  workingCapitalReady: boolean;
  expectedMonthlyEnrollments: string;
  expectedMonthlyRevenue: string;
  bankAccountName: string;
  bankIfsc: string;

  // 4. Training Experience
  yearsInBusiness: string;
  teamSize: string;
  trainingExperienceYears: string;
  totalStudentsTrained: string;
  totalBatchesCompleted: string;
  avgStudentsPerBatch: string;
  trainingProgramsDeliveredCount: string;
  trainingDomains: string[];
  trainingModes: string[];
  priorTrainingExperience: string;
  studentsCompletedTraining: string;
  studentsReceivingPlacementSupport: string;
  studentsSuccessfullyPlaced: string;
  industryInternshipsProvided: string;
  relevantClients: string;
  references: string;

  // 5. Courses & Training Programs
  preferredPrograms: string[];
  preferredLeadSources: string[];
  targetLearnerSegments: string[];
  courseDeliveryNotes: string;

  // 6. Centre Infrastructure
  centreName: string;
  centreAddress: string;
  centreOwnership: string;
  centreAreaSqFt: string;
  classroomsCount: string;
  labsCount: string;
  seatingCapacity: string;
  workstationsCount: string;
  centreReadiness: string;
  centreAmenities: string[];

  // 7. Trainers & Faculty
  facultyCount: string;
  leadTrainerName: string;
  leadTrainerQualification: string;
  labInstructorsCount: string;
  placementCounsellorsCount: string;
  facultyVerifiedReady: boolean;
  trainerAllocationNotes: string;

  // 8. Affiliations & Accreditation
  affiliations: string[];
  affiliationRegNumber: string;
  qualityCertifications: string[];
  institutionalPartnerships: string;
  awardsRecognition: string;

  // 9. Documents & Declarations
  hasGstCertificate: boolean;
  hasBusinessRegistration: boolean;
  hasPremisesProof: boolean;
  hasInsurance: boolean;
  gstDocName: string;
  registrationDocName: string;
  premisesDocName: string;
  insuranceDocName: string;
  declaration: boolean;
  additionalNotes: string;
}

export const INITIAL_TRAINING_CENTRE_FORM: TrainingCentreFormState = {
  applicantName: "",
  designation: "",
  email: "",
  phone: "",
  alternatePhone: "",
  website: "",

  organizationName: "",
  legalName: "",
  organizationType: "",
  establishedYear: "",
  headquarterCity: "",
  headquarterState: "",
  registrationNumber: "",
  gstNumber: "",
  panNumber: "",

  investmentCapacity: "",
  fundingSource: "",
  commercialModel: "",
  gstRegistered: false,
  workingCapitalReady: false,
  expectedMonthlyEnrollments: "",
  expectedMonthlyRevenue: "",
  bankAccountName: "",
  bankIfsc: "",

  yearsInBusiness: "",
  teamSize: "",
  trainingExperienceYears: "",
  totalStudentsTrained: "",
  totalBatchesCompleted: "",
  avgStudentsPerBatch: "",
  trainingProgramsDeliveredCount: "",
  trainingDomains: [],
  trainingModes: [],
  priorTrainingExperience: "",
  studentsCompletedTraining: "",
  studentsReceivingPlacementSupport: "",
  studentsSuccessfullyPlaced: "",
  industryInternshipsProvided: "",
  relevantClients: "",
  references: "",

  preferredPrograms: [],
  preferredLeadSources: [],
  targetLearnerSegments: [],
  courseDeliveryNotes: "",

  centreName: "",
  centreAddress: "",
  centreOwnership: "Leased",
  centreAreaSqFt: "",
  classroomsCount: "",
  labsCount: "",
  seatingCapacity: "",
  workstationsCount: "",
  centreReadiness: "",
  centreAmenities: [],

  facultyCount: "",
  leadTrainerName: "",
  leadTrainerQualification: "",
  labInstructorsCount: "",
  placementCounsellorsCount: "",
  facultyVerifiedReady: false,
  trainerAllocationNotes: "",

  affiliations: [],
  affiliationRegNumber: "",
  qualityCertifications: [],
  institutionalPartnerships: "",
  awardsRecognition: "",

  hasGstCertificate: false,
  hasBusinessRegistration: false,
  hasPremisesProof: false,
  hasInsurance: false,
  gstDocName: "",
  registrationDocName: "",
  premisesDocName: "",
  insuranceDocName: "",
  declaration: false,
  additionalNotes: "",
};

export const TC_ORG_TYPES = [
  "Private Limited",
  "LLP",
  "Partnership",
  "Proprietorship",
  "Trust",
  "Society",
  "Section 8 Company",
  "Government Body",
  "Educational Institution",
];

export const TC_TRAINING_DOMAINS = [
  "Software Development",
  "Web Development",
  "Python Programming",
  "Java Programming",
  "Data Science",
  "Artificial Intelligence & Machine Learning",
  "Cloud Computing",
  "Cybersecurity",
  "Networking",
  "Digital Marketing",
  "UI/UX Design",
  "Hardware & Networking",
  "Communication & Soft Skills",
];

export const TC_TRAINING_MODES = [
  "Classroom Training",
  "Online Training",
  "Hybrid Training",
  "Corporate Training",
  "Placement-Oriented Training",
  "Internship-Based Training",
];

export const TC_LEARNER_SEGMENTS = [
  "College Students & Freshers",
  "Working Professionals",
  "Career Switchers",
  "Corporate Teams",
  "Government / CSR Cohorts",
];

export const TC_AFFILIATION_OPTIONS = [
  "NSDC (National Skill Development Corporation)",
  "Skill India / PMKVY",
  "Sector Skill Council (SSC)",
  "State Skill Development Mission",
  "University / AICTE / UGC Affiliated",
  "Corporate / CSR Skilling Partner",
  "Independent / Non-Affiliated Centre",
];

export const TC_QUALITY_CERTIFICATIONS = [
  "ISO 9001:2015 (Quality Management)",
  "ISO 21001:2018 (Educational Organizations)",
  "ISO 29993 (Learning Services)",
  "ISO/IEC 27001 (Information Security)",
  "NAAC / NBA Accredited Partner",
];

export const TC_DECLARATION_ITEMS: DeclarationChecklistItem[] = [
  {
    id: "tc-bg-check",
    text: "I consent to background and physical centre verification of my organization, directors, and lead faculty.",
  },
  {
    id: "tc-accuracy",
    text: "I confirm that all infrastructure, financial, faculty, and accreditation details provided are accurate and complete.",
  },
  {
    id: "tc-terms",
    text: "I accept JOBSONN's Authorized Training Centre Partner guidelines, quality audits, and revenue settlement terms.",
  },
  {
    id: "tc-brand",
    text: "I agree to uphold JOBSONN curriculum standards, learner assessment integrity, and brand usage compliance.",
  },
  {
    id: "tc-auth",
    text: "I am duly authorized to submit this Authorized Training Centre Partner application on behalf of my organization.",
  },
];

function safeStr(val: unknown): string {
  if (typeof val === "string") return val;
  if (typeof val === "number" && Number.isFinite(val)) return String(val);
  return "";
}

function safeStrArray(val: unknown): string[] {
  return Array.isArray(val) ? val.filter((x): x is string => typeof x === "string") : [];
}

/**
 * Safely hydrates saved Training Centre registration drafts (including older v3 PublicPartnerApply drafts)
 * and enriches blank profile fields from the signed-in account / organization profile.
 */
export function hydrateTrainingCentreForm(
  raw?: Record<string, unknown> | null
): TrainingCentreFormState {
  const base: TrainingCentreFormState = { ...INITIAL_TRAINING_CENTRE_FORM };

  if (raw && typeof raw === "object") {
    for (const key of Object.keys(base) as (keyof TrainingCentreFormState)[]) {
      const val = raw[key];
      if (val === undefined || val === null) continue;
      if (typeof base[key] === "boolean") {
        (base[key] as boolean) = Boolean(val);
      } else if (Array.isArray(base[key])) {
        (base[key] as string[]) = safeStrArray(val);
      } else {
        (base[key] as string) = safeStr(val);
      }
    }

    // Back-compat with older PublicPartnerApply declaration flags
    if (
      !base.declaration &&
      Boolean(raw.agreesToBackgroundCheck) &&
      Boolean(raw.agreesToTerms) &&
      Boolean(raw.acknowledgesAccuracy)
    ) {
      base.declaration = true;
    }
  }

  if (typeof window !== "undefined") {
    if (!raw) {
      try {
        const storedUser = getStoredUser();
        if (storedUser?.fullName && !base.applicantName) base.applicantName = storedUser.fullName;
        if (storedUser?.email && !base.email) base.email = storedUser.email;
        if (storedUser?.phone && storedUser.phone !== "+91 98765 43210" && !base.phone) {
          base.phone = storedUser.phone;
        }
        if (storedUser?.companyName && !base.organizationName) {
          base.organizationName = storedUser.companyName;
        }

        const orgRaw = window.localStorage.getItem("webuos_organization_profile_data");
        if (orgRaw) {
          const org = JSON.parse(orgRaw) as Record<string, unknown>;
          if (!base.organizationName && typeof org.companyName === "string") {
            base.organizationName = org.companyName;
          }
          if (!base.legalName) {
            const legal = org.legalBusinessName || org.gstLegalName || org.cinCompanyName;
            if (typeof legal === "string") base.legalName = legal;
          }
          if (!base.gstNumber && typeof org.gstin === "string") base.gstNumber = org.gstin;
          if (!base.registrationNumber) {
            const reg = org.cin || org.registrationNumber;
            if (typeof reg === "string") base.registrationNumber = reg;
          }
          if (!base.website && typeof org.website === "string") base.website = org.website;
          const estYear = Number(org.establishedYear);
          if (!base.establishedYear && estYear >= 1950 && estYear <= new Date().getFullYear()) {
            base.establishedYear = String(estYear);
          }
        }
      } catch {
        // ignore storage read errors
      }
    }

    // Sync any compliance document uploads already stored in shared portal slots
    try {
      const slots = getPortalDocSlots();
      (["gst-certificate", "business-registration", "premises-proof", "premises-insurance"] as PortalDocSlotKey[]).forEach(
        (slotKey) => {
          const record = slots[slotKey];
          if (!record) return;
          const spec = SLOT_SPECS[slotKey];
          if (!base[spec.draftNameField]) {
            base[spec.draftNameField] = record.fileName;
          }
          if (!base[spec.draftCheckField]) {
            base[spec.draftCheckField] = true;
          }
        }
      );
    } catch {
      // ignore slot sync errors
    }
  }

  return base;
}

export function resolveTrainingCentreStepMeta(navId: TrainingCentreSectionNavId): {
  stepId: TrainingCentreStepId;
  title: string;
  description: string;
} {
  switch (navId) {
    case "tc-basic":
      return {
        stepId: "basic",
        title: "Basic Information",
        description: "Primary coordinator contact details, designation, and official communication channels.",
      };
    case "tc-organization":
      return {
        stepId: "organization",
        title: "Organization Profile",
        description: "Legal entity details, incorporation year, tax identifiers, and headquarters location.",
      };
    case "tc-financial":
      return {
        stepId: "financial",
        title: "Financial Capability",
        description: "Investment readiness, funding source, commercial preferences, and projected volume.",
      };
    case "tc-experience":
      return {
        stepId: "experience",
        title: "Training Experience",
        description: "Training delivery history, student outcomes, domains, and institutional references.",
      };
    case "tc-courses":
      return {
        stepId: "courses",
        title: "Courses & Training Programs",
        description: "Select JOBSONN programs to deliver, target learner segments, and lead channels.",
      };
    case "tc-infrastructure":
      return {
        stepId: "infrastructure",
        title: "Centre Infrastructure",
        description: "Physical campus address, floor area, classrooms, labs, seating capacity, and amenities.",
      };
    case "tc-trainers":
      return {
        stepId: "trainers",
        title: "Trainers & Faculty",
        description: "Dedicated faculty bench, lead trainer credentials, lab instructors, and career counsellors.",
      };
    case "tc-affiliations":
      return {
        stepId: "affiliations",
        title: "Affiliations & Accreditation",
        description: "Government skilling affiliations, ISO quality certifications, and institutional tie-ups.",
      };
    case "tc-documents":
      return {
        stepId: "documents",
        title: "Documents & Declarations",
        description: "Upload versioned compliance documents and confirm mandatory partner declarations.",
      };
    case "tc-review":
      return {
        stepId: "review",
        title: "Review & Submit",
        description: "Verify overall readiness across all sections and submit your Training Centre application.",
      };
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidNonNegNumber(raw: string): boolean {
  if (!raw.trim()) return true;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0;
}

export function validateTrainingCentreStep(
  stepId: TrainingCentreStepId,
  f: TrainingCentreFormState
): Record<string, string> {
  const e: Record<string, string> = {};

  if (stepId === "basic") {
    if (f.applicantName.trim().length < 2) e.applicantName = "Enter your full name.";
    if (f.designation.trim().length < 2) e.designation = "Select or enter your designation.";
    if (!EMAIL_RE.test(f.email.trim())) e.email = "Enter a valid work email address.";
    const phoneDigits = f.phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) e.phone = "Enter a valid 10+ digit phone number.";
  } else if (stepId === "organization") {
    if (f.organizationName.trim().length < 2) e.organizationName = "Enter organization / brand name.";
    if (f.legalName.trim().length < 2) e.legalName = "Enter legal entity name.";
    if (f.organizationType.trim().length < 2) e.organizationType = "Select an organization type.";
    const currentYear = new Date().getFullYear();
    const est = Number(f.establishedYear);
    if (!f.establishedYear.trim() || !Number.isFinite(est) || est < 1950 || est > currentYear) {
      e.establishedYear = `Enter a valid year between 1950 and ${currentYear}.`;
    }
    if (f.headquarterCity.trim().length < 2) e.headquarterCity = "Enter headquarters city.";
    if (f.headquarterState.trim().length < 2) e.headquarterState = "Select headquarters state.";
  } else if (stepId === "financial") {
    if (!f.investmentCapacity.trim()) e.investmentCapacity = "Select your investment capacity.";
    if (!isValidNonNegNumber(f.expectedMonthlyEnrollments)) {
      e.expectedMonthlyEnrollments = "Enter a valid non-negative enrollment count.";
    }
    if (!isValidNonNegNumber(f.expectedMonthlyRevenue)) {
      e.expectedMonthlyRevenue = "Enter a valid non-negative monthly volume.";
    }
  } else if (stepId === "experience") {
    const yrs = Number(f.yearsInBusiness);
    if (!f.yearsInBusiness.trim() || !Number.isFinite(yrs) || yrs < 0) {
      e.yearsInBusiness = "Enter years in business (0 or more).";
    }
    const team = Number(f.teamSize);
    if (!f.teamSize.trim() || !Number.isFinite(team) || team < 1) {
      e.teamSize = "Enter team size (minimum 1).";
    }
    if (f.priorTrainingExperience.trim().length < 10) {
      e.priorTrainingExperience = "Describe your prior training & delivery experience (at least 10 characters).";
    }
  } else if (stepId === "courses") {
    if (f.preferredPrograms.length === 0) {
      e.preferredPrograms = "Select at least one JOBSONN program to deliver.";
    }
    if (f.preferredLeadSources.length === 0) {
      e.preferredLeadSources = "Select at least one lead source.";
    }
  } else if (stepId === "infrastructure") {
    if (f.centreName.trim().length < 2) e.centreName = "Enter the proposed training centre name.";
    if (f.centreAddress.trim().length < 5) e.centreAddress = "Enter the full centre street address.";
    if (!f.centreOwnership.trim()) e.centreOwnership = "Select facility ownership type.";
    const area = Number(f.centreAreaSqFt);
    if (!f.centreAreaSqFt.trim() || !Number.isFinite(area) || area < 500) {
      e.centreAreaSqFt = "Minimum 500 sq. ft. facility area is required.";
    }
    const classrooms = Number(f.classroomsCount);
    if (!f.classroomsCount.trim() || !Number.isFinite(classrooms) || classrooms < 1) {
      e.classroomsCount = "At least 1 classroom is required.";
    }
    const seats = Number(f.seatingCapacity);
    if (!f.seatingCapacity.trim() || !Number.isFinite(seats) || seats < 10) {
      e.seatingCapacity = "Minimum seating capacity of 10 is required.";
    }
  } else if (stepId === "trainers") {
    const faculty = Number(f.facultyCount);
    if (!f.facultyCount.trim() || !Number.isFinite(faculty) || faculty < 1) {
      e.facultyCount = "At least 1 dedicated trainer / faculty member is required.";
    }
    if (f.leadTrainerName.trim().length < 2) {
      e.leadTrainerName = "Enter the lead trainer or academic head name.";
    }
  } else if (stepId === "affiliations") {
    if (f.affiliations.length === 0) {
      e.affiliations = "Select at least one affiliation status or skilling body.";
    }
  } else if (stepId === "documents") {
    const hasAnyDoc =
      f.hasGstCertificate ||
      f.hasBusinessRegistration ||
      f.hasPremisesProof ||
      f.hasInsurance ||
      Boolean(f.gstDocName || f.registrationDocName || f.premisesDocName || f.insuranceDocName);
    if (!hasAnyDoc) {
      e.documents = "Upload or confirm at least one supporting compliance document.";
    }
    if (!f.declaration) {
      e.declaration = "You must accept all mandatory declarations before submitting.";
    }
  }

  return e;
}

export function computeTrainingCentreCompletion(f: TrainingCentreFormState): {
  completedSteps: number;
  totalSteps: number;
  percent: number;
  missingSections: { navId: TrainingCentreSectionNavId; title: string; count: number }[];
  statusMap: Record<TrainingCentreSectionNavId, "completed" | "incomplete">;
} {
  const actionable = TRAINING_CENTRE_NAV_ORDER.filter((n) => n !== "tc-review");
  const missingSections: { navId: TrainingCentreSectionNavId; title: string; count: number }[] = [];
  const statusMap = {} as Record<TrainingCentreSectionNavId, "completed" | "incomplete">;

  for (const navId of actionable) {
    const meta = resolveTrainingCentreStepMeta(navId);
    const errs = validateTrainingCentreStep(meta.stepId, f);
    const count = Object.keys(errs).length;
    if (count > 0) {
      missingSections.push({ navId, title: meta.title, count });
      statusMap[navId] = "incomplete";
    } else {
      statusMap[navId] = "completed";
    }
  }

  const completedSteps = actionable.length - missingSections.length;
  const percent = Math.round((completedSteps / actionable.length) * 100);
  statusMap["tc-review"] = missingSections.length === 0 ? "completed" : "incomplete";

  return {
    completedSteps,
    totalSteps: actionable.length,
    percent,
    missingSections,
    statusMap,
  };
}
