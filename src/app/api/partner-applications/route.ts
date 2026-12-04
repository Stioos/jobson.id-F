import { NextResponse } from "next/server";
import { z } from "zod";
import { partnerApplications } from "@/lib/partner-data";
import type { PartnerApplication } from "@/lib/partner-types";

const createApplicationSchema = z.object({
  flow: z.enum(["training-centre", "recruitment", "general"]).optional(),
  model: z.enum(["CENTRE", "COLLEGE", "SERVICE", "TECHNOLOGY", "AI", "RECRUITMENT"]),
  applicantName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  designation: z.string().min(2),
  organizationName: z.string().min(2),
  legalName: z.string().min(2),
  organizationType: z.string().min(2),
  headquarterCity: z.string().min(2).optional(),
  headquarterState: z.string().min(2).optional(),
  primaryCity: z.string().optional(),
  primaryState: z.string().optional(),
});

// Server-side in-memory store seeded from partnerApplications (Prisma PartnerApplication model not yet defined).
const globalStore = globalThis as unknown as {
  __jobsonnPartnerApplications?: PartnerApplication[];
};

function getStore(): PartnerApplication[] {
  if (!globalStore.__jobsonnPartnerApplications) {
    globalStore.__jobsonnPartnerApplications = [...partnerApplications];
  }
  return globalStore.__jobsonnPartnerApplications;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const model = searchParams.get("model");
  const items = getStore();
  const filtered = model ? items.filter((a) => a.model === model) : items;
  return NextResponse.json({ applications: filtered, total: filtered.length });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid application payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const items = getStore();
    const seq = 148 + items.length;
    const year = new Date().getFullYear();
    const record: PartnerApplication = {
      id: `app_${Date.now()}`,
      applicationCode: `APP-${year}-${String(seq).padStart(4, "0")}`,
      model: parsed.data.model,
      applicantName: parsed.data.applicantName,
      organizationName: parsed.data.organizationName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      city: parsed.data.primaryCity || parsed.data.headquarterCity || "Bengaluru",
      state: parsed.data.primaryState || parsed.data.headquarterState || "Karnataka",
      status: "submitted",
      submittedAt: new Date().toISOString(),
      currentStep: 9,
      totalSteps: 9,
      assignedTo: parsed.data.model === "RECRUITMENT" ? "Recruitment Partnerships Team" : "Centre Infrastructure Team",
      priority: "high",
      notes:
        parsed.data.flow === "training-centre"
          ? "Submitted via Authorized Training Centre Partner flow"
          : parsed.data.flow === "recruitment"
          ? "Submitted via Recruitment & Staffing Partner flow"
          : "Submitted via Partner Network application",
    };

    items.unshift(record);
    return NextResponse.json({ application: record, persisted: "memory" }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to process partner application" }, { status: 400 });
  }
}
