import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/auth";
import { deleteCmsSkill, reorderCmsSkills, upsertCmsSkill } from "@/lib/cms";

export async function POST(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (!String(body?.name || "").trim()) {
    return NextResponse.json({ error: "Skill name is required." }, { status: 400 });
  }

  const skill = await upsertCmsSkill(body);
  return NextResponse.json({ ok: true, skill });
}

export async function PUT(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (Array.isArray(body?.orderedIds)) {
    await reorderCmsSkills(body.orderedIds);
    return NextResponse.json({ ok: true });
  }

  if (!body?.id || !String(body?.name || "").trim()) {
    return NextResponse.json(
      { error: "Skill ID and name are required." },
      { status: 400 }
    );
  }

  const skill = await upsertCmsSkill(body);
  return NextResponse.json({ ok: true, skill });
}

export async function DELETE(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Skill ID is required." }, { status: 400 });
  }

  const deleted = await deleteCmsSkill(id);
  if (!deleted) {
    return NextResponse.json({ error: "Skill not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
