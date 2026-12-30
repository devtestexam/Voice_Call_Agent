import { NextResponse } from "next/server";
import { appendRow } from "@/lib/sheets";

export async function POST(req: Request) {
  const b = await req.json();
  if (!b.name || (!b.email && !b.phone)) {
    return NextResponse.json({ error: "Name and an email or phone are required" }, { status: 400 });
  }
  try {
    await appendRow("Leads", [new Date().toISOString(), b.name, b.email ?? "", b.phone ?? "", b.interest ?? "", b.message ?? "", "website"]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not save your details" }, { status: 500 });
  }
}
