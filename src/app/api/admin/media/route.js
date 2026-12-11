import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/auth";
import {
  deleteCmsMediaById,
  getAdminCmsPortfolio,
  setActiveCmsMediaAsset,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const portfolio = await getAdminCmsPortfolio();
  return NextResponse.json({ assets: portfolio.mediaAssets || [] });
}

export async function PUT(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const id = String(body?.id || "").trim();
  const category = String(body?.category || "").trim();
  if (!id) {
    return NextResponse.json({ error: "Asset ID is required." }, { status: 400 });
  }

  const updated = await setActiveCmsMediaAsset(id, category);
  if (!updated) {
    return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, updated });
}

export async function DELETE(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Asset ID is required." }, { status: 400 });
  }

  const ok = await deleteCmsMediaById(id);
  if (!ok) {
    return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
