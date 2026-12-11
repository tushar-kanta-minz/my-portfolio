import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/auth";
import { uploadManagedAsset } from "@/lib/cloudinary";
import { deleteCmsMediaByUrl, recordCmsMediaAsset } from "@/lib/cms";

const ACCEPT_BY_CATEGORY = {
  backgrounds: "image",
  portraits: "image",
  about: "image",
  resumes: "pdf",
  certificates: "image-or-pdf",
  skills: "image",
  projects: "image",
  settings: "image",
  other: "image-or-pdf",
};

export async function POST(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  const category = String(formData.get("category") || "").trim();
  const acceptMode = ACCEPT_BY_CATEGORY[category];

  if (!acceptMode) {
    return NextResponse.json(
      { error: "Invalid upload category." },
      { status: 400 }
    );
  }

  try {
    const saved = await uploadManagedAsset(file, category, acceptMode);
    const recorded = await recordCmsMediaAsset(saved);
    return NextResponse.json({ ok: true, file: recorded });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Upload failed." },
      { status: 400 }
    );
  }
}

export async function DELETE(request) {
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

  const publicUrl = String(body?.url || "").trim();
  if (!publicUrl) {
    return NextResponse.json({ error: "File URL is required." }, { status: 400 });
  }

  await deleteCmsMediaByUrl(publicUrl);
  return NextResponse.json({ ok: true });
}
