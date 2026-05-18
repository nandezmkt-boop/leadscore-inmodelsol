export const dynamic = "force-dynamic";

import { getDb } from "@/lib/firebase";
import type { Lead } from "@/types/lead";

const TIER_CONFIG = {
  hot:  {
    emoji: "🔥", label: "HOT",
    headerBg: "#fef2f2", headerBorder: "#fca5a5", headerText: "#991b1b",
    cardBorder: "#fca5a5", cardBg: "#fff7f7",
    badgeBg: "#fee2e2", badgeText: "#991b1b",
    scoreBg: "#fef2f2", scoreText: "#dc2626",
    barColor: "#ef4444",
    reasonBorder: "#fca5a5",
    urgency: "Contactar en < 5 minutos",
  },
  warm: {
    emoji: "🌤", label: "WARM",
    headerBg: "#fffbeb", headerBorder: "#fcd34d", headerText: "#92400e",
    cardBorder: "#fcd34d", cardBg: "#fffef5",
    badgeBg: "#fef3c7", badgeText: "#92400e",
    scoreBg: "#fffbeb", scoreText: "#d97706",
    barColor: "#f59e0b",
    reasonBorder: "#fcd34d",
    urgency: "Contactar en < 24 horas",
  },
  cold: {
    emoji: "❄️", label: "COLD",
    headerBg: "#f8fafc", headerBorder: "#cbd5e1", headerText: "#334155",
    cardBorder: "#e2e8f0", cardBg: "#f8fafc",
    badgeBg: "#f1f5f9", badgeText: "#475569",
    scoreBg: "#f1f5f9", scoreText: "#64748b",
    barColor: "#94a3b8",
    reasonBorder: "#cbd5e1",
    urgency: "Revisión semanal",
  },
};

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
  finca: "Finca / Terreno",
  garaje: "Garaje / Trastero",
};

async function getLeads(): Promise<Partial<Lead>[]> {
  try {
    const db = getDb();
    const snapshot = await db
      .collection("leads")
      .orderBy("score", "desc")
      .limit(50)
      .get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      receivedAt: doc.data().receivedAt?.toDate(),
      qualifiedAt: doc.data().qualifiedAt?.toDate(),
    })) as Partial<Lead>[];
  } catch {
    return getMockLeads();
  }
}

function getMockLeads(): Partial<Lead>[] {
  const now = new Date();
  return [
    {
      id: "lead-001",
      fullName: "María García López",
      email: "maria.garcia@mail.com",
      phone: "+34 612 345 678",
      zones: ["Málaga Centro", "Soho"],
      propertyType: "piso",
      budgetMin: 250000,
      budgetMax: 350000,
      timeline: "immediate",
      needsFinancing: "no",
      comments: "Busco piso moderno en primera línea de playa, preferiblemente con vistas.",
      tier: "hot",
      score: 92,
      reasoning: "Cliente con presupuesto alto, decisión inmediata, sin necesidad de financiación. Alto potencial de cierre en corto plazo.",
      status: "new",
      bantBreakdown: { budget: 20, authority: 9, need: 15, timeline: 20, zone: 10, type: 5, financing: 15, origin: 5 },
      receivedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
    },
    {
      id: "lead-002",
      fullName: "Carlos Rodríguez Márquez",
      email: "carlos.r@empresa.es",
      phone: "+34 645 123 456",
      zones: ["Campanillas", "Campus"],
      propertyType: "casa",
      budgetMin: 400000,
      budgetMax: 550000,
      timeline: "3-6m",
      needsFinancing: "yes",
      comments: "Mudanza programada en 4 meses, necesito vivienda unifamiliar con jardín.",
      tier: "warm",
      score: 68,
      reasoning: "Presupuesto importante, necesidad clara de hipoteca. Timeline moderado pero claro. Producto disponible en zonas buscadas.",
      status: "contacted",
      bantBreakdown: { budget: 20, authority: 8, need: 14, timeline: 16, zone: 8, type: 4, financing: 12, origin: 3 },
      receivedAt: new Date(now.getTime() - 5 * 60 * 60 * 1000),
    },
    {
      id: "lead-003",
      fullName: "Ana Jiménez Torres",
      email: "ana.jimenez@mail.com",
      phone: "+34 634 789 012",
      zones: ["Pedregalejo", "El Palo"],
      propertyType: "local",
      budgetMin: 80000,
      budgetMax: 150000,
      timeline: "6-12m",
      needsFinancing: "yes",
      comments: "Quiero abrir una cafetería, busco local en zona turística.",
      tier: "warm",
      score: 56,
      reasoning: "Presupuesto bajo-medio, timeline largo. Necesidad clara pero mercado especializado. Requiere evaluación comercial adicional.",
      status: "contacted",
      bantBreakdown: { budget: 12, authority: 10, need: 14, timeline: 12, zone: 9, type: 4, financing: 13, origin: 2 },
      receivedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000),
    },
    {
      id: "lead-004",
      fullName: "Pedro Sánchez Gómez",
      email: "p.sanchez@mail.com",
      phone: "+34 667 234 567",
      zones: ["La Malagueta"],
      propertyType: "piso",
      budgetMin: 180000,
      budgetMax: 220000,
      timeline: "exploring",
      needsFinancing: "unknown",
      comments: "Solo explorando opciones, quizás en 2027.",
      tier: "cold",
      score: 32,
      reasoning: "Lead en fase exploratoria, timeline indefinido, financiación por determinar. Requiere nurturing a largo plazo.",
      status: "new",
      bantBreakdown: { budget: 16, authority: 7, need: 10, timeline: 8, zone: 7, type: 3, financing: 8, origin: 2 },
      receivedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000),
    },
  ];
}

function formatDate(date: Date | undefined): string {
  if (!date || !(date instanceof Date) || isNaN(date.getTime())) return "—";
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffH = Math.floor(diffMs / 3600000);
  if (diffH < 1) return "Hace < 1 hora";
  if (diffH < 24) return `Hace ${diffH}h`;
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return "Ayer";
  if (diffD < 7) return `Hace ${diffD} días`;
  return date.toLocaleDateString("es-ES", { day: "2-digit", month: "short" });
}

const BANT_FIELDS = [
  { key: "budget",    label: "Budget",   max: 20 },
  { key: "authority", label: "Authority", max: 10 },
  { key: "need",      label: "Need",     max: 15 },
  { key: "timeline",  label: "Timeline", max: 20 },
  { key: "zone",      label: "Zona",     max: 10 },
  { key: "type",      label: "Tipo",     max: 5  },
  { key: "financing", label: "Financ.",  max: 15 },
  { key: "origin",    label: "Origen",   max: 5  },
];

export default async function DashboardPage() {
  const leads = await getLeads();

  const hotCount  = leads.filter(l => l.tier === "hot").length;
  const warmCount = leads.filter(l => l.tier === "warm").length;
  const coldCount = leads.filter(l => l.tier === "cold").length;
  const avgScore  = leads.length
    ? Math.round(leads.reduce((s, l) => s + (l.score ?? 0), 0) / leads.length)
    : 0;

  return (
    <main style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "var(--font-geist-sans, system-ui, sans-serif)" }}>

      {/* ── Header ─────────────────────────────────────────────── */}
      <header style={{
        background: "white",
        borderBottom: "1px solid #e2e8f0",
        padding: "0 24px",
        position: "sticky",
        top: 0,
        zIndex: 10,
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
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
            <KpiPill emoji="🔥" value={hotCount}  label="Hot"  color="#dc2626" bg="#fee2e2" />
            <KpiPill emoji="🌤" value={warmCount} label="Warm" color="#b45309" bg="#fef3c7" />
            <KpiPill emoji="❄️" value={coldCount} label="Cold" color="#475569" bg="#f1f5f9" />
            <div style={{ width: 1, height: 24, background: "#e2e8f0", margin: "0 4px" }} />
            <div style={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>
              {leads.length} leads · media <strong style={{ color: "#0f172a" }}>{avgScore}/100</strong>
            </div>
          </div>
        </div>
      </header>

      {/* ── Body ───────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>

        {leads.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#94a3b8" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
            <p style={{ fontSize: 18, fontWeight: 600, color: "#64748b", margin: "0 0 8px" }}>Sin leads todavía</p>
            <p style={{ fontSize: 14, margin: 0 }}>Los leads aparecerán aquí en cuanto alguien rellene el formulario.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {leads.map((lead) => {
              const cfg = TIER_CONFIG[lead.tier ?? "cold"];
              const receivedAt = lead.receivedAt instanceof Date ? lead.receivedAt : (lead.receivedAt ? new Date(lead.receivedAt as unknown as string) : undefined);
              const bant = lead.bantBreakdown;
              const totalBant = bant ? BANT_FIELDS.reduce((s, f) => s + (bant[f.key as keyof typeof bant] ?? 0), 0) : 0;

              return (
                <div key={lead.id} style={{
                  background: "white",
                  border: `1px solid ${cfg.cardBorder}`,
                  borderRadius: 16,
                  overflow: "hidden",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
                }}>

                  {/* Card header strip */}
                  <div style={{
                    background: cfg.headerBg,
                    borderBottom: `1px solid ${cfg.cardBorder}`,
                    padding: "12px 20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 4,
                        padding: "3px 10px", borderRadius: 99,
                        background: cfg.badgeBg, color: cfg.badgeText,
                        fontSize: 12, fontWeight: 700, letterSpacing: "0.04em",
                      }}>{cfg.emoji} {cfg.label}</span>
                      <span style={{ fontWeight: 700, fontSize: 16, color: "#0f172a" }}>{lead.fullName}</span>
                      <span style={{ fontSize: 13, color: "#64748b" }}>{lead.email}</span>
                      <span style={{ fontSize: 13, color: "#94a3b8" }}>·</span>
                      <span style={{ fontSize: 13, color: "#64748b" }}>{lead.phone}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                      <StatusBadge status={lead.status} />
                      <span style={{ fontSize: 12, color: "#94a3b8" }}>{formatDate(receivedAt)}</span>
                    </div>
                  </div>

                  {/* Card body */}
                  <div style={{ padding: "16px 20px", display: "grid", gridTemplateColumns: "1fr auto", gap: 20, alignItems: "start" }}>

                    {/* Left: details */}
                    <div style={{ minWidth: 0 }}>
                      {/* Tags row */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
                        <Tag icon="📍" text={(lead.zones ?? []).join(", ")} />
                        <Tag icon="🏠" text={PROPERTY_LABELS[lead.propertyType ?? ""] ?? (lead.propertyType ?? "")} />
                        <Tag icon="💰" text={`${lead.budgetMin?.toLocaleString("es-ES")}€ – ${lead.budgetMax?.toLocaleString("es-ES")}€`} />
                        <Tag icon="⏱" text={TIMELINE_LABELS[lead.timeline ?? ""] ?? (lead.timeline ?? "")} />
                        <Tag icon="🏦" text={FINANCING_LABELS[lead.needsFinancing ?? ""] ?? (lead.needsFinancing ?? "")} />
                      </div>

                      {/* AI reasoning */}
                      <div style={{
                        borderLeft: `3px solid ${cfg.reasonBorder}`,
                        background: "#f8fafc",
                        borderRadius: "0 8px 8px 0",
                        padding: "10px 14px",
                        marginBottom: lead.comments ? 12 : 0,
                      }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 4 }}>Análisis del agente IA</div>
                        <p style={{ margin: 0, fontSize: 13, color: "#334155", lineHeight: 1.55 }}>{lead.reasoning}</p>
                      </div>

                      {/* Comments */}
                      {lead.comments && (
                        <p style={{ margin: 0, fontSize: 13, color: "#64748b", fontStyle: "italic", paddingLeft: 4 }}>
                          &ldquo;{lead.comments}&rdquo;
                        </p>
                      )}
                    </div>

                    {/* Right: score */}
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, minWidth: 72 }}>
                      <div style={{
                        width: 72, height: 72,
                        borderRadius: "50%",
                        background: cfg.scoreBg,
                        border: `3px solid ${cfg.cardBorder}`,
                        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                      }}>
                        <div style={{ fontSize: 26, fontWeight: 900, color: cfg.scoreText, lineHeight: 1 }}>{lead.score}</div>
                        <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 500 }}>/100</div>
                      </div>
                      <div style={{ fontSize: 11, color: "#94a3b8", textAlign: "center", lineHeight: 1.3 }}>{cfg.urgency}</div>
                    </div>
                  </div>

                  {/* BANT breakdown */}
                  {bant && (
                    <div style={{
                      borderTop: "1px solid #f1f5f9",
                      padding: "12px 20px",
                      background: "#fafafa",
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", letterSpacing: "0.07em", textTransform: "uppercase" }}>Desglose BANT-Inmo</span>
                        <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Total: {totalBant}/100</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 8 }}>
                        {BANT_FIELDS.map(({ key, label, max }) => {
                          const val = bant[key as keyof typeof bant] ?? 0;
                          const pct = Math.round((val / max) * 100);
                          return (
                            <div key={key} style={{ textAlign: "center" }}>
                              <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", lineHeight: 1 }}>
                                {val}<span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 400 }}>/{max}</span>
                              </div>
                              <div style={{ width: "100%", background: "#e2e8f0", borderRadius: 99, height: 6, margin: "5px 0" }}>
                                <div style={{ width: `${pct}%`, background: cfg.barColor, borderRadius: 99, height: 6, transition: "width 0.3s" }} />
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
            })}
          </div>
        )}
      </div>
    </main>
  );
}

function KpiPill({ emoji, value, label, color, bg }: { emoji: string; value: number; label: string; color: string; bg: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 99, background: bg }}>
      <span style={{ fontSize: 14 }}>{emoji}</span>
      <span style={{ fontWeight: 700, fontSize: 14, color }}>{value}</span>
      <span style={{ fontSize: 12, color, opacity: 0.75 }}>{label}</span>
    </div>
  );
}

function Tag({ icon, text }: { icon: string; text: string }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "4px 10px", borderRadius: 99,
      background: "#f1f5f9", color: "#475569",
      fontSize: 12, fontWeight: 500,
    }}>
      {icon} {text}
    </span>
  );
}

function StatusBadge({ status }: { status?: string }) {
  const isNew = status === "new";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "3px 9px", borderRadius: 99, fontSize: 11, fontWeight: 600,
      background: isNew ? "#fef3c7" : "#dcfce7",
      color: isNew ? "#92400e" : "#166534",
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: isNew ? "#f59e0b" : "#22c55e", display: "inline-block" }} />
      {isNew ? "Nuevo" : "Contactado"}
    </span>
  );
}
