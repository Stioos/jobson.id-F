"use client";

import * as React from "react";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNav } from "@/lib/store";
import { getStoredUser } from "@/lib/auth-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from "@/components/ui/command";
import {
  ArrowRight, ArrowLeft, CheckCircle2, FileText,
  Save, Send, User, FileCheck,
  AlertCircle, LogOut, Upload, Check, ChevronsUpDown, X,
  History, RefreshCw, Clock, ShieldCheck,
} from "lucide-react";
import { MODEL_LABELS, LEAD_SOURCES, programs, partnerApplications } from "@/lib/partner-data";
import type { PartnerApplication, PartnerModel } from "@/lib/partner-types";
import {
  DOCS_UPDATED_EVENT,
  PORTAL_DOC_VERSIONS_UPDATED_EVENT,
  SLOT_SPECS,
  getPortalDocSlots,
  uploadPortalDocumentVersion,
  type CompliancePortalSource,
  type PortalDocSlotKey,
  type PortalDocSlotRecord,
  type PortalDocSlotsMap,
} from "@/lib/compliance-doc-versions";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export type PartnerApplyFlow = "training-centre" | "recruitment" | "general";

export interface PublicPartnerApplyProps {
  flow?: PartnerApplyFlow;
  embedded?: boolean;
  onContinue?: () => void;
  onExit?: () => void;
}

const optionalNonNegNumber = z.preprocess(
  (val) =>
    val === "" || val === null || val === undefined || (typeof val === "number" && Number.isNaN(val))
      ? undefined
      : Number(val),
  z.number().min(0, "Enter a value of 0 or more").optional()
);

// ─────────────────────────────────────────────────────────────
// Schema (whole form) — each step validates its own subset
// ─────────────────────────────────────────────────────────────
const schema = z.object({
  // Implicit model (Model step removed; set per flow)
  model: z.enum(["CENTRE", "COLLEGE", "SERVICE", "TECHNOLOGY", "AI", "RECRUITMENT"]),

  // Step 1: Basics + Profile
  applicantName: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(10, "Enter a valid phone number"),
  designation: z.string().min(2, "Enter your designation"),
  organizationName: z.string().min(2, "Enter organization name"),
  legalName: z.string().min(2, "Enter legal name"),
  organizationType: z.string().min(2, "Select an organization type"),
  registrationNumber: z.string().optional(),
  gstNumber: z.string().optional(),
  website: z.string().optional(),
  establishedYear: z.coerce
    .number()
    .min(1950, "Enter a valid year")
    .max(new Date().getFullYear(), "Year cannot be in the future"),
  headquarterCity: z.string().min(2, "Enter HQ city"),
  headquarterState: z.string().min(2, "Enter HQ state"),

  // Step 2 (removed): Financial + Territory (kept optional for backward compatibility)
  annualRevenue: z.coerce.number().min(0).optional(),
  fundingSource: z.string().optional(),
  bankAccountName: z.string().optional(),
  bankAccountNumber: z.string().optional(),
  bankIfsc: z.string().optional(),
  panNumber: z.string().optional(),
  territoryType: z.enum(["exclusive", "non-exclusive"]).optional(),
  primaryCity: z.string().optional(),
  primaryState: z.string().optional(),
  additionalCities: z.string().optional(),
  centreAddress: z.string().optional(),

  // Step 2: Experience
  yearsInBusiness: z.coerce.number().min(0, "Enter years in business"),
  teamSize: z.coerce.number().min(1, "Enter team size"),
  priorTrainingExperience: z.string().min(10, "Tell us about your prior experience"),
  relevantClients: z.string().optional(),
  references: z.string().optional(),
  // Step 2 (Recruitment Partner extensions — optional)
  recruiterExperienceYears: optionalNonNegNumber,
  itRecruitmentExperienceYears: optionalNonNegNumber,
  nonItRecruitmentExperienceYears: optionalNonNegNumber,
  recruitmentSpecializations: z.array(z.string()).optional(),
  industryExpertise: z.array(z.string()).optional(),
  jobRolesHandled: z.array(z.string()).optional(),
  recruitmentModels: z.array(z.string()).optional(),
  totalCandidatesSourced: optionalNonNegNumber,
  totalCandidatesScreened: optionalNonNegNumber,
  totalInterviewsCoordinated: optionalNonNegNumber,
  successfulPlacements: optionalNonNegNumber,
  avgMonthlyHiringCapacity: optionalNonNegNumber,
  // Step 2 (Training Centre Partner extensions — optional)
  trainingExperienceYears: optionalNonNegNumber,
  totalStudentsTrained: optionalNonNegNumber,
  totalBatchesCompleted: optionalNonNegNumber,
  avgStudentsPerBatch: optionalNonNegNumber,
  trainingProgramsDeliveredCount: optionalNonNegNumber,
  trainingDomains: z.array(z.string()).optional(),
  trainingModes: z.array(z.string()).optional(),
  studentsCompletedTraining: optionalNonNegNumber,
  studentsReceivingPlacementSupport: optionalNonNegNumber,
  studentsSuccessfullyPlaced: optionalNonNegNumber,
  industryInternshipsProvided: optionalNonNegNumber,

  // Step 4: Centre / Hiring + Documents & Declarations
  preferredPrograms: z.array(z.string()).min(1, "Select at least one option"),
  expectedMonthlyEnrollments: z.coerce.number().min(0).optional(),
  preferredLeadSources: z.array(z.string()).min(1, "Select at least one source"),
  modelSpecificNotes: z.string().optional(),
  centreAreaSqFt: z.coerce.number().min(0).optional(),
  classroomsCount: z.coerce.number().min(0).optional(),
  labsCount: z.coerce.number().min(0).optional(),
  workstationsCount: z.coerce.number().min(0).optional(),
  seatingCapacity: z.coerce.number().min(0).optional(),
  facultyCount: z.coerce.number().min(0).optional(),
  hiringServices: z.array(z.string()).optional(),
  recruiterSeats: z.coerce.number().min(0).optional(),
  hasGstCertificate: z.boolean(),
  hasBusinessRegistration: z.boolean(),
  hasInsurance: z.boolean(),
  hasPremisesProof: z.boolean().optional(),
  gstDocName: z.string().optional(),
  registrationDocName: z.string().optional(),
  premisesDocName: z.string().optional(),
  insuranceDocName: z.string().optional(),
  agreesToBackgroundCheck: z.boolean().refine((v) => v === true, "You must agree to background verification"),
  agreesToTerms: z.boolean().refine((v) => v === true, "You must accept the terms"),
  acknowledgesAccuracy: z.boolean().refine((v) => v === true, "You must acknowledge the accuracy of information"),
  additionalNotes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface FlowTheme {
  accentText: string;
  badgeClass: string;
  secondaryBadgeClass: string;
  progressBarClass: string;
  stepActiveClass: string;
  stepDoneClass: string;
  stepConnectorDoneClass: string;
  cardSelectedClass: string;
  continueBtnClass: string;
  focusRingClass: string;
  glowBgClass: string;
}

interface FlowConfig {
  id: PartnerApplyFlow;
  defaultModel: PartnerModel;
  eyebrow: string;
  title: string;
  description: string;
  partnerTypeLabel: string;
  primaryBadge: string;
  step3Label: string;
  storageKey: string;
  stepStorageKey: string;
  theme: FlowTheme;
}

const FLOW_CONFIGS: Record<PartnerApplyFlow, FlowConfig> = {
  "training-centre": {
    id: "training-centre",
    defaultModel: "CENTRE",
    eyebrow: "JOBSONN Partner Network",
    title: "Authorized Training Centre Partner",
    description: "Operate a mandatory JOBSONN-authorized physical training centre.",
    partnerTypeLabel: "Training Centre Partner",
    primaryBadge: "AUTHORIZED TRAINING CENTRE",
    step3Label: "Centre & Documents",
    storageKey: "jobsonn_partner_app_training_centre_v3",
    stepStorageKey: "jobsonn_partner_app_training_centre_step_v3",
    theme: {
      accentText: "text-cyan-400",
      badgeClass: "border-cyan-500/40 bg-cyan-500/15 text-cyan-300",
      secondaryBadgeClass: "border-blue-500/40 bg-blue-500/15 text-blue-300",
      progressBarClass: "bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600",
      stepActiveClass: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25 border-cyan-400/50",
      stepDoneClass: "border-cyan-500/40 bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25",
      stepConnectorDoneClass: "bg-cyan-500/50",
      cardSelectedClass: "border-cyan-400/80 bg-cyan-500/10 ring-1 ring-cyan-400/40 shadow-lg shadow-cyan-950/50",
      continueBtnClass: "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20",
      focusRingClass: "focus-visible:border-cyan-400 focus-visible:ring-cyan-400/25",
      glowBgClass: "from-cyan-500/15 via-blue-600/5 to-transparent",
    },
  },
  recruitment: {
    id: "recruitment",
    defaultModel: "RECRUITMENT",
    eyebrow: "JOBSONN Partner Network",
    title: "Recruitment & Staffing Partner",
    description:
      "Recruit and place JOBSONN-trained candidates — talent trained by our Training Centre and College / University partners — against live hiring mandates, with settlements as per the agreed terms and norms.",
    partnerTypeLabel: "Recruitment Partner",
    primaryBadge: "FOR STAFFING & RPO FIRMS",
    step3Label: "Hiring & Documents",
    storageKey: "jobsonn_partner_app_recruitment_v3",
    stepStorageKey: "jobsonn_partner_app_recruitment_step_v3",
    theme: {
      accentText: "text-teal-400",
      badgeClass: "border-teal-500/40 bg-teal-500/15 text-teal-300",
      secondaryBadgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
      progressBarClass: "bg-gradient-to-r from-teal-400 via-emerald-500 to-green-500",
      stepActiveClass: "bg-gradient-to-r from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-500/25 border-teal-400/50",
      stepDoneClass: "border-teal-500/40 bg-teal-500/15 text-teal-300 hover:bg-teal-500/25",
      stepConnectorDoneClass: "bg-teal-500/50",
      cardSelectedClass: "border-teal-400/80 bg-teal-500/10 ring-1 ring-teal-400/40 shadow-lg shadow-teal-950/50",
      continueBtnClass: "bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white shadow-lg shadow-teal-500/20",
      focusRingClass: "focus-visible:border-teal-400 focus-visible:ring-teal-400/25",
      glowBgClass: "from-teal-500/15 via-emerald-600/5 to-transparent",
    },
  },
  general: {
    id: "general",
    defaultModel: "CENTRE",
    eyebrow: "JOBSONN Partner Network",
    title: "Partner Network Application",
    description: "Complete your organization profile, experience, and compliance documents.",
    partnerTypeLabel: "Franchise & Partner Program",
    primaryBadge: "PARTNER APPLICATION",
    step3Label: "Details & Documents",
    storageKey: "jobsonn_partner_application_draft_v3",
    stepStorageKey: "jobsonn_partner_application_step_v3",
    theme: {
      accentText: "text-cyan-400",
      badgeClass: "border-cyan-500/40 bg-cyan-500/15 text-cyan-300",
      secondaryBadgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
      progressBarClass: "bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-500",
      stepActiveClass: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25 border-cyan-400/50",
      stepDoneClass: "border-cyan-500/40 bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25",
      stepConnectorDoneClass: "bg-cyan-500/50",
      cardSelectedClass: "border-cyan-400/80 bg-cyan-500/10 ring-1 ring-cyan-400/40 shadow-lg shadow-cyan-950/50",
      continueBtnClass: "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20",
      focusRingClass: "focus-visible:border-cyan-400 focus-visible:ring-cyan-400/25",
      glowBgClass: "from-cyan-500/15 via-blue-600/5 to-transparent",
    },
  },
};

const ORG_TYPES = [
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

const INDIAN_STATES = [
  "Andhra Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana",
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Other",
];

const HIRING_SERVICES = [
  "Permanent Staffing",
  "Contract / Temp Staffing",
  "Recruitment Process Outsourcing (RPO)",
  "Executive Search",
  "Campus & Fresher Hiring",
  "Bulk & Volume Hiring",
];

const RECRUITMENT_SPECIALIZATIONS = [
  "IT Recruitment",
  "Non-IT Recruitment",
  "Technical Recruitment",
  "Executive Search",
  "Bulk Hiring",
  "Campus Recruitment",
];

const INDUSTRY_EXPERTISE_OPTIONS = [
  "Information Technology",
  "Banking & Finance",
  "Healthcare",
  "Education",
  "Manufacturing",
  "Retail & E-commerce",
  "Telecommunications",
];

const JOB_ROLES_HANDLED = [
  "Software Developer",
  "Java Developer",
  "Python Developer",
  "Angular Developer",
  "Full Stack Developer",
  "Data Analyst",
  "Business Analyst",
  "HR Executive",
];

const RECRUITMENT_MODEL_OPTIONS = [
  "Permanent Staffing",
  "Contract Staffing",
  "Temporary Staffing",
  "RPO",
  "Contract-to-Hire",
];

const TRAINING_DOMAINS = [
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
  "Hardware & Networking",
  "Communication Skills",
];

const TRAINING_MODES = [
  "Classroom Training",
  "Online Training",
  "Hybrid Training",
  "Corporate Training",
  "Placement-Oriented Training",
  "Internship-Based Training",
];

const MODEL_STORAGE_KEY = "jobsonn_partner_apply_model";
const PROGRAM_STORAGE_KEY = "jobsonn_partner_apply_program";
const SUBMITTED_APPS_STORAGE_KEY = "jobsonn_submitted_partner_applications";

function buildDefaultValues(defaultModel: PartnerModel): FormValues {
  return {
    model: defaultModel,
    applicantName: "",
    email: "",
    phone: "",
    designation: "",
    organizationName: "",
    legalName: "",
    organizationType: "",
    registrationNumber: "",
    gstNumber: "",
    website: "",
    establishedYear: new Date().getFullYear() - 1,
    headquarterCity: "",
    headquarterState: "",
    annualRevenue: 0,
    fundingSource: "",
    bankAccountName: "",
    bankAccountNumber: "",
    bankIfsc: "",
    panNumber: "",
    territoryType: defaultModel === "RECRUITMENT" ? "non-exclusive" : "exclusive",
    primaryCity: "",
    primaryState: "",
    additionalCities: "",
    centreAddress: "",
    yearsInBusiness: 0,
    teamSize: 1,
    priorTrainingExperience: "",
    relevantClients: "",
    references: "",
    recruiterExperienceYears: undefined,
    itRecruitmentExperienceYears: undefined,
    nonItRecruitmentExperienceYears: undefined,
    recruitmentSpecializations: [],
    industryExpertise: [],
    jobRolesHandled: [],
    recruitmentModels: [],
    totalCandidatesSourced: undefined,
    totalCandidatesScreened: undefined,
    totalInterviewsCoordinated: undefined,
    successfulPlacements: undefined,
    avgMonthlyHiringCapacity: undefined,
    trainingExperienceYears: undefined,
    totalStudentsTrained: undefined,
    totalBatchesCompleted: undefined,
    avgStudentsPerBatch: undefined,
    trainingProgramsDeliveredCount: undefined,
    trainingDomains: [],
    trainingModes: [],
    studentsCompletedTraining: undefined,
    studentsReceivingPlacementSupport: undefined,
    studentsSuccessfullyPlaced: undefined,
    industryInternshipsProvided: undefined,
    preferredPrograms: [],
    expectedMonthlyEnrollments: 0,
    preferredLeadSources: [],
    modelSpecificNotes: "",
    centreAreaSqFt: defaultModel === "CENTRE" ? 1500 : 0,
    classroomsCount: defaultModel === "CENTRE" ? 2 : 0,
    labsCount: defaultModel === "CENTRE" ? 1 : 0,
    workstationsCount: defaultModel === "CENTRE" ? 15 : 0,
    seatingCapacity: defaultModel === "CENTRE" ? 40 : 0,
    facultyCount: defaultModel === "CENTRE" ? 2 : 0,
    hiringServices: defaultModel === "RECRUITMENT" ? ["Permanent Staffing"] : [],
    recruiterSeats: defaultModel === "RECRUITMENT" ? 5 : 0,
    hasGstCertificate: false,
    hasBusinessRegistration: false,
    hasInsurance: false,
    hasPremisesProof: false,
    gstDocName: "",
    registrationDocName: "",
    premisesDocName: "",
    insuranceDocName: "",
    agreesToBackgroundCheck: false,
    agreesToTerms: false,
    acknowledgesAccuracy: false,
    additionalNotes: "",
  };
}

export function PublicPartnerApply({ flow = "general", embedded = false, onContinue, onExit }: PublicPartnerApplyProps) {
  const { navigate } = useNav();
  const cfg = FLOW_CONFIGS[flow];
  const theme = cfg.theme;

  const steps = React.useMemo(
    () => [
      {
        n: 1,
        label: "Basics & Profile",
        icon: User,
        fields: [
          "applicantName", "email", "phone", "designation",
          "organizationName", "legalName", "organizationType", "registrationNumber",
          "gstNumber", "website", "establishedYear", "headquarterCity", "headquarterState",
        ] as (keyof FormValues)[],
      },
      {
        n: 2,
        label: "Experience",
        icon: FileText,
        fields: [
          "yearsInBusiness",
          "teamSize",
          "priorTrainingExperience",
          "relevantClients",
          "references",
          "recruiterExperienceYears",
          "itRecruitmentExperienceYears",
          "nonItRecruitmentExperienceYears",
          "recruitmentSpecializations",
          "industryExpertise",
          "jobRolesHandled",
          "recruitmentModels",
          "totalCandidatesSourced",
          "totalCandidatesScreened",
          "totalInterviewsCoordinated",
          "successfulPlacements",
          "avgMonthlyHiringCapacity",
          "trainingExperienceYears",
          "totalStudentsTrained",
          "totalBatchesCompleted",
          "avgStudentsPerBatch",
          "trainingProgramsDeliveredCount",
          "trainingDomains",
          "trainingModes",
          "studentsCompletedTraining",
          "studentsReceivingPlacementSupport",
          "studentsSuccessfullyPlaced",
          "industryInternshipsProvided",
        ] as (keyof FormValues)[],
      },
      {
        n: 3,
        label: cfg.step3Label,
        icon: FileCheck,
        fields: [
          "preferredPrograms", "expectedMonthlyEnrollments", "preferredLeadSources",
          "modelSpecificNotes", "centreAreaSqFt", "classroomsCount", "labsCount",
          "workstationsCount", "seatingCapacity", "facultyCount", "hiringServices", "recruiterSeats",
          "hasGstCertificate", "hasBusinessRegistration", "hasInsurance", "hasPremisesProof",
          "agreesToBackgroundCheck", "agreesToTerms", "acknowledgesAccuracy", "additionalNotes",
        ] as (keyof FormValues)[],
      },
    ],
    [cfg.step3Label]
  );

  // Hydrate initial step & form values separately per flow
  const initialStep = React.useMemo(() => {
    if (typeof window === "undefined") return 1;
    try {
      const raw = localStorage.getItem(cfg.stepStorageKey);
      const parsed = raw ? Number(raw) : 1;
      if (parsed >= 1 && parsed <= 3) return parsed;
    } catch {
      // ignore
    }
    return 1;
  }, [cfg.stepStorageKey]);

  const [step, setStep] = React.useState(initialStep);
  const [submittedRecord, setSubmittedRecord] = React.useState<PartnerApplication | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const initialValues = React.useMemo<FormValues>(() => {
    const base = buildDefaultValues(cfg.defaultModel);
    try {
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem(cfg.storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          Object.assign(base, parsed);
        } else {
          const storedUser = getStoredUser();
          if (storedUser?.fullName) base.applicantName = storedUser.fullName;
          if (storedUser?.email) base.email = storedUser.email;
          if (storedUser?.phone && storedUser.phone !== "+91 98765 43210") {
            base.phone = storedUser.phone;
          }
          if (storedUser?.companyName) base.organizationName = storedUser.companyName;

          const orgRaw = localStorage.getItem("webuos_organization_profile_data");
          if (orgRaw) {
            const org = JSON.parse(orgRaw);
            if (!base.organizationName && org.companyName) base.organizationName = org.companyName;
            if (!base.legalName && (org.legalBusinessName || org.gstLegalName || org.cinCompanyName)) {
              base.legalName = org.legalBusinessName || org.gstLegalName || org.cinCompanyName;
            }
            if (!base.gstNumber && org.gstin) base.gstNumber = org.gstin;
            if (!base.registrationNumber && (org.cin || org.registrationNumber)) {
              base.registrationNumber = org.cin || org.registrationNumber;
            }
            if (!base.website && org.website) base.website = org.website;
            const estYear = Number(org.establishedYear);
            if (estYear >= 1950 && estYear <= new Date().getFullYear()) {
              base.establishedYear = estYear;
            }
            if (!base.headquarterCity && (org.registeredAddress?.city || org.companyAddress?.city)) {
              base.headquarterCity = org.registeredAddress?.city || org.companyAddress?.city;
            }
            if (!base.headquarterState && (org.registeredAddress?.state || org.companyAddress?.state || org.registeredState)) {
              base.headquarterState = org.registeredAddress?.state || org.companyAddress?.state || org.registeredState;
            }
          }
        }

        if (flow === "general") {
          const modelHint = sessionStorage.getItem(MODEL_STORAGE_KEY);
          if (modelHint) {
            base.model = modelHint as PartnerModel;
            sessionStorage.removeItem(MODEL_STORAGE_KEY);
          }
        } else {
          base.model = cfg.defaultModel;
        }

        const progHint = sessionStorage.getItem(PROGRAM_STORAGE_KEY);
        if (progHint && !base.preferredPrograms.includes(progHint)) {
          base.preferredPrograms = [...base.preferredPrograms, progHint];
          sessionStorage.removeItem(PROGRAM_STORAGE_KEY);
        }
      }
    } catch {
      // ignore parse errors
    }
    return base;
  }, [cfg.defaultModel, cfg.storageKey, flow]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema) as Resolver<FormValues>,
    defaultValues: initialValues,
    mode: "onChange",
  });

  // Reset form & step cleanly if user switches between flows
  React.useEffect(() => {
    form.reset(initialValues);
    setStep(initialStep);
    setSubmittedRecord(null);
  }, [flow, form, initialValues, initialStep]);

  // Persist form draft per flow
  React.useEffect(() => {
    const sub = form.watch((values) => {
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(cfg.storageKey, JSON.stringify({ ...values, _savedAt: new Date().toISOString() }));
        }
      } catch {
        // ignore quota errors
      }
    });
    return () => sub.unsubscribe();
  }, [form, cfg.storageKey]);

  // Persist current step per flow
  React.useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(cfg.stepStorageKey, String(step));
      }
    } catch {
      // ignore
    }
  }, [step, cfg.stepStorageKey]);

  const values = form.watch();
  const portalSourceLabel: CompliancePortalSource =
    flow === "recruitment"
      ? "Recruiter Portal"
      : flow === "training-centre"
      ? "Training & Admin Portal"
      : "Partner Application";

  const [docSlots, setDocSlots] = React.useState<PortalDocSlotsMap>({});
  const quickVersionInputRef = React.useRef<HTMLInputElement | null>(null);
  const [quickVersionSlot, setQuickVersionSlot] = React.useState<PortalDocSlotKey>("gst-certificate");

  React.useEffect(() => {
    const syncSlots = () => {
      const latest = getPortalDocSlots();
      setDocSlots(latest);
      (["gst-certificate", "business-registration", "premises-proof", "pan-bank", "premises-insurance"] as PortalDocSlotKey[]).forEach(
        (slotKey) => {
          const record = latest[slotKey];
          if (!record) return;
          if (slotKey === "pan-bank" && flow !== "recruitment") return;
          if ((slotKey === "premises-proof" || slotKey === "premises-insurance") && flow === "recruitment") return;
          const spec = SLOT_SPECS[slotKey];
          if (form.getValues(spec.draftNameField) !== record.fileName) {
            form.setValue(spec.draftNameField, record.fileName, { shouldDirty: false });
          }
          if (!form.getValues(spec.draftCheckField)) {
            form.setValue(spec.draftCheckField, true, { shouldDirty: false });
          }
        }
      );
    };

    syncSlots();
    window.addEventListener(PORTAL_DOC_VERSIONS_UPDATED_EVENT, syncSlots);
    window.addEventListener(DOCS_UPDATED_EVENT, syncSlots);
    window.addEventListener("storage", syncSlots);
    return () => {
      window.removeEventListener(PORTAL_DOC_VERSIONS_UPDATED_EVENT, syncSlots);
      window.removeEventListener(DOCS_UPDATED_EVENT, syncSlots);
      window.removeEventListener("storage", syncSlots);
    };
  }, [flow, form]);

  const handleVersionedDocUpload = React.useCallback(
    (slotKey: PortalDocSlotKey, file: File) => {
      if (file.size > 50 * 1024 * 1024) {
        toast.error(`"${file.name}" exceeds the 50MB limit.`);
        return;
      }
      const res = uploadPortalDocumentVersion({
        slotKey,
        file,
        uploadedFrom: portalSourceLabel,
      });
      const spec = SLOT_SPECS[slotKey];
      form.setValue(spec.draftNameField, file.name, { shouldDirty: true });
      form.setValue(spec.draftCheckField, true, { shouldDirty: true });
      setDocSlots(getPortalDocSlots());
      toast.success(
        `${spec.label} updated to v${res.nextVersion} ("${file.name}") — synced across portals & Legal docs & Verify.`
      );
    },
    [form, portalSourceLabel]
  );
  const currentStep = steps[step - 1] ?? steps[0];
  const progressPct = Math.round((step / steps.length) * 100);
  const isTrainingCentre = flow === "training-centre" || (flow === "general" && values.model === "CENTRE");
  const isRecruitment = flow === "recruitment" || (flow === "general" && values.model === "RECRUITMENT");

  const validateStep = async (stepNum: number): Promise<boolean> => {
    const stepDef = steps[stepNum - 1];
    if (!stepDef || stepDef.fields.length === 0) return true;
    const valid = await form.trigger(stepDef.fields);
    if (!valid) return false;

    const current = form.getValues();

    // Step 3: Centre / Hiring specific checks
    if (stepNum === 3) {
      if (isTrainingCentre) {
        if (!current.centreAreaSqFt || current.centreAreaSqFt < 500) {
          form.setError("centreAreaSqFt", { type: "manual", message: "Minimum 500 sq. ft. facility area is required" });
          return false;
        }
        if (!current.classroomsCount || current.classroomsCount < 1) {
          form.setError("classroomsCount", { type: "manual", message: "At least 1 classroom is required" });
          return false;
        }
        if (!current.seatingCapacity || current.seatingCapacity < 10) {
          form.setError("seatingCapacity", { type: "manual", message: "Minimum seating capacity of 10 is required" });
          return false;
        }
      }
      if (isRecruitment && (!current.hiringServices || current.hiringServices.length === 0)) {
        form.setError("hiringServices", { type: "manual", message: "Select at least one hiring service" });
        return false;
      }
    }

    return true;
  };

  const goNext = async () => {
    const ok = await validateStep(step);
    if (!ok) {
      toast.error("Please fix the highlighted fields before continuing");
      return;
    }
    if (step < steps.length) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goBack = () => {
    if (step > 1) {
      setStep((s) => s - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goTo = async (target: number) => {
    if (target <= step) {
      setStep(target);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    for (let i = step; i < target; i++) {
      const ok = await validateStep(i);
      if (!ok) {
        toast.error(`Please complete step ${i} (${steps[i - 1]?.label}) first`);
        return;
      }
    }
    setStep(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const persistDraftNow = () => {
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(cfg.storageKey, JSON.stringify({ ...form.getValues(), _savedAt: new Date().toISOString() }));
        localStorage.setItem(cfg.stepStorageKey, String(step));
      }
    } catch {
      // ignore
    }
  };

  const saveDraft = () => {
    persistDraftNow();
    toast.success("Progress saved", {
      description: `Your ${cfg.partnerTypeLabel} draft is saved locally.`,
    });
  };

  const handleExit = () => {
    persistDraftNow();
    toast.success("Application saved", {
      description: "You can resume your partner application anytime.",
    });
    if (onExit) {
      onExit();
    } else {
      navigate("public", "account");
    }
  };

  const onSubmit = async (submitValues: FormValues) => {
    for (let i = 1; i <= steps.length; i++) {
      const ok = await validateStep(i);
      if (!ok) {
        setStep(i);
        toast.error(`Please fix required fields in step ${i} (${steps[i - 1]?.label})`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/partner-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...submitValues,
          model: flow === "general" ? submitValues.model : cfg.defaultModel,
          flow,
        }),
      });

      let created: PartnerApplication;
      if (res.ok) {
        const data = (await res.json()) as { application: PartnerApplication };
        created = data.application;
      } else {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "Failed to submit partner application");
      }

      try {
        partnerApplications.unshift(created);
        if (typeof window !== "undefined") {
          const prevRaw = localStorage.getItem(SUBMITTED_APPS_STORAGE_KEY);
          const prev = prevRaw ? (JSON.parse(prevRaw) as PartnerApplication[]) : [];
          localStorage.setItem(SUBMITTED_APPS_STORAGE_KEY, JSON.stringify([created, ...prev]));
          localStorage.removeItem(cfg.storageKey);
          localStorage.removeItem(cfg.stepStorageKey);
        }
      } catch {
        // ignore storage errors
      }

      setSubmittedRecord(created);
      toast.success("Application submitted!", {
        description: `${created.applicationCode} · ${cfg.title} application received.`,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit application");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputCls = cn(
    "border-slate-700/80 bg-slate-950/70 text-slate-100 placeholder:text-slate-500",
    theme.focusRingClass
  );

  const shellCls = embedded
    ? "relative overflow-hidden rounded-3xl border border-slate-800/90 bg-[#060b16] text-slate-100 shadow-2xl"
    : "relative min-h-screen overflow-hidden bg-[#060b16] text-slate-100";

  // ─────────────────────────────────────────────────────────────
  // Submitted confirmation view
  // ─────────────────────────────────────────────────────────────
  if (submittedRecord) {
    return (
      <div className={shellCls}>
        <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
          <div className={cn("flex h-20 w-20 items-center justify-center rounded-full border", theme.badgeClass)}>
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <Badge variant="outline" className={cn("mt-5 text-[11px] font-bold tracking-wider", theme.badgeClass)}>
            {cfg.primaryBadge}
          </Badge>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">Application Submitted</h1>
          <p className="mt-2 text-sm text-slate-300">
            Reference ID: <strong className="font-mono text-white">{submittedRecord.applicationCode}</strong>
          </p>
          <p className="mt-3 max-w-lg text-sm text-slate-400">
            Thank you for applying as a <strong className="text-white">{cfg.title}</strong> ({MODEL_LABELS[submittedRecord.model]}).
            Our partnership review team will evaluate your profile and respond within 5–10 business days.
          </p>

          <div className="mt-6 w-full rounded-2xl border border-slate-800 bg-slate-900/70 p-5 text-left text-xs">
            <p className="font-semibold text-white">What happens next?</p>
            <ol className="mt-3 space-y-2 text-slate-400">
              <li>1. Partnership onboarding reviews your organization &amp; financial details</li>
              <li>2. Background &amp; document verification (1–3 business days)</li>
              {isTrainingCentre ? (
                <li>3. Physical training centre infrastructure inspection &amp; territory sign-off</li>
              ) : (
                <li>3. Live hiring mandate alignment &amp; settlement terms activation</li>
              )}
              <li>4. Partner agreement issuance and portal activation</li>
            </ol>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {onContinue && (
              <Button
                type="button"
                onClick={onContinue}
                className={cn("gap-1.5", theme.continueBtnClass)}
              >
                Continue to Registrations &amp; Licences <ArrowRight className="h-4 w-4" />
              </Button>
            )}
            <Button
              type="button"
              variant={onContinue ? "outline" : "default"}
              onClick={() =>
                navigate(
                  isRecruitment ? "recruiter" : isTrainingCentre ? "training" : "partner",
                  "overview"
                )
              }
              className={cn(
                "gap-1.5",
                onContinue
                  ? "border-slate-700 bg-slate-900/60 text-slate-200 hover:bg-slate-800 hover:text-white"
                  : theme.continueBtnClass
              )}
            >
              {isRecruitment
                ? "Open Recruiter Portal"
                : isTrainingCentre
                ? "Open Training & Admin Portal"
                : "Open Partner Portal"}{" "}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => (onExit ? onExit() : navigate("public", "account"))}
              className="border-slate-700 bg-slate-900/60 text-slate-200 hover:bg-slate-800 hover:text-white"
            >
              Back to Account Type
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={shellCls}>
      <div className={cn("pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b", theme.glowBgClass)} />

      {/* Header + Progress Bar */}
      <div className="relative border-b border-slate-800/80 bg-[#080f1e]/90 px-4 py-5 backdrop-blur-md sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("text-[11px] font-bold uppercase tracking-[0.16em]", theme.accentText)}>
                {cfg.eyebrow}
              </span>
              <Badge variant="outline" className={cn("text-[10px] font-bold tracking-wider", theme.badgeClass)}>
                {cfg.primaryBadge}
              </Badge>
              <Badge variant="outline" className={cn("text-[10px] font-semibold", theme.secondaryBadgeClass)}>
                {cfg.partnerTypeLabel}
              </Badge>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              {cfg.title}
            </h1>
            <p className="max-w-3xl text-xs leading-relaxed text-slate-400 sm:text-sm">
              {cfg.description}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={saveDraft}
              className="gap-1.5 border-slate-700 bg-slate-900/70 text-slate-200 hover:bg-slate-800 hover:text-white"
            >
              <Save className="h-3.5 w-3.5" /> Save Draft
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExit}
              className="gap-1.5 border-slate-700 bg-slate-900/70 text-slate-200 hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" /> Save &amp; Exit
            </Button>
          </div>
        </div>

        {/* Progress Percentage & Bar */}
        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">
              Step {step} of {steps.length} · <span className={theme.accentText}>{currentStep.label}</span>
            </span>
            <span className={cn("font-bold tabular-nums", theme.accentText)}>
              {progressPct}% Complete
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={cn("h-full rounded-full transition-all duration-300", theme.progressBarClass)}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4-Step Navigation */}
      <div className="relative px-4 pt-5 pb-3 sm:px-6">
        <nav aria-label="Application steps" className="flex flex-wrap items-center gap-2">
          {steps.map((s, i) => {
            const isActive = s.n === step;
            const isDone = s.n < step;
            return (
              <React.Fragment key={s.n}>
                <button
                  type="button"
                  onClick={() => goTo(s.n)}
                  className={cn(
                    "flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer",
                    isActive
                      ? theme.stepActiveClass
                      : isDone
                      ? theme.stepDoneClass
                      : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold",
                      isActive
                        ? "bg-white/20 text-white"
                        : isDone
                        ? "bg-white/10"
                        : "bg-slate-800 text-slate-400"
                    )}
                  >
                    {isDone ? <Check className="h-3 w-3" /> : s.n}
                  </span>
                  <span>{s.label}</span>
                </button>
                {i < steps.length - 1 && (
                  <div className={cn("hidden h-px w-4 sm:block", isDone ? theme.stepConnectorDoneClass : "bg-slate-800")} />
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* Step Content */}
      <div className="relative px-4 pb-8 pt-2 sm:px-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* STEP 1: Basics & Profile */}
          {step === 1 && (
            <DarkSectionCard
              title="Basic Information & Organization Profile"
              description={`Primary contact details and registered entity information for your ${cfg.partnerTypeLabel} application.`}
              badge="STEP 1 · BASICS & PROFILE"
              badgeClass={theme.badgeClass}
            >
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="space-y-4">
                  <p className={cn("text-xs font-bold uppercase tracking-wider", theme.accentText)}>
                    Basic Information
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <DarkField label="Full Name" required error={form.formState.errors.applicantName?.message as string}>
                      <Input className={inputCls} {...form.register("applicantName")} placeholder="e.g. Rajesh Kumar" />
                    </DarkField>
                    <DarkField label="Designation / Role" required error={form.formState.errors.designation?.message as string}>
                      <Input
                        className={inputCls}
                        {...form.register("designation")}
                        placeholder={isRecruitment ? "e.g. Managing Partner, Recruitment Head" : "e.g. Director, Centre Head"}
                      />
                    </DarkField>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <DarkField label="Work Email" required error={form.formState.errors.email?.message as string}>
                      <Input className={inputCls} type="email" {...form.register("email")} placeholder="you@organization.com" />
                    </DarkField>
                    <DarkField label="Phone Number" required error={form.formState.errors.phone?.message as string}>
                      <Input className={inputCls} {...form.register("phone")} placeholder="+91 98XXX XXXXX" />
                    </DarkField>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-5 space-y-4">
                  <p className={cn("text-xs font-bold uppercase tracking-wider", theme.accentText)}>
                    Organization Profile
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <DarkField label="Organization / Brand Name" required error={form.formState.errors.organizationName?.message as string}>
                      <Input
                        className={inputCls}
                        {...form.register("organizationName")}
                        placeholder={isRecruitment ? "e.g. Apex Staffing Solutions" : "e.g. Chennai Tech Academy"}
                      />
                    </DarkField>
                    <DarkField label="Legal Entity Name" required error={form.formState.errors.legalName?.message as string}>
                      <Input className={inputCls} {...form.register("legalName")} placeholder="As per incorporation certificate" />
                    </DarkField>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <DarkField label="Organization Type" required error={form.formState.errors.organizationType?.message as string}>
                      <Controller
                        control={form.control}
                        name="organizationType"
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className={inputCls}><SelectValue placeholder="Select entity type" /></SelectTrigger>
                            <SelectContent>
                              {ORG_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </DarkField>
                    <DarkField label="Registration / CIN Number" error={form.formState.errors.registrationNumber?.message as string}>
                      <Input className={inputCls} {...form.register("registrationNumber")} placeholder="CIN / LLPIN / Trust Reg No." />
                    </DarkField>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <DarkField label="GST Number" error={form.formState.errors.gstNumber?.message as string}>
                      <Input className={inputCls} {...form.register("gstNumber")} placeholder="22AAAAA0000A1Z5" />
                    </DarkField>
                    <DarkField label="Website" error={form.formState.errors.website?.message as string}>
                      <Input className={inputCls} {...form.register("website")} placeholder="https://…" />
                    </DarkField>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <DarkField label="Established Year" required error={form.formState.errors.establishedYear?.message as string}>
                      <Input className={inputCls} type="number" {...form.register("establishedYear", { valueAsNumber: true })} placeholder="2018" />
                    </DarkField>
                    <DarkField label="HQ City" required error={form.formState.errors.headquarterCity?.message as string}>
                      <Input className={inputCls} {...form.register("headquarterCity")} placeholder="e.g. Bengaluru" />
                    </DarkField>
                    <DarkField label="HQ State" required error={form.formState.errors.headquarterState?.message as string}>
                      <Controller
                        control={form.control}
                        name="headquarterState"
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className={inputCls}><SelectValue placeholder="Select state" /></SelectTrigger>
                            <SelectContent>
                              {INDIAN_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </DarkField>
                  </div>
                </div>
              </div>
            </DarkSectionCard>
          )}

          {/* STEP 2: Experience */}
          {step === 2 && (
            <DarkSectionCard
              title="Experience & Team"
              description={
                isRecruitment
                  ? "Share your staffing track record, recruiter headcount, and client placements."
                  : "Tell us about your team, training delivery history, and past outcomes."
              }
              badge="STEP 2 · EXPERIENCE"
              badgeClass={theme.badgeClass}
            >
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <DarkField label="Years in Business" required error={form.formState.errors.yearsInBusiness?.message as string}>
                    <Input className={inputCls} type="number" {...form.register("yearsInBusiness", { valueAsNumber: true })} placeholder="e.g. 5" />
                  </DarkField>
                  <DarkField label="Team Size" required error={form.formState.errors.teamSize?.message as string}>
                    <Input className={inputCls} type="number" {...form.register("teamSize", { valueAsNumber: true })} placeholder="e.g. 12" />
                  </DarkField>
                </div>
                <DarkField
                  label={isRecruitment ? "Prior Recruitment / RPO Delivery Experience" : "Prior Training & Delivery Experience"}
                  required
                  error={form.formState.errors.priorTrainingExperience?.message as string}
                >
                  <Textarea
                    className={inputCls}
                    {...form.register("priorTrainingExperience")}
                    rows={4}
                    placeholder={
                      isRecruitment
                        ? "Describe your staffing, RPO, or executive search track record, roles placed, and annual placement volume."
                        : "Describe your training programs delivered, student cohorts graduated, and placement outcomes."
                    }
                  />
                </DarkField>
                <div className="grid gap-4 sm:grid-cols-2">
                  <DarkField label="Key Clients / Partners (Optional)" error={form.formState.errors.relevantClients?.message as string}>
                    <Textarea className={inputCls} {...form.register("relevantClients")} rows={2} placeholder="Notable clients or institutional partners" />
                  </DarkField>
                  <DarkField label="Professional References (Optional)" error={form.formState.errors.references?.message as string}>
                    <Textarea className={inputCls} {...form.register("references")} rows={2} placeholder="Name + contact of 1–2 references" />
                  </DarkField>
                </div>

                {isRecruitment && (
                  <>
                    {/* 1. Recruitment Experience */}
                    <div className="border-t border-slate-800/80 pt-5 space-y-4">
                      <p className={cn("text-xs font-bold uppercase tracking-wider", theme.accentText)}>
                        Recruitment Experience
                      </p>
                      <div className="grid gap-4 sm:grid-cols-3">
                        <DarkField label="Recruiter Experience (Years)" error={form.formState.errors.recruiterExperienceYears?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("recruiterExperienceYears", { valueAsNumber: true })}
                            placeholder="e.g. 6"
                          />
                        </DarkField>
                        <DarkField label="IT Recruitment Experience (Years)" error={form.formState.errors.itRecruitmentExperienceYears?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("itRecruitmentExperienceYears", { valueAsNumber: true })}
                            placeholder="e.g. 4"
                          />
                        </DarkField>
                        <DarkField label="Non-IT Recruitment Experience (Years)" error={form.formState.errors.nonItRecruitmentExperienceYears?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("nonItRecruitmentExperienceYears", { valueAsNumber: true })}
                            placeholder="e.g. 2"
                          />
                        </DarkField>
                      </div>
                    </div>

                    {/* 2. Recruitment Expertise */}
                    <div className="border-t border-slate-800/80 pt-5 space-y-4">
                      <p className={cn("text-xs font-bold uppercase tracking-wider", theme.accentText)}>
                        Recruitment Expertise
                      </p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <DarkField label="Recruitment Specialization" error={form.formState.errors.recruitmentSpecializations?.message as string}>
                          <Controller
                            control={form.control}
                            name="recruitmentSpecializations"
                            render={({ field }) => (
                              <SearchableMultiSelect
                                options={RECRUITMENT_SPECIALIZATIONS}
                                value={field.value ?? []}
                                onChange={field.onChange}
                                placeholder="Select specializations…"
                                searchPlaceholder="Search specializations…"
                                badgeClass={theme.badgeClass}
                              />
                            )}
                          />
                        </DarkField>

                        <DarkField label="Industry Expertise" error={form.formState.errors.industryExpertise?.message as string}>
                          <Controller
                            control={form.control}
                            name="industryExpertise"
                            render={({ field }) => (
                              <SearchableMultiSelect
                                options={INDUSTRY_EXPERTISE_OPTIONS}
                                value={field.value ?? []}
                                onChange={field.onChange}
                                placeholder="Select industries…"
                                searchPlaceholder="Search industries…"
                                badgeClass={theme.badgeClass}
                              />
                            )}
                          />
                        </DarkField>

                        <DarkField label="Job Roles Handled" error={form.formState.errors.jobRolesHandled?.message as string}>
                          <Controller
                            control={form.control}
                            name="jobRolesHandled"
                            render={({ field }) => (
                              <SearchableMultiSelect
                                options={JOB_ROLES_HANDLED}
                                value={field.value ?? []}
                                onChange={field.onChange}
                                placeholder="Select job roles…"
                                searchPlaceholder="Search job roles…"
                                badgeClass={theme.badgeClass}
                              />
                            )}
                          />
                        </DarkField>

                        <DarkField label="Recruitment Models" error={form.formState.errors.recruitmentModels?.message as string}>
                          <Controller
                            control={form.control}
                            name="recruitmentModels"
                            render={({ field }) => (
                              <SearchableMultiSelect
                                options={RECRUITMENT_MODEL_OPTIONS}
                                value={field.value ?? []}
                                onChange={field.onChange}
                                placeholder="Select recruitment models…"
                                searchPlaceholder="Search models…"
                                badgeClass={theme.badgeClass}
                              />
                            )}
                          />
                        </DarkField>
                      </div>
                    </div>

                    {/* 3. Placement Track Record */}
                    <div className="border-t border-slate-800/80 pt-5 space-y-4">
                      <p className={cn("text-xs font-bold uppercase tracking-wider", theme.accentText)}>
                        Placement Track Record
                      </p>
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <DarkField label="Total Candidates Sourced" error={form.formState.errors.totalCandidatesSourced?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("totalCandidatesSourced", { valueAsNumber: true })}
                            placeholder="e.g. 2500"
                          />
                        </DarkField>
                        <DarkField label="Total Candidates Screened" error={form.formState.errors.totalCandidatesScreened?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("totalCandidatesScreened", { valueAsNumber: true })}
                            placeholder="e.g. 1200"
                          />
                        </DarkField>
                        <DarkField label="Total Interviews Coordinated" error={form.formState.errors.totalInterviewsCoordinated?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("totalInterviewsCoordinated", { valueAsNumber: true })}
                            placeholder="e.g. 600"
                          />
                        </DarkField>
                        <DarkField label="Successful Placements" error={form.formState.errors.successfulPlacements?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("successfulPlacements", { valueAsNumber: true })}
                            placeholder="e.g. 180"
                          />
                        </DarkField>
                        <DarkField label="Average Monthly Hiring Capacity" error={form.formState.errors.avgMonthlyHiringCapacity?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("avgMonthlyHiringCapacity", { valueAsNumber: true })}
                            placeholder="e.g. 20"
                          />
                        </DarkField>
                      </div>
                    </div>
                  </>
                )}

                {isTrainingCentre && (
                  <>
                    {/* 1. Training Experience */}
                    <div className="border-t border-slate-800/80 pt-5 space-y-4">
                      <p className={cn("text-xs font-bold uppercase tracking-wider", theme.accentText)}>
                        Training Experience
                      </p>
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <DarkField label="Total Years of Training Experience" error={form.formState.errors.trainingExperienceYears?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("trainingExperienceYears", { valueAsNumber: true })}
                            placeholder="e.g. 7"
                          />
                        </DarkField>
                        <DarkField label="Total Students Trained" error={form.formState.errors.totalStudentsTrained?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("totalStudentsTrained", { valueAsNumber: true })}
                            placeholder="e.g. 1800"
                          />
                        </DarkField>
                        <DarkField label="Total Training Batches Completed" error={form.formState.errors.totalBatchesCompleted?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("totalBatchesCompleted", { valueAsNumber: true })}
                            placeholder="e.g. 60"
                          />
                        </DarkField>
                        <DarkField label="Average Students per Batch" error={form.formState.errors.avgStudentsPerBatch?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("avgStudentsPerBatch", { valueAsNumber: true })}
                            placeholder="e.g. 30"
                          />
                        </DarkField>
                        <DarkField label="Number of Training Programs Delivered" error={form.formState.errors.trainingProgramsDeliveredCount?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("trainingProgramsDeliveredCount", { valueAsNumber: true })}
                            placeholder="e.g. 12"
                          />
                        </DarkField>
                      </div>
                    </div>

                    {/* 2. Training Expertise */}
                    <div className="border-t border-slate-800/80 pt-5 space-y-4">
                      <p className={cn("text-xs font-bold uppercase tracking-wider", theme.accentText)}>
                        Training Expertise
                      </p>
                      <DarkField label="Training Domains" error={form.formState.errors.trainingDomains?.message as string}>
                        <Controller
                          control={form.control}
                          name="trainingDomains"
                          render={({ field }) => (
                            <SearchableMultiSelect
                              options={TRAINING_DOMAINS}
                              value={field.value ?? []}
                              onChange={field.onChange}
                              placeholder="Select training domains…"
                              searchPlaceholder="Search training domains…"
                              badgeClass={theme.badgeClass}
                            />
                          )}
                        />
                      </DarkField>
                    </div>

                    {/* 3. Training Delivery */}
                    <div className="border-t border-slate-800/80 pt-5 space-y-4">
                      <p className={cn("text-xs font-bold uppercase tracking-wider", theme.accentText)}>
                        Training Delivery
                      </p>
                      <DarkField label="Training Modes" error={form.formState.errors.trainingModes?.message as string}>
                        <Controller
                          control={form.control}
                          name="trainingModes"
                          render={({ field }) => (
                            <SearchableMultiSelect
                              options={TRAINING_MODES}
                              value={field.value ?? []}
                              onChange={field.onChange}
                              placeholder="Select training modes…"
                              searchPlaceholder="Search training modes…"
                              badgeClass={theme.badgeClass}
                            />
                          )}
                        />
                      </DarkField>
                    </div>

                    {/* 4. Student Outcomes */}
                    <div className="border-t border-slate-800/80 pt-5 space-y-4">
                      <p className={cn("text-xs font-bold uppercase tracking-wider", theme.accentText)}>
                        Student Outcomes
                      </p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <DarkField label="Students Successfully Completed Training" error={form.formState.errors.studentsCompletedTraining?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("studentsCompletedTraining", { valueAsNumber: true })}
                            placeholder="e.g. 1650"
                          />
                        </DarkField>
                        <DarkField label="Students Receiving Placement Support" error={form.formState.errors.studentsReceivingPlacementSupport?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("studentsReceivingPlacementSupport", { valueAsNumber: true })}
                            placeholder="e.g. 1400"
                          />
                        </DarkField>
                        <DarkField label="Students Successfully Placed" error={form.formState.errors.studentsSuccessfullyPlaced?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("studentsSuccessfullyPlaced", { valueAsNumber: true })}
                            placeholder="e.g. 1120"
                          />
                        </DarkField>
                        <DarkField label="Industry Internship Opportunities Provided" error={form.formState.errors.industryInternshipsProvided?.message as string}>
                          <Input
                            className={inputCls}
                            type="number"
                            min={0}
                            {...form.register("industryInternshipsProvided", { valueAsNumber: true })}
                            placeholder="e.g. 450"
                          />
                        </DarkField>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </DarkSectionCard>
          )}

          {/* STEP 3: Centre / Hiring + Documents & Declarations (Final Step) */}
          {step === 3 && (
            <DarkSectionCard
              title={
                isRecruitment
                  ? "Hiring Capabilities, Documents & Declarations"
                  : isTrainingCentre
                  ? "Centre Infrastructure, Documents & Declarations"
                  : "Details, Documents & Declarations"
              }
              description={
                isRecruitment
                  ? "Configure your hiring services, sourcing channels, supporting documents, and submit your application."
                  : "Provide your physical centre infrastructure specs, program tracks, documents, and submit your application."
              }
              badge={`STEP 3 · ${cfg.step3Label.toUpperCase()}`}
              badgeClass={theme.badgeClass}
            >
              <div className="space-y-6">
                {isTrainingCentre && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-4">
                    <p className={cn("text-xs font-bold uppercase tracking-wider", theme.accentText)}>
                      Physical Centre Infrastructure
                    </p>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <DarkField label="Facility Area (sq. ft.)" required error={form.formState.errors.centreAreaSqFt?.message as string}>
                        <Input className={inputCls} type="number" {...form.register("centreAreaSqFt", { valueAsNumber: true })} placeholder="1500" />
                      </DarkField>
                      <DarkField label="Classrooms" required error={form.formState.errors.classroomsCount?.message as string}>
                        <Input className={inputCls} type="number" {...form.register("classroomsCount", { valueAsNumber: true })} placeholder="2" />
                      </DarkField>
                      <DarkField label="Computer Labs" error={form.formState.errors.labsCount?.message as string}>
                        <Input className={inputCls} type="number" {...form.register("labsCount", { valueAsNumber: true })} placeholder="1" />
                      </DarkField>
                      <DarkField label="Seating Capacity" required error={form.formState.errors.seatingCapacity?.message as string}>
                        <Input className={inputCls} type="number" {...form.register("seatingCapacity", { valueAsNumber: true })} placeholder="40" />
                      </DarkField>
                      <DarkField label="Lab Workstations" error={form.formState.errors.workstationsCount?.message as string}>
                        <Input className={inputCls} type="number" {...form.register("workstationsCount", { valueAsNumber: true })} placeholder="20" />
                      </DarkField>
                      <DarkField label="Dedicated Trainers" error={form.formState.errors.facultyCount?.message as string}>
                        <Input className={inputCls} type="number" {...form.register("facultyCount", { valueAsNumber: true })} placeholder="3" />
                      </DarkField>
                    </div>
                  </div>
                )}

                {isRecruitment && (
                  <DarkField label="Hiring & Staffing Services Offered" required error={form.formState.errors.hiringServices?.message as string}>
                    <Controller
                      control={form.control}
                      name="hiringServices"
                      render={({ field }) => (
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          {HIRING_SERVICES.map((svc) => {
                            const checked = (field.value ?? []).includes(svc);
                            return (
                              <label
                                key={svc}
                                className={cn(
                                  "flex items-center gap-2.5 rounded-xl border p-3 cursor-pointer transition-all",
                                  checked
                                    ? theme.cardSelectedClass
                                    : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                                )}
                              >
                                <Checkbox
                                  checked={checked}
                                  onCheckedChange={(c) => {
                                    if (c) field.onChange([...(field.value ?? []), svc]);
                                    else field.onChange((field.value ?? []).filter((x: string) => x !== svc));
                                  }}
                                />
                                <span className="text-xs font-medium text-slate-200">{svc}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    />
                  </DarkField>
                )}

                <DarkField
                  label={isRecruitment ? "Target Talent Tracks / Domains to Place" : "Preferred JOBSONN Programs to Deliver"}
                  required
                  error={form.formState.errors.preferredPrograms?.message as string}
                >
                  <Controller
                    control={form.control}
                    name="preferredPrograms"
                    render={({ field }) => (
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {programs.map((p) => {
                          const checked = field.value?.includes(p.id);
                          return (
                            <label
                              key={p.id}
                              className={cn(
                                "flex items-start gap-2.5 rounded-xl border p-3 cursor-pointer transition-all",
                                checked
                                  ? theme.cardSelectedClass
                                  : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                              )}
                            >
                              <Checkbox
                                checked={checked}
                                onCheckedChange={(c) => {
                                  if (c) field.onChange([...(field.value ?? []), p.id]);
                                  else field.onChange((field.value ?? []).filter((id: string) => id !== p.id));
                                }}
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-medium leading-tight text-slate-100">{p.name}</p>
                                <p className="text-[11px] text-slate-400">
                                  {p.code} · {p.durationWeeks}w · ₹{p.defaultPrice.toLocaleString("en-IN")}
                                </p>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  />
                </DarkField>

                <div className="grid gap-4 sm:grid-cols-2">
                  <DarkField
                    label={isRecruitment ? "Expected Monthly Placements" : "Expected Monthly Enrollments"}
                    error={form.formState.errors.expectedMonthlyEnrollments?.message as string}
                  >
                    <Input
                      className={inputCls}
                      type="number"
                      {...form.register("expectedMonthlyEnrollments", { valueAsNumber: true })}
                      placeholder={isRecruitment ? "e.g. 15" : "e.g. 25"}
                    />
                  </DarkField>
                  {isRecruitment && (
                    <DarkField label="Active Recruiter Seats" error={form.formState.errors.recruiterSeats?.message as string}>
                      <Input className={inputCls} type="number" {...form.register("recruiterSeats", { valueAsNumber: true })} placeholder="e.g. 5" />
                    </DarkField>
                  )}
                </div>

                <DarkField
                  label={isRecruitment ? "Candidate & Mandate Sourcing Channels" : "Preferred Lead Sources"}
                  required
                  error={form.formState.errors.preferredLeadSources?.message as string}
                >
                  <Controller
                    control={form.control}
                    name="preferredLeadSources"
                    render={({ field }) => (
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {LEAD_SOURCES.map((s) => {
                          const checked = field.value?.includes(s.value);
                          return (
                            <label
                              key={s.value}
                              className={cn(
                                "flex items-start gap-2.5 rounded-xl border p-3 cursor-pointer transition-all",
                                checked
                                  ? theme.cardSelectedClass
                                  : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                              )}
                            >
                              <Checkbox
                                checked={checked}
                                onCheckedChange={(c) => {
                                  if (c) field.onChange([...(field.value ?? []), s.value]);
                                  else field.onChange((field.value ?? []).filter((v: string) => v !== s.value));
                                }}
                              />
                              <div>
                                <p className="text-xs font-medium text-slate-100">{s.label}</p>
                                <p className="text-[11px] text-slate-400">Default partner share: {s.defaultPartnerPct}%</p>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  />
                </DarkField>

                {/* Documents Section */}
                <div className="border-t border-slate-800/80 pt-5 space-y-3">
                  {(() => {
                    const activeSlotKeys: PortalDocSlotKey[] = isTrainingCentre
                      ? ["gst-certificate", "business-registration", "premises-proof", "premises-insurance"]
                      : ["gst-certificate", "business-registration", "pan-bank"];
                    const totalDocs = activeSlotKeys.length;
                    const uploadedFlags = [
                      Boolean(values.hasGstCertificate || values.gstDocName || docSlots["gst-certificate"]),
                      Boolean(values.hasBusinessRegistration || values.registrationDocName || docSlots["business-registration"]),
                      ...(isTrainingCentre
                        ? [Boolean(values.hasPremisesProof || values.premisesDocName || docSlots["premises-proof"])]
                        : []),
                      Boolean(
                        values.hasInsurance ||
                          values.insuranceDocName ||
                          docSlots[isTrainingCentre ? "premises-insurance" : "pan-bank"]
                      ),
                    ];
                    const uploadedCount = uploadedFlags.filter(Boolean).length;
                    const verifiedCount = activeSlotKeys.filter(
                      (key) => docSlots[key]?.status === "verified"
                    ).length;
                    const pendingReviewCount = activeSlotKeys.filter(
                      (key) => docSlots[key]?.status === "review"
                    ).length;
                    const totalVersionsCount = activeSlotKeys.reduce(
                      (sum, key) => sum + (docSlots[key]?.versions?.length ?? 0),
                      0
                    );
                    const completionPct = Math.round((uploadedCount / totalDocs) * 100);
                    const recentVersions = activeSlotKeys
                      .flatMap((key) =>
                        (docSlots[key]?.versions ?? []).map((ver) => ({
                          ...ver,
                          slotKey: key,
                          slotLabel: SLOT_SPECS[key].label,
                        }))
                      )
                      .slice(0, 6);
                    const targetSlotForQuickUpload = activeSlotKeys.includes(quickVersionSlot)
                      ? quickVersionSlot
                      : activeSlotKeys[0];

                    return (
                      <div className="space-y-3">
                        <input
                          ref={quickVersionInputRef}
                          type="file"
                          className="hidden"
                          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleVersionedDocUpload(targetSlotForQuickUpload, f);
                            e.target.value = "";
                          }}
                        />

                        {/* Verification Status Card (matches Document Verification KPI layout) */}
                        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <ShieldCheck className={cn("h-4 w-4", theme.accentText)} />
                              <p className={cn("text-xs font-bold uppercase tracking-wider", theme.accentText)}>
                                Verification Status &amp; Supporting Documents
                              </p>
                              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                {uploadedCount}/{totalDocs} Completed
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-400">
                              Syncs across Recruiter Portal, Training &amp; Admin Portal &amp; Legal docs &amp; Verify
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
                            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-2.5">
                              <p className="text-lg font-extrabold text-emerald-300">{verifiedCount}</p>
                              <p className="text-[10px] font-semibold text-slate-300">Verified</p>
                            </div>
                            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 py-2.5">
                              <p className="text-lg font-extrabold text-amber-300">{pendingReviewCount}</p>
                              <p className="text-[10px] font-semibold text-slate-300">Pending Review</p>
                            </div>
                            <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-2.5 py-2.5">
                              <p className="text-lg font-extrabold text-white">{totalDocs}</p>
                              <p className="text-[10px] font-semibold text-slate-400">Total Documents</p>
                            </div>
                            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-2.5">
                              <p className="text-lg font-extrabold text-cyan-300">{completionPct}%</p>
                              <p className="text-[10px] font-semibold text-slate-300">Completion</p>
                            </div>
                          </div>
                        </div>

                        {/* Document Versions Card (matches reference Resume Versions layout) */}
                        <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 sm:p-5 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
                            <div className="flex items-start gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                                <History className="h-4.5 w-4.5" />
                              </span>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-bold text-white">Document Versions</p>
                                  <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                                    {totalVersionsCount} {totalVersionsCount === 1 ? "Version" : "Versions"}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-[11px] text-slate-400">
                                  Upload primary and updated compliance documents in PDF, Word, or Image format
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                aria-label="Select document to update version"
                                value={targetSlotForQuickUpload}
                                onChange={(e) => setQuickVersionSlot(e.target.value as PortalDocSlotKey)}
                                className="h-8 rounded-full border border-slate-700 bg-slate-900 px-3 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
                              >
                                {activeSlotKeys.map((key) => (
                                  <option key={key} value={key}>
                                    {SLOT_SPECS[key].label} (v{(docSlots[key]?.currentVersion ?? 0) + 1})
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => quickVersionInputRef.current?.click()}
                                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-500/50 hover:bg-slate-800 hover:text-white cursor-pointer"
                              >
                                <Upload className="h-3.5 w-3.5" /> Upload New Version
                              </button>
                            </div>
                          </div>

                          {recentVersions.length === 0 ? (
                            <div className="rounded-2xl border-2 border-dashed border-slate-800 bg-slate-900/30 px-4 py-8 text-center">
                              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800/90 text-slate-300">
                                <FileText className="h-5 w-5" />
                              </div>
                              <p className="mt-3 text-sm font-bold text-white">No document versions uploaded yet</p>
                              <p className="mt-1 text-xs text-slate-400">
                                Upload your latest compliance document to sync across Recruiter Portal, Training &amp; Admin Portal, and Legal docs &amp; Verify.
                              </p>
                              <button
                                type="button"
                                onClick={() => quickVersionInputRef.current?.click()}
                                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-cyan-500 px-5 py-2 text-xs font-bold text-slate-950 transition-all hover:bg-cyan-400 shadow-sm cursor-pointer"
                              >
                                <Upload className="h-3.5 w-3.5" /> Upload Document
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-1.5">
                              {recentVersions.map((ver) => (
                                <div
                                  key={ver.id}
                                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/50 px-3 py-2 text-[11px]"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                                      v{ver.version}
                                    </span>
                                    <span className="font-medium text-slate-200 truncate max-w-[220px]">
                                      {ver.fileName}
                                    </span>
                                    <span className="text-slate-500">· {ver.slotLabel}</span>
                                  </div>
                                  <span className="text-[10px] text-slate-400">
                                    {ver.uploadedFrom} · {ver.uploadDate}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Document Upload & Management Section Header */}
                        <div className="flex items-center gap-2 pt-1">
                          <Upload className={cn("h-4 w-4", theme.accentText)} />
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-200">
                            Document Upload &amp; Management
                          </p>
                          <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                            {uploadedCount}/{totalDocs} Uploaded
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  <DocumentUploadRow
                    label="GST Registration Certificate"
                    checked={Boolean(values.hasGstCertificate)}
                    fileName={docSlots["gst-certificate"]?.fileName || values.gstDocName}
                    slotRecord={docSlots["gst-certificate"]}
                    sharedLabel="Synced: Recruiter + Training + Legal Docs"
                    onCheckedChange={(c) => form.setValue("hasGstCertificate", c, { shouldDirty: true })}
                    onFileUpload={(file) => handleVersionedDocUpload("gst-certificate", file)}
                  />

                  <DocumentUploadRow
                    label={
                      isRecruitment
                        ? "Business Registration / Staffing Entity Certificate (CIN / LLP / Shops & Est.)"
                        : "Business Registration Certificate (CIN / Trust / Society)"
                    }
                    checked={Boolean(values.hasBusinessRegistration)}
                    fileName={docSlots["business-registration"]?.fileName || values.registrationDocName}
                    slotRecord={docSlots["business-registration"]}
                    sharedLabel="Synced: Recruiter + Training + Legal Docs"
                    onCheckedChange={(c) => form.setValue("hasBusinessRegistration", c, { shouldDirty: true })}
                    onFileUpload={(file) => handleVersionedDocUpload("business-registration", file)}
                  />

                  {isTrainingCentre && (
                    <DocumentUploadRow
                      label="Training Centre Lease / Ownership Proof & Floor Plan"
                      checked={Boolean(values.hasPremisesProof)}
                      fileName={docSlots["premises-proof"]?.fileName || values.premisesDocName}
                      slotRecord={docSlots["premises-proof"]}
                      sharedLabel="Synced: Training + Legal Docs"
                      onCheckedChange={(c) => form.setValue("hasPremisesProof", c, { shouldDirty: true })}
                      onFileUpload={(file) => handleVersionedDocUpload("premises-proof", file)}
                    />
                  )}

                  <DocumentUploadRow
                    label={
                      isTrainingCentre
                        ? "Public Liability / Centre Premises Insurance"
                        : "PAN Card & Cancelled Cheque / Bank Proof"
                    }
                    checked={Boolean(values.hasInsurance)}
                    fileName={
                      isTrainingCentre
                        ? docSlots["premises-insurance"]?.fileName || values.insuranceDocName
                        : docSlots["pan-bank"]?.fileName || values.insuranceDocName
                    }
                    slotRecord={isTrainingCentre ? docSlots["premises-insurance"] : docSlots["pan-bank"]}
                    sharedLabel={isTrainingCentre ? "Synced: Training + Legal Docs" : "Synced: Recruiter + Legal Docs"}
                    onCheckedChange={(c) => form.setValue("hasInsurance", c, { shouldDirty: true })}
                    onFileUpload={(file) =>
                      handleVersionedDocUpload(isTrainingCentre ? "premises-insurance" : "pan-bank", file)
                    }
                  />
                </div>

                {/* Declarations Section */}
                <div className="space-y-2.5">
                  <p className={cn("text-xs font-bold uppercase tracking-wider", theme.accentText)}>
                    Mandatory Declarations
                  </p>
                  <Controller
                    control={form.control}
                    name="agreesToBackgroundCheck"
                    render={({ field }) => (
                      <label
                        className={cn(
                          "flex items-start gap-2.5 rounded-xl border p-3.5 cursor-pointer transition-colors",
                          form.formState.errors.agreesToBackgroundCheck
                            ? "border-rose-500/70 bg-rose-500/5"
                            : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                        )}
                      >
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} className="mt-0.5" />
                        <span className="text-sm text-slate-200">
                          I consent to background verification of my organization, directors, and key personnel. *
                        </span>
                      </label>
                    )}
                  />
                  {form.formState.errors.agreesToBackgroundCheck && (
                    <p className="text-xs text-rose-400">{form.formState.errors.agreesToBackgroundCheck.message as string}</p>
                  )}

                  <Controller
                    control={form.control}
                    name="agreesToTerms"
                    render={({ field }) => (
                      <label
                        className={cn(
                          "flex items-start gap-2.5 rounded-xl border p-3.5 cursor-pointer transition-colors",
                          form.formState.errors.agreesToTerms
                            ? "border-rose-500/70 bg-rose-500/5"
                            : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                        )}
                      >
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} className="mt-0.5" />
                        <span className="text-sm text-slate-200">
                          I have read and accept the JOBSONN Partner Program{" "}
                          <button
                            type="button"
                            onClick={() => toast.info("JOBSONN Partner Terms & Settlement Norms")}
                            className={cn("underline", theme.accentText)}
                          >
                            terms &amp; norms
                          </button>
                          . *
                        </span>
                      </label>
                    )}
                  />
                  {form.formState.errors.agreesToTerms && (
                    <p className="text-xs text-rose-400">{form.formState.errors.agreesToTerms.message as string}</p>
                  )}

                  <Controller
                    control={form.control}
                    name="acknowledgesAccuracy"
                    render={({ field }) => (
                      <label
                        className={cn(
                          "flex items-start gap-2.5 rounded-xl border p-3.5 cursor-pointer transition-colors",
                          form.formState.errors.acknowledgesAccuracy
                            ? "border-rose-500/70 bg-rose-500/5"
                            : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                        )}
                      >
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} className="mt-0.5" />
                        <span className="text-sm text-slate-200">
                          I confirm that all information provided in this application is accurate and complete. *
                        </span>
                      </label>
                    )}
                  />
                  {form.formState.errors.acknowledgesAccuracy && (
                    <p className="text-xs text-rose-400">{form.formState.errors.acknowledgesAccuracy.message as string}</p>
                  )}
                </div>

                <DarkField label="Additional Notes (Optional)" error={form.formState.errors.additionalNotes?.message as string}>
                  <Textarea className={inputCls} {...form.register("additionalNotes")} rows={2} placeholder="Anything else you'd like the partnership review team to know?" />
                </DarkField>

                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200/90">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    Submitting this application does not constitute a binding agreement. JOBSONN will review and respond within 5–10 business days.
                  </span>
                </div>
              </div>
            </DarkSectionCard>
          )}

          {/* Back & Continue / Submit Footer */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={goBack}
              disabled={step === 1 || isSubmitting}
              className="gap-1.5 border-slate-700 bg-slate-900/70 text-slate-200 hover:bg-slate-800 hover:text-white disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <div className="flex items-center gap-2">
              {step < steps.length ? (
                <Button type="button" onClick={goNext} className={cn("gap-1.5 px-6", theme.continueBtnClass)}>
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" disabled={isSubmitting} className={cn("gap-1.5 px-6", theme.continueBtnClass)}>
                  <Send className="h-4 w-4" /> {isSubmitting ? "Submitting…" : "Submit Application"}
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
function DarkSectionCard({
  title,
  description,
  badge,
  badgeClass,
  children,
}: {
  title: string;
  description: string;
  badge: string;
  badgeClass: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-800/90 bg-[#0d1526]/90 p-5 shadow-xl sm:p-6">
      <div className="mb-5 flex flex-col gap-2 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-400">{description}</p>
        </div>
        <Badge variant="outline" className={cn("w-fit text-[10px] font-bold tracking-wider", badgeClass)}>
          {badge}
        </Badge>
      </div>
      {children}
    </section>
  );
}

function DarkField({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-slate-300">
        {label} {required && <span className="text-rose-400">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}

function DocumentUploadRow({
  label,
  checked,
  fileName,
  slotRecord,
  sharedLabel,
  onCheckedChange,
  onFileUpload,
}: {
  label: string;
  checked: boolean;
  fileName?: string;
  slotRecord?: PortalDocSlotRecord;
  sharedLabel?: string;
  onCheckedChange: (checked: boolean) => void;
  onFileUpload: (file: File) => void;
}) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [showHistory, setShowHistory] = React.useState(false);
  const currentVersion = slotRecord?.currentVersion ?? (fileName ? 1 : 0);
  const versions = slotRecord?.versions ?? [];

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <Checkbox checked={checked} onCheckedChange={(c) => onCheckedChange(Boolean(c))} />
            <span className="text-sm font-medium text-slate-200">{label}</span>
          </label>

          <div className="flex flex-wrap items-center gap-1.5 pl-6 text-[11px]">
            {currentVersion > 0 ? (
              <>
                <span className="inline-flex items-center rounded bg-cyan-500/15 px-1.5 py-0.5 font-semibold text-cyan-300">
                  v{currentVersion}
                </span>
                {slotRecord?.status === "verified" ? (
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-300">
                    <CheckCircle2 className="h-2.5 w-2.5" /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 font-semibold text-amber-300">
                    <Clock className="h-2.5 w-2.5" /> Under Review
                  </span>
                )}
              </>
            ) : (
              <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-1.5 py-0.5 text-slate-400">
                <Clock className="h-2.5 w-2.5" /> Not Submitted
              </span>
            )}
            {fileName && (
              <span className="text-slate-300 truncate max-w-[220px]" title={fileName}>
                {fileName}
              </span>
            )}
            {slotRecord?.size && <span className="text-slate-500">· {slotRecord.size}</span>}
            {slotRecord?.uploadDate && <span className="text-slate-500">· {slotRecord.uploadDate}</span>}
            {sharedLabel && (
              <span className="rounded border border-slate-700/80 bg-slate-900/70 px-1.5 py-0.5 text-[10px] text-slate-400">
                {sharedLabel}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 pl-6 sm:pl-0">
          {versions.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setShowHistory((s) => !s)}
              className="h-8 gap-1 px-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <History className="h-3.5 w-3.5" />
              {versions.length} {versions.length === 1 ? "Version" : "Versions"}
            </Button>
          )}
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFileUpload(f);
              e.target.value = "";
            }}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => inputRef.current?.click()}
            className="h-8 gap-1.5 border-cyan-500/40 bg-slate-900 text-xs text-cyan-200 hover:bg-cyan-500/15 hover:text-white"
          >
            {currentVersion > 0 ? (
              <>
                <RefreshCw className="h-3 w-3" /> Update Version (v{currentVersion + 1})
              </>
            ) : (
              <>
                <Upload className="h-3 w-3" /> Attach v1
              </>
            )}
          </Button>
        </div>
      </div>

      {showHistory && versions.length > 0 && (
        <div className="ml-6 space-y-1.5 rounded-lg border border-slate-800/90 bg-slate-900/50 p-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Version History
          </p>
          {versions.map((ver, idx) => (
            <div
              key={ver.id}
              className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 text-[10px] font-bold",
                    idx === 0 ? "bg-cyan-500/20 text-cyan-300" : "bg-slate-800 text-slate-400"
                  )}
                >
                  v{ver.version}
                </span>
                <span className="truncate max-w-[200px]">{ver.fileName}</span>
                <span className="text-slate-500">({ver.size})</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400">
                <span>{ver.uploadedFrom}</span>
                <span>·</span>
                <span>{ver.uploadDate}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SearchableMultiSelect({
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder,
  badgeClass,
}: {
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  searchPlaceholder: string;
  badgeClass: string;
}) {
  const [open, setOpen] = React.useState(false);

  const toggle = (item: string) => {
    if (value.includes(item)) {
      onChange(value.filter((v) => v !== item));
    } else {
      onChange([...value, item]);
    }
  };

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn(
              "h-10 w-full justify-between rounded-md border-slate-700/80 bg-slate-950/70 px-3 text-sm font-normal hover:bg-slate-900 hover:text-slate-100",
              value.length > 0 ? "text-slate-100" : "text-slate-500"
            )}
          >
            <span className="truncate">
              {value.length > 0 ? `${value.length} selected` : placeholder}
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 text-slate-400" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] border-slate-800 bg-slate-950 p-0 text-slate-100" align="start">
          <Command className="bg-slate-950 text-slate-100">
            <CommandInput placeholder={searchPlaceholder} className="text-slate-100 placeholder:text-slate-500" />
            <CommandList>
              <CommandEmpty className="py-4 text-center text-xs text-slate-400">No matching options found.</CommandEmpty>
              <CommandGroup>
                {options.map((opt) => {
                  const selected = value.includes(opt);
                  return (
                    <CommandItem
                      key={opt}
                      value={opt}
                      onSelect={() => toggle(opt)}
                      className="cursor-pointer text-slate-200 aria-selected:bg-slate-800 aria-selected:text-white"
                    >
                      <span
                        className={cn(
                          "mr-2 flex h-4 w-4 items-center justify-center rounded border",
                          selected ? badgeClass : "border-slate-700"
                        )}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                      <span>{opt}</span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((item) => (
            <Badge
              key={item}
              variant="outline"
              className={cn("gap-1 pr-1 text-[11px] font-medium", badgeClass)}
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => toggle(item)}
                aria-label={`Remove ${item}`}
                className="rounded-full p-0.5 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
