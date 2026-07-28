import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function deriveAppBaseUrl(apiBaseUrl: string) {
  return apiBaseUrl.replace(/\/api\/?$/, "");
}

export function GET() {
  const apiBaseUrl = process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://dev.qcwss.com/api";

  return NextResponse.json({
    API_BASE_URL: apiBaseUrl,
    APP_BASE_URL:
      process.env.APP_BASE_URL ?? process.env.NEXT_PUBLIC_APP_BASE_URL ?? deriveAppBaseUrl(apiBaseUrl),
    GA_MEASUREMENT_ID: process.env.GA_MEASUREMENT_ID ?? process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "",
  });
}
