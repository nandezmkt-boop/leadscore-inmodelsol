import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/firebase";
import { qualifyLead } from "@/lib/qualifier";
import { sendLeadNotification, sendClientConfirmation } from "@/lib/email";
import type { LeadFormData } from "@/types/lead";

export async function POST(req: NextRequest) {
  const receivedAt = new Date();

  let body: LeadFormData;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo de la petición inválido" }, { status: 400 });
  }

  if (!body.gdprConsent) {
    return NextResponse.json({ error: "Se requiere consentimiento RGPD" }, { status: 400 });
  }
  if (!body.fullName || !body.email || !body.phone) {
    return NextResponse.json({ error: "Faltan campos obligatorios" }, { status: 400 });
  }

  // 1. Cualificar con Gemini (obligatorio — si falla, devuelve error)
  let qualification;
  try {
    qualification = await qualifyLead({
      fullName: body.fullName,
      zones: body.zones,
      propertyType: body.propertyType,
      budgetMin: body.budgetMin,
      budgetMax: body.budgetMax,
      timeline: body.timeline,
      needsFinancing: body.needsFinancing,
      comments: body.comments,
      origin: body.origin,
    });
  } catch (geminiError) {
    const msg = geminiError instanceof Error ? geminiError.message : String(geminiError);
    console.error("[qualify] Gemini error:", msg);
    return NextResponse.json({ error: `Error en IA: ${msg}` }, { status: 500 });
  }

  const qualifiedAt = new Date();

  // 2. Guardar en Firestore (no-fatal — si falla el lead igual se muestra)
  let docId = `local-${Date.now()}`;
  try {
    const db = getDb();
    const docRef = await db.collection("leads").add({
      ...body,
      gdprConsent: true,
      gdprConsentTimestamp: receivedAt,
      ...qualification,
      status: "new",
      assignedTo: null,
      contactedAt: null,
      contactedNote: null,
      receivedAt,
      qualifiedAt,
      notifiedAt: null,
    });
    docId = docRef.id;
  } catch (fbError) {
    console.error("[qualify] Firebase error (non-fatal):", fbError instanceof Error ? fbError.message : fbError);
  }

  // 3a. Notificar al equipo comercial si es Hot o Warm (no-fatal)
  if (qualification.tier === "hot" || qualification.tier === "warm") {
    try {
      await sendLeadNotification({ id: docId, ...body, gdprConsent: true, ...qualification });
    } catch (emailError) {
      console.error("[qualify] Email comercial error (non-fatal):", emailError instanceof Error ? emailError.message : emailError);
    }
  }

  // 3b. Confirmación al cliente — siempre (no-fatal)
  try {
    await sendClientConfirmation({ fullName: body.fullName, email: body.email });
  } catch (emailError) {
    console.error("[qualify] Email cliente error (non-fatal):", emailError instanceof Error ? emailError.message : emailError);
  }

  return NextResponse.json({
    id: docId,
    score: qualification.score,
    tier: qualification.tier,
    reasoning: qualification.reasoning,
    qualifiedAt: qualifiedAt.toISOString(),
  });
}
