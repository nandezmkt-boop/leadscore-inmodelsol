import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";
import type { LeadFormData, QualificationResult } from "@/types/lead";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY ?? "" });

const PROMPT_VERSION = "qualifier-v1.1";
const MODEL = "gemini-2.5-flash";

function buildPrompt(lead: Partial<LeadFormData>): string {
  const promptPath = path.join(process.cwd(), "prompts", "qualifier.md");
  const promptTemplate = fs.readFileSync(promptPath, "utf-8");
  return `${promptTemplate}\n\n\`\`\`json\n${JSON.stringify(lead, null, 2)}\n\`\`\``;
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function callGemini(prompt: string, attempt = 1): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });
    const text = response.text;
    if (!text) throw new Error("El modelo devolvió una respuesta vacía");
    return text;
  } catch (err) {
    const error = err as { status?: number; message?: string };
    // Reintentar en 503 (saturación temporal) hasta 3 veces
    if (error.status === 503 && attempt < 4) {
      const delay = attempt * 2000;
      console.log(`[qualifier] 503 saturación, reintento ${attempt}/3 en ${delay}ms...`);
      await sleep(delay);
      return callGemini(prompt, attempt + 1);
    }
    throw err;
  }
}

export async function qualifyLead(leadData: Partial<LeadFormData>): Promise<QualificationResult> {
  const prompt = buildPrompt(leadData);
  const text = await callGemini(prompt);

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error(`El modelo no devolvió JSON válido. Respuesta: ${text.slice(0, 200)}`);

  let result;
  try {
    result = JSON.parse(jsonMatch[0]);
  } catch {
    throw new Error(`JSON inválido del modelo: ${jsonMatch[0].slice(0, 200)}`);
  }

  if (typeof result.score !== "number" || !result.tier || !result.reasoning) {
    throw new Error(`Estructura JSON incorrecta: ${JSON.stringify(result).slice(0, 200)}`);
  }

  const breakdown = result.bantBreakdown ?? {};
  // Fallback de seguridad: si el modelo no devuelve strategicReview, lo calculamos
  // del lado del servidor con la misma regla que el prompt v1.1 — perfil financiero
  // sólido (budget + timeline + financing >= 35) penalizado únicamente por zona.
  const financialStrength =
    Number(breakdown.budget ?? 0) +
    Number(breakdown.timeline ?? 0) +
    Number(breakdown.financing ?? 0);
  const inferredStrategicReview =
    result.tier === "cold" &&
    Number(breakdown.zone ?? 10) <= 4 &&
    financialStrength >= 35;
  const strategicReview =
    typeof result.strategicReview === "boolean"
      ? result.strategicReview
      : inferredStrategicReview;

  return {
    score: Math.min(100, Math.max(0, Math.round(Number(result.score)))),
    tier: result.tier,
    reasoning: result.reasoning,
    bantBreakdown: breakdown,
    strategicReview,
    modelUsed: MODEL,
    promptVersion: PROMPT_VERSION,
  };
}
