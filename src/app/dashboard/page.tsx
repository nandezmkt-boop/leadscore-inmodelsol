export const dynamic = "force-dynamic";

import { getDb } from "@/lib/firebase";
import type { Lead } from "@/types/lead";
import { DashboardClient } from "./dashboard-client";

const TIMESTAMP_FIELDS = [
  "receivedAt",
  "qualifiedAt",
  "contactedAt",
  "notifiedAt",
  "gdprConsentTimestamp",
] as const;

function toDateOrNull(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "object" && value !== null && "toDate" in value && typeof (value as { toDate: unknown }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

async function getLeads(): Promise<Partial<Lead>[]> {
  try {
    const db = getDb();
    const snapshot = await db
      .collection("leads")
      .orderBy("score", "desc")
      .limit(50)
      .get();

    return snapshot.docs.map(doc => {
      const data = doc.data();
      const converted: Record<string, unknown> = { ...data, id: doc.id };
      for (const field of TIMESTAMP_FIELDS) {
        converted[field] = toDateOrNull(data[field]);
      }
      return converted as Partial<Lead>;
    });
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

export default async function DashboardPage() {
  const leads = await getLeads();
  return <DashboardClient leads={leads} />;
}
