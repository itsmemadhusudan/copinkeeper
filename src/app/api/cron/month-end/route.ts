import { NextResponse } from "next/server";
import { trySendScheduledMonthEndReport } from "@/lib/email/reports-service";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "CRON_SECRET is not configured" },
      { status: 503 },
    );
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await trySendScheduledMonthEndReport();
    if (!result) {
      return NextResponse.json({ ok: true, sent: false, message: "Nothing to send" });
    }
    if ("skipped" in result && result.skipped) {
      return NextResponse.json({ ok: true, sent: false, message: result.message });
    }
    return NextResponse.json({
      ok: true,
      sent: true,
      sentTo: "sentTo" in result ? result.sentTo : undefined,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to send report",
      },
      { status: 500 },
    );
  }
}
