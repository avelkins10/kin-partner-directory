import { NextResponse } from "next/server";

export const revalidate = 300; // cache 5 min — sheet edits show up within 5 min

const SHEET_ID = "1z8-haoFFNQVLtaJJXbSyeeOUWHG9vBCaewJfUUrQTzY";
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=0`;

export interface Partner {
  company: string;
  workType: string;
  states: string[];
  contactName: string;
  phone: string;
  email: string;
  quoteSop: string;
  paymentTerms: string;
  areasServed: string;
  onboarded: string;
  billcom: string;
  insurance: string;
  workersComp: string;
  w9: string;
  notes: string;
  // New fields (optional — pulled from sheet when Matt adds columns)
  avgTurnaround?: string;
  schedulingLeadTime?: string;
  qualityTier?: string;
  licenses?: string;
}

function parseBoolean(val: string): string {
  const v = (val || "").trim().toLowerCase();
  if (v === "yes" || v === "true" || v === "y" || v === "✓") return "yes";
  if (v === "no" || v === "false" || v === "n" || v === "✗") return "no";
  return "unknown";
}

function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let inQuote = false;
  let cell = "";

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuote && text[i + 1] === '"') { cell += '"'; i++; }
      else inQuote = !inQuote;
    } else if (ch === "," && !inQuote) {
      row.push(cell); cell = "";
    } else if ((ch === "\n" || ch === "\r") && !inQuote) {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      rows.push(row); row = [];
    } else {
      cell += ch;
    }
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

export async function GET() {
  try {
    const resp = await fetch(CSV_URL, { next: { revalidate: 300 } });
    if (!resp.ok) throw new Error(`Sheet fetch failed: ${resp.status}`);
    const text = await resp.text();
    const rows = parseCSV(text);

    if (rows.length < 2) return NextResponse.json({ partners: [], updatedAt: new Date().toISOString() });

    const headers = rows[0].map((h) => h.trim().toLowerCase());
    const col = (name: string) => headers.indexOf(name);

    const partners: Partner[] = rows.slice(1)
      .filter((r) => r[col("company")]?.trim())
      .map((r) => {
        const get = (name: string) => (r[col(name)] || "").trim();
        return {
          company:          get("company"),
          workType:         get("work type"),
          states:           get("states served").split(/[,;]/).map((s) => s.trim()).filter(Boolean),
          contactName:      get("contact name"),
          phone:            get("phone"),
          email:            get("email"),
          quoteSop:         get("quote sop"),
          paymentTerms:     get("payment terms"),
          areasServed:      get("areas served"),
          onboarded:        parseBoolean(get("onboarded?")),
          billcom:          parseBoolean(get("bill.com?")),
          insurance:        parseBoolean(get("insurance?")),
          workersComp:      parseBoolean(get("workers comp?")),
          w9:               parseBoolean(get("w-9?")),
          notes:            get("notes"),
          avgTurnaround:    col("avg turnaround") >= 0 ? get("avg turnaround") : "",
          schedulingLeadTime: col("scheduling lead time") >= 0 ? get("scheduling lead time") : "",
          qualityTier:      col("quality tier") >= 0 ? get("quality tier") : "",
          licenses:         col("licenses/certifications") >= 0 ? get("licenses/certifications") : "",
        };
      });

    return NextResponse.json({ partners, updatedAt: new Date().toISOString() });
  } catch (err) {
    console.error("[partners]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
