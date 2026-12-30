import { NextResponse } from "next/server";
import { appendRow } from "@/lib/sheets";

// Called by the browser when a test call ends, so transcripts are saved even without webhooks.
export async function POST(req: Request) {
  const { callId, durationS, transcript } = await req.json();
  await appendRow("Calls", [new Date().toISOString(), callId ?? "", durationS ?? 0, String(transcript ?? "").slice(0, 45000), "", "ui-transcript"]);
  return NextResponse.json({ ok: true });
}
