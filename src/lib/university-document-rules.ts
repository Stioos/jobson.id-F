import type { UploadedUniversityDoc, UniversityFormState, VerificationStatus } from "./university-registration";
import type { DocumentUiStatus, DynamicDocumentRequirement, RequirementLevel } from "./partner-document-rules";
import type { DeclarationChecklistItem } from "@/components/account/screens/shared/declarations-panel";

export type { DocumentUiStatus, DynamicDocumentRequirement, RequirementLevel };

export interface UniversityDocumentGroup {
  id: string;
  title: string;
  subtitle: string;
  items: DynamicDocumentRequirement[];
}

export function mapUniversityStatusToUi(
  rawStatus: VerificationStatus | undefined,
  applicable: boolean,
  hasUpload: boolean
): DocumentUiStatus {
  if (!applicable && hasUpload) return "Not Applicable";
  if (!hasUpload) return "Pending Upload";
  if (rawStatus === "Verified") return "Approved";
  if (rawStatus === "Rejected") return "Rejected";
  if (rawStatus === "Pending Verification" || rawStatus === "Pending") return "Under Review";
  return "Uploaded";
}

function getValidityMeta(dateStr: string): { note?: string; alert?: "expired" | "expiring" } {
  const trimmed = dateStr.trim();
  if (!trimmed) return {};
  const parsed = new Date(`${trimmed}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return {};
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((parsed.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return {
      note: `Declared validity expired on ${trimmed}. Please upload renewed proof if available.`,
      alert: "expired",
    };
  }
  if (diffDays <= 90) {
    return {
      note: `Expires within ${diffDays} day${diffDays === 1 ? "" : "s"} (${trimmed}). Renewal certificate recommended.`,
      alert: "expiring",
    };
  }
  return { note: `Valid until ${trimmed}` };
}

function makeReq(
  base: Omit<DynamicDocumentRequirement, "applicable"> & { applicable?: boolean }
): DynamicDocumentRequirement {
  return {
    applicable: true,
    ...base,
  };
}

/**
 * Dynamic rule engine for University Documents & Declarations.
 * Reads prior University portal steps (`basic`, `institution`, `accreditation`,
 * `academics`, `contacts`, `objectives`, `industry`) so only applicable requirements
 * appear, while preserving any previously uploaded files as "Not Applicable" if selections change.
 */
export function buildUniversityDocumentGroups(f: UniversityFormState): UniversityDocumentGroup[] {
  const itype = (f.institutionType || "").toUpperCase();
  const isUniversityEntity =
    ["CENTRAL_UNIVERSITY", "STATE_UNIVERSITY", "PRIVATE_UNIVERSITY", "DEEMED_UNIVERSITY", "UNIVERSITY", "DEEMED"].includes(itype) ||
    f.entityType === "University";
  const isAffiliatedEntity =
    [
      "AFFILIATED_COLLEGE",
      "GOVERNMENT_COLLEGE",
      "PRIVATE_COLLEGE",
      "ENGINEERING_COLLEGE",
      "POLYTECHNIC",
      "COLLEGE",
      "AUTONOMOUS_COLLEGE",
    ].includes(itype) || Boolean(f.affiliatingUniversity.trim());

  const hasNaac = f.accreditationBodies.includes("NAAC");
  const hasNba = f.accreditationBodies.includes("NBA");
  const hasUgc =
    f.accreditationBodies.includes("UGC") ||
    (Boolean(f.ugcRecognitionStatus.trim()) && f.ugcRecognitionStatus !== "Not Applicable") ||
    f.ugcProgrammes.length > 0;
  const hasAicte =
    f.accreditationBodies.includes("AICTE") ||
    ["ENGINEERING_COLLEGE", "POLYTECHNIC"].includes(itype) ||
    (Boolean(f.aicteApprovalStatus.trim()) && f.aicteApprovalStatus !== "Not Applicable") ||
    f.aicteProgrammes.length > 0;
  const hasIso =
    f.accreditationBodies.includes("ISO") ||
    f.otherAccreditations.some((a) => /iso/i.test(a.agencyName));
  const hasNirf =
    f.accreditationBodies.includes("NIRF") ||
    f.otherAccreditations.some((a) => /nirf/i.test(a.agencyName));

  const hasSignatory =
    f.contacts.SIGNATORY?.isAuthorizedSignatory === "YES" ||
    f.contacts.PRINCIPAL?.isAuthorizedSignatory === "YES" ||
    f.additionalContacts.some((c) => c.isAuthorizedSignatory === "YES");

  const instLabel = f.institutionName.trim() || "your institution";
  const readableInstType = f.institutionType
    ? f.institutionType
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (ch) => ch.toUpperCase())
    : f.entityType;
  const naacValidity = getValidityMeta(f.naacRenewalDate || f.accreditationValidTill);
  const aicteValidity = getValidityMeta(f.accreditationValidTill);

  // ── Group 1: Institutional & Legal Documents ──────────────────────────
  const institutionalItems: DynamicDocumentRequirement[] = [
    makeReq({
      id: "Institution registration certificate",
      name: "Institution registration certificate",
      description: "Government registration certificate, Trust/Society registration deed, or statutory incorporation record.",
      whyRequired: `Confirms legal establishment and registration of ${instLabel}.`,
      sourceSection: "Institution Details",
      relatedField: f.institutionRegNumber.trim()
        ? `Reg No: ${f.institutionRegNumber.trim()}${f.registrationAuthority ? ` (${f.registrationAuthority})` : ""}`
        : readableInstType || "Institution Entity Type",
      category: "Institutional Documents",
      requirementType: "Mandatory",
    }),
  ];

  if (isUniversityEntity || Boolean(f.institutionRegNumber.trim() || f.registrationAuthority.trim())) {
    institutionalItems.push(
      makeReq({
        id: "University Establishment / Registration Certificate",
        name: "University Establishment / Registration Certificate",
        description: "Formal establishment gazette notification or statutory university registration certificate.",
        whyRequired: isUniversityEntity
          ? `Required because ${instLabel} is classified as a university / deemed entity (${readableInstType || f.entityType}).`
          : `Requested to substantiate registration number ${f.institutionRegNumber.trim() || "entered"}.`,
        sourceSection: "Institution Details",
        relatedField: readableInstType || f.entityType || f.institutionRegNumber,
        category: "Institutional Documents",
        requirementType: isUniversityEntity ? "Mandatory" : "Conditional",
      })
    );
  }

  if (isUniversityEntity) {
    institutionalItems.push(
      makeReq({
        id: "University Act / Charter",
        name: "University Act / Charter",
        description: "Parliamentary Act, State Legislature Act, MoE notification, or University Charter.",
        whyRequired: `Mandatory for ${readableInstType || f.entityType || "University"} entities to verify statutory degree-awarding powers.`,
        sourceSection: "Institution Details",
        relatedField: `Institution Type: ${readableInstType || f.entityType}`,
        category: "Institutional Documents",
        requirementType: "Mandatory",
      })
    );
  }

  if (isAffiliatedEntity) {
    institutionalItems.push(
      makeReq({
        id: "Affiliation Certificate",
        name: "Affiliation Certificate",
        description: "Current affiliation order / letter issued by the parent affiliating university.",
        whyRequired: f.affiliatingUniversity.trim()
          ? `Verifies active affiliation with ${f.affiliatingUniversity.trim()}.`
          : `Mandatory for affiliated / constituent college categories (${f.institutionType || "College"}).`,
        sourceSection: "Institution Details",
        relatedField: f.affiliatingUniversity.trim() || f.institutionType || "Affiliation Status",
        category: "Institutional Documents",
        requirementType: "Mandatory",
      })
    );
  }

  if (f.autonomous || Boolean(f.autonomousStatus.trim() || f.stateGovtApproval.trim() || f.affiliationStatus.trim())) {
    institutionalItems.push(
      makeReq({
        id: "Institution proof (affiliation / approval letter)",
        name: "Autonomous / State Approval Letter",
        description: "UGC Autonomous status conferment or State Government NOC / Higher Education approval letter.",
        whyRequired: "Verifies autonomous or state government institutional governance status declared in Institution Details.",
        sourceSection: "Institution Details",
        relatedField: f.autonomousStatus.trim() || f.stateGovtApproval.trim() || (f.autonomous ? "Autonomous: Yes" : f.affiliationStatus),
        category: "Institutional Documents",
        requirementType: f.autonomous || f.autonomousStatus === "Autonomous" ? "Mandatory" : "Conditional",
      })
    );
  }

  if (Boolean(f.aisheCode.trim())) {
    institutionalItems.push(
      makeReq({
        id: "AISHE Institutional Profile",
        name: "AISHE Institutional Profile",
        description: "All India Survey on Higher Education (AISHE) Data Capture Format (DCF) certificate / profile.",
        whyRequired: `Substantiates declared AISHE code (${f.aisheCode.trim().toUpperCase()}).`,
        sourceSection: "Institution Details",
        relatedField: `AISHE Code: ${f.aisheCode.trim().toUpperCase()}`,
        category: "Institutional Documents",
        requirementType: "Conditional",
      })
    );
  }

  if (Boolean(f.ownershipType.trim() || f.fundingType.trim())) {
    institutionalItems.push(
      makeReq({
        id: "Tax & PAN details",
        name: "Institutional PAN / Tax Exemption Details",
        description: "Institutional PAN card and 12A/80G or GST certificate (if applicable to your ownership type).",
        whyRequired: `Supports institutional billing, grants, or MoU compliance for ${f.ownershipType || f.fundingType} ownership.`,
        sourceSection: "Institution Details",
        relatedField: [f.ownershipType, f.fundingType].filter(Boolean).join(" · "),
        category: "Institutional Documents",
        requirementType: "Optional",
      })
    );
  }

  institutionalItems.push(
    makeReq({
      id: "Institution Official Logo",
      name: "Institution Official Logo",
      description: "High-resolution institutional emblem or logo (PNG, JPG, WebP) displayed on your partner profile.",
      whyRequired: "Optional branding asset for your university profile.",
      sourceSection: "Institution Details",
      relatedField: f.institutionName.trim() || "Profile Branding",
      category: "Institutional Documents",
      requirementType: "Optional",
    })
  );

  // ── Group 2: Accreditation & Regulatory Documents ─────────────────────
  const accreditationItems: DynamicDocumentRequirement[] = [];

  if (hasNaac) {
    accreditationItems.push(
      makeReq({
        id: "NAAC Accreditation Letter",
        name: "NAAC Accreditation Letter",
        description: "Official NAAC Grade & CGPA Certificate / Institutional Accreditation Notification.",
        whyRequired: `NAAC selected in Accreditation${f.accreditationGrade ? ` (Grade: ${f.accreditationGrade})` : ""}.`,
        sourceSection: "Accreditation & Approvals",
        relatedField: [
          "NAAC",
          f.accreditationGrade ? `Grade ${f.accreditationGrade}` : "",
          f.naacCycle ? `Cycle ${f.naacCycle}` : "",
        ]
          .filter(Boolean)
          .join(" · "),
        category: "Accreditation & Regulatory Documents",
        requirementType: "Mandatory",
        validityNote: naacValidity.note,
        validityAlert: naacValidity.alert,
      })
    );
  }

  if (hasNaac && Boolean(f.naacCertificateNumber.trim())) {
    accreditationItems.push(
      makeReq({
        id: "Accreditation certificates (NAAC / NBA)",
        name: "Accreditation Grade Certificate Copy",
        description: "Detailed NAAC / NBA certificate bearing certificate number and peer-team cycle score.",
        whyRequired: `Entered NAAC certificate reference (${f.naacCertificateNumber.trim()}).`,
        sourceSection: "Accreditation & Approvals",
        relatedField: `Certificate No: ${f.naacCertificateNumber.trim()}`,
        category: "Accreditation & Regulatory Documents",
        requirementType: "Mandatory",
      })
    );
  }

  if (hasNba) {
    accreditationItems.push(
      makeReq({
        id: "NBA Programme Accreditation Letter",
        name: "NBA Programme Accreditation Letter",
        description: "Programme-wise NBA accreditation approval letters (upload per accredited programme).",
        whyRequired:
          f.nbaProgrammes.length > 0
            ? `NBA selected covering ${f.nbaProgrammes.length} accredited programme entry(ies).`
            : "NBA selected as an active accreditation body.",
        sourceSection: "Accreditation & Approvals",
        relatedField:
          f.nbaProgrammes.length > 0
            ? f.nbaProgrammes.map((p) => p.programmeName || p.degree).filter(Boolean).slice(0, 3).join(", ") || "NBA Programmes"
            : "NBA Accreditation",
        category: "Accreditation & Regulatory Documents",
        requirementType: "Mandatory",
        allowMultiple: "programme",
      })
    );
  }

  if (hasUgc) {
    accreditationItems.push(
      makeReq({
        id: "UGC Recognition Proof",
        name: "UGC Recognition Proof (2(f) / 12(B))",
        description: "UGC recognition order under Section 2(f) / 12(B) or UGC University list extract.",
        whyRequired: `Required to verify declared UGC recognition${f.ugcRecognitionStatus ? ` (${f.ugcRecognitionStatus})` : ""}.`,
        sourceSection: "Accreditation & Approvals",
        relatedField: [f.ugcRecognitionStatus, f.ugcRecognitionReference].filter(Boolean).join(" · ") || "UGC",
        category: "Accreditation & Regulatory Documents",
        requirementType: f.accreditationBodies.includes("UGC") ? "Mandatory" : "Conditional",
      })
    );
  }

  if (hasAicte) {
    accreditationItems.push(
      makeReq({
        id: "AICTE Extension of Approval (EOA)",
        name: "AICTE Extension of Approval (EOA)",
        description: "Current and prior academic-year AICTE Extension of Approval letters.",
        whyRequired: `Required for AICTE-approved programmes / technical institution (${f.aicteApprovalStatus || f.institutionType || "AICTE"}).`,
        sourceSection: "Accreditation & Approvals",
        relatedField: [f.aicteApprovalStatus, f.aicteApprovalNumber].filter(Boolean).join(" · ") || "AICTE Approval",
        category: "Accreditation & Regulatory Documents",
        requirementType: f.accreditationBodies.includes("AICTE") || ["ENGINEERING_COLLEGE", "POLYTECHNIC"].includes(itype) ? "Mandatory" : "Conditional",
        allowMultiple: "year",
        validityNote: aicteValidity.note,
        validityAlert: aicteValidity.alert,
      })
    );
  }

  if (hasNirf) {
    accreditationItems.push(
      makeReq({
        id: "NIRF Ranking Report",
        name: "NIRF Ranking Submission / Certificate",
        description: "Official NIRF ranking certificate or annual Data Capturing System (DCS) submission report.",
        whyRequired: "NIRF ranking / participation selected under Accreditations.",
        sourceSection: "Accreditation & Approvals",
        relatedField: "NIRF",
        category: "Accreditation & Regulatory Documents",
        requirementType: "Conditional",
      })
    );
  }

  if (hasIso) {
    accreditationItems.push(
      makeReq({
        id: "ISO Certificate",
        name: "ISO Quality Management Certificate",
        description: "Valid ISO 9001 / 21001 institutional certification copy.",
        whyRequired: "ISO certification included in institutional accreditation records.",
        sourceSection: "Accreditation & Approvals",
        relatedField: "ISO Accreditation",
        category: "Accreditation & Regulatory Documents",
        requirementType: "Conditional",
      })
    );
  }

  // ── Group 3: Academic, Placement & Collaboration Documents ────────────
  const academicItems: DynamicDocumentRequirement[] = [];

  const totalStudents =
    (Number(f.ugStudents) || 0) +
    (Number(f.pgStudents) || 0) +
    (Number(f.diplomaStudents) || 0) +
    (Number(f.phdStudents) || 0);

  if (
    f.hasPlacementCell ||
    Boolean(f.placementRate.trim() || f.placedStudents.trim() || f.topRecruitingCompanies.trim()) ||
    f.partnershipObjectives.some((o) => /placement|internship|career|campus/i.test(o))
  ) {
    academicItems.push(
      makeReq({
        id: "Placement Report",
        name: "Campus Placement & Career Outcomes Report",
        description: "Latest annual placement brochure, recruiter roster, and placed-student summary.",
        whyRequired: f.hasPlacementCell
          ? "Active Training & Placement Cell or placement outcomes declared in Academic & Performance."
          : "Relevant to your selected student placement / internship partnership objectives.",
        sourceSection: f.hasPlacementCell || f.placementRate ? "Academic & Performance" : "Partnership Objectives",
        relatedField: [
          f.placementRate ? `Placement Rate: ${f.placementRate}%` : "",
          f.placementSeasonYear ? `Season ${f.placementSeasonYear}` : "",
          f.hasPlacementCell ? "Placement Cell Active" : "",
        ]
          .filter(Boolean)
          .join(" · ") || "Placement Partnership",
        category: "Academic & Performance Documents",
        requirementType: "Conditional",
      })
    );
  }

  if (
    Number(f.facultyCount || 0) > 0 ||
    Number(f.permanentFaculty || 0) > 0 ||
    Number(f.phdQualifiedFaculty || 0) > 0 ||
    f.departmentEntries.length > 0
  ) {
    academicItems.push(
      makeReq({
        id: "Faculty Details",
        name: "Faculty Roster & Department Summary",
        description: "Department-wise sanctioned faculty strength, PhD qualification summary, or institutional prospectus.",
        whyRequired: "Substantiates declared department structure and faculty strength metrics.",
        sourceSection: "Academic & Performance",
        relatedField: [
          f.facultyCount ? `Total Faculty: ${f.facultyCount}` : "",
          f.departmentEntries.length > 0 ? `${f.departmentEntries.length} department(s)` : "",
        ]
          .filter(Boolean)
          .join(" · ") || "Faculty Metrics",
        category: "Academic & Performance Documents",
        requirementType: "Optional",
      })
    );
  }

  if (
    (f.researchFocusAreas?.length ?? 0) > 0 ||
    Number(f.researchPublicationsCount || 0) > 0 ||
    Number(f.patentsFiledCount || 0) > 0 ||
    /research/i.test(f.primaryIndustry) ||
    f.partnershipObjectives.some((o) => /research|project|innovation|rd/i.test(o))
  ) {
    academicItems.push(
      makeReq({
        id: "Research Reports",
        name: "Research Output & Innovation Summary",
        description: "Publication index summary, patent filings, or Centre of Excellence research brief.",
        whyRequired: "Requested because research metrics, R&D focus, or industry projects were selected.",
        sourceSection: (f.researchFocusAreas?.length ?? 0) > 0 || f.researchPublicationsCount ? "Academic & Performance" : "Industry & Objectives",
        relatedField: [
          f.researchPublicationsCount ? `Publications: ${f.researchPublicationsCount}` : "",
          f.patentsFiledCount ? `Patents: ${f.patentsFiledCount}` : "",
          f.primaryIndustry || "",
        ]
          .filter(Boolean)
          .join(" · ") || "Research & Innovation",
        category: "Academic & Performance Documents",
        requirementType: "Conditional",
      })
    );
  }

  if (totalStudents > 0 || f.courseEntries.length > 0 || f.offeredDegreeLevels.length > 1) {
    academicItems.push(
      makeReq({
        id: "Latest Annual Report",
        name: "Institution Academic Prospectus / Annual Report",
        description: "Official academic calendar, programme booklet, or latest IQAC / Annual Report.",
        whyRequired: "Provides programme verification across your declared degree levels and student cohorts.",
        sourceSection: "Academic & Performance",
        relatedField: [
          totalStudents > 0 ? `${totalStudents} enrolled students` : "",
          f.courseEntries.length > 0 ? `${f.courseEntries.length} programme(s)` : "",
          f.offeredDegreeLevels.join(", "),
        ]
          .filter(Boolean)
          .join(" · "),
        category: "Academic & Performance Documents",
        requirementType: "Optional",
      })
    );
  }

  if (Number(f.campuses || 0) > 1 || f.campusList.length > 0 || f.hasTrainingCell) {
    academicItems.push(
      makeReq({
        id: "Infrastructure Details",
        name: "Campus & Training Infrastructure Overview",
        description: "Campus facilities brief covering seminar halls, labs, and dedicated placement/training centre spaces.",
        whyRequired: "Supports multi-campus readiness or dedicated training cell capacity verification.",
        sourceSection: f.campusList.length > 0 || Number(f.campuses || 0) > 1 ? "Institution Details" : "Academic & Performance",
        relatedField: [
          f.campuses ? `Campuses: ${f.campuses}` : "",
          f.campusList.length > 0 ? `${f.campusList.length} campus entries` : "",
          f.hasTrainingCell ? "Dedicated Training Cell" : "",
        ]
          .filter(Boolean)
          .join(" · "),
        category: "Academic & Performance Documents",
        requirementType: "Optional",
      })
    );
  }

  if (Boolean(f.existingCollaborations.trim()) || Number(f.industryCollaborationsCount || 0) > 0) {
    academicItems.push(
      makeReq({
        id: "Existing MoUs / collaboration letters (if any)",
        name: "Existing Industry MoUs / Collaboration Letters",
        description: "Sample active industry or university MoU / partnership letter (confidential commercials may be redacted).",
        whyRequired: `Substantiates existing collaborations${f.industryCollaborationsCount ? ` (${f.industryCollaborationsCount} reported)` : ""}.`,
        sourceSection: "Academic & Performance",
        relatedField: f.existingCollaborations.trim() || `${f.industryCollaborationsCount} industry MoUs`,
        category: "Academic & Performance Documents",
        requirementType: "Conditional",
      })
    );
  }

  const filledUniSkills = Array.from(
    new Set([
      ...(f.industrySpecializations ?? []).filter((s) => s !== "Other"),
      ...(f.customIndustrySpecialization?.trim() ? [f.customIndustrySpecialization.trim()] : []),
    ])
  );
  if (filledUniSkills.length > 0 || Boolean(f.industryDomain.trim())) {
    academicItems.push(
      makeReq({
        id: "Domain & Skill Readiness Proof",
        name: "Domain, Specialization & Curriculum Skill Proof",
        description: "Course syllabus, lab capability sheet, or faculty specialization credential supporting your filled domain skills.",
        whyRequired: `Substantiates filled specializations (${filledUniSkills.slice(0, 4).join(", ") || f.industryDomain}).`,
        sourceSection: "Industry Hierarchy",
        relatedField:
          [f.industryDomain, ...filledUniSkills.slice(0, 4)].filter(Boolean).join(" · ") ||
          "Academic Domain & Skills",
        category: "Academic & Performance Documents",
        requirementType: filledUniSkills.length > 0 ? "Mandatory" : "Conditional",
      })
    );
  }

  // ── Group 4: Authorization & Signatory Documents ──────────────────────
  const signatoryName =
    f.contacts.SIGNATORY?.name?.trim() ||
    f.contacts.PRINCIPAL?.name?.trim() ||
    f.authorizedSignatoryName.trim() ||
    f.applicantName.trim() ||
    "Head of Institution / Registrar";

  const authorizationItems: DynamicDocumentRequirement[] = [
    makeReq({
      id: "Authorisation letter from Principal / Registrar",
      name: "Authorisation Letter from Principal / Registrar",
      description: "Signed institutional letterhead letter authorizing JOBSONN partnership onboarding and official point-of-contact.",
      whyRequired: `Confirms institutional mandate for ${f.applicantName.trim() || "applicant"} and nodal leadership (${signatoryName}).`,
      sourceSection: "Authorized Contacts",
      relatedField: `Nodal Officer / Principal: ${signatoryName}`,
      category: "Authorization Documents",
      requirementType: "Mandatory",
    }),
  ];

  if (hasSignatory) {
    authorizationItems.push(
      makeReq({
        id: "Authorization Letter",
        name: "Board / Management Signatory Authorization",
        description: "Governing body resolution or Registrar delegation letter empowering the MoU signatory.",
        whyRequired: "Required because an Authorized Signatory contact is marked YES for MoU execution.",
        sourceSection: "Authorized Contacts",
        relatedField: `Authorized Signatory: ${f.contacts.SIGNATORY?.name || f.contacts.PRINCIPAL?.name || "Confirmed"}`,
        category: "Authorization Documents",
        requirementType: "Mandatory",
      }),
      makeReq({
        id: "Authorized Signatory Proof",
        name: "Authorized Signatory Official ID Proof",
        description: "Institutional ID card or government-issued photo ID of the designated MoU signatory.",
        whyRequired: "Verifies signatory identity prior to digital partnership agreement issuance.",
        sourceSection: "Authorized Contacts",
        relatedField: f.contacts.SIGNATORY?.designation || "MoU Signatory",
        category: "Authorization Documents",
        requirementType: "Conditional",
      })
    );
  }

  authorizationItems.push(
    makeReq({
      id: "Other supporting documents",
      name: "Additional Supporting Institutional Documents",
      description: "Any extra statutory order, NIRF annexure, or governance memo you wish to attach.",
      whyRequired: "Optional upload slot for supplemental evidence referenced during verification.",
      sourceSection: "Institution / Objectives",
      relatedField: f.primaryIndustry ? `Industry Focus: ${f.primaryIndustry}` : "Optional Supplementary Proof",
      category: "Authorization Documents",
      requirementType: "Optional",
    })
  );

  const groups: UniversityDocumentGroup[] = [
    {
      id: "INSTITUTIONAL",
      title: "Institutional Documents",
      subtitle: "Legal registration, establishment charter, affiliation proof, and statutory entity records.",
      items: institutionalItems,
    },
    {
      id: "ACCREDITATION",
      title: "Accreditation & Regulatory Documents",
      subtitle: "Triggered directly from NAAC, NBA, UGC, AICTE, ISO, and NIRF selections.",
      items: accreditationItems,
    },
    {
      id: "ACADEMIC_PERFORMANCE",
      title: "Academic & Performance Documents",
      subtitle: "Conditional evidence tied to placement outcomes, research output, faculty, and collaborations.",
      items: academicItems,
    },
    {
      id: "AUTHORIZATION",
      title: "Authorization Documents",
      subtitle: "Institutional authorization letters and designated signatory verification.",
      items: authorizationItems,
    },
  ];

  // Preserve any previously uploaded documents whose categories are no longer active
  // (e.g. university entity changed to affiliated college, or NAAC was deselected).
  const activeIds = new Set(groups.flatMap((g) => g.items.map((item) => item.id)));
  const orphanedCategories = new Set<string>();
  for (const doc of f.uploadedDocuments) {
    if (!activeIds.has(doc.category)) {
      orphanedCategories.add(doc.category);
    }
  }

  if (orphanedCategories.size > 0) {
    groups.push({
      id: "ARCHIVED_NOT_APPLICABLE",
      title: "Previously Uploaded (No Longer Applicable)",
      subtitle: "Preserved automatically because earlier institution or accreditation selections changed. Not required for submission.",
      items: Array.from(orphanedCategories).map((categoryName) => ({
        id: categoryName,
        name: categoryName,
        description: "Preserved from an earlier upload before prior registration details were updated.",
        whyRequired: "No longer applicable under your current Institution / Accreditation selections.",
        sourceSection: "Previous Upload",
        relatedField: "Preserved safely — preview, download, or remove anytime",
        category: "Previously Uploaded (No Longer Applicable)",
        requirementType: "Optional",
        applicable: false,
      })),
    });
  }

  return groups;
}

/**
 * Helper to count verification summary stats for University Documents header.
 */
export function getUniversityDocumentStats(
  groups: UniversityDocumentGroup[],
  uploadedDocs: UploadedUniversityDoc[],
  checkedIds: string[]
) {
  const applicableItems = groups.flatMap((g) => g.items).filter((i) => i.applicable);
  const mandatoryItems = applicableItems.filter((i) => i.requirementType === "Mandatory");
  const mandatorySatisfied = mandatoryItems.filter(
    (item) =>
      checkedIds.includes(item.id) ||
      uploadedDocs.some((d) => d.category === item.id && d.verificationStatus !== "Rejected")
  ).length;
  const rejectedCount = uploadedDocs.filter((d) => d.verificationStatus === "Rejected").length;

  return {
    totalApplicable: applicableItems.length,
    mandatoryTotal: mandatoryItems.length,
    mandatorySatisfied,
    uploadedTotal: uploadedDocs.length,
    rejectedCount,
  };
}

export function getUniversityDeclarationItems(f: UniversityFormState): DeclarationChecklistItem[] {
  const inst = f.institutionName.trim() || "the applicant institution";
  const signatory =
    f.authorizedSignatoryName.trim() ||
    f.contacts.SIGNATORY?.name?.trim() ||
    f.contacts.PRINCIPAL?.name?.trim() ||
    f.applicantName.trim() ||
    "the authorized signatory";

  return [
    {
      id: "accuracy",
      text: `Information Accuracy: All institutional details, accreditation records, academic metrics, and contacts submitted for ${inst} are accurate and up to date.`,
    },
    {
      id: "authenticity",
      text: "Document Authenticity: All uploaded certificates, regulatory approvals, and authorization letters are genuine and unaltered copies of official records.",
    },
    {
      id: "authorization",
      text: `Institutional Authorization: ${signatory} is duly authorized by ${inst} to submit this onboarding application and supporting compliance documents.`,
    },
    {
      id: "verification",
      text: "Verification Consent: I consent to JOBSONN verifying institutional credentials, UGC/AICTE/NAAC/NBA identifiers, and official contacts with relevant authorities.",
    },
    {
      id: "terms",
      text: "Registration Terms & Code of Conduct: I accept JOBSONN's university partnership terms, data governance policy, and platform compliance guidelines.",
    },
  ];
}
