import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/auth";
import { getAdminCmsPortfolio, updateCmsSection } from "@/lib/cms";

export const dynamic = "force-dynamic";

const ALLOWED_SETTING_KEYS = new Set([
  "personal",
  "heroBackdrop",
  "sectionVisibility",
  "websiteSettings",
  "resume",
  "about",
  "projectsSection",
  "skillsSection",
  "achievementsSection",
  "contact",
  "socials",
  "footer",
]);

export async function GET(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const data = await getAdminCmsPortfolio();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function PUT(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const key = String(body?.key || "").trim();
  const value = body?.value;

  if (!ALLOWED_SETTING_KEYS.has(key) || value === undefined || value === null) {
    return NextResponse.json(
      { error: "Invalid setting key or value." },
      { status: 400 }
    );
  }

  const updated = await updateCmsSection(key, value, auth.session.sub);
  return NextResponse.json({ ok: true, key, value: updated });
}
