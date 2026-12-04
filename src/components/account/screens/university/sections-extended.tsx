"use client";

import { useRef, useState } from "react";
import {
  Award, Bot, Briefcase, Building2, CalendarDays, Check, Code2, Compass, FileText,
  GraduationCap, Handshake, Layers, Lightbulb, Pencil, Plus, Presentation, Rocket,
  Sparkles, Target, Trash2, TrendingUp, Upload, Users, Wrench, X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  regInputCls,
  RegistrationChip,
  RegistrationField,
  RegistrationGroupLabel,
} from "../registration-shared";
import { SearchableCombobox } from "../education/searchable-combobox";
import { getUniversityDownstreamSuggestions } from "@/lib/university-industry-options";
import {
  CONTACT_DESIGNATION_OPTIONS,
  CONTACT_RESPONSIBILITY_OPTIONS,
  CORE_CONTACT_BLOCKS,
  deleteUniversityFileBinary,
  OPTIONAL_CONTACT_ROLES,
  saveUniversityFileBinary,
  validateUploadedDocFile,
  type ContactEntry,
  type ContactRole,
  type ContactVerificationStatus,
  type ExtraContactEntry,
  type ObjectiveDetails,
  type UniversityFormState,
} from "@/lib/university-registration";

type FieldErrorFn = (field: string) => string | null;
type SetFieldFn = <K extends keyof UniversityFormState>(key: K, value: UniversityFormState[K]) => void;

type SharedContactShape = {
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
};

function AuthorizationLetterUpload({
  fileName,
  fileSize,
  maxSizeMb,
  onUpload,
  onRemove,
}: {
  fileName?: string;
  fileSize?: number;
  maxSizeMb: 2 | 5 | 10;
  onUpload: (file: File) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  return (
    <div className="space-y-1.5 md:col-span-2 lg:col-span-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-violet-500/40 bg-violet-500/[0.04] px-3.5 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-foreground dark:text-slate-200">
            Authorization Letter Upload
          </p>
          {fileName ? (
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-emerald-700 dark:text-emerald-300">
              <FileText className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate font-medium">{fileName}</span>
              {typeof fileSize === "number" && fileSize > 0 && (
                <span className="shrink-0 text-muted-foreground">
                  ({Math.max(1, Math.round(fileSize / 1024))} KB)
                </span>
              )}
            </p>
          ) : (
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              PDF, JPG, or PNG authorization letter from institution head (max {maxSizeMb} MB).
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUpload(file);
              e.target.value = "";
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            className="h-8 gap-1.5 rounded-lg border-violet-500/40 text-xs text-violet-700 hover:bg-violet-500/10 dark:text-violet-300 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            {fileName ? "Replace Letter" : "Upload Letter"}
          </Button>
          {fileName && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="h-8 gap-1 px-2 text-xs text-rose-600 hover:bg-rose-500/10 cursor-pointer"
              aria-label="Remove authorization letter"
            >
              <X className="h-3.5 w-3.5" /> Remove
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function ContactFieldsEditor({
  contact,
  errorPrefix,
  showError,
  requiredEssential,
  requiredPhoneOverride,
  idPrefix,
  maxDocSizeMb,
  onPatch,
  onSelectPriority,
  onUploadAuthLetter,
  onRemoveAuthLetter,
}: {
  contact: SharedContactShape;
  errorPrefix: string;
  showError: FieldErrorFn;
  requiredEssential?: boolean;
  requiredPhoneOverride?: boolean;
  idPrefix?: string;
  maxDocSizeMb: 2 | 5 | 10;
  onPatch: (patch: Partial<SharedContactShape>) => void;
  onSelectPriority: (priority: "Primary" | "Secondary") => void;
  onUploadAuthLetter: (file: File) => void;
  onRemoveAuthLetter: () => void;
}) {
  const designationOptions: string[] = [
    ...CONTACT_DESIGNATION_OPTIONS,
    ...(contact.designation &&
    !CONTACT_DESIGNATION_OPTIONS.includes(contact.designation as (typeof CONTACT_DESIGNATION_OPTIONS)[number])
      ? [contact.designation]
      : []),
  ];
  const responsibilityOptions: string[] = [
    ...CONTACT_RESPONSIBILITY_OPTIONS,
    ...(contact.responsibility &&
    !CONTACT_RESPONSIBILITY_OPTIONS.includes(contact.responsibility as (typeof CONTACT_RESPONSIBILITY_OPTIONS)[number])
      ? [contact.responsibility]
      : []),
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <RegistrationField
        label="Full Name"
        required={requiredEssential}
        error={showError(`${errorPrefix}-name`)}
        htmlFor={idPrefix ? `${idPrefix}-name` : undefined}
      >
        <Input
          id={idPrefix ? `${idPrefix}-name` : undefined}
          className={regInputCls}
          placeholder="e.g. Dr. Anitha Raghavan"
          value={contact.name}
          onChange={(e) => onPatch({ name: e.target.value })}
        />
      </RegistrationField>

      <RegistrationField
        label="Designation"
        required={requiredEssential}
        error={showError(`${errorPrefix}-designation`)}
        htmlFor={idPrefix ? `${idPrefix}-desig` : undefined}
      >
        <Select
          value={contact.designation || ""}
          onValueChange={(v) =>
            onPatch({
              designation: v,
              ...(v !== "Other" ? { customDesignation: "" } : {}),
            })
          }
        >
          <SelectTrigger id={idPrefix ? `${idPrefix}-desig` : undefined} className={cn(regInputCls, "w-full")}>
            <SelectValue placeholder="Select role / designation" />
          </SelectTrigger>
          <SelectContent>
            {designationOptions.map((opt) => (
              <SelectItem key={opt} value={opt}>
                {opt}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </RegistrationField>

      {contact.designation === "Other" && (
        <RegistrationField
          label="Custom Designation"
          required
          error={showError(`${errorPrefix}-customDesignation`)}
          htmlFor={idPrefix ? `${idPrefix}-custom-desig` : undefined}
        >
          <Input
            id={idPrefix ? `${idPrefix}-custom-desig` : undefined}
            className={regInputCls}
            placeholder="Enter custom designation"
            value={contact.customDesignation || ""}
            onChange={(e) => onPatch({ customDesignation: e.target.value })}
          />
        </RegistrationField>
      )}

      <RegistrationField label="Department (Optional)">
        <Input
          className={regInputCls}
          placeholder="e.g. Computer Science / T&P"
          value={contact.department || ""}
          onChange={(e) => onPatch({ department: e.target.value })}
        />
      </RegistrationField>

      <RegistrationField
        label="Official Email"
        required={requiredEssential}
        error={showError(`${errorPrefix}-email`)}
        htmlFor={idPrefix ? `${idPrefix}-email` : undefined}
      >
        <Input
          id={idPrefix ? `${idPrefix}-email` : undefined}
          type="email"
          className={regInputCls}
          placeholder="name@institution.edu"
          value={contact.email}
          onChange={(e) => onPatch({ email: e.target.value })}
        />
      </RegistrationField>

      <RegistrationField
        label="Mobile Number"
        required={requiredEssential || requiredPhoneOverride}
        error={showError(`${errorPrefix}-phone`)}
        htmlFor={idPrefix ? `${idPrefix}-phone` : undefined}
      >
        <Input
          id={idPrefix ? `${idPrefix}-phone` : undefined}
          type="tel"
          className={regInputCls}
          placeholder="+91 98765 43210"
          value={contact.phone}
          onChange={(e) => onPatch({ phone: e.target.value })}
        />
      </RegistrationField>

      <RegistrationField label="Alternate Contact (Optional)">
        <Input
          type="tel"
          className={regInputCls}
          placeholder="Landline or alternate mobile"
          value={contact.alternateContact || ""}
          onChange={(e) => onPatch({ alternateContact: e.target.value })}
        />
      </RegistrationField>

      <RegistrationField
        label="Primary / Secondary Contact"
        required={requiredEssential}
        error={showError(`${errorPrefix}-contactPriority`)}
      >
        <Select
          value={contact.contactPriority || "Secondary"}
          onValueChange={(v) => onSelectPriority(v as "Primary" | "Secondary")}
        >
          <SelectTrigger className={cn(regInputCls, "w-full")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Primary">Primary Contact (Nodal Officer)</SelectItem>
            <SelectItem value="Secondary">Secondary Contact</SelectItem>
          </SelectContent>
        </Select>
      </RegistrationField>

      <RegistrationField
        label="Contact Responsibility"
        required={requiredEssential}
        error={showError(`${errorPrefix}-responsibility`)}
      >
        <Select
          value={contact.responsibility || ""}
          onValueChange={(v) => onPatch({ responsibility: v })}
        >
          <SelectTrigger className={cn(regInputCls, "w-full")}>
            <SelectValue placeholder="Select responsibility" />
          </SelectTrigger>
          <SelectContent>
            {responsibilityOptions.map((r) => (
              <SelectItem key={r} value={r}>
                {r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </RegistrationField>

      <RegistrationField label="Preferred Communication Method">
        <Select
          value={contact.preferredCommunicationMethod || "Email"}
          onValueChange={(v) =>
            onPatch({ preferredCommunicationMethod: v as "Email" | "Phone" | "WhatsApp" | "SMS" })
          }
        >
          <SelectTrigger className={cn(regInputCls, "w-full")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["Email", "Phone", "WhatsApp", "SMS"].map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </RegistrationField>

      <RegistrationField label="Authorized Signatory">
        <Select
          value={contact.isAuthorizedSignatory || "NO"}
          onValueChange={(v) => onPatch({ isAuthorizedSignatory: v as "YES" | "NO" })}
        >
          <SelectTrigger className={cn(regInputCls, "w-full")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="YES">Yes — Authorized Signatory</SelectItem>
            <SelectItem value="NO">No</SelectItem>
          </SelectContent>
        </Select>
      </RegistrationField>

      {contact.isAuthorizedSignatory === "YES" && (
        <AuthorizationLetterUpload
          fileName={contact.authorizationLetterFileName}
          fileSize={contact.authorizationLetterFileSize}
          maxSizeMb={maxDocSizeMb}
          onUpload={onUploadAuthLetter}
          onRemove={onRemoveAuthLetter}
        />
      )}
    </div>
  );
}

// ============================================================
// 5. AUTHORIZED CONTACTS (Primary + Roles + Multi-Contact + Nodal Officer + Signatory Proof)
// ============================================================
export function UniversityContactsSection({
  form,
  setField,
  setContact,
  showError,
}: {
  form: UniversityFormState;
  setField: SetFieldFn;
  setContact: (role: ContactRole, field: keyof ContactEntry, value: string) => void;
  showError: FieldErrorFn;
}) {
  const [activeRole, setActiveRole] = useState<ContactRole>("PRINCIPAL");
  const [editingExtraIds, setEditingExtraIds] = useState<Record<string, boolean>>({});
  const [pendingRemove, setPendingRemove] = useState<
    | { kind: "extra"; id: string; label: string }
    | { kind: "optional"; role: ContactRole; label: string }
    | null
  >(null);

  const ALL_ROLE_OPTIONS: { role: ContactRole; label: string }[] = [
    ...CORE_CONTACT_BLOCKS.map((b) => ({ role: b.role as ContactRole, label: b.label })),
    ...OPTIONAL_CONTACT_ROLES,
  ];

  // Keep any core block with saved details visible as an active pill so existing data is always accessible
  const activeRoleList: ContactRole[] = Array.from(
    new Set<ContactRole>([
      "PRINCIPAL",
      ...(["PLACEMENT_OFFICER", "TP_HEAD", "SIGNATORY"] as const).filter((r) => {
        const c = form.contacts[r];
        return Boolean(
          c.name.trim() ||
            c.email.trim() ||
            c.phone.trim() ||
            form.primaryNodalOfficerKey === r ||
            activeRole === r
        );
      }),
      ...form.enabledOptionalContactRoles,
    ])
  );

  const resolvedActiveRole: ContactRole = activeRoleList.includes(activeRole)
    ? activeRole
    : "PRINCIPAL";

  const assignPrimaryNodalOfficer = (targetKey: string) => {
    setField("primaryNodalOfficerKey", targetKey);
    const updatedContacts: UniversityFormState["contacts"] = { ...form.contacts };
    for (const k of Object.keys(updatedContacts) as ContactRole[]) {
      const entry = updatedContacts[k];
      if (!entry) continue;
      updatedContacts[k] = {
        ...entry,
        contactPriority: k === targetKey ? "Primary" : "Secondary",
      };
    }
    setField("contacts", updatedContacts);
    setField(
      "additionalContacts",
      form.additionalContacts.map((ac) => ({
        ...ac,
        contactPriority: targetKey === `EXTRA:${ac.id}` ? "Primary" : "Secondary",
      }))
    );
  };

  const handlePriorityChange = (targetKey: string, nextPriority: "Primary" | "Secondary") => {
    if (nextPriority === "Primary") {
      assignPrimaryNodalOfficer(targetKey);
      return;
    }
    if (form.primaryNodalOfficerKey === targetKey) {
      toast.info("Only one Primary Nodal Officer is allowed and at least one contact must remain Primary. Select another contact as Primary to switch.");
      return;
    }
    if (targetKey.startsWith("EXTRA:")) {
      const extraId = targetKey.slice(6);
      updateExtraContact(extraId, { contactPriority: "Secondary" });
    } else {
      setContact(targetKey as ContactRole, "contactPriority", "Secondary");
    }
  };

  const patchRoleContact = (role: ContactRole, patch: Partial<SharedContactShape>) => {
    const base: ContactEntry = form.contacts[role] ?? {
      name: "",
      designation: "",
      customDesignation: "",
      department: "",
      email: "",
      phone: "",
      alternateContact: "",
      contactPriority: "Secondary",
      responsibility: CONTACT_RESPONSIBILITY_OPTIONS[0],
      isAuthorizedSignatory: "NO",
      preferredCommunicationMethod: "Email",
      verificationStatus: "Pending",
    };
    setField("contacts", {
      ...form.contacts,
      [role]: { ...base, ...patch },
    });
  };

  const handleSelectRoleFromDropdown = (role: ContactRole) => {
    const isCore = CORE_CONTACT_BLOCKS.some((b) => b.role === role);
    if (!isCore && !form.enabledOptionalContactRoles.includes(role)) {
      const metaLabel = OPTIONAL_CONTACT_ROLES.find((r) => r.role === role)?.label || "Other";
      setField("enabledOptionalContactRoles", [...form.enabledOptionalContactRoles, role]);
      if (!form.contacts[role]) {
        setField("contacts", {
          ...form.contacts,
          [role]: {
            name: "",
            designation: CONTACT_DESIGNATION_OPTIONS.includes(
              metaLabel as (typeof CONTACT_DESIGNATION_OPTIONS)[number]
            )
              ? metaLabel
              : "Other",
            customDesignation: CONTACT_DESIGNATION_OPTIONS.includes(
              metaLabel as (typeof CONTACT_DESIGNATION_OPTIONS)[number]
            )
              ? ""
              : metaLabel,
            department: "",
            email: "",
            phone: "",
            alternateContact: "",
            contactPriority: "Secondary",
            responsibility: CONTACT_RESPONSIBILITY_OPTIONS[0],
            isAuthorizedSignatory: role === "SIGNATORY" ? "YES" : "NO",
            preferredCommunicationMethod: "Email",
            verificationStatus: "Pending",
          },
        });
      }
    }
    setActiveRole(role);
  };

  const requestRemoveRole = (role: ContactRole) => {
    const meta = ALL_ROLE_OPTIONS.find((r) => r.role === role);
    const c = form.contacts[role];
    setPendingRemove({
      kind: "optional",
      role,
      label: c?.name?.trim() ? `${c.name} (${meta?.label || role})` : meta?.label || role,
    });
  };

  const updateExtraContact = (id: string, patch: Partial<ExtraContactEntry>) => {
    setField(
      "additionalContacts",
      form.additionalContacts.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  const handleUploadAuthLetter = (targetKey: string, file: File) => {
    const err = validateUploadedDocFile(
      { name: file.name, size: file.size, type: file.type },
      { maxSizeMb: form.maxDocSizeMb }
    );
    if (err) {
      toast.error(err);
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || "");
      const fileId = `auth-letter-${targetKey}-${Date.now()}`;
      await saveUniversityFileBinary(fileId, dataUrl);
      const patch = {
        authorizationLetterFileId: fileId,
        authorizationLetterFileName: file.name,
        authorizationLetterFileSize: file.size,
      };
      if (targetKey.startsWith("EXTRA:")) {
        const prev = form.additionalContacts.find((c) => c.id === targetKey.slice(6));
        if (prev?.authorizationLetterFileId) {
          await deleteUniversityFileBinary(prev.authorizationLetterFileId);
        }
        updateExtraContact(targetKey.slice(6), patch);
      } else {
        const prev = form.contacts[targetKey as ContactRole];
        if (prev?.authorizationLetterFileId) {
          await deleteUniversityFileBinary(prev.authorizationLetterFileId);
        }
        patchRoleContact(targetKey as ContactRole, patch);
      }
      toast.success(`Authorization letter "${file.name}" attached.`);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAuthLetter = async (targetKey: string, existingFileId?: string) => {
    if (existingFileId) {
      await deleteUniversityFileBinary(existingFileId);
    }
    const patch = {
      authorizationLetterFileId: undefined,
      authorizationLetterFileName: undefined,
      authorizationLetterFileSize: undefined,
    };
    if (targetKey.startsWith("EXTRA:")) {
      updateExtraContact(targetKey.slice(6), patch);
    } else {
      patchRoleContact(targetKey as ContactRole, patch);
    }
    toast.info("Authorization letter removed.");
  };

  const confirmRemoveContact = async () => {
    if (!pendingRemove) return;
    if (pendingRemove.kind === "extra") {
      const target = form.additionalContacts.find((c) => c.id === pendingRemove.id);
      if (target?.authorizationLetterFileId) {
        await deleteUniversityFileBinary(target.authorizationLetterFileId);
      }
      setField(
        "additionalContacts",
        form.additionalContacts.filter((x) => x.id !== pendingRemove.id)
      );
      if (form.primaryNodalOfficerKey === `EXTRA:${pendingRemove.id}`) {
        assignPrimaryNodalOfficer("PRINCIPAL");
      }
      setEditingExtraIds((prev) => {
        const next = { ...prev };
        delete next[pendingRemove.id];
        return next;
      });
      toast.info("Authorized contact removed.");
    } else {
      const role = pendingRemove.role;
      const c = form.contacts[role];
      if (c?.authorizationLetterFileId) {
        await deleteUniversityFileBinary(c.authorizationLetterFileId);
      }
      setField(
        "enabledOptionalContactRoles",
        form.enabledOptionalContactRoles.filter((r) => r !== role)
      );
      if ((["PLACEMENT_OFFICER", "TP_HEAD", "SIGNATORY"] as ContactRole[]).includes(role)) {
        patchRoleContact(role, {
          name: "",
          email: "",
          phone: "",
          alternateContact: "",
          customDesignation: "",
          contactPriority: "Secondary",
          authorizationLetterFileId: undefined,
          authorizationLetterFileName: undefined,
          authorizationLetterFileSize: undefined,
        });
      }
      if (form.primaryNodalOfficerKey === role) {
        assignPrimaryNodalOfficer("PRINCIPAL");
      }
      if (resolvedActiveRole === role) {
        setActiveRole("PRINCIPAL");
      }
      toast.info(`${pendingRemove.label} removed.`);
    }
    setPendingRemove(null);
  };

  const renderStatusPill = (st?: ContactVerificationStatus) => {
    const status = st || "Pending";
    return (
      <span
        className={cn(
          "rounded-full px-2 py-0.5 text-[10px] font-semibold",
          status === "Verified"
            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
            : status === "Unverified"
              ? "bg-slate-500/15 text-slate-600 dark:text-slate-300"
              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
        )}
      >
        {status}
      </span>
    );
  };

  const resolveDisplayDesignation = (c: { designation?: string; customDesignation?: string }) =>
    c.designation === "Other" && c.customDesignation?.trim()
      ? c.customDesignation.trim()
      : c.designation || "—";

  // Build Nodal Officer selector options from all active contacts
  const nodalChoices: { key: string; label: string }[] = [
    ...CORE_CONTACT_BLOCKS.map((b) => ({
      key: b.role,
      label: `${b.label}${form.contacts[b.role].name ? ` — ${form.contacts[b.role].name}` : ""}`,
    })),
    ...form.enabledOptionalContactRoles.map((r) => {
      const meta = OPTIONAL_CONTACT_ROLES.find((o) => o.role === r);
      const ct = form.contacts[r];
      return {
        key: r,
        label: `${meta?.label || r}${ct?.name ? ` — ${ct.name}` : ""}`,
      };
    }),
    ...form.additionalContacts.map((ac, i) => ({
      key: `EXTRA:${ac.id}`,
      label: `${ac.name?.trim() || `Authorized Contact #${i + 1}`} — ${resolveDisplayDesignation(ac)}`,
    })),
  ];

  const hasRoleFieldErrors = (role: ContactRole) =>
    ["name", "designation", "customDesignation", "email", "phone", "contactPriority", "responsibility"].some(
      (f) => Boolean(showError(`contact-${role}-${f}`))
    );

  const hasExtraFieldErrors = (id: string) =>
    ["name", "designation", "customDesignation", "email", "phone", "contactPriority", "responsibility"].some(
      (f) => Boolean(showError(`extra-${id}-${f}`))
    );

  const activeMeta = ALL_ROLE_OPTIONS.find((r) => r.role === resolvedActiveRole) ?? ALL_ROLE_OPTIONS[0];
  const activeContactEntry: ContactEntry = form.contacts[resolvedActiveRole] ?? {
    name: "",
    designation: activeMeta.label,
    customDesignation: "",
    department: "",
    email: "",
    phone: "",
    alternateContact: "",
    contactPriority: resolvedActiveRole === "PRINCIPAL" ? "Primary" : "Secondary",
    responsibility: CONTACT_RESPONSIBILITY_OPTIONS[0],
    isAuthorizedSignatory: resolvedActiveRole === "SIGNATORY" ? "YES" : "NO",
    preferredCommunicationMethod: "Email",
    verificationStatus: "Pending",
  };
  const isActivePrimarySection = resolvedActiveRole === "PRINCIPAL";
  const isActiveNodal =
    form.primaryNodalOfficerKey === resolvedActiveRole || activeContactEntry.contactPriority === "Primary";

  return (
    <div className="space-y-5">
      {/* Unified Role Dropdown + Primary Nodal Officer Selector */}
      <div className="space-y-3 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <RegistrationField label="Authorized Contact Role" required>
            <SearchableCombobox
              options={ALL_ROLE_OPTIONS.map((o) => ({ value: o.role, label: o.label }))}
              value={resolvedActiveRole}
              onChange={(v) => handleSelectRoleFromDropdown(v as ContactRole)}
              placeholder="Search role (Principal, Registrar, TPO, Finance, IT...)..."
              searchPlaceholder="Search contact role..."
              showSearchIcon
              className={cn(regInputCls, "w-full justify-between font-normal")}
            />
          </RegistrationField>

          <RegistrationField
            label="Primary Nodal Officer for JOBSONN Partnership"
            htmlFor="u-nodal-select"
            error={showError("primaryNodalOfficerKey")}
          >
            <Select
              value={form.primaryNodalOfficerKey}
              onValueChange={assignPrimaryNodalOfficer}
            >
              <SelectTrigger id="u-nodal-select" className={cn(regInputCls, "w-full")}>
                <SelectValue placeholder="Select Primary Nodal Officer" />
              </SelectTrigger>
              <SelectContent>
                {nodalChoices.map((opt) => (
                  <SelectItem key={opt.key} value={opt.key}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </RegistrationField>
        </div>

        {/* Quick-switch pills for added/configured contact roles */}
        <div className="flex flex-wrap items-center gap-2 border-t border-violet-500/20 pt-3">
          <span className="text-[11px] font-semibold text-muted-foreground">
            Configured Roles:
          </span>
          {activeRoleList.map((role) => {
            const meta = ALL_ROLE_OPTIONS.find((o) => o.role === role);
            const c = form.contacts[role];
            const isViewing = resolvedActiveRole === role;
            const isRoleNodal = form.primaryNodalOfficerKey === role || c?.contactPriority === "Primary";
            const hasErr = hasRoleFieldErrors(role);
            return (
              <div
                key={role}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  isViewing
                    ? "border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300"
                    : hasErr
                      ? "border-rose-500/60 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                      : "border-border bg-background/80 text-muted-foreground hover:text-foreground dark:border-white/10"
                )}
              >
                <button
                  type="button"
                  onClick={() => setActiveRole(role)}
                  className="inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{meta?.label || role}</span>
                  {c?.name?.trim() && (
                    <span className="max-w-[110px] truncate text-[10px] opacity-75">
                      ({c.name.trim()})
                    </span>
                  )}
                  {isRoleNodal && (
                    <span className="rounded bg-violet-600 px-1.5 py-0.2 text-[9px] font-semibold text-white">
                      Primary
                    </span>
                  )}
                </button>
                {role !== "PRINCIPAL" && (
                  <button
                    type="button"
                    onClick={() => requestRemoveRole(role)}
                    aria-label={`Remove ${meta?.label || role}`}
                    className="ml-0.5 rounded-full p-0.5 text-muted-foreground hover:bg-rose-500/15 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Selected Contact Role Details Card */}
      <div
        key={resolvedActiveRole}
        className={cn(
          "rounded-2xl border p-4 dark:bg-slate-950/40",
          isActivePrimarySection
            ? "border-violet-500/40 bg-violet-500/[0.03] dark:border-violet-500/30"
            : "border-border bg-background/60 dark:border-white/10"
        )}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground dark:text-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
              {activeMeta.label}
              <span className="text-amber-500">*</span>
            </p>
            {isActivePrimarySection && (
              <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:text-violet-300">
                Primary Institution Section
              </span>
            )}
            {isActiveNodal ? (
              <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                Primary Nodal Officer
              </span>
            ) : (
              <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                Secondary
              </span>
            )}
            {renderStatusPill(activeContactEntry.verificationStatus)}
          </div>
          {!isActivePrimarySection && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => requestRemoveRole(resolvedActiveRole)}
              className="h-7 gap-1 px-2 text-xs text-rose-600 hover:bg-rose-500/10 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </Button>
          )}
        </div>

        <ContactFieldsEditor
          contact={activeContactEntry}
          errorPrefix={`contact-${resolvedActiveRole}`}
          showError={showError}
          requiredEssential
          idPrefix={`u-ct-${resolvedActiveRole}`}
          maxDocSizeMb={form.maxDocSizeMb}
          onPatch={(patch) => patchRoleContact(resolvedActiveRole, patch)}
          onSelectPriority={(p) => handlePriorityChange(resolvedActiveRole, p)}
          onUploadAuthLetter={(file) => handleUploadAuthLetter(resolvedActiveRole, file)}
          onRemoveAuthLetter={() =>
            handleRemoveAuthLetter(resolvedActiveRole, activeContactEntry.authorizationLetterFileId)
          }
        />
      </div>

      {/* Preserve any previously saved non-empty legacy additional contacts without exposing the empty Additional Authorized Contacts form */}
      {(() => {
        const filledExtras = form.additionalContacts.filter((ac) =>
          Boolean(ac.name.trim() || ac.email.trim() || ac.phone.trim())
        );
        if (filledExtras.length === 0) return null;
        return (
          <div className="space-y-4 border-t border-border/60 pt-5 dark:border-white/10">
            <RegistrationGroupLabel dotClass="bg-violet-500">
              Saved Additional Contacts
            </RegistrationGroupLabel>
            {filledExtras.map((ac, idx) => {
              const isEditing = editingExtraIds[ac.id] ?? hasExtraFieldErrors(ac.id);
              const isNodal =
                form.primaryNodalOfficerKey === `EXTRA:${ac.id}` || ac.contactPriority === "Primary";
              const displayDesig = resolveDisplayDesignation(ac);
              return (
                <div
                  key={ac.id}
                  className="rounded-2xl border border-border bg-background/60 p-4 dark:border-white/10 dark:bg-slate-950/40"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-foreground dark:text-white">
                        {ac.name?.trim() ? ac.name : `Saved Contact #${idx + 1}`}
                      </span>
                      {displayDesig !== "—" && (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-foreground dark:bg-white/10 dark:text-slate-200">
                          {displayDesig}
                        </span>
                      )}
                      {isNodal ? (
                        <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                          Primary Nodal Officer
                        </span>
                      ) : (
                        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                          Secondary
                        </span>
                      )}
                      {renderStatusPill(ac.verificationStatus)}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setEditingExtraIds((prev) => ({ ...prev, [ac.id]: !isEditing }))
                        }
                        className="h-7 gap-1 rounded-lg px-2.5 text-xs cursor-pointer"
                      >
                        {isEditing ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" /> Done
                          </>
                        ) : (
                          <>
                            <Pencil className="h-3 w-3" /> Edit
                          </>
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setPendingRemove({
                            kind: "extra",
                            id: ac.id,
                            label: ac.name?.trim() || `Saved Contact #${idx + 1}`,
                          })
                        }
                        className="h-7 gap-1 px-2 text-xs text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </Button>
                    </div>
                  </div>

                  {isEditing ? (
                    <ContactFieldsEditor
                      contact={ac}
                      errorPrefix={`extra-${ac.id}`}
                      showError={showError}
                      requiredEssential
                      idPrefix={`u-extra-${ac.id}`}
                      maxDocSizeMb={form.maxDocSizeMb}
                      onPatch={(patch) =>
                        updateExtraContact(ac.id, {
                          ...(patch as Partial<ExtraContactEntry>),
                          ...(patch.designation
                            ? {
                                roleLabel:
                                  patch.designation === "Other" && patch.customDesignation
                                    ? patch.customDesignation
                                    : patch.designation,
                              }
                            : {}),
                        })
                      }
                      onSelectPriority={(p) => handlePriorityChange(`EXTRA:${ac.id}`, p)}
                      onUploadAuthLetter={(file) => handleUploadAuthLetter(`EXTRA:${ac.id}`, file)}
                      onRemoveAuthLetter={() =>
                        handleRemoveAuthLetter(`EXTRA:${ac.id}`, ac.authorizationLetterFileId)
                      }
                    />
                  ) : (
                    <div className="grid grid-cols-1 gap-2 rounded-xl border border-border/60 bg-card/50 p-3 text-xs sm:grid-cols-2 lg:grid-cols-3 dark:border-white/10">
                      <div>
                        <span className="text-[10px] font-semibold uppercase text-muted-foreground">Official Email</span>
                        <p className="truncate font-medium text-foreground dark:text-white">{ac.email || "—"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold uppercase text-muted-foreground">Mobile Number</span>
                        <p className="font-medium text-foreground dark:text-white">{ac.phone || "—"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold uppercase text-muted-foreground">Responsibility</span>
                        <p className="truncate font-medium text-foreground dark:text-white">{ac.responsibility || "—"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold uppercase text-muted-foreground">Department</span>
                        <p className="truncate text-muted-foreground">{ac.department || "—"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold uppercase text-muted-foreground">Preferred Channel</span>
                        <p className="text-muted-foreground">{ac.preferredCommunicationMethod || "Email"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold uppercase text-muted-foreground">Authorized Signatory</span>
                        <p className="text-muted-foreground">
                          {ac.isAuthorizedSignatory === "YES"
                            ? ac.authorizationLetterFileName
                              ? `Yes (${ac.authorizationLetterFileName})`
                              : "Yes (Letter pending)"
                            : "No"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })()}

      {/* Confirmation Popup before removing any contact */}
      <AlertDialog open={Boolean(pendingRemove)} onOpenChange={(open) => !open && setPendingRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Authorized Contact?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-foreground dark:text-white">
                {pendingRemove?.label}
              </span>
              ? Any unsaved details or authorization letter attached to this entry will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRemoveContact}
              className="bg-rose-600 text-white hover:bg-rose-500"
            >
              Remove Contact
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ============================================================
// 6. PARTNERSHIP OBJECTIVES (Preserved 12 + 15 New + Conditional Blocks + Planning)
// ============================================================
export const ALL_PARTNERSHIP_OBJECTIVES = [
  // Preserved original 12 options
  { name: "Student Training", desc: "Industry-ready skill programs for your enrolled students", icon: GraduationCap },
  { name: "Faculty Development", desc: "FDPs and train-the-trainer academies for your faculty", icon: Users },
  { name: "Certification", desc: "Co-branded, verifiable certifications on program completion", icon: Award },
  { name: "Internships", desc: "Structured internship pipeline with industry mentors", icon: Briefcase },
  { name: "Placement", desc: "Campus drives and hiring access to the JOBSONN employer network", icon: Target },
  { name: "Industry Projects", desc: "Real client projects embedded into coursework", icon: Code2 },
  { name: "AI & Tech Training", desc: "AI, cloud and emerging-tech tracks for departments", icon: Bot },
  { name: "Career Development", desc: "Career readiness, mock interviews and counselling", icon: Rocket },
  { name: "Campus Hiring", desc: "Recruiters on campus every semester", icon: Building2 },
  { name: "Entrepreneurship", desc: "Incubation support and founder programs", icon: Presentation },
  { name: "Hackathons", desc: "Inter-college hackathons and coding leagues", icon: Code2 },
  { name: "Workshops", desc: "Short-term workshops and masterclasses", icon: CalendarDays },
  // 15 New Requested Options
  { name: "Industry Mentorship", desc: "1:1 guidance and portfolio reviews by senior practitioners", icon: Users },
  { name: "Apprenticeship Programmes", desc: "NAPS/NATS and degree-linked paid apprenticeship pathways", icon: Wrench },
  { name: "Live Industry Projects", desc: "Production capstones co-sponsored by partner enterprises", icon: Layers },
  { name: "Skill Gap Assessment", desc: "Baseline diagnostics benchmarking students against job roles", icon: TrendingUp },
  { name: "Pre-placement Training", desc: "Aptitude, DSA, mock technical & HR interview readiness", icon: Sparkles },
  { name: "Corporate Mentorship", desc: "CXO talks, engineering clinics and leadership shadowing", icon: Handshake },
  { name: "Research Collaboration", desc: "Joint funded R&D, whitepapers and patent co-filing", icon: Lightbulb },
  { name: "Startup Incubation", desc: "Seed mentoring, workspace and venture readiness clinics", icon: Rocket },
  { name: "Curriculum Co-development", desc: "Industry-aligned syllabus updates & BOS advisory input", icon: Compass },
  { name: "Faculty Industry Immersion", desc: "Short-term industry sabbaticals and shadow labs for faculty", icon: Users },
  { name: "International Student Opportunities", desc: "Global remote internships and cross-border study tracks", icon: Compass },
  { name: "Joint Certification", desc: "Dual-verified credentialing backed by JOBSONN & campus", icon: Award },
  { name: "Student Exchange", desc: "Inter-campus cohort mobility and exchange immersions", icon: Users },
  { name: "Industry Visits", desc: "Structured plant, data-centre and engineering campus visits", icon: Building2 },
  { name: "Technical Competitions", desc: "Ideathons, design-a-thons and national coding challenges", icon: Code2 },
];

export function UniversityObjectivesSection({
  form,
  setField,
  toggleObjective,
  showError,
}: {
  form: UniversityFormState;
  setField: SetFieldFn;
  toggleObjective: (objName: string) => void;
  showError: FieldErrorFn;
}) {
  const details = form.objectiveDetails;
  const setDetail = <K extends keyof ObjectiveDetails>(k: K, v: ObjectiveDetails[K]) => {
    setField("objectiveDetails", { ...details, [k]: v });
  };

  const toggleSecondaryObjective = (name: string) => {
    const exists = details.secondaryObjectives.includes(name);
    setDetail(
      "secondaryObjectives",
      exists
        ? details.secondaryObjectives.filter((x) => x !== name)
        : [...details.secondaryObjectives, name]
    );
  };

  const selected = new Set(form.partnershipObjectives);
  const industryObjSug = getUniversityDownstreamSuggestions(form.primaryIndustry, form.industryDomain).objectives.filter(
    (obj) => !selected.has(obj) && ALL_PARTNERSHIP_OBJECTIVES.some((o) => o.name === obj)
  );

  const handleApplyIndustryObjectives = () => {
    const next = Array.from(new Set([...form.partnershipObjectives, ...industryObjSug]));
    setField("partnershipObjectives", next);
    toast.success("Added suggested partnership opportunities based on your Industry Hierarchy.");
  };

  return (
    <div className="space-y-6">
      {(form.industryDomain || form.primaryIndustry) && industryObjSug.length > 0 && (
        <div className="flex flex-col gap-2.5 rounded-xl border border-violet-500/30 bg-violet-500/[0.04] px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:bg-violet-950/15">
          <div className="space-y-0.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground dark:text-white">
              <Sparkles className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
              Industry-Aligned Partnership Opportunities ({[form.primaryIndustry, form.industryDomain].filter(Boolean).join(" · ")})
            </p>
            <p className="text-[11px] text-muted-foreground">
              Suggested objectives: <strong className="text-foreground dark:text-slate-200">{industryObjSug.join(", ")}</strong>
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleApplyIndustryObjectives}
            className="h-7 shrink-0 self-start rounded-full border-violet-500/40 px-3 text-xs font-medium text-violet-700 hover:bg-violet-500/10 sm:self-center dark:text-violet-300 cursor-pointer"
          >
            <Plus className="mr-1 h-3 w-3" /> Apply Suggested Opportunities
          </Button>
        </div>
      )}
      {/* Preserved + Expanded Checkboxes */}
      <div className="space-y-3">
        <RegistrationGroupLabel dotClass="bg-violet-500">Select your partnership objectives *</RegistrationGroupLabel>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_PARTNERSHIP_OBJECTIVES.map((obj) => {
            const Icon = obj.icon;
            const checked = form.partnershipObjectives.includes(obj.name);
            return (
              <label
                key={obj.name}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 transition-colors",
                  checked
                    ? "border-violet-500/60 bg-violet-500/10 text-foreground dark:text-white"
                    : "border-border bg-background/60 text-muted-foreground hover:border-violet-500/40 dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-300"
                )}
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => toggleObjective(obj.name)}
                  className="mt-0.5 data-[state=checked]:border-violet-600 data-[state=checked]:bg-violet-600"
                />
                <span className="min-w-0 select-none">
                  <span className="flex items-center gap-2 text-xs font-semibold text-foreground dark:text-white">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        checked ? "text-violet-600 dark:text-violet-400" : "text-muted-foreground"
                      )}
                    />
                    {obj.name}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-relaxed text-muted-foreground dark:text-slate-400">
                    {obj.desc}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
        {showError("partnershipObjectives") && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{showError("partnershipObjectives")}</p>
        )}
      </div>

      {/* Conditional Panels */}
      {selected.has("Student Training") && (
        <div className="space-y-3 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4">
          <RegistrationGroupLabel dotClass="bg-violet-500">Student Training Scope</RegistrationGroupLabel>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <RegistrationField label="Number of Students" error={showError("trainingStudentCount")}>
              <Input
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 400"
                value={details.trainingStudentCount}
                onChange={(e) => setDetail("trainingStudentCount", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Preferred Technologies">
              <Input
                className={regInputCls}
                placeholder="e.g. GenAI, Java Full-Stack, Cloud"
                value={details.trainingPreferredTechnologies}
                onChange={(e) => setDetail("trainingPreferredTechnologies", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Skill Level">
              <Select
                value={details.trainingSkillLevel}
                onValueChange={(v) => setDetail("trainingSkillLevel", v as ObjectiveDetails["trainingSkillLevel"])}
              >
                <SelectTrigger className={cn(regInputCls, "w-full")}>
                  <SelectValue placeholder="Select skill level" />
                </SelectTrigger>
                <SelectContent>
                  {["Beginner", "Intermediate", "Advanced", "Mixed Cohort"].map((lvl) => (
                    <SelectItem key={lvl} value={lvl}>
                      {lvl}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </RegistrationField>
            <RegistrationField label="Training Duration">
              <Input
                className={regInputCls}
                placeholder="e.g. 120 Hours / 1 Semester"
                value={details.trainingDuration}
                onChange={(e) => setDetail("trainingDuration", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Training Mode">
              <Select
                value={details.trainingMode}
                onValueChange={(v) => setDetail("trainingMode", v as ObjectiveDetails["trainingMode"])}
              >
                <SelectTrigger className={cn(regInputCls, "w-full")}>
                  <SelectValue placeholder="Select training mode" />
                </SelectTrigger>
                <SelectContent>
                  {["On-Campus", "Online", "Hybrid"].map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </RegistrationField>
          </div>
        </div>
      )}

      {selected.has("Internships") && (
        <div className="space-y-3 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4">
          <RegistrationGroupLabel dotClass="bg-violet-500">Internships Scope</RegistrationGroupLabel>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <RegistrationField label="Number of Students" error={showError("internshipStudentCount")}>
              <Input
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 150"
                value={details.internshipStudentCount}
                onChange={(e) => setDetail("internshipStudentCount", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Internship Duration">
              <Input
                className={regInputCls}
                placeholder="e.g. 8 Weeks / 6 Months"
                value={details.internshipDuration}
                onChange={(e) => setDetail("internshipDuration", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Preferred Domain">
              <Input
                className={regInputCls}
                placeholder="e.g. Software, Data Analytics, Core Engg"
                value={details.internshipPreferredDomain}
                onChange={(e) => setDetail("internshipPreferredDomain", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Paid / Unpaid / Either">
              <Select
                value={details.internshipStipendType}
                onValueChange={(v) => setDetail("internshipStipendType", v as ObjectiveDetails["internshipStipendType"])}
              >
                <SelectTrigger className={cn(regInputCls, "w-full")}>
                  <SelectValue placeholder="Select stipend preference" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Paid">Paid</SelectItem>
                  <SelectItem value="Unpaid">Unpaid</SelectItem>
                  <SelectItem value="Either">Either</SelectItem>
                </SelectContent>
              </Select>
            </RegistrationField>
            <RegistrationField label="Preferred Start Date">
              <Input
                type="date"
                className={regInputCls}
                value={details.internshipPreferredStartDate}
                onChange={(e) => setDetail("internshipPreferredStartDate", e.target.value)}
              />
            </RegistrationField>
          </div>
        </div>
      )}

      {selected.has("Placement") && (
        <div className="space-y-3 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4">
          <RegistrationGroupLabel dotClass="bg-violet-500">Placement Scope</RegistrationGroupLabel>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <RegistrationField label="Target Number of Students" error={showError("placementTargetStudents")}>
              <Input
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 300"
                value={details.placementTargetStudents}
                onChange={(e) => setDetail("placementTargetStudents", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Preferred Job Roles">
              <Input
                className={regInputCls}
                placeholder="e.g. SDE, Data Analyst, Cloud Ops"
                value={details.placementPreferredRoles}
                onChange={(e) => setDetail("placementPreferredRoles", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Required Skills">
              <Input
                className={regInputCls}
                placeholder="e.g. Python, SQL, React, AWS"
                value={details.placementRequiredSkills}
                onChange={(e) => setDetail("placementRequiredSkills", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Salary Expectations (INR LPA)">
              <Input
                className={regInputCls}
                placeholder="e.g. 4.5 - 8.0 LPA"
                value={details.placementSalaryExpectations}
                onChange={(e) => setDetail("placementSalaryExpectations", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Recruitment Timeline">
              <Input
                className={regInputCls}
                placeholder="e.g. Q1–Q2 Placement Season"
                value={details.placementTimeline}
                onChange={(e) => setDetail("placementTimeline", e.target.value)}
              />
            </RegistrationField>
          </div>
        </div>
      )}

      {selected.has("Faculty Development") && (
        <div className="space-y-3 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4">
          <RegistrationGroupLabel dotClass="bg-violet-500">Faculty Development Scope</RegistrationGroupLabel>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <RegistrationField label="Number of Faculty" error={showError("fdpFacultyCount")}>
              <Input
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 40"
                value={details.fdpFacultyCount}
                onChange={(e) => setDetail("fdpFacultyCount", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Training Topics">
              <Input
                className={regInputCls}
                placeholder="e.g. AI Pedagogy, Cloud Labs"
                value={details.fdpTopics}
                onChange={(e) => setDetail("fdpTopics", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Preferred Duration">
              <Input
                className={regInputCls}
                placeholder="e.g. 1 Week / 30 Hours"
                value={details.fdpDuration}
                onChange={(e) => setDetail("fdpDuration", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Training Mode">
              <Select
                value={details.fdpMode}
                onValueChange={(v) => setDetail("fdpMode", v as ObjectiveDetails["fdpMode"])}
              >
                <SelectTrigger className={cn(regInputCls, "w-full")}>
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  {["On-Campus", "Online", "Hybrid"].map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </RegistrationField>
          </div>
        </div>
      )}

      {selected.has("Industry Projects") && (
        <div className="space-y-3 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4">
          <RegistrationGroupLabel dotClass="bg-violet-500">Industry Projects Scope</RegistrationGroupLabel>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <RegistrationField label="Project Domain">
              <Input
                className={regInputCls}
                placeholder="e.g. FinTech, Healthcare AI, IoT"
                value={details.projectDomain}
                onChange={(e) => setDetail("projectDomain", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Number of Projects" error={showError("projectCount")}>
              <Input
                type="number"
                min={0}
                className={regInputCls}
                placeholder="e.g. 15"
                value={details.projectCount}
                onChange={(e) => setDetail("projectCount", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Industry Partner Requirements">
              <Input
                className={regInputCls}
                placeholder="Problem statements, weekly mentor sync"
                value={details.projectIndustryRequirements}
                onChange={(e) => setDetail("projectIndustryRequirements", e.target.value)}
              />
            </RegistrationField>
            <RegistrationField label="Expected Deliverables">
              <Input
                className={regInputCls}
                placeholder="Prototype, GitHub repo, project evaluation report"
                value={details.projectExpectedDeliverables}
                onChange={(e) => setDetail("projectExpectedDeliverables", e.target.value)}
              />
            </RegistrationField>
          </div>
        </div>
      )}

      {/* Partnership Planning */}
      <div className="space-y-4 border-t border-border/60 pt-5 dark:border-white/10">
        <RegistrationGroupLabel dotClass="bg-violet-500">Partnership Planning</RegistrationGroupLabel>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <RegistrationField label="Primary Objective">
            <Select
              value={details.primaryObjective}
              onValueChange={(v) => setDetail("primaryObjective", v)}
            >
              <SelectTrigger className={cn(regInputCls, "w-full")}>
                <SelectValue placeholder="Select primary goal" />
              </SelectTrigger>
              <SelectContent>
                {(form.partnershipObjectives.length > 0
                  ? form.partnershipObjectives
                  : ALL_PARTNERSHIP_OBJECTIVES.map((o) => o.name)
                ).map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </RegistrationField>

          <RegistrationField label="Collaboration Model">
            <Select
              value={details.collaborationModel}
              onValueChange={(v) => setDetail("collaborationModel", v)}
            >
              <SelectTrigger className={cn(regInputCls, "w-full")}>
                <SelectValue placeholder="Select collaboration model" />
              </SelectTrigger>
              <SelectContent>
                {[
                  "JOBSONN Delivered",
                  "Co-Delivered with Faculty",
                  "Hybrid Campus Model",
                  "Placement & Hiring Partner",
                  "Strategic Center of Excellence",
                ].map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </RegistrationField>

          <RegistrationField label="Partnership Duration">
            <Select
              value={details.partnershipDuration}
              onValueChange={(v) => setDetail("partnershipDuration", v)}
            >
              <SelectTrigger className={cn(regInputCls, "w-full")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["1 Year", "2 Years", "3 Years", "5 Years", "Custom MoU"].map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </RegistrationField>

          <RegistrationField label="Preferred Start Date">
            <Input
              type="date"
              className={regInputCls}
              value={details.preferredStartDate}
              onChange={(e) => setDetail("preferredStartDate", e.target.value)}
            />
          </RegistrationField>

          <RegistrationField
            label="Expected Student Participation (Annual)"
            error={showError("expectedStudentParticipation")}
          >
            <Input
              type="number"
              min={0}
              className={regInputCls}
              placeholder="e.g. 600"
              value={details.expectedStudentParticipation}
              onChange={(e) => setDetail("expectedStudentParticipation", e.target.value)}
            />
          </RegistrationField>

          <RegistrationField label="Implementation Priority">
            <Select
              value={details.implementationPriority}
              onValueChange={(v) => setDetail("implementationPriority", v)}
            >
              <SelectTrigger className={cn(regInputCls, "w-full")}>
                <SelectValue placeholder="Select priority timeline" />
              </SelectTrigger>
              <SelectContent>
                {[
                  "Immediate (Within 30 Days)",
                  "Upcoming Semester",
                  "Next Academic Year",
                  "Exploratory Discussion",
                ].map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </RegistrationField>
        </div>

        {form.partnershipObjectives.length > 1 && (
          <div className="space-y-2">
            <RegistrationGroupLabel dotClass="bg-violet-500">Secondary Objectives</RegistrationGroupLabel>
            <div className="flex flex-wrap gap-2">
              {form.partnershipObjectives
                .filter((name) => name !== details.primaryObjective)
                .map((name) => (
                  <RegistrationChip
                    key={name}
                    label={name}
                    accent="violet"
                    selected={details.secondaryObjectives.includes(name)}
                    onToggle={() => toggleSecondaryObjective(name)}
                  />
                ))}
            </div>
          </div>
        )}

        <RegistrationField label="Expected Outcomes">
          <Textarea
            className="rounded-xl"
            rows={2}
            placeholder="Describe key KPIs, employability improvements, certification goals..."
            value={details.expectedOutcomes}
            onChange={(e) => setDetail("expectedOutcomes", e.target.value)}
          />
        </RegistrationField>
      </div>
    </div>
  );
}
