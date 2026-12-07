export const COMPLIANCE_DOCS_STORAGE_KEY = "webuos_compliance_documents";
export const COMPLIANCE_DB_NAME = "webuos_compliance_db";
export const COMPLIANCE_STORE_NAME = "documents_data";
export const PORTAL_DOC_VERSIONS_STORAGE_KEY = "jobsonn_portal_doc_versions_v1";
export const DOCS_UPDATED_EVENT = "webuos_documents_updated";
export const PORTAL_DOC_VERSIONS_UPDATED_EVENT = "jobsonn_doc_versions_updated";

export type CompliancePortalSource =
  | "Recruiter Portal"
  | "Training & Admin Portal"
  | "Partner Application"
  | "Legal docs & Verify";

export type PortalDocSlotKey =
  | "gst-certificate"
  | "business-registration"
  | "premises-proof"
  | "pan-bank"
  | "premises-insurance";

export interface DocVersionEntry {
  id: string;
  version: number;
  fileName: string;
  size: string;
  uploadDate: string;
  status: "verified" | "review";
  uploadedFrom: CompliancePortalSource;
}

export interface ComplianceDocItem {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadDate: string;
  status: "verified" | "review" | "missing";
  expiry?: string;
  fileData?: string;
  fileUrl?: string;
  certNumber?: string;
  isNew?: boolean;
  version?: number;
  versions?: DocVersionEntry[];
  slotKey?: PortalDocSlotKey;
  sourcePortals?: CompliancePortalSource[];
}

export interface PortalDocSlotRecord {
  slotKey: PortalDocSlotKey;
  currentVersion: number;
  fileName: string;
  size: string;
  uploadDate: string;
  status: "verified" | "review";
  complianceDocId: string;
  lastUpdatedFrom: CompliancePortalSource;
  versions: DocVersionEntry[];
}

export type PortalDocSlotsMap = Partial<Record<PortalDocSlotKey, PortalDocSlotRecord>>;

export interface SlotSpec {
  slotKey: PortalDocSlotKey;
  defaultDocId?: string;
  docType: string;
  label: string;
  sharedAcrossPortals: boolean;
  draftNameField: "gstDocName" | "registrationDocName" | "premisesDocName" | "insuranceDocName";
  draftCheckField: "hasGstCertificate" | "hasBusinessRegistration" | "hasPremisesProof" | "hasInsurance";
  targetDraftKeys: string[];
}

const RECRUITMENT_DRAFT_KEY = "jobsonn_partner_app_recruitment_v3";
const TRAINING_CENTRE_DRAFT_KEY = "jobsonn_partner_app_training_centre_v3";
const GENERAL_PARTNER_DRAFT_KEY = "jobsonn_partner_application_draft_v3";

export const SLOT_SPECS: Record<PortalDocSlotKey, SlotSpec> = {
  "gst-certificate": {
    slotKey: "gst-certificate",
    defaultDocId: "doc-3",
    docType: "GST Certificate",
    label: "GST Registration Certificate",
    sharedAcrossPortals: true,
    draftNameField: "gstDocName",
    draftCheckField: "hasGstCertificate",
    targetDraftKeys: [RECRUITMENT_DRAFT_KEY, TRAINING_CENTRE_DRAFT_KEY, GENERAL_PARTNER_DRAFT_KEY],
  },
  "business-registration": {
    slotKey: "business-registration",
    docType: "Business Registration Certificate",
    label: "Business Registration Certificate",
    sharedAcrossPortals: true,
    draftNameField: "registrationDocName",
    draftCheckField: "hasBusinessRegistration",
    targetDraftKeys: [RECRUITMENT_DRAFT_KEY, TRAINING_CENTRE_DRAFT_KEY, GENERAL_PARTNER_DRAFT_KEY],
  },
  "premises-proof": {
    slotKey: "premises-proof",
    docType: "Premises Ownership / Lease Proof",
    label: "Training Centre Lease / Ownership Proof & Floor Plan",
    sharedAcrossPortals: false,
    draftNameField: "premisesDocName",
    draftCheckField: "hasPremisesProof",
    targetDraftKeys: [TRAINING_CENTRE_DRAFT_KEY, GENERAL_PARTNER_DRAFT_KEY],
  },
  "pan-bank": {
    slotKey: "pan-bank",
    defaultDocId: "doc-4",
    docType: "PAN Card",
    label: "PAN Card & Cancelled Cheque / Bank Proof",
    sharedAcrossPortals: false,
    draftNameField: "insuranceDocName",
    draftCheckField: "hasInsurance",
    targetDraftKeys: [RECRUITMENT_DRAFT_KEY],
  },
  "premises-insurance": {
    slotKey: "premises-insurance",
    docType: "Centre Premises Insurance",
    label: "Public Liability / Centre Premises Insurance",
    sharedAcrossPortals: false,
    draftNameField: "insuranceDocName",
    draftCheckField: "hasInsurance",
    targetDraftKeys: [TRAINING_CENTRE_DRAFT_KEY, GENERAL_PARTNER_DRAFT_KEY],
  },
};

export const DEFAULT_COMPLIANCE_DOCS: ComplianceDocItem[] = [
  {
    id: "doc-1",
    name: "MSME_Udyam_Registration_Certificate.pdf",
    type: "MSME / UDYAM",
    size: "1.4 MB",
    uploadDate: "12-Jan-2025",
    status: "verified",
    expiry: "Lifetime",
    certNumber: "UDYAM-DL-01-0084920",
    version: 1,
    versions: [
      {
        id: "doc-1-v1",
        version: 1,
        fileName: "MSME_Udyam_Registration_Certificate.pdf",
        size: "1.4 MB",
        uploadDate: "12-Jan-2025",
        status: "verified",
        uploadedFrom: "Legal docs & Verify",
      },
    ],
  },
  {
    id: "doc-2",
    name: "IEC_Import_Export_Code_Licence.pdf",
    type: "IEC License",
    size: "820 KB",
    uploadDate: "15-Jan-2025",
    status: "verified",
    expiry: "Lifetime",
    certNumber: "0524918230",
    version: 1,
    versions: [
      {
        id: "doc-2-v1",
        version: 1,
        fileName: "IEC_Import_Export_Code_Licence.pdf",
        size: "820 KB",
        uploadDate: "15-Jan-2025",
        status: "verified",
        uploadedFrom: "Legal docs & Verify",
      },
    ],
  },
  {
    id: "doc-3",
    name: "GST_Registration_Certificate_Reg06.pdf",
    type: "GST Certificate",
    size: "2.1 MB",
    uploadDate: "18-Jan-2025",
    status: "verified",
    expiry: "Active",
    certNumber: "07AABCW1924L1Z5",
    slotKey: "gst-certificate",
    version: 1,
    versions: [
      {
        id: "doc-3-v1",
        version: 1,
        fileName: "GST_Registration_Certificate_Reg06.pdf",
        size: "2.1 MB",
        uploadDate: "18-Jan-2025",
        status: "verified",
        uploadedFrom: "Legal docs & Verify",
      },
    ],
  },
  {
    id: "doc-4",
    name: "Company_PAN_Card_JOBSONN.pdf",
    type: "PAN Card",
    size: "650 KB",
    uploadDate: "20-Jan-2025",
    status: "verified",
    expiry: "Valid",
    certNumber: "AABCW1924L",
    slotKey: "pan-bank",
    version: 1,
    versions: [
      {
        id: "doc-4-v1",
        version: 1,
        fileName: "Company_PAN_Card_JOBSONN.pdf",
        size: "650 KB",
        uploadDate: "20-Jan-2025",
        status: "verified",
        uploadedFrom: "Legal docs & Verify",
      },
    ],
  },
  {
    id: "doc-5",
    name: "ISO_9001_2015_Quality_Audit.pdf",
    type: "ISO Certification",
    size: "3.5 MB",
    uploadDate: "Yesterday",
    status: "review",
    expiry: "Under Review",
    certNumber: "ISO-9001-QMS-8841",
    version: 1,
    versions: [
      {
        id: "doc-5-v1",
        version: 1,
        fileName: "ISO_9001_2015_Quality_Audit.pdf",
        size: "3.5 MB",
        uploadDate: "Yesterday",
        status: "review",
        uploadedFrom: "Legal docs & Verify",
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// Browser IndexedDB helpers for full file binary persistence
// ─────────────────────────────────────────────────────────────
function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      return reject(new Error("IndexedDB not available"));
    }
    const request = window.indexedDB.open(COMPLIANCE_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(COMPLIANCE_STORE_NAME)) {
        db.createObjectStore(COMPLIANCE_STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveComplianceFileToDB(id: string, fileData: string): Promise<void> {
  try {
    const db = await getDB();
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction(COMPLIANCE_STORE_NAME, "readwrite");
      const store = tx.objectStore(COMPLIANCE_STORE_NAME);
      const req = store.put({ id, fileData });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn("IndexedDB save error:", err);
  }
}

export async function getComplianceFileFromDB(id: string): Promise<string | null> {
  try {
    const db = await getDB();
    return new Promise<string | null>((resolve) => {
      const tx = db.transaction(COMPLIANCE_STORE_NAME, "readonly");
      const store = tx.objectStore(COMPLIANCE_STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result ? req.result.fileData : null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function deleteComplianceFileFromDB(id: string): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction(COMPLIANCE_STORE_NAME, "readwrite");
    tx.objectStore(COMPLIANCE_STORE_NAME).delete(id);
  } catch {
    // ignore cleanup failures
  }
}

export function formatComplianceFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatVersionTimestamp(date: Date = new Date()): string {
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function inferComplianceDocType(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.includes("gst")) return "GST Certificate";
  if (lower.includes("pan")) return "PAN Card";
  if (lower.includes("msme") || lower.includes("udyam")) return "MSME / UDYAM";
  if (lower.includes("iec") || lower.includes("export") || lower.includes("import")) return "IEC License";
  if (lower.includes("iso")) return "ISO Certification";
  if (lower.includes("incorporation") || lower.includes("cin") || lower.includes("llp")) {
    return "Business Registration Certificate";
  }
  if (lower.includes("lease") || lower.includes("premises") || lower.includes("floor")) {
    return "Premises Ownership / Lease Proof";
  }
  if (lower.includes("insurance")) return "Centre Premises Insurance";
  if (lower.includes("tax")) return "Tax Document";
  if (lower.includes("license") || lower.includes("licence")) return "Business License";
  if (lower.endsWith(".pdf")) return "PDF Document";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png")) return "Image Document";
  if (lower.endsWith(".doc") || lower.endsWith(".docx")) return "Word Document";
  return "Compliance Document";
}

export function inferSlotKeyFromComplianceDoc(doc: {
  id?: string;
  name?: string;
  type?: string;
  slotKey?: PortalDocSlotKey;
}): PortalDocSlotKey | undefined {
  if (doc.slotKey && doc.slotKey in SLOT_SPECS) return doc.slotKey;
  if (doc.id === "doc-3") return "gst-certificate";
  if (doc.id === "doc-4") return "pan-bank";
  const hay = `${doc.type ?? ""} ${doc.name ?? ""}`.toLowerCase();
  if (hay.includes("gst")) return "gst-certificate";
  if (hay.includes("pan") || hay.includes("cheque") || hay.includes("bank")) return "pan-bank";
  if (
    hay.includes("business registration") ||
    hay.includes("incorporation") ||
    hay.includes("llp") ||
    hay.includes("staffing entity") ||
    hay.includes("trust") ||
    hay.includes("society")
  ) {
    return "business-registration";
  }
  if (hay.includes("premises") || hay.includes("lease") || hay.includes("floor")) return "premises-proof";
  if (hay.includes("insurance") || hay.includes("liability")) return "premises-insurance";
  return undefined;
}

function normalizeDocVersions(doc: ComplianceDocItem): ComplianceDocItem {
  const version = Math.max(1, Number(doc.version) || (doc.versions?.length ?? 1));
  const versions =
    Array.isArray(doc.versions) && doc.versions.length > 0
      ? doc.versions
      : [
          {
            id: `${doc.id}-v${version}`,
            version,
            fileName: doc.name,
            size: doc.size,
            uploadDate: doc.uploadDate,
            status: (doc.status === "verified" ? "verified" : "review") as "verified" | "review",
            uploadedFrom: (doc.sourcePortals?.[0] ?? "Legal docs & Verify") as CompliancePortalSource,
          },
        ];
  return {
    ...doc,
    slotKey: inferSlotKeyFromComplianceDoc(doc),
    version,
    versions,
  };
}

export function getStoredComplianceDocuments(): ComplianceDocItem[] {
  if (typeof window === "undefined") return DEFAULT_COMPLIANCE_DOCS;
  try {
    const raw = window.localStorage.getItem(COMPLIANCE_DOCS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((d) => normalizeDocVersions(d as ComplianceDocItem));
      }
    }
    window.localStorage.setItem(COMPLIANCE_DOCS_STORAGE_KEY, JSON.stringify(DEFAULT_COMPLIANCE_DOCS));
  } catch {
    // ignore storage failures
  }
  return DEFAULT_COMPLIANCE_DOCS.map((d) => normalizeDocVersions(d));
}

export function saveStoredComplianceDocuments(docs: ComplianceDocItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const metadataOnly = docs.map((d) => ({
      id: d.id,
      name: d.name,
      type: d.type,
      size: d.size,
      uploadDate: d.uploadDate,
      status: d.status,
      expiry: d.expiry,
      certNumber: d.certNumber,
      version: d.version ?? 1,
      versions: d.versions,
      slotKey: d.slotKey,
      sourcePortals: d.sourcePortals,
    }));
    window.localStorage.setItem(COMPLIANCE_DOCS_STORAGE_KEY, JSON.stringify(metadataOnly));
    window.dispatchEvent(new Event(DOCS_UPDATED_EVENT));
  } catch (e) {
    console.error("Failed to save documents to localStorage:", e);
  }
}

export function getPortalDocSlots(): PortalDocSlotsMap {
  if (typeof window === "undefined") return {};
  let storedSlots: PortalDocSlotsMap = {};
  try {
    const raw = window.localStorage.getItem(PORTAL_DOC_VERSIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        storedSlots = parsed as PortalDocSlotsMap;
      }
    }
  } catch {
    storedSlots = {};
  }

  // Also hydrate any user-uploaded or version-updated documents stored in
  // `webuos_compliance_documents` so updates made from Legal docs & Verify sync back.
  const merged: PortalDocSlotsMap = { ...storedSlots };
  const docs = getStoredComplianceDocuments();
  for (const doc of docs) {
    const isExplicitlyUpdated =
      (doc.version ?? 1) > 1 || Boolean(doc.isNew) || (doc.sourcePortals?.length ?? 0) > 0;
    if (!isExplicitlyUpdated) continue;
    const slotKey = inferSlotKeyFromComplianceDoc(doc);
    if (!slotKey) continue;
    const normalized = normalizeDocVersions(doc);
    const docVersion = normalized.version ?? 1;
    const existing = merged[slotKey];
    if (!existing || docVersion > existing.currentVersion) {
      merged[slotKey] = {
        slotKey,
        currentVersion: docVersion,
        fileName: normalized.name,
        size: normalized.size,
        uploadDate: normalized.uploadDate,
        status: normalized.status === "verified" ? "verified" : "review",
        complianceDocId: normalized.id,
        lastUpdatedFrom: normalized.sourcePortals?.[0] ?? "Legal docs & Verify",
        versions: normalized.versions ?? [],
      };
    }
  }

  return merged;
}

function savePortalDocSlots(slots: PortalDocSlotsMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PORTAL_DOC_VERSIONS_STORAGE_KEY, JSON.stringify(slots));
    window.dispatchEvent(new Event(PORTAL_DOC_VERSIONS_UPDATED_EVENT));
  } catch {
    // ignore storage failures
  }
}

function syncDraftFilesForSlot(slotKey: PortalDocSlotKey, fileName: string): void {
  if (typeof window === "undefined") return;
  const spec = SLOT_SPECS[slotKey];
  if (!spec) return;
  for (const draftKey of spec.targetDraftKeys) {
    try {
      const raw = window.localStorage.getItem(draftKey);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      parsed[spec.draftNameField] = fileName;
      parsed[spec.draftCheckField] = true;
      parsed._savedAt = new Date().toISOString();
      window.localStorage.setItem(draftKey, JSON.stringify(parsed));
    } catch {
      // ignore invalid draft json
    }
  }
}

function persistFileBinaryAsync(complianceDocId: string, file: File): void {
  if (typeof FileReader === "undefined") return;
  const reader = new FileReader();
  reader.onload = async () => {
    const dataUrl = typeof reader.result === "string" ? reader.result : "";
    if (dataUrl) {
      await saveComplianceFileToDB(complianceDocId, dataUrl);
      window.dispatchEvent(new Event(DOCS_UPDATED_EVENT));
    }
  };
  reader.readAsDataURL(file);
}

/**
 * Uploads or bumps the version of a compliance document slot from any portal
 * (Recruiter Portal, Training & Admin Portal, Partner Application, or Legal docs & Verify).
 * Updates shared portal slots, Legal docs & Verify (`webuos_compliance_documents`),
 * IndexedDB binary preview storage, and partner form drafts atomically.
 */
export function uploadPortalDocumentVersion(params: {
  slotKey: PortalDocSlotKey;
  file: File;
  uploadedFrom: CompliancePortalSource;
}): {
  slotRecord: PortalDocSlotRecord;
  complianceDoc: ComplianceDocItem;
  nextVersion: number;
} {
  const { slotKey, file, uploadedFrom } = params;
  const spec = SLOT_SPECS[slotKey];
  const size = formatComplianceFileSize(file.size);
  const uploadDate = formatVersionTimestamp();

  const slots = getPortalDocSlots();
  const existingSlot = slots[slotKey];
  const docs = getStoredComplianceDocuments();

  const matchingDocIdx = docs.findIndex(
    (d) =>
      d.slotKey === slotKey ||
      (spec.defaultDocId && d.id === spec.defaultDocId) ||
      inferSlotKeyFromComplianceDoc(d) === slotKey
  );

  const existingDoc = matchingDocIdx >= 0 ? normalizeDocVersions(docs[matchingDocIdx]) : null;
  const baseVersion = Math.max(
    existingSlot?.currentVersion ?? 0,
    existingDoc?.version ?? 0
  );
  const nextVersion = baseVersion + 1;
  const complianceDocId =
    existingDoc?.id ??
    existingSlot?.complianceDocId ??
    spec.defaultDocId ??
    `doc-${slotKey}-${Date.now()}`;

  const versionEntry: DocVersionEntry = {
    id: `${complianceDocId}-v${nextVersion}-${Date.now()}`,
    version: nextVersion,
    fileName: file.name,
    size,
    uploadDate,
    status: "review",
    uploadedFrom,
  };

  const mergedHistory = [
    versionEntry,
    ...(existingSlot?.versions ?? existingDoc?.versions ?? []),
  ].slice(0, 15);

  const sourcePortals = Array.from(
    new Set<CompliancePortalSource>([
      uploadedFrom,
      ...(existingDoc?.sourcePortals ?? []),
      ...(spec.sharedAcrossPortals ? (["Recruiter Portal", "Training & Admin Portal"] as CompliancePortalSource[]) : []),
    ])
  );

  const updatedDoc: ComplianceDocItem = {
    id: complianceDocId,
    name: file.name,
    type: existingDoc?.type || spec.docType,
    size,
    uploadDate,
    status: "review",
    expiry: `Under Review (v${nextVersion})`,
    certNumber: existingDoc?.certNumber || `DOC-${Math.floor(100000 + Math.random() * 900000)}`,
    isNew: true,
    version: nextVersion,
    versions: mergedHistory,
    slotKey,
    sourcePortals,
  };

  const nextDocs =
    matchingDocIdx >= 0
      ? docs.map((d, idx) => (idx === matchingDocIdx ? updatedDoc : d))
      : [updatedDoc, ...docs];

  const slotRecord: PortalDocSlotRecord = {
    slotKey,
    currentVersion: nextVersion,
    fileName: file.name,
    size,
    uploadDate,
    status: "review",
    complianceDocId,
    lastUpdatedFrom: uploadedFrom,
    versions: mergedHistory,
  };

  saveStoredComplianceDocuments(nextDocs);
  savePortalDocSlots({ ...slots, [slotKey]: slotRecord });
  syncDraftFilesForSlot(slotKey, file.name);
  persistFileBinaryAsync(complianceDocId, file);

  return { slotRecord, complianceDoc: updatedDoc, nextVersion };
}

/**
 * Updates the version of any existing Compliance Document from `Legal docs & Verify`.
 * If the document corresponds to a portal registration slot, automatically syncs
 * the new version and filename across Recruiter Portal and Training & Admin Portal.
 */
export function updateComplianceDocVersion(params: {
  docId: string;
  file: File;
  uploadedFrom?: CompliancePortalSource;
}): {
  updatedDocs: ComplianceDocItem[];
  updatedDoc: ComplianceDocItem;
  syncedSlot?: PortalDocSlotKey;
  nextVersion: number;
} {
  const { docId, file, uploadedFrom = "Legal docs & Verify" } = params;
  const docs = getStoredComplianceDocuments();
  const targetIdx = docs.findIndex((d) => d.id === docId);
  const existing = targetIdx >= 0 ? normalizeDocVersions(docs[targetIdx]) : null;
  const slotKey = existing ? inferSlotKeyFromComplianceDoc(existing) : undefined;

  if (slotKey) {
    const res = uploadPortalDocumentVersion({ slotKey, file, uploadedFrom });
    return {
      updatedDocs: getStoredComplianceDocuments(),
      updatedDoc: res.complianceDoc,
      syncedSlot: slotKey,
      nextVersion: res.nextVersion,
    };
  }

  const size = formatComplianceFileSize(file.size);
  const uploadDate = formatVersionTimestamp();
  const nextVersion = (existing?.version ?? 1) + 1;
  const entry: DocVersionEntry = {
    id: `${docId}-v${nextVersion}-${Date.now()}`,
    version: nextVersion,
    fileName: file.name,
    size,
    uploadDate,
    status: "review",
    uploadedFrom,
  };
  const updatedDoc: ComplianceDocItem = {
    ...(existing ?? {
      id: docId,
      name: file.name,
      type: inferComplianceDocType(file.name),
      size,
      uploadDate,
      status: "review",
      certNumber: `DOC-${Math.floor(100000 + Math.random() * 900000)}`,
    }),
    name: file.name,
    size,
    uploadDate,
    status: "review",
    expiry: `Under Review (v${nextVersion})`,
    isNew: true,
    version: nextVersion,
    versions: [entry, ...(existing?.versions ?? [])].slice(0, 15),
    sourcePortals: Array.from(new Set<CompliancePortalSource>([uploadedFrom, ...(existing?.sourcePortals ?? [])])),
  };

  const updatedDocs =
    targetIdx >= 0 ? docs.map((d, i) => (i === targetIdx ? updatedDoc : d)) : [updatedDoc, ...docs];
  saveStoredComplianceDocuments(updatedDocs);
  persistFileBinaryAsync(docId, file);
  return { updatedDocs, updatedDoc, nextVersion };
}

/**
 * Matches a government registration item name (from `Registrations & Licences`)
 * to any tracked compliance document or portal slot version.
 */
export function findLinkedDocForRegistration(
  regName: string,
  docs: ComplianceDocItem[],
  portalSlots: PortalDocSlotsMap
): { version: number; fileName: string; status: "verified" | "review" | "missing" } | null {
  const lower = regName.toLowerCase();

  if (lower.includes("gst")) {
    const slot = portalSlots["gst-certificate"];
    if (slot) return { version: slot.currentVersion, fileName: slot.fileName, status: slot.status };
    const doc = docs.find((d) => d.slotKey === "gst-certificate" || d.type.toLowerCase().includes("gst"));
    return doc ? { version: doc.version ?? 1, fileName: doc.name, status: doc.status } : null;
  }

  if (lower.includes("pan")) {
    const slot = portalSlots["pan-bank"];
    if (slot) return { version: slot.currentVersion, fileName: slot.fileName, status: slot.status };
    const doc = docs.find((d) => d.slotKey === "pan-bank" || d.type.toLowerCase().includes("pan"));
    return doc ? { version: doc.version ?? 1, fileName: doc.name, status: doc.status } : null;
  }

  if (lower.includes("udyam") || lower.includes("msme")) {
    const doc = docs.find((d) => d.type.toLowerCase().includes("msme") || d.type.toLowerCase().includes("udyam"));
    return doc ? { version: doc.version ?? 1, fileName: doc.name, status: doc.status } : null;
  }

  if (lower.includes("iec") || lower.includes("import export")) {
    const doc = docs.find((d) => d.type.toLowerCase().includes("iec"));
    return doc ? { version: doc.version ?? 1, fileName: doc.name, status: doc.status } : null;
  }

  if (
    lower.includes("certificate of incorporation") ||
    lower.includes("partnership firm") ||
    lower.includes("sole proprietorship") ||
    lower.includes("section 8") ||
    lower.includes("shops and establishments")
  ) {
    const slot = portalSlots["business-registration"];
    if (slot) return { version: slot.currentVersion, fileName: slot.fileName, status: slot.status };
    const doc = docs.find((d) => d.slotKey === "business-registration");
    return doc ? { version: doc.version ?? 1, fileName: doc.name, status: doc.status } : null;
  }

  return null;
}
