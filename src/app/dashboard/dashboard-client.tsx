"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import type { Lead, LeadStatus, LeadTier } from "@/types/lead";
import { deleteLead, updateLeadStatus } from "./actions";

type LeadView = Partial<Lead>;

type ToastKind = "success" | "error" | "info";
interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

const TIER_CONFIG: Record<LeadTier, {
  emoji: string;
  label: string;
  badgeBg: string;
  badgeText: string;
  scoreColor: string;
  barColor: string;
  rank: number;
}> = {
  hot: {
    emoji: "🔥", label: "HOT",
    badgeBg: "#fee2e2", badgeText: "#991b1b",
    scoreColor: "#dc2626", barColor: "#ef4444",
    rank: 3,
  },
  warm: {
    emoji: "🌤", label: "WARM",
    badgeBg: "#fef3c7", badgeText: "#92400e",
    scoreColor: "#d97706", barColor: "#f59e0b",
    rank: 2,
  },
  cold: {
    emoji: "❄️", label: "COLD",
    badgeBg: "#f1f5f9", badgeText: "#475569",
    scoreColor: "#64748b", barColor: "#94a3b8",
    rank: 1,
  },
};

const STATUS_CONFIG: Record<LeadStatus, { label: string; bg: string; text: string; dot: string; rank: number }> = {
  new:          { label: "Nuevo",      bg: "#fef3c7", text: "#92400e", dot: "#f59e0b", rank: 1 },
  contacted:    { label: "Contactado", bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6", rank: 2 },
  in_progress:  { label: "En curso",   bg: "#ede9fe", text: "#5b21b6", dot: "#8b5cf6", rank: 3 },
  closed_won:   { label: "Ganado",     bg: "#dcfce7", text: "#166534", dot: "#22c55e", rank: 4 },
  closed_lost:  { label: "Perdido",    bg: "#fee2e2", text: "#991b1b", dot: "#ef4444", rank: 5 },
};

const STATUS_OPTIONS: LeadStatus[] = ["new", "contacted", "in_progress", "closed_won", "closed_lost"];

const TIMELINE_LABELS: Record<string, string> = {
  immediate: "Inmediato",
  "1-3m": "1-3 meses",
  "3-6m": "3-6 meses",
  "6-12m": "6-12 meses",
  exploring: "Explorando",
};

const FINANCING_LABELS: Record<string, string> = {
  yes: "Con hipoteca",
  no: "Capital propio",
  unknown: "Por determinar",
};

const PROPERTY_LABELS: Record<string, string> = {
  piso: "Piso",
  casa: "Casa / Chalet",
  local: "Local comercial",
  oficina: "Oficina",
  terreno: "Terreno",
  finca: "Finca / Terreno",
  garaje: "Garaje / Trastero",
  otro: "Otro",
};

const BANT_FIELDS = [
  { key: "budget",    label: "Budget",    max: 20 },
  { key: "authority", label: "Authority", max: 10 },
  { key: "need",      label: "Need",      max: 15 },
  { key: "timeline",  label: "Timeline",  max: 20 },
  { key: "zone",      label: "Zona",      max: 10 },
  { key: "type",      label: "Tipo",      max: 5  },
  { key: "financing", label: "Financ.",   max: 15 },
  { key: "origin",    label: "Origen",    max: 5  },
] as const;

type SortKey = "score" | "receivedAt" | "tier" | "status";
type SortDir = "asc" | "desc";

function formatDate(date: Date | string | undefined | null): string {
  if (!date) return "—";
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "—";
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffH = Math.floor(diffMs / 3600000);
  if (diffH < 1) return "< 1h";
  if (diffH < 24) return `${diffH}h`;
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return "1d";
  if (diffD < 7) return `${diffD}d`;
  return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short" });
}

function getDateValue(date: Date | string | undefined | null): number {
  if (!date) return 0;
  const d = date instanceof Date ? date : new Date(date);
  return isNaN(d.getTime()) ? 0 : d.getTime();
}

function initials(name: string | undefined): string {
  if (!name) return "??";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const second = parts[1]?.[0] ?? "";
  return (first + second).toUpperCase() || "??";
}

export function DashboardClient({ leads }: { leads: LeadView[] }) {
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [tierFilter, setTierFilter] = useState<Set<LeadTier>>(new Set());
  const [statusFilter, setStatusFilter] = useState<Set<LeadStatus>>(new Set());
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastIdRef = useRef(0);
  const [, startTransition] = useTransition();

  const pushToast = (kind: ToastKind, message: string) => {
    toastIdRef.current += 1;
    const id = toastIdRef.current;
    setToasts(prev => [...prev, { id, kind, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3600);
  };

  // Keyboard shortcut: "/" focuses the search input (like GitHub, Linear)
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== "/" || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const tag = (ev.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      ev.preventDefault();
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const hotCount  = leads.filter(l => l.tier === "hot").length;
  const warmCount = leads.filter(l => l.tier === "warm").length;
  const coldCount = leads.filter(l => l.tier === "cold").length;
  const avgScore  = leads.length
    ? Math.round(leads.reduce((s, l) => s + (l.score ?? 0), 0) / leads.length)
    : 0;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = leads.filter(l => {
      if (tierFilter.size > 0 && (!l.tier || !tierFilter.has(l.tier))) return false;
      if (statusFilter.size > 0 && (!l.status || !statusFilter.has(l.status))) return false;
      if (q) {
        const hay = [
          l.fullName ?? "",
          l.email ?? "",
          l.phone ?? "",
          (l.zones ?? []).join(" "),
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    rows.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "score") {
        cmp = (a.score ?? 0) - (b.score ?? 0);
      } else if (sortKey === "receivedAt") {
        cmp = getDateValue(a.receivedAt) - getDateValue(b.receivedAt);
      } else if (sortKey === "tier") {
        cmp = (a.tier ? TIER_CONFIG[a.tier].rank : 0) - (b.tier ? TIER_CONFIG[b.tier].rank : 0);
      } else if (sortKey === "status") {
        cmp = (a.status ? STATUS_CONFIG[a.status].rank : 0) - (b.status ? STATUS_CONFIG[b.status].rank : 0);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return rows;
  }, [leads, search, tierFilter, statusFilter, sortKey, sortDir]);

  function toggleTier(t: LeadTier) {
    setTierFilter(prev => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t); else next.add(t);
      return next;
    });
  }

  function toggleStatus(s: LeadStatus) {
    setStatusFilter(prev => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s); else next.add(s);
      return next;
    });
  }

  function toggleSort(k: SortKey) {
    if (sortKey === k) {
      setSortDir(d => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(k);
      setSortDir(k === "receivedAt" || k === "score" ? "desc" : "asc");
    }
  }

  function toggleExpand(id: string) {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function clearFilters() {
    setSearch("");
    setTierFilter(new Set());
    setStatusFilter(new Set());
  }

  function handleDelete(id: string, name: string) {
    if (!confirm(`¿Borrar el lead de ${name}? Esta acción no se puede deshacer.`)) return;
    setPendingId(id);
    startTransition(async () => {
      const res = await deleteLead(id);
      setPendingId(null);
      if (res.ok) {
        pushToast("success", `Lead de ${name} borrado`);
      } else {
        pushToast("error", `No se pudo borrar: ${res.error ?? "error desconocido"}`);
      }
    });
  }

  function handleStatusChange(id: string, status: LeadStatus, name: string) {
    setPendingId(id);
    startTransition(async () => {
      const res = await updateLeadStatus(id, status);
      setPendingId(null);
      if (res.ok) {
        pushToast("success", `${name} → ${STATUS_CONFIG[status].label}`);
      } else {
        pushToast("error", `No se pudo actualizar: ${res.error ?? "error desconocido"}`);
      }
    });
  }

  const activeFilterCount = tierFilter.size + statusFilter.size + (search ? 1 : 0);

  return (
    <main style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "var(--font-geist-sans, system-ui, sans-serif)" }}>

      {/* ── Header ───────────────────────────────────────────────── */}
      <header style={{
        background: "white",
        borderBottom: "1px solid #e2e8f0",
        padding: "0 24px",
        position: "sticky",
        top: 0,
        zIndex: 20,
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
      }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: "50%",
              background: "linear-gradient(135deg, #f59e0b, #ef4444)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, flexShrink: 0,
            }}>☀️</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: "#0f172a", lineHeight: 1.2 }}>Inmobiliaria del Sol</div>
              <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.2 }}>CRM · Leads cualificados con IA</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <KpiPill emoji="🔥" value={hotCount}  label="Hot"  color="#dc2626" bg="#fee2e2"
              active={tierFilter.has("hot")}  onClick={() => toggleTier("hot")} />
            <KpiPill emoji="🌤" value={warmCount} label="Warm" color="#b45309" bg="#fef3c7"
              active={tierFilter.has("warm")} onClick={() => toggleTier("warm")} />
            <KpiPill emoji="❄️" value={coldCount} label="Cold" color="#475569" bg="#f1f5f9"
              active={tierFilter.has("cold")} onClick={() => toggleTier("cold")} />
            <div style={{ width: 1, height: 24, background: "#e2e8f0", margin: "0 4px" }} />
            <div style={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>
              {leads.length} leads · media <strong style={{ color: "#0f172a" }}>{avgScore}/100</strong>
            </div>
          </div>
        </div>
      </header>

      {/* ── Body ─────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "24px 24px 48px" }}>

        {/* Toolbar: search + filters */}
        <div style={{
          background: "white",
          border: "1px solid #e2e8f0",
          borderRadius: 12,
          padding: 14,
          marginBottom: 16,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
        }}>
          {/* Row 1: search */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
              <svg
                width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
                aria-hidden="true"
                style={{
                  position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)",
                  color: searchFocused ? "#2563eb" : "#94a3b8",
                  pointerEvents: "none",
                  transition: "color 0.15s",
                }}
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                inputMode="search"
                autoComplete="off"
                spellCheck={false}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder="Buscar por nombre, email, teléfono o zona…"
                aria-label="Buscar leads"
                className="crm-focus"
                style={{
                  width: "100%",
                  padding: search ? "10px 40px 10px 38px" : "10px 14px 10px 38px",
                  borderRadius: 8,
                  border: `1px solid ${searchFocused ? "#93c5fd" : "#e2e8f0"}`,
                  fontSize: 14,
                  color: "#0f172a",
                  background: searchFocused ? "white" : "#f8fafc",
                  outline: "none",
                  WebkitAppearance: "none",
                  appearance: "none",
                  boxShadow: searchFocused ? "0 0 0 3px rgba(37, 99, 235, 0.08)" : "none",
                  transition: "border-color 0.15s, background 0.15s, box-shadow 0.15s",
                }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Limpiar búsqueda"
                  className="crm-focus"
                  style={{
                    position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
                    width: 22, height: 22, borderRadius: "50%",
                    border: "none",
                    background: "#e2e8f0",
                    color: "#475569",
                    cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, lineHeight: 1,
                    fontWeight: 600,
                  }}
                >×</button>
              )}
            </div>
            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="crm-focus"
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  border: "1px solid #e2e8f0",
                  background: "white",
                  fontSize: 13,
                  fontWeight: 500,
                  color: "#475569",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                ✕ Limpiar ({activeFilterCount})
              </button>
            )}
          </div>

          {/* Row 2: tier + status chips */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
            <FilterGroup label="Tier">
              <Chip active={tierFilter.has("hot")}  onClick={() => toggleTier("hot")}
                bg={TIER_CONFIG.hot.badgeBg}  text={TIER_CONFIG.hot.badgeText}>🔥 Hot</Chip>
              <Chip active={tierFilter.has("warm")} onClick={() => toggleTier("warm")}
                bg={TIER_CONFIG.warm.badgeBg} text={TIER_CONFIG.warm.badgeText}>🌤 Warm</Chip>
              <Chip active={tierFilter.has("cold")} onClick={() => toggleTier("cold")}
                bg={TIER_CONFIG.cold.badgeBg} text={TIER_CONFIG.cold.badgeText}>❄️ Cold</Chip>
            </FilterGroup>
            <div style={{ width: 1, height: 24, background: "#e2e8f0" }} />
            <FilterGroup label="Estado">
              {STATUS_OPTIONS.map(s => (
                <Chip key={s} active={statusFilter.has(s)} onClick={() => toggleStatus(s)}
                  bg={STATUS_CONFIG[s].bg} text={STATUS_CONFIG[s].text}>
                  {STATUS_CONFIG[s].label}
                </Chip>
              ))}
            </FilterGroup>
          </div>
        </div>

        {/* Table */}
        {leads.length === 0 ? (
          <EmptyState
            icon="📭"
            title="Sin leads todavía"
            text="Los leads aparecerán aquí en cuanto alguien rellene el formulario público."
            ctaLabel="Abrir formulario público"
            ctaHref="/"
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="🔎"
            title="Ningún lead coincide con los filtros"
            text="Prueba a limpiar la búsqueda o desactivar algún filtro activo."
            ctaLabel={`Limpiar filtros (${activeFilterCount})`}
            ctaOnClick={clearFilters}
          />
        ) : (
          <div style={{
            background: "white",
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            overflow: "hidden",
            boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
          }}>
            {/* Result count + a11y live region */}
            <div
              role="status"
              aria-live="polite"
              style={{
                padding: "10px 16px",
                borderBottom: "1px solid #f1f5f9",
                fontSize: 12,
                color: "#64748b",
                background: "#fafafa",
                display: "flex", justifyContent: "space-between", alignItems: "center",
                gap: 12, flexWrap: "wrap",
              }}
            >
              <span>
                Mostrando <strong style={{ color: "#0f172a" }}>{filtered.length}</strong> de {leads.length} leads
                {activeFilterCount > 0 && (
                  <span style={{ marginLeft: 8, color: "#94a3b8" }}>
                    · {activeFilterCount} filtro{activeFilterCount === 1 ? "" : "s"} activo{activeFilterCount === 1 ? "" : "s"}
                  </span>
                )}
              </span>
              <span style={{ fontSize: 11, color: "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
                <kbd style={{
                  fontSize: 10, padding: "1px 6px", borderRadius: 4,
                  border: "1px solid #e2e8f0", background: "white",
                  color: "#475569", fontFamily: "var(--font-geist-mono, ui-monospace, monospace)",
                  fontWeight: 600,
                }}>/</kbd>
                buscar · clic en fila para BANT
              </span>
            </div>

            <div className="crm-table-wrap">

            {/* Header row */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "32px 70px 1fr 100px 140px 1.2fr 90px 130px 70px 70px 40px",
              gap: 8,
              padding: "10px 16px",
              borderBottom: "1px solid #e2e8f0",
              background: "#f8fafc",
              fontSize: 11,
              fontWeight: 700,
              color: "#64748b",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              alignItems: "center",
            }}>
              <span></span>
              <SortHeader label="Score"   active={sortKey === "score"}      dir={sortDir} onClick={() => toggleSort("score")} />
              <span>Lead</span>
              <SortHeader label="Tier"    active={sortKey === "tier"}       dir={sortDir} onClick={() => toggleSort("tier")} />
              <SortHeader label="Estado"  active={sortKey === "status"}     dir={sortDir} onClick={() => toggleSort("status")} />
              <span>Zona</span>
              <span>Tipo</span>
              <span>Presupuesto</span>
              <span>Plazo</span>
              <SortHeader label="Fecha"   active={sortKey === "receivedAt"} dir={sortDir} onClick={() => toggleSort("receivedAt")} align="right" />
              <span></span>
            </div>

            {/* Rows */}
            {filtered.map((lead, idx) => {
              const id = lead.id ?? `row-${idx}`;
              const isExpanded = expanded.has(id);
              const isPending = pendingId === id;
              const tier = lead.tier ?? "cold";
              const tcfg = TIER_CONFIG[tier];
              const status = (lead.status ?? "new") as LeadStatus;
              const animDelay = idx < 12 ? `${idx * 28}ms` : "0ms";

              return (
                <div
                  key={id}
                  className="crm-row"
                  style={{
                    borderBottom: "1px solid #f1f5f9",
                    opacity: isPending ? 0.5 : 1,
                    transition: "opacity 0.15s",
                    animationDelay: animDelay,
                  }}
                >
                  {/* Main row */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "32px 70px 1fr 100px 140px 1.2fr 90px 130px 70px 70px 40px",
                      gap: 8,
                      padding: "12px 16px",
                      alignItems: "center",
                      cursor: "pointer",
                      background: isExpanded ? "#fafbfc" : "white",
                      transition: "background 0.1s",
                    }}
                    onClick={() => toggleExpand(id)}
                  >
                    {/* Expand chevron */}
                    <button
                      type="button"
                      aria-label={isExpanded ? "Contraer detalle del lead" : "Expandir detalle del lead"}
                      aria-expanded={isExpanded}
                      onClick={(e) => { e.stopPropagation(); toggleExpand(id); }}
                      className="crm-focus"
                      style={{
                        width: 24, height: 24, borderRadius: 4,
                        border: "none", background: "transparent",
                        color: "#94a3b8", cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)",
                        transition: "transform 0.15s",
                        fontSize: 12,
                        outline: "none",
                      }}
                    >▶</button>

                    {/* Score */}
                    <div
                      title={`Tier ${tcfg.label} · ${lead.score ?? "—"} / 100`}
                      style={{
                        display: "inline-flex", alignItems: "center", justifyContent: "center",
                        width: 48, height: 32, borderRadius: 8,
                        background: tcfg.badgeBg, color: tcfg.scoreColor,
                        fontWeight: 800, fontSize: 15,
                      }}
                    >{lead.score ?? "—"}</div>

                    {/* Lead identity */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: "50%",
                        background: tcfg.badgeBg, color: tcfg.scoreColor,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 11, fontWeight: 700, flexShrink: 0,
                      }}>{initials(lead.fullName)}</div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{
                          fontSize: 14, fontWeight: 600, color: "#0f172a",
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        }}>{lead.fullName ?? "—"}</div>
                        <div style={{
                          fontSize: 12, color: "#64748b",
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        }}>{lead.email ?? "—"}</div>
                      </div>
                    </div>

                    {/* Tier badge */}
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: 4,
                      padding: "3px 10px", borderRadius: 99,
                      background: tcfg.badgeBg, color: tcfg.badgeText,
                      fontSize: 11, fontWeight: 700, letterSpacing: "0.04em",
                      width: "fit-content",
                    }}>{tcfg.emoji} {tcfg.label}</span>

                    {/* Status selector */}
                    <div onClick={(e) => e.stopPropagation()}>
                      <StatusSelect
                        value={status}
                        disabled={isPending}
                        onChange={(s) => handleStatusChange(id, s, lead.fullName ?? "Lead")}
                      />
                    </div>

                    {/* Zone */}
                    <span style={{
                      fontSize: 13, color: "#475569",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>{(lead.zones ?? []).join(", ") || "—"}</span>

                    {/* Type */}
                    <span style={{ fontSize: 13, color: "#475569" }}>
                      {PROPERTY_LABELS[lead.propertyType ?? ""] ?? "—"}
                    </span>

                    {/* Budget */}
                    <span style={{ fontSize: 13, color: "#475569", whiteSpace: "nowrap" }}>
                      {lead.budgetMin && lead.budgetMax
                        ? `${(lead.budgetMin / 1000).toFixed(0)}k–${(lead.budgetMax / 1000).toFixed(0)}k€`
                        : "—"}
                    </span>

                    {/* Timeline */}
                    <span style={{ fontSize: 12, color: "#64748b" }}>
                      {TIMELINE_LABELS[lead.timeline ?? ""] ?? "—"}
                    </span>

                    {/* Date */}
                    <span suppressHydrationWarning style={{ fontSize: 12, color: "#94a3b8", textAlign: "right" }}>
                      {formatDate(lead.receivedAt as Date | undefined)}
                    </span>

                    {/* Delete */}
                    <button
                      type="button"
                      aria-label={`Borrar lead de ${lead.fullName ?? "este lead"}`}
                      title={`Borrar lead de ${lead.fullName ?? "este lead"}`}
                      disabled={isPending}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(id, lead.fullName ?? "este lead");
                      }}
                      className="crm-focus"
                      style={{
                        width: 28, height: 28, borderRadius: 6,
                        border: "1px solid transparent",
                        background: "transparent", color: "#94a3b8",
                        cursor: isPending ? "not-allowed" : "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 14,
                        transition: "all 0.1s",
                        outline: "none",
                      }}
                      onMouseEnter={(e) => {
                        if (isPending) return;
                        e.currentTarget.style.background = "#fee2e2";
                        e.currentTarget.style.color = "#dc2626";
                        e.currentTarget.style.borderColor = "#fecaca";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.color = "#94a3b8";
                        e.currentTarget.style.borderColor = "transparent";
                      }}
                    >🗑</button>
                  </div>

                  {/* Expanded detail */}
                  {isExpanded && (
                    <ExpandedDetail lead={lead} tier={tier} />
                  )}
                </div>
              );
            })}
            </div>
          </div>
        )}
      </div>

      {/* ── Toast region (a11y polite) ──────────────────────────── */}
      <div
        role="region"
        aria-label="Notificaciones"
        style={{
          position: "fixed",
          bottom: 20,
          right: 20,
          display: "flex",
          flexDirection: "column-reverse",
          gap: 8,
          zIndex: 50,
          pointerEvents: "none",
        }}
      >
        {toasts.map(t => (
          <ToastItem key={t.id} toast={t} />
        ))}
      </div>
    </main>
  );
}

// ─── Sub-components ───────────────────────────────────────────────

function KpiPill({ emoji, value, label, color, bg, active, onClick }: {
  emoji: string;
  value: number;
  label: string;
  color: string;
  bg: string;
  active?: boolean;
  onClick?: () => void;
}) {
  const clickable = typeof onClick === "function";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={clickable ? !!active : undefined}
      title={clickable ? `Filtrar por ${label}` : undefined}
      className={clickable ? "crm-focus" : undefined}
      disabled={!clickable}
      style={{
        display: "flex", alignItems: "center", gap: 6,
        padding: "5px 12px", borderRadius: 99,
        background: bg,
        border: active ? `1.5px solid ${color}` : "1.5px solid transparent",
        cursor: clickable ? "pointer" : "default",
        transition: "transform 0.1s, box-shadow 0.15s, border-color 0.15s",
        boxShadow: active ? `0 0 0 3px ${color}1A` : "none",
        outline: "none",
      }}
      onMouseEnter={(e) => { if (clickable) e.currentTarget.style.transform = "translateY(-1px)"; }}
      onMouseLeave={(e) => { if (clickable) e.currentTarget.style.transform = "translateY(0)"; }}
    >
      <span style={{ fontSize: 14 }}>{emoji}</span>
      <span style={{ fontWeight: 700, fontSize: 14, color }}>{value}</span>
      <span style={{ fontSize: 12, color, opacity: 0.75 }}>{label}</span>
    </button>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{children}</div>
    </div>
  );
}

function Chip({ active, onClick, bg, text, children }: {
  active: boolean;
  onClick: () => void;
  bg: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="crm-focus"
      style={{
        padding: "5px 11px",
        borderRadius: 99,
        border: active ? `1.5px solid ${text}` : "1px solid #e2e8f0",
        background: active ? bg : "white",
        color: active ? text : "#64748b",
        fontSize: 12,
        fontWeight: active ? 700 : 500,
        cursor: "pointer",
        transition: "all 0.1s",
        whiteSpace: "nowrap",
        outline: "none",
      }}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.borderColor = "#cbd5e1"; }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.borderColor = "#e2e8f0"; }}
    >
      {children}
    </button>
  );
}

function SortHeader({ label, active, dir, onClick, align }: {
  label: string;
  active: boolean;
  dir: SortDir;
  onClick: () => void;
  align?: "left" | "right";
}) {
  const ariaSort = active ? (dir === "asc" ? "ascendente" : "descendente") : "sin orden";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Ordenar por ${label}, actualmente ${ariaSort}`}
      className="crm-focus"
      style={{
        background: "transparent",
        border: "none",
        padding: "2px 4px",
        borderRadius: 4,
        fontSize: 11,
        fontWeight: 700,
        color: active ? "#0f172a" : "#64748b",
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        justifyContent: align === "right" ? "flex-end" : "flex-start",
        width: "100%",
        outline: "none",
      }}
    >
      {label}
      <span style={{ fontSize: 10, opacity: active ? 1 : 0.3 }} aria-hidden="true">
        {active ? (dir === "asc" ? "▲" : "▼") : "↕"}
      </span>
    </button>
  );
}

function StatusSelect({ value, disabled, onChange }: {
  value: LeadStatus;
  disabled: boolean;
  onChange: (s: LeadStatus) => void;
}) {
  const cfg = STATUS_CONFIG[value];
  return (
    <div style={{ position: "relative", display: "inline-block", width: "100%" }}>
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as LeadStatus)}
        aria-label={`Cambiar estado del lead (actualmente ${cfg.label})`}
        className="crm-focus"
        style={{
          appearance: "none",
          WebkitAppearance: "none",
          MozAppearance: "none",
          padding: "5px 24px 5px 22px",
          borderRadius: 99,
          border: `1px solid ${cfg.dot}55`,
          background: cfg.bg,
          color: cfg.text,
          fontSize: 11,
          fontWeight: 600,
          cursor: disabled ? "not-allowed" : "pointer",
          width: "100%",
          minWidth: 110,
          outline: "none",
          opacity: disabled ? 0.6 : 1,
          transition: "border-color 0.15s, box-shadow 0.15s",
        }}
        onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.borderColor = cfg.dot; }}
        onMouseLeave={(e) => { if (!disabled) e.currentTarget.style.borderColor = `${cfg.dot}55`; }}
      >
        {STATUS_OPTIONS.map(s => (
          <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
        ))}
      </select>
      <span style={{
        position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)",
        width: 6, height: 6, borderRadius: "50%", background: cfg.dot,
        pointerEvents: "none",
      }} />
      <span style={{
        position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
        fontSize: 8, color: cfg.text, pointerEvents: "none",
      }} aria-hidden="true">▼</span>
    </div>
  );
}

function ExpandedDetail({ lead, tier }: { lead: LeadView; tier: LeadTier }) {
  const tcfg = TIER_CONFIG[tier];
  const bant = lead.bantBreakdown;
  const totalBant = bant ? BANT_FIELDS.reduce((s, f) => s + (bant[f.key] ?? 0), 0) : 0;

  return (
    <div className="crm-expand" style={{
      padding: "16px 20px 18px 56px",
      background: "#fafbfc",
      borderTop: "1px solid #f1f5f9",
      display: "grid",
      gridTemplateColumns: "1fr",
      gap: 14,
    }}>
      {/* Contact + AI reasoning */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div>
          <SectionLabel>Contacto</SectionLabel>
          <div style={{ fontSize: 13, color: "#334155", lineHeight: 1.7 }}>
            <div>📧 <a href={`mailto:${lead.email}`} style={{ color: "#3b82f6", textDecoration: "none" }}>{lead.email ?? "—"}</a></div>
            <div>📞 <a href={`tel:${lead.phone}`} style={{ color: "#3b82f6", textDecoration: "none" }}>{lead.phone ?? "—"}</a></div>
            <div style={{ color: "#64748b", fontSize: 12, marginTop: 4 }}>
              {FINANCING_LABELS[lead.needsFinancing ?? ""] ?? "—"}
            </div>
          </div>
        </div>
        <div>
          <SectionLabel>Análisis del agente IA</SectionLabel>
          <div style={{
            borderLeft: `3px solid ${tcfg.barColor}`,
            paddingLeft: 12,
            fontSize: 13, color: "#334155", lineHeight: 1.55,
          }}>
            {lead.reasoning ?? "—"}
          </div>
        </div>
      </div>

      {/* Comments */}
      {lead.comments && (
        <div>
          <SectionLabel>Comentarios del cliente</SectionLabel>
          <p style={{
            margin: 0, fontSize: 13, color: "#64748b",
            fontStyle: "italic", lineHeight: 1.5,
          }}>&ldquo;{lead.comments}&rdquo;</p>
        </div>
      )}

      {/* BANT */}
      {bant && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <SectionLabel>Desglose BANT-Inmo</SectionLabel>
            <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Total: {totalBant}/100</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 8 }}>
            {BANT_FIELDS.map(({ key, label, max }) => {
              const val = bant[key] ?? 0;
              const pct = Math.round((val / max) * 100);
              return (
                <div key={key} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", lineHeight: 1 }}>
                    {val}<span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 400 }}>/{max}</span>
                  </div>
                  <div style={{ width: "100%", background: "#e2e8f0", borderRadius: 99, height: 6, margin: "5px 0" }}>
                    <div style={{ width: `${pct}%`, background: tcfg.barColor, borderRadius: 99, height: 6, transition: "width 0.3s" }} />
                  </div>
                  <div style={{ fontSize: 10, color: "#94a3b8" }}>{label}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 700, color: "#94a3b8",
      letterSpacing: "0.08em", textTransform: "uppercase",
      marginBottom: 6,
    }}>{children}</div>
  );
}

function EmptyState({ icon, title, text, ctaLabel, ctaHref, ctaOnClick }: {
  icon: string;
  title: string;
  text: string;
  ctaLabel?: string;
  ctaHref?: string;
  ctaOnClick?: () => void;
}) {
  const ctaStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    marginTop: 16,
    padding: "8px 16px",
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    background: "white",
    color: "#1e293b",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    textDecoration: "none",
    transition: "all 0.1s",
  };
  return (
    <div style={{
      background: "white",
      border: "1px solid #e2e8f0",
      borderRadius: 12,
      textAlign: "center",
      padding: "60px 24px",
      color: "#94a3b8",
    }}>
      <div style={{ fontSize: 40, marginBottom: 12 }} aria-hidden="true">{icon}</div>
      <p style={{ fontSize: 16, fontWeight: 600, color: "#64748b", margin: "0 0 6px" }}>{title}</p>
      <p style={{ fontSize: 13, margin: 0, maxWidth: 380, marginInline: "auto" }}>{text}</p>
      {ctaLabel && ctaHref && (
        <a href={ctaHref} className="crm-focus" style={ctaStyle}>{ctaLabel} →</a>
      )}
      {ctaLabel && ctaOnClick && !ctaHref && (
        <button type="button" onClick={ctaOnClick} className="crm-focus" style={ctaStyle}>
          {ctaLabel}
        </button>
      )}
    </div>
  );
}

function ToastItem({ toast }: { toast: Toast }) {
  const cfg: Record<ToastKind, { bg: string; border: string; text: string; icon: string }> = {
    success: { bg: "#ecfdf5", border: "#a7f3d0", text: "#065f46", icon: "✓" },
    error:   { bg: "#fef2f2", border: "#fecaca", text: "#991b1b", icon: "⚠" },
    info:    { bg: "#eff6ff", border: "#bfdbfe", text: "#1e40af", icon: "ℹ" },
  };
  const c = cfg[toast.kind];
  return (
    <div
      role="status"
      className="crm-toast"
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: 10,
        padding: "10px 14px",
        fontSize: 13,
        fontWeight: 500,
        color: c.text,
        boxShadow: "0 10px 24px rgba(15, 23, 42, 0.08), 0 4px 8px rgba(15, 23, 42, 0.04)",
        display: "flex",
        alignItems: "center",
        gap: 8,
        minWidth: 240,
        maxWidth: 360,
        pointerEvents: "auto",
      }}
    >
      <span style={{
        width: 20, height: 20, borderRadius: "50%",
        background: c.text, color: c.bg,
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        fontSize: 11, fontWeight: 700, flexShrink: 0,
      }} aria-hidden="true">{c.icon}</span>
      <span>{toast.message}</span>
    </div>
  );
}
