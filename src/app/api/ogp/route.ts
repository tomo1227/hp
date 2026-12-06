import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { fetchOgp, selectOgpUrl } from "@/lib/fetchOgp";

export async function POST(request: NextRequest) {
  const { url } = await request.json();

  if (!url || typeof url !== "string") {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  const safeUrl = selectOgpUrl(url);
  if (!safeUrl) {
    return NextResponse.json(
      { error: "Invalid or disallowed URL" },
      { status: 400 },
    );
  }

  try {
    const ogp = await fetchOgp(safeUrl);
    if (!ogp) {
      return NextResponse.json(
        { error: "Failed to fetch OGP data" },
        { status: 500 },
      );
    }
    return NextResponse.json(ogp, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 },
    );
  }
}
