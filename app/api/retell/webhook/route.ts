import { NextResponse } from "next/server";
import { appendRow } from "@/lib/sheets";

// Point your Retell agent's webhook URL at  https://<your-domain>/api/retell/webhook
// (use a tunnel such as ngrok for local dev). Logs the post-call analysis to the "Calls" sheet.
export async function POST(req: Request) {
  const { event, call } = await req.json();
  if (event === "call_analyzed" && call) {
    await appendRow("Calls", [
      new Date().toISOString(),
      call.call_id ?? "",
      Math.round((call.duration_ms ?? 0) / 1000),
      call.call_analysis?.call_summary ?? "",
      call.call_analysis?.user_sentiment ?? "",
      "webhook-analysis",
    ]);
  }
  return NextResponse.json({ ok: true });
}
