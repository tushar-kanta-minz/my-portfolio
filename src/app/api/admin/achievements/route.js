import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/auth";
import {
  deleteCmsAchievement,
  reorderCmsAchievements,
  upsertCmsAchievement,
} from "@/lib/cms";

export async function POST(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (!String(body?.title || "").trim()) {
    return NextResponse.json(
      { error: "Achievement title is required." },
      { status: 400 }
    );
  }

  const achievement = await upsertCmsAchievement(body);
  return NextResponse.json({ ok: true, achievement });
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
    await reorderCmsAchievements(body.orderedIds);
    return NextResponse.json({ ok: true });
  }

  if (!body?.id || !String(body?.title || "").trim()) {
    return NextResponse.json(
      { error: "Achievement ID and title are required." },
      { status: 400 }
    );
  }

  const achievement = await upsertCmsAchievement(body);
  return NextResponse.json({ ok: true, achievement });
}

export async function DELETE(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Achievement ID is required." },
      { status: 400 }
    );
  }

  const deleted = await deleteCmsAchievement(id);
  if (!deleted) {
    return NextResponse.json({ error: "Achievement not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
