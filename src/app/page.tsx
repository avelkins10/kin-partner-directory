"use client";

import { useEffect, useMemo, useState } from "react";
import type { Partner } from "./api/partners/route";

// ── Type colors ──────────────────────────────────────────────────────────────
const TYPE_STYLES: Record<string, { bg: string; color: string }> = {
  tree:        { bg: "#dcfce7", color: "#166534" },
  roofing:     { bg: "#fef3c7", color: "#92400e" },
  electrical:  { bg: "#dbeafe", color: "#1e40af" },
  hvac:        { bg: "#fce7f3", color: "#9d174d" },
  insulation:  { bg: "#ede9fe", color: "#5b21b6" },
  solar:       { bg: "#ffedd5", color: "#9a3412" },
  other:       { bg: "#f1f5f9", color: "#475569" },
};

function typeStyle(workType: string) {
  const key = Object.keys(TYPE_STYLES).find((k) =>
    workType.toLowerCase().startsWith(k)
  ) || "other";
  return TYPE_STYLES[key];
}

// ── Tier badge ────────────────────────────────────────────────────────────────
const TIER_STYLES: Record<string, { bg: string; color: string }> = {
  preferred:       { bg: "#dcfce7", color: "#166534" },
  standard:        { bg: "#dbeafe", color: "#1e40af" },
  "use if needed": { bg: "#fef3c7", color: "#92400e" },
};

function tierStyle(tier: string) {
  return TIER_STYLES[tier.toLowerCase()] || { bg: "#f1f5f9", color: "#475569" };
}

// ── Badge ──────────────────────────────────────────────────────────────────────
function Badge({ label, val }: { label: string; val: string }) {
  const styles = val === "yes"
    ? { bg: "#dcfce7", color: "#166534", prefix: "✓ " }
    : val === "no"
    ? { bg: "#fee2e2", color: "#991b1b", prefix: "✗ " }
    : { bg: "#f1f5f9", color: "#94a3b8", prefix: "" };
  return (
    <span style={{
      display: "inline-block",
      padding: "2px 8px",
      borderRadius: 4,
      fontSize: 10,
      fontWeight: 600,
      textTransform: "uppercase",
      letterSpacing: "0.3px",
      background: styles.bg,
      color: styles.color,
    }}>
      {styles.prefix}{label}{val === "unknown" ? "?" : ""}
    </span>
  );
}

// ── Partner Card ──────────────────────────────────────────────────────────────
function PartnerCard({ p }: { p: Partner }) {
  const ts = typeStyle(p.workType);
  const typeLabel = p.workType.split(/[(\s]/)[0].trim();

  return (
    <div style={{
      background: "#fff",
      borderRadius: 12,
      border: "1px solid #e2e4e8",
      overflow: "hidden",
      transition: "box-shadow 0.15s, transform 0.15s",
    }}
    onMouseEnter={(e) => {
      (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.1)";
      (e.currentTarget as HTMLDivElement).style.transform = "translateY(-1px)";
    }}
    onMouseLeave={(e) => {
      (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
      (e.currentTarget as HTMLDivElement).style.transform = "none";
    }}>
      {/* Header */}
      <div style={{ padding: "16px 18px 12px", borderBottom: "1px solid #f0f1f3", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1a1a1a", lineHeight: 1.3 }}>{p.company}</h3>
          {p.qualityTier && (
            <span style={{ ...tierStyle(p.qualityTier), display: "inline-block", marginTop: 4, padding: "2px 8px", borderRadius: 99, fontSize: 10, fontWeight: 700 }}>
              ★ {p.qualityTier}
            </span>
          )}
        </div>
        <span style={{ ...ts, display: "inline-block", padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 600, whiteSpace: "nowrap", flexShrink: 0 }}>
          {typeLabel}
        </span>
      </div>

      {/* Body */}
      <div style={{ padding: "14px 18px" }}>
        {/* State chips */}
        {p.states.length > 0 && (
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 8 }}>
            {p.states.map((s) => (
              <span key={s} style={{ background: "#f1f5f9", color: "#475569", fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 4 }}>{s}</span>
            ))}
          </div>
        )}

        {[
          { label: "Contact", value: p.contactName },
          { label: "Phone",   value: p.phone,   href: p.phone ? `tel:${p.phone.replace(/\D/g,"")}` : undefined },
          { label: "Email",   value: p.email,   href: p.email ? `mailto:${p.email}` : undefined },
          { label: "Area",    value: p.areasServed },
          { label: "Payment", value: p.paymentTerms },
          { label: "Turnaround", value: p.avgTurnaround },
          { label: "Lead Time",  value: p.schedulingLeadTime },
          { label: "Licenses",   value: p.licenses },
        ].filter(row => row.value).map((row) => (
          <div key={row.label} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 7, fontSize: 13 }}>
            <span style={{ color: "#9ca3af", fontWeight: 600, minWidth: 68, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.3px", paddingTop: 1 }}>{row.label}</span>
            <span style={{ color: "#374151", lineHeight: 1.4 }}>
              {row.href
                ? <a href={row.href} style={{ color: "#ED2B26", textDecoration: "none" }}>{row.value}</a>
                : row.value}
            </span>
          </div>
        ))}

        {p.quoteSop && (
          <div style={{ marginTop: 12, background: "#f8f9fb", border: "1px solid #e8eaed", borderRadius: 8, padding: "10px 12px" }}>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: "#9ca3af", marginBottom: 5 }}>📋 How to Get a Quote</div>
            <p style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.5 }}>{p.quoteSop}</p>
          </div>
        )}

        {p.notes && (
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start", marginTop: 8, fontSize: 13 }}>
            <span style={{ color: "#9ca3af", fontWeight: 600, minWidth: 68, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.3px", paddingTop: 1 }}>Notes</span>
            <span style={{ color: "#6b7280", fontStyle: "italic", lineHeight: 1.4 }}>{p.notes}</span>
          </div>
        )}
      </div>

      {/* Footer — onboarding badges */}
      <div style={{ padding: "10px 18px", borderTop: "1px solid #f0f1f3", display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Badge label="Onboarded" val={p.onboarded} />
        <Badge label="bill.com" val={p.billcom} />
        <Badge label="Insurance" val={p.insurance} />
        <Badge label="W-9" val={p.w9} />
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function Page() {
  const [partners, setPartners]   = useState<Partner[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [search, setSearch]       = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [typeFilter, setTypeFilter]   = useState("");
  const [tierFilter, setTierFilter]   = useState("");
  const [updatedAt, setUpdatedAt]     = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/partners")
      .then((r) => r.json())
      .then((d) => {
        setPartners(d.partners || []);
        setUpdatedAt(d.updatedAt || null);
        setLoading(false);
      })
      .catch((e) => { setError(String(e)); setLoading(false); });
  }, []);

  // Derive filter options from data
  const allStates = useMemo(() =>
    Array.from(new Set(partners.flatMap((p) => p.states))).sort(), [partners]);
  const allTypes = useMemo(() =>
    Array.from(new Set(partners.map((p) => p.workType.split(/[(\s]/)[0].trim()))).sort(), [partners]);
  const allTiers = useMemo(() =>
    Array.from(new Set(partners.map((p) => p.qualityTier || "").filter(Boolean))).sort(), [partners]);

  const filtered = useMemo(() =>
    partners.filter((p) => {
      const q = search.toLowerCase();
      const matchSearch = !q ||
        p.company.toLowerCase().includes(q) ||
        p.contactName.toLowerCase().includes(q) ||
        p.areasServed.toLowerCase().includes(q) ||
        p.notes.toLowerCase().includes(q);
      const matchState = !stateFilter || p.states.includes(stateFilter);
      const matchType  = !typeFilter  || p.workType.toLowerCase().startsWith(typeFilter.toLowerCase());
      const matchTier  = !tierFilter  || (p.qualityTier || "").toLowerCase() === tierFilter.toLowerCase();
      return matchSearch && matchState && matchType && matchTier;
    }),
  [partners, search, stateFilter, typeFilter, tierFilter]);

  return (
    <>
      {/* Header */}
      <header style={{ background: "#2D2A2B", padding: "20px 32px", display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ fontSize: 22 }}>🔥</span>
        <h1 style={{ color: "#fff", fontSize: 22, fontWeight: 700, letterSpacing: -0.3 }}>KIN Partner Directory</h1>
        {updatedAt && (
          <span style={{ marginLeft: "auto", fontSize: 11, color: "#6b7280" }}>
            Synced {new Date(updatedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
          </span>
        )}
      </header>

      {/* Pricing guidance panel */}
      <div style={{ background: "#2D2A2B", color: "#fff", margin: "0 32px", borderRadius: 12, padding: "20px 24px", marginTop: 24 }}>
        <h2 style={{ fontSize: 14, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: "#ED2B26", marginBottom: 12 }}>
          📋 How to Price Subcontractor Work Into a Deal
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
          {[
            ["1", "Get the quote first.", "Use the Quote SOP on the partner's card before you close. Never guess the cost."],
            ["2", "Add it to system price.", "Once you have the quote, add the subcontractor cost to the total deal price in Enerflo before submitting."],
            ["3", "Confirm with HO.", "Make sure the homeowner understands the total price includes the additional work. Get it in writing."],
            ["4", "Notify ops post-KCA.", "Once the deal is KCA in QB, let ops know subcontractor work is needed so they can coordinate scheduling."],
            ["5", "Keep partner in the loop.", "Share the install schedule with the subcontractor so work happens before or alongside the solar install."],
          ].map(([num, bold, rest]) => (
            <div key={num} style={{ background: "rgba(255,255,255,0.07)", borderRadius: 8, padding: "12px 14px" }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: "#ED2B26", lineHeight: 1, marginBottom: 5 }}>{num}</div>
              <p style={{ fontSize: 12, color: "#d1d5db", lineHeight: 1.5 }}>
                <strong style={{ color: "#fff" }}>{bold}</strong>{" "}{rest}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e2e4e8", padding: "16px 32px", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginTop: 24 }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by company, contact, or area…"
          style={{ flex: 1, minWidth: 200, padding: "9px 14px", border: "1px solid #d0d3d9", borderRadius: 8, fontSize: 14, outline: "none" }}
          onFocus={(e) => (e.target.style.borderColor = "#ED2B26")}
          onBlur={(e) => (e.target.style.borderColor = "#d0d3d9")}
        />
        <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}
          style={{ padding: "9px 14px", border: "1px solid #d0d3d9", borderRadius: 8, fontSize: 14, background: "#fff", cursor: "pointer" }}>
          <option value="">All States</option>
          {allStates.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
          style={{ padding: "9px 14px", border: "1px solid #d0d3d9", borderRadius: 8, fontSize: 14, background: "#fff", cursor: "pointer" }}>
          <option value="">All Work Types</option>
          {allTypes.map((t) => <option key={t}>{t}</option>)}
        </select>
        {allTiers.length > 0 && (
          <select value={tierFilter} onChange={(e) => setTierFilter(e.target.value)}
            style={{ padding: "9px 14px", border: "1px solid #d0d3d9", borderRadius: 8, fontSize: 14, background: "#fff", cursor: "pointer" }}>
            <option value="">All Tiers</option>
            {allTiers.map((t) => <option key={t}>{t}</option>)}
          </select>
        )}
        <span style={{ marginLeft: "auto", fontSize: 13, color: "#6b7280", whiteSpace: "nowrap" }}>
          {loading ? "Loading…" : `${filtered.length} of ${partners.length} partners`}
        </span>
      </div>

      {/* Grid */}
      {error ? (
        <div style={{ padding: 60, textAlign: "center", color: "#ef4444" }}>
          Failed to load partners. Check that the Google Sheet is publicly accessible.
        </div>
      ) : loading ? (
        <div style={{ padding: 60, textAlign: "center", color: "#9ca3af" }}>Loading partners…</div>
      ) : (
        <div style={{ padding: "24px 32px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
          {filtered.length === 0 ? (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: 60, color: "#9ca3af", fontSize: 15 }}>
              No partners match your filters.
            </div>
          ) : (
            filtered.map((p) => <PartnerCard key={`${p.company}-${p.contactName}`} p={p} />)
          )}
        </div>
      )}

      {/* Footer */}
      <div style={{ textAlign: "center", padding: "16px 0 24px", fontSize: 12, fontWeight: 700, color: "#9ca3af", letterSpacing: 0.5 }}>
        Powered by KINsight™
      </div>
    </>
  );
}
