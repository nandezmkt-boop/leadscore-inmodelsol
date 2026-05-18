import { Resend } from "resend";
import type { Lead } from "@/types/lead";

const resend = new Resend(process.env.RESEND_API_KEY);

const TIER_EMOJI: Record<string, string> = {
  hot: "🔥",
  warm: "🌤",
  cold: "❄️",
};

const TIER_LABEL: Record<string, string> = {
  hot: "HOT — Contactar en < 5 minutos",
  warm: "WARM — Contactar en < 24 horas",
  cold: "COLD — Revisión semanal",
};

export async function sendLeadNotification(lead: Partial<Lead> & { id: string }) {
  const emoji = TIER_EMOJI[lead.tier ?? "cold"];
  const label = TIER_LABEL[lead.tier ?? "cold"];

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: ${lead.tier === "hot" ? "#dc2626" : lead.tier === "warm" ? "#d97706" : "#2563eb"}; padding: 16px 24px; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 20px;">${emoji} Nuevo lead ${label}</h1>
      </div>
      <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
        <p style="font-size: 28px; font-weight: bold; color: #111827; margin: 0 0 4px 0;">Score: ${lead.score}/100</p>
        <p style="color: #6b7280; margin: 0 0 20px 0;">${lead.tier?.toUpperCase()} — Tier de cualificación</p>

        <h2 style="font-size: 14px; font-weight: 600; color: #374151; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.05em;">Datos del cliente</h2>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr><td style="padding: 6px 0; color: #6b7280; width: 40%;">Nombre</td><td style="padding: 6px 0; font-weight: 500;">${lead.fullName}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Email</td><td style="padding: 6px 0; font-weight: 500;">${lead.email}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Teléfono</td><td style="padding: 6px 0; font-weight: 500;">${lead.phone}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Zonas</td><td style="padding: 6px 0; font-weight: 500;">${lead.zones?.join(", ")}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Inmueble</td><td style="padding: 6px 0; font-weight: 500;">${lead.propertyType} · ${lead.budgetMin?.toLocaleString("es-ES")}€ – ${lead.budgetMax?.toLocaleString("es-ES")}€</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Plazo</td><td style="padding: 6px 0; font-weight: 500;">${lead.timeline}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Financiación</td><td style="padding: 6px 0; font-weight: 500;">${lead.needsFinancing}</td></tr>
        </table>

        <h2 style="font-size: 14px; font-weight: 600; color: #374151; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.05em;">Razonamiento del agente IA</h2>
        <p style="background: #f9fafb; border-left: 4px solid #6b7280; padding: 12px 16px; margin: 0 0 20px 0; color: #374151; border-radius: 0 4px 4px 0;">${lead.reasoning}</p>

        ${lead.comments ? `<h2 style="font-size: 14px; font-weight: 600; color: #374151; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.05em;">Comentarios del cliente</h2><p style="margin: 0 0 20px 0; color: #374151;">${lead.comments}</p>` : ""}

        <p style="margin: 0; font-size: 12px; color: #9ca3af;">Recibido el ${new Date().toLocaleString("es-ES")} · CRM Inmobiliaria del Sol</p>
      </div>
    </div>
  `;

  await resend.emails.send({
    from: `CRM Leads <${process.env.RESEND_FROM ?? "onboarding@resend.dev"}>`,
    to: process.env.SALES_EMAIL ?? "comercial@inmobiliariadelsolcrm.com",
    subject: `${emoji} Nuevo lead ${lead.tier?.toUpperCase()} — ${lead.fullName} (Score: ${lead.score}/100)`,
    html,
  });
}

export async function sendClientConfirmation(lead: { fullName: string; email: string }) {
  const firstName = lead.fullName.split(" ")[0];

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a;">
      <div style="background: linear-gradient(135deg, #f59e0b, #ef4444); padding: 28px 32px; border-radius: 12px 12px 0 0; text-align: center;">
        <div style="font-size: 32px; margin-bottom: 8px;">☀️</div>
        <h1 style="color: white; margin: 0; font-size: 22px; font-weight: 700;">¡Hemos recibido tu solicitud!</h1>
        <p style="color: rgba(255,255,255,0.85); margin: 6px 0 0; font-size: 14px;">Inmobiliaria del Sol · Málaga</p>
      </div>
      <div style="border: 1px solid #e2e8f0; border-top: none; padding: 32px; border-radius: 0 0 12px 12px; background: #fff;">
        <p style="font-size: 16px; margin: 0 0 16px; color: #0f172a;">Hola ${firstName},</p>
        <p style="font-size: 15px; margin: 0 0 16px; color: #334155; line-height: 1.6;">
          Gracias por tu interés. Tu solicitud ha sido registrada correctamente y uno de nuestros asesores
          se pondrá en contacto contigo a la mayor brevedad.
        </p>
        <div style="background: #f8fafc; border-radius: 10px; padding: 18px 20px; margin: 20px 0; border: 1px solid #e2e8f0;">
          <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.06em;">¿Qué pasa ahora?</p>
          <ul style="margin: 0; padding: 0 0 0 18px; font-size: 14px; color: #475569; line-height: 2;">
            <li>Revisamos tu solicitud con nuestra IA especializada</li>
            <li>Un asesor personal se pone en contacto contigo</li>
            <li>Buscamos las mejores opciones para tu perfil</li>
          </ul>
        </div>
        <p style="font-size: 14px; color: #64748b; margin: 0 0 4px;">¿Tienes alguna pregunta urgente?</p>
        <p style="font-size: 14px; margin: 0 0 24px;">
          <a href="tel:+34951234567" style="color: #f59e0b; font-weight: 600; text-decoration: none;">📞 +34 951 234 567</a>
          &nbsp;·&nbsp;
          <a href="mailto:info@inmobiliarialdelsol.es" style="color: #f59e0b; font-weight: 600; text-decoration: none;">✉️ info@inmobiliarialdelsol.es</a>
        </p>
        <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 24px 0;" />
        <p style="margin: 0; font-size: 12px; color: #94a3b8; text-align: center;">
          Inmobiliaria del Sol · Málaga, España<br/>
          Has recibido este email porque rellenaste nuestro formulario de contacto.
        </p>
      </div>
    </div>
  `;

  await resend.emails.send({
    from: `Inmobiliaria del Sol <${process.env.RESEND_FROM ?? "onboarding@resend.dev"}>`,
    to: lead.email,
    subject: `☀️ Hemos recibido tu solicitud, ${firstName}`,
    html,
  });
}
