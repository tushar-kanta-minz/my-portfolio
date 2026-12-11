import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/auth";
import {
  deleteCmsContactMessage,
  getCmsContactMessages,
  markCmsContactMessageRead,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const messages = await getCmsContactMessages();
  return NextResponse.json({ messages });
}

export async function PATCH(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  if (!body?.id) {
    return NextResponse.json({ error: "Message ID required." }, { status: 400 });
  }
  await markCmsContactMessageRead(body.id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Message ID required." }, { status: 400 });
  await deleteCmsContactMessage(id);
  return NextResponse.json({ ok: true });
}
