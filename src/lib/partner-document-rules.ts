import type { PartnerDocStatus, PartnerFormState, PartnerRegModel, UploadedPartnerDoc } from "./partner-registration";

export type RequirementLevel = "Mandatory" | "Conditional" | "Optional";

export type DocumentUiStatus =
  | "Pending Upload"
  | "Uploaded"
  | "Under Review"
  | "Approved"
  | "Rejected"
  | "Resubmission Required"
  | "Not Applicable";

export interface DynamicDocumentRequirement {
  id: string;
  name: string;
  description: string;
  whyRequired: string;
  sourceSection: string;
  relatedField: string;
  category: string;
  requirementType: RequirementLevel;
  applicable: boolean;
  validityNote?: string;
  validityAlert?: "expired" | "expiring";
  allowMultiple?: "programme" | "year";
}

export function mapPartnerStatusToUi(
  rawStatus: PartnerDocStatus | undefined,
  applicable: boolean,
  hasUpload: boolean
): DocumentUiStatus {
  if (!applicable && hasUpload) return "Not Applicable";
  if (!hasUpload) return "Pending Upload";
  if (rawStatus === "Verified") return "Approved";
  if (rawStatus === "Rejected") return "Rejected";
  if (rawStatus === "Pending Verification") return "Under Review";
  return "Uploaded";
}

const MODEL_LABELS: Record<PartnerRegModel, string> = {
  CENTRE: "Training Centre",
  SERVICE: "Service Partner",
  TECHNOLOGY: "Technology Partner",
  AI: "AI Solutions Partner",
  RECRUITMENT: "Recruitment Partner",
};

/**
 * Rule-based frontend document mapper for Partner Registration.
 * Reads all prior Partner sections (`basic`, `profile`, `financial`, `territory`,
 * `experience`, `specific`, `industry`) and returns relevant document requirements,
 * plus preserves any previously uploaded files that became non-applicable as "Not Applicable".
 */
export function buildPartnerDocumentRequirements(f: PartnerFormState): DynamicDocumentRequirement[] {
  const specs: DynamicDocumentRequirement[] = [];
  const modelLabel = MODEL_LABELS[f.model];
  const businessDisplay = f.businessName.trim() || "your organisation";
  const businessTypeDisplay =
    f.businessType === "Other" && f.customBusinessType.trim()
      ? f.customBusinessType.trim()
      : f.businessType || "business entity";

  // 1. Core Entity & KYC Documents (Basic Information + Financial)
  specs.push({
    id: "Business registration proof",
    name: "Business registration proof",
    description: "Certificate of Incorporation, Partnership Deed, Shop & Establishment, or Registration Certificate.",
    whyRequired: `Confirms legal registration and active status of ${businessDisplay} (${businessTypeDisplay}).`,
    sourceSection: "Basic Information",
    relatedField: f.businessType ? `${f.businessName || "Entity"} · ${businessTypeDisplay}` : "Business Name & Business Type",
    category: "Entity & KYC Documents",
    requirementType: "Mandatory",
    applicable: true,
  });

  specs.push({
    id: "PAN card",
    name: "PAN card",
    description: "Organisation or Proprietor Permanent Account Number (PAN) card copy.",
    whyRequired: f.panNumber.trim()
      ? `Required to verify declared PAN (${f.panNumber.trim().toUpperCase()}) for tax and partner payouts.`
      : "Required statutory tax identifier for partner agreements and commercial settlements.",
    sourceSection: "Basic Information",
    relatedField: f.panNumber.trim() ? `PAN: ${f.panNumber.trim().toUpperCase()}` : "Company PAN / Incorporation ID",
    category: "Entity & KYC Documents",
    requirementType: "Mandatory",
    applicable: true,
  });

  specs.push({
    id: "Aadhaar of proprietors / partners",
    name: "Aadhaar / Authorised Signatory Photo ID",
    description: "Government-issued identity proof of the primary applicant, proprietor, or managing partner.",
    whyRequired: `Verifies identity of ${f.applicantName.trim() || "the applicant"} as authorized representative.`,
    sourceSection: "Basic Information",
    relatedField: f.applicantName.trim() || "Applicant Full Name",
    category: "Entity & KYC Documents",
    requirementType: "Mandatory",
    applicable: true,
  });

  const hasGst = Boolean(f.gstRegistered || f.gstin.trim());
  specs.push({
    id: "GST certificate",
    name: "GST certificate",
    description: "Valid GST Registration Certificate (Form GST REG-06).",
    whyRequired: f.gstin.trim()
      ? `Validates your declared GSTIN (${f.gstin.trim().toUpperCase()}) for B2B tax invoicing.`
      : "Required because you indicated GST registration for B2B invoicing.",
    sourceSection: "Basic Information & Financial Capability",
    relatedField: f.gstin.trim() ? `GSTIN: ${f.gstin.trim().toUpperCase()}` : "GST Registered",
    category: "Entity & KYC Documents",
    requirementType: hasGst ? "Mandatory" : "Optional",
    applicable: hasGst || f.documents.includes("GST certificate"),
  });

  // 2. Track-Specific Documents (only for selected Partnership Track)
  if (f.model === "CENTRE") {
    specs.push({
      id: "Lease deed or ownership proof",
      name: "Lease deed or ownership proof",
      description: `Property ownership title, registered lease agreement, or rent agreement for ${f.centreName.trim() || "the training centre"}.`,
      whyRequired: `Confirms legal occupancy (${f.centreOwnership || "Leased"}) at ${f.centreAddress.trim() || f.preferredCity || "your proposed campus"}.`,
      sourceSection: "Centre / Model Details",
      relatedField: `${f.centreName.trim() || "Centre"} · Ownership: ${f.centreOwnership || "Leased"}`,
      category: `${modelLabel} Verification`,
      requirementType: "Mandatory",
      applicable: true,
    });

    specs.push({
      id: "Photos of premises",
      name: "Photos of premises & classroom facility",
      description: "Clear photographs of building exterior, reception, classrooms, and computer/practical labs.",
      whyRequired: `Substantiates declared ${f.centreArea ? `${f.centreArea} sq ft` : "facility"} space, ${f.centreClassrooms || "0"} classrooms and ${f.centreLabs || "0"} labs prior to inspection.`,
      sourceSection: "Centre / Model Details",
      relatedField: [f.centreArea && `${f.centreArea} sq ft`, f.centreSeats && `${f.centreSeats} seats`, f.centreReadiness].filter(Boolean).join(" · ") || "Centre Infrastructure",
      category: `${modelLabel} Verification`,
      requirementType: "Mandatory",
      applicable: true,
    });

    const hasTrainerSignals = Boolean(f.technicalTeam || f.counsellingTeam || f.educationBusiness || f.experienceAreas.includes("Training"));
    if (hasTrainerSignals) {
      specs.push({
        id: "Trainer & Faculty Qualification Records",
        name: "Trainer & Faculty Qualification Records",
        description: "Summary profiles, CVs, or certification proofs of lead trainers and academic counsellors.",
        whyRequired: "Requested because your profile indicates an active training/counselling delivery team.",
        sourceSection: "Business Profile & Experience",
        relatedField: [f.technicalTeam && "Technical Team", f.counsellingTeam && "Counselling Team", f.educationBusiness && "Education Business"].filter(Boolean).join(", "),
        category: `${modelLabel} Verification`,
        requirementType: "Conditional",
        applicable: true,
      });
    }
  } else if (f.model === "SERVICE") {
    specs.push({
      id: "Client contracts or SLA templates sample",
      name: "Client contracts or SLA templates sample",
      description: "Sample master service agreement, redacted client SOW, or SLA framework.",
      whyRequired: `Evidences delivery capability for selected service lines (${f.targetMarket || "consulting / managed services"}).`,
      sourceSection: "Centre / Model Details (Service)",
      relatedField: [f.targetMarket, f.serviceDeliveryModel, f.serviceSlaWindow].filter(Boolean).join(" · ") || "Service Categories",
      category: `${modelLabel} Verification`,
      requirementType: "Mandatory",
      applicable: true,
    });
    if (f.yearsInBusiness || f.notableClients.trim() || f.technicalTeam) {
      specs.push({
        id: "Service Delivery Case Studies / Certifications",
        name: "Service Delivery Case Studies / Project Completion Proof",
        description: "Client project completion certificates, SLA performance reports, or team certifications.",
        whyRequired: "Supports your declared client experience and technical delivery team strength.",
        sourceSection: "Business Profile & Experience",
        relatedField: f.serviceClientCoverage || f.yearsInBusiness || "Technical Delivery",
        category: `${modelLabel} Verification`,
        requirementType: "Conditional",
        applicable: true,
      });
    }
  } else if (f.model === "TECHNOLOGY") {
    specs.push({
      id: "OEM partner certificates",
      name: "OEM partner certificates",
      description: "Active partnership tier letters or authorization certificates from listed OEM vendors.",
      whyRequired: `Verifies active OEM ecosystem alignment (${f.targetMarket || "cloud / enterprise vendors"}) and tier (${f.techPartnerTier || "Authorised"}).`,
      sourceSection: "Centre / Model Details (Technology)",
      relatedField: [f.targetMarket, f.techPartnerTier, f.certifiedEngineersCount && `${f.certifiedEngineersCount} certified engineers`].filter(Boolean).join(" · ") || "OEM Partnerships",
      category: `${modelLabel} Verification`,
      requirementType: "Mandatory",
      applicable: true,
    });
    if (f.techCloudInfra.length > 0 || f.experienceAreas.length > 0) {
      specs.push({
        id: "Technology Stack & Cloud Capability Profile",
        name: "Technology Stack & Cloud Capability Documentation",
        description: "Architectural datasheets, cloud competency credentials, or product integration brief.",
        whyRequired: `Validates declared expertise across ${[...f.techCloudInfra, ...f.experienceAreas].slice(0, 4).join(", ")}.`,
        sourceSection: "Centre / Model Details (Technology)",
        relatedField: [...f.techCloudInfra, ...f.experienceAreas].join(", "),
        category: `${modelLabel} Verification`,
        requirementType: f.techCloudInfra.length > 0 ? "Mandatory" : "Conditional",
        applicable: true,
      });
    }
  } else if (f.model === "AI") {
    specs.push({
      id: "Solution portfolio or POC writeups",
      name: "AI Solution Portfolio / POC Documentation",
      description: "Architecture writeups, production case studies, or live demo documentation.",
      whyRequired: `Demonstrates capability across your selected AI areas (${f.targetMarket || "AI solutions"}) and readiness signals.`,
      sourceSection: "Centre / Model Details (AI)",
      relatedField: [f.targetMarket, f.aiDeploymentPreference].filter(Boolean).join(" · ") || "AI Focus Areas",
      category: `${modelLabel} Verification`,
      requirementType: "Mandatory",
      applicable: true,
    });
    if (f.aiComplianceStandards.length > 0) {
      specs.push({
        id: "AI Data Security & Compliance Certificates",
        name: "AI Data Security & Compliance Certificates",
        description: `Attestation certificates covering ${f.aiComplianceStandards.join(", ")}.`,
        whyRequired: `Requested because you selected compliance standards: ${f.aiComplianceStandards.join(", ")}.`,
        sourceSection: "Centre / Model Details (AI)",
        relatedField: f.aiComplianceStandards.join(", "),
        category: `${modelLabel} Verification`,
        requirementType: "Mandatory",
        applicable: true,
      });
    }
  } else if (f.model === "RECRUITMENT") {
    specs.push({
      id: "Client mandates or placement agreements sample",
      name: "Client mandates or placement agreements sample",
      description: "Redacted recruitment empanelment letter, SLA mandate, or staffing agreement.",
      whyRequired: `Verifies hiring footprint across ${f.hiringDomains.slice(0, 3).join(", ") || "declared domains"} (${f.annualPlacements || "placement volume"}).`,
      sourceSection: "Centre / Model Details (Recruitment)",
      relatedField: [f.recruiterTeamSize && `${f.recruiterTeamSize} recruiters`, f.annualPlacements && `${f.annualPlacements}/yr`].filter(Boolean).join(" · ") || "Hiring Network",
      category: `${modelLabel} Verification`,
      requirementType: "Mandatory",
      applicable: true,
    });
    if (f.notableClients.trim() || f.rpoCapability || f.placementBackground) {
      specs.push({
        id: "Placement Track Record & Employer Reference",
        name: "Placement Track Record & Employer References",
        description: "Historical placement ledger summary or client appreciation letters.",
        whyRequired: "Substantiates declared placement background, RPO pods, or marquee client relationships.",
        sourceSection: "Experience & Hiring Capability",
        relatedField: f.employerNetworkSize || (f.rpoCapability ? "RPO Capability" : "Placement Record"),
        category: `${modelLabel} Verification`,
        requirementType: "Conditional",
        applicable: true,
      });
    }
  }

  // 3. Conditional & Skill-Driven Mandatory Triggers
  const filledSkills = Array.from(
    new Set([
      ...f.specializations.filter((s) => s !== "Other"),
      ...(f.customSpecialization.trim() ? [f.customSpecialization.trim()] : []),
      ...f.associatedTechnologies.filter((t) => t !== "Other"),
      ...(f.customAssociatedTechnology.trim() ? [f.customAssociatedTechnology.trim()] : []),
      ...f.experienceAreas,
    ])
  );
  const hasMandatorySkills =
    f.specializations.length > 0 ||
    Boolean(f.customSpecialization.trim()) ||
    f.associatedTechnologies.length > 0;

  if (filledSkills.length > 0 || f.industryDomain.trim()) {
    specs.push({
      id: "Domain & Skill Qualification Proof",
      name: "Domain, Specialization & Skill Credentials",
      description: "Team certifications, skill portfolio, or project completion proofs matching your filled domain skills.",
      whyRequired: `Substantiates filled skills (${filledSkills.slice(0, 4).join(", ") || f.industryDomain}).`,
      sourceSection: "Industry Hierarchy & Experience",
      relatedField: filledSkills.slice(0, 5).join(", ") || f.industryDomain,
      category: "Skill, Domain & Background Credentials",
      requirementType: hasMandatorySkills ? "Mandatory" : "Conditional",
      applicable: true,
    });
  }

  if (f.previousFranchiseChoice === "YES" || f.operatedFranchiseBefore) {
    specs.push({
      id: "Previous Franchise / Partner Association Proof",
      name: "Previous Franchise / Partner Association Proof",
      description: "Agreement letter, NOC, or performance testimonial from prior partner network.",
      whyRequired: `Requested because you reported prior franchise/partner experience (${f.previousBrandReference || "declared brand"}).`,
      sourceSection: "Experience",
      relatedField: [f.previousBrandReference, f.previousFranchiseYears].filter(Boolean).join(" · ") || "Previous Franchise: Yes",
      category: "Skill, Domain & Background Credentials",
      requirementType: "Mandatory",
      applicable: true,
    });
  }

  if (f.govtSkillingExperience || f.experienceAreas.includes("Government / NSDC / CSR Skilling")) {
    specs.push({
      id: "Government / NSDC / CSR Empanelment Proof",
      name: "Government / NSDC / CSR Empanelment Letter",
      description: "Sanction order, NSDC affiliation certificate, or CSR training partner empanelment letter.",
      whyRequired: "Requested because you selected Government / NSDC / CSR skilling experience.",
      sourceSection: "Business Profile & Experience",
      relatedField: "Government / CSR Projects",
      category: "Skill, Domain & Background Credentials",
      requirementType: "Mandatory",
      applicable: true,
    });
  }

  // 4. Optional Commercial & Profile Documents
  specs.push({
    id: "Cancelled Cheque / Bank NEFT Mandate",
    name: "Cancelled Cheque / Bank NEFT Mandate",
    description: "Printed cancelled cheque or bank verification letter for payout settlements.",
    whyRequired: `Facilitates settlement setup for ${f.commercialModel || "your commercial model"}.`,
    sourceSection: "Financial Capability",
    relatedField: f.commercialModel || "Commercial Settlements",
    category: "Optional Supporting & Commercial Documents",
    requirementType: "Optional",
    applicable: true,
  });

  specs.push({
    id: "Company Profile / Capability Deck",
    name: "Company Profile / Capability Deck",
    description: "Executive brochure detailing offerings, team structure, and domain capabilities.",
    whyRequired: f.primaryIndustry
      ? `Provides context on your ${f.primaryIndustry} (${f.industryDomain || "practice"}) positioning.`
      : "Optional overview deck to accelerate partner tier evaluation.",
    sourceSection: "Industry Hierarchy & Business Profile",
    relatedField: [f.primaryIndustry, f.industryDomain].filter(Boolean).join(" · ") || "Company Overview",
    category: "Optional Supporting & Commercial Documents",
    requirementType: "Optional",
    applicable: true,
  });

  specs.push({
    id: "MSME / Udyam Certificate (if applicable)",
    name: "MSME / Udyam Registration Certificate",
    description: "Udyam Registration Certificate if registered as an MSME entity.",
    whyRequired: "Optional vendor onboarding record for eligible MSME partners.",
    sourceSection: "Basic Information",
    relatedField: businessTypeDisplay,
    category: "Optional Supporting & Commercial Documents",
    requirementType: "Optional",
    applicable: true,
  });

  specs.push({
    id: "Signed Partner NDA / Commercial Term Sheet",
    name: "Signed Partner NDA / Commercial Term Sheet",
    description: "Countersigned non-disclosure agreement or commercial term sheet.",
    whyRequired: "Optional pre-signed agreement if shared by your JOBSONN partnerships contact.",
    sourceSection: "Financial Capability",
    relatedField: f.commercialModel || "Partner Onboarding",
    category: "Optional Supporting & Commercial Documents",
    requirementType: "Optional",
    applicable: true,
  });

  // 5. Preserve previously uploaded documents that are no longer applicable (never silently delete!)
  const knownIds = new Set(specs.map((s) => s.id));
  const preservedLegacy: DynamicDocumentRequirement[] = [];
  for (const [docKey, uploadMeta] of Object.entries(f.uploadedDocs)) {
    if (!knownIds.has(docKey) && uploadMeta) {
      preservedLegacy.push({
        id: docKey,
        name: docKey,
        description: `Previously uploaded file (${uploadMeta.fileName}).`,
        whyRequired: "Retained automatically after changing your partnership track or earlier selections; no longer required under current selections.",
        sourceSection: "Previous Selection",
        relatedField: `Changed track / selections (now ${modelLabel})`,
        category: "Previously Uploaded (No Longer Applicable)",
        requirementType: "Optional",
        applicable: false,
      });
    }
  }

  return [...specs, ...preservedLegacy];
}

export function getPartnerDeclarationItems(f: PartnerFormState): { id: string; text: string }[] {
  const modelLabel = MODEL_LABELS[f.model];
  const entityName = f.businessName.trim() || "my organisation";
  return [
    {
      id: "accuracy",
      text: `I confirm that all applicant, financial, territory, and ${modelLabel} details submitted for ${entityName} are true and accurate.`,
    },
    {
      id: "authenticity",
      text: "I confirm that every supporting document uploaded is genuine, current, and free from alteration.",
    },
    {
      id: "authority",
      text: `I am duly authorized on behalf of ${entityName} to submit this JOBSONN partnership application.`,
    },
    {
      id: "verification",
      text: "I consent to JOBSONN verifying the submitted entity, tax, and track-specific credentials.",
    },
    {
      id: "terms",
      text: "I accept JOBSONN's Partner Registration Terms, Code of Conduct, and Brand Usage Guidelines.",
    },
  ];
}

export function getPartnerUploadErrorSummary(
  reqs: DynamicDocumentRequirement[],
  uploadedDocs: Record<string, UploadedPartnerDoc>,
  documentsReady: string[]
): string[] {
  const errs: string[] = [];
  for (const req of reqs) {
    if (!req.applicable || req.requirementType !== "Mandatory") continue;
    const hasUpload = Boolean(uploadedDocs[req.id]);
    const markedReady = documentsReady.includes(req.id);
    if (!hasUpload && !markedReady) {
      errs.push(`${req.name} is mandatory for ${req.category}.`);
    }
  }
  return errs;
}
