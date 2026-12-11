import { NextResponse } from "next/server";
import { getPublicCmsPortfolio } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicCmsPortfolio();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (err) {
    console.error("Failed to load portfolio:", err);
    return NextResponse.json(
      { error: "Unable to load portfolio data." },
      { status: 500 }
    );
  }
}
