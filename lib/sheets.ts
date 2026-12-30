import { google } from "googleapis";
import type { Property } from "./types";
import { SAMPLE_PROPERTIES } from "./sample";

export const sheetsConfigured = () =>
  !!(
    process.env.GOOGLE_SHEET_ID &&
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_PRIVATE_KEY
  );

function client() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return google.sheets({ version: "v4", auth });
}

/** Append one row to a tab (Leads / Calls). Silently no-ops if Sheets isn't configured. */
export async function appendRow(tab: "Leads" | "Calls", row: (string | number)[]) {
  if (!sheetsConfigured()) {
    console.warn(`[sheets] not configured – skipped write to ${tab}`, row);
    return false;
  }
  await client().spreadsheets.values.append({
    spreadsheetId: process.env.GOOGLE_SHEET_ID!,
    range: `${tab}!A:Z`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [row] },
  });
  return true;
}

/** Reads the Properties tab (header row required: id,title,location,price,beds,baths,sqft,type,image,description,status). */
export async function getProperties(): Promise<Property[]> {
  if (!sheetsConfigured()) return SAMPLE_PROPERTIES;
  try {
    const res = await client().spreadsheets.values.get({
      spreadsheetId: process.env.GOOGLE_SHEET_ID!,
      range: "Properties!A:K",
    });
    const [header, ...rows] = res.data.values ?? [];
    if (!header || !rows.length) return SAMPLE_PROPERTIES;
    const idx = (k: string) => header.map((h) => String(h).trim().toLowerCase()).indexOf(k);
    const get = (r: string[], k: string) => r[idx(k)] ?? "";
    return rows
      .filter((r) => get(r, "id"))
      .map((r) => ({
        id: get(r, "id"),
        title: get(r, "title"),
        location: get(r, "location"),
        price: Number(String(get(r, "price")).replace(/[^0-9.]/g, "")) || 0,
        beds: Number(get(r, "beds")) || 0,
        baths: Number(get(r, "baths")) || 0,
        sqft: Number(String(get(r, "sqft")).replace(/,/g, "")) || 0,
        type: get(r, "type"),
        image: get(r, "image"),
        description: get(r, "description"),
        status: get(r, "status") || "Available",
      }));
  } catch (e) {
    console.error("[sheets] read failed, using sample data", e);
    return SAMPLE_PROPERTIES;
  }
}

export const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

/** Compact text catalog handed to the Retell agent as a dynamic variable. */
export function catalogText(props: Property[]) {
  return props
    .filter((p) => p.status.toLowerCase() !== "sold")
    .map((p) => `${p.id}: ${p.title}, ${p.type} in ${p.location}, ${money(p.price)}, ${p.beds} bed/${p.baths} bath, ${p.sqft} sqft, ${p.status}. ${p.description}`)
    .join("\n");
}
