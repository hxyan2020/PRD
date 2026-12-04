import { NextRequest, NextResponse } from "next/server";
import { DAILY_SCAN_LABEL, runDailyScan } from "@/lib/scanner";

export const dynamic = "force-dynamic";
/** Allow the worldwide Wikipedia sweep to finish under Vercel cron. */
export const maxDuration = 300;
export const runtime = "nodejs";

function authorized(req: NextRequest): boolean {
  const configured =
    process.env.CRON_SECRET?.trim() || process.env.SCAN_SECRET?.trim() || "";
  const auth =
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ?? "";
  const headerSecret = req.headers.get("x-scan-secret")?.trim() ?? "";
  const vercelCron = req.headers.get("x-vercel-cron")?.trim() === "1";

  // Vercel Cron always sends x-vercel-cron: 1 on scheduled invocations.
  if (vercelCron) return true;

  if (configured) {
    return auth === configured || headerSecret === configured;
  }

  // Local / non-Vercel: allow unauthenticated triggers for development.
  if (!process.env.VERCEL) return true;

  return false;
}

/**
 * Vercel Cron hits this daily at 23:00 UTC (07:00 Asia/Singapore).
 * Accepts: x-vercel-cron: 1, or Bearer/x-scan-secret matching CRON_SECRET/SCAN_SECRET.
 */
export async function GET(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json(
      { error: "unauthorized", hint: "Set CRON_SECRET or invoke via Vercel Cron" },
      { status: 401 },
    );
  }

  try {
    const result = await runDailyScan();
    return NextResponse.json({
      ok: true,
      schedule: DAILY_SCAN_LABEL,
      result,
      finishedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "scan failed";
    return NextResponse.json(
      { ok: false, error: message.slice(0, 400), schedule: DAILY_SCAN_LABEL },
      { status: 500 },
    );
  }
}
