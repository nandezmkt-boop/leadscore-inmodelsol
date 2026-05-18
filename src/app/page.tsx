"use client";

import { useState, useEffect, useRef } from "react";
import {
  Home as HomeIcon, Building2, Store, Briefcase, TreePine, Box,
  Check, ArrowLeft, ArrowRight, Loader2, Mail, Phone, User,
  MapPin, Wallet, Clock, MessageSquare, Sparkles, Shield, Sun,
} from "lucide-react";

const ZONES = [
  "Málaga Centro", "Soho", "Pedregalejo", "El Palo", "Teatinos",
  "Campus", "Churriana", "Campanillas", "El Limonar", "La Malagueta",
];

const PROPERTY_TYPES = [
  { value: "piso", label: "Piso", icon: Building2 },
  { value: "casa", label: "Casa", icon: HomeIcon },
  { value: "local", label: "Local comercial", icon: Store },
  { value: "oficina", label: "Oficina", icon: Briefcase },
  { value: "terreno", label: "Terreno", icon: TreePine },
  { value: "otro", label: "Otro", icon: Box },
];

const TIMELINES = [
  { value: "immediate", label: "Ya mismo", description: "Quiero mudarme cuanto antes" },
  { value: "1-3m", label: "En 1 a 3 meses", description: "Decisión a corto plazo" },
  { value: "3-6m", label: "En 3 a 6 meses", description: "Planificando con calma" },
  { value: "6-12m", label: "En 6 a 12 meses", description: "A medio plazo" },
  { value: "exploring", label: "Solo explorando", description: "Sin prisa, mirando opciones" },
];

const FINANCING_OPTIONS = [
  { value: "no", label: "Capital propio", description: "Pago al contado" },
  { value: "yes", label: "Necesito hipoteca", description: "Voy a financiar la compra" },
  { value: "unknown", label: "Aún no lo sé", description: "Lo estoy valorando" },
];

const STEPS = ["Datos", "Inmueble", "Zona y plazo", "Presupuesto", "Detalles"];

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  propertyType: string;
  zones: string[];
  timeline: string;
  budgetMin: string;
  budgetMax: string;
  needsFinancing: string;
  comments: string;
  gdprConsent: boolean;
}

const INITIAL_DATA: FormData = {
  fullName: "",
  email: "",
  phone: "",
  propertyType: "",
  zones: [],
  timeline: "",
  budgetMin: "",
  budgetMax: "",
  needsFinancing: "",
  comments: "",
  gdprConsent: false,
};

interface Result {
  score: number;
  tier: "hot" | "warm" | "cold";
  reasoning: string;
}

const TIER_CONFIG = {
  hot: {
    emoji: "🔥",
    title: "¡Te llamamos en minutos!",
    message: "Tu solicitud encaja perfectamente con nuestra cartera. Un comercial se pondrá en contacto contigo en los próximos 5 minutos.",
    bg: "from-rose-50 via-orange-50 to-amber-50",
    accent: "text-rose-700",
    badge: "bg-rose-100 text-rose-700 border-rose-200",
  },
  warm: {
    emoji: "🌤️",
    title: "Te contactamos hoy mismo",
    message: "Hemos analizado tu búsqueda y vamos a preparar opciones para ti. Te llamaremos en menos de 24 horas.",
    bg: "from-amber-50 via-yellow-50 to-orange-50",
    accent: "text-amber-700",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
  },
  cold: {
    emoji: "✨",
    title: "Hemos recibido tu solicitud",
    message: "Estaremos atentos a tu búsqueda. Cuando encontremos algo que encaje contigo, te avisaremos sin comprometerte a nada.",
    bg: "from-sky-50 via-blue-50 to-indigo-50",
    accent: "text-sky-700",
    badge: "bg-sky-100 text-sky-700 border-sky-200",
  },
};

export default function CapturePage() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(INITIAL_DATA);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [serverError, setServerError] = useState("");
  const stepRef = useRef<HTMLDivElement>(null);

  const update = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setData(prev => ({ ...prev, [key]: value }));
    if (errors[key as string]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[key as string];
        return next;
      });
    }
  };

  const toggleZone = (zone: string) => {
    update("zones", data.zones.includes(zone) ? data.zones.filter(z => z !== zone) : [...data.zones, zone]);
  };

  const validateStep = (s: number): Record<string, string> => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!data.fullName.trim() || data.fullName.trim().length < 3) e.fullName = "Necesitamos tu nombre completo";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = "El email no parece válido";
      if (!/^[+\d\s()-]{9,20}$/.test(data.phone)) e.phone = "El teléfono no parece válido";
    }
    if (s === 1) {
      if (!data.propertyType) e.propertyType = "Elige un tipo de inmueble";
    }
    if (s === 2) {
      if (data.zones.length === 0) e.zones = "Selecciona al menos una zona";
      if (!data.timeline) e.timeline = "Elige un plazo";
    }
    if (s === 3) {
      const min = Number(data.budgetMin);
      const max = Number(data.budgetMax);
      if (!min || min <= 0) e.budgetMin = "Pon un presupuesto mínimo";
      if (!max || max <= 0) e.budgetMax = "Pon un presupuesto máximo";
      if (min && max && min > max) e.budgetMax = "El máximo debe ser mayor que el mínimo";
      if (!data.needsFinancing) e.needsFinancing = "Elige una opción";
    }
    if (s === 4) {
      if (!data.gdprConsent) e.gdprConsent = "Debes aceptar el tratamiento de datos para continuar";
    }
    return e;
  };

  const next = () => {
    const e = validateStep(step);
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    setErrors({});
    setStep(s => Math.min(STEPS.length - 1, s + 1));
  };

  const prev = () => {
    setErrors({});
    setStep(s => Math.max(0, s - 1));
  };

  const submit = async () => {
    const e = validateStep(4);
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    setSubmitting(true);
    setServerError("");
    try {
      const res = await fetch("/api/qualify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          budgetMin: Number(data.budgetMin),
          budgetMax: Number(data.budgetMax),
          origin: "web",
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Error al enviar");
      setResult({ score: json.score, tier: json.tier, reasoning: json.reasoning });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Error al enviar");
    } finally {
      setSubmitting(false);
    }
  };

  // Enter key advances only from text inputs (avoids conflict with buttons/checkboxes)
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== "Enter" || ev.shiftKey) return;
      if (submitting) return;
      const target = ev.target as HTMLElement;
      if (target.tagName !== "INPUT") return;
      const inputType = (target as HTMLInputElement).type;
      if (inputType === "checkbox" || inputType === "radio") return;
      ev.preventDefault();
      if (step === STEPS.length - 1) submit();
      else next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, data, submitting]); // eslint-disable-line react-hooks/exhaustive-deps

  // Animate step entrance
  useEffect(() => {
    if (stepRef.current) {
      stepRef.current.classList.remove("step-enter");
      void stepRef.current.offsetWidth;
      stepRef.current.classList.add("step-enter");
    }
  }, [step]);

  // ── Success screen ────────────────────────────────────
  if (result) {
    const cfg = TIER_CONFIG[result.tier];
    return (
      <main className={`min-h-screen bg-gradient-to-br ${cfg.bg} flex items-center justify-center p-4`}>
        <div className="max-w-lg w-full bg-white rounded-3xl shadow-xl p-10 text-center score-pop">
          <div className="text-7xl mb-6">{cfg.emoji}</div>
          <h1 className={`text-3xl font-bold mb-3 ${cfg.accent}`}>{cfg.title}</h1>
          <p className="text-slate-600 mb-8 text-base leading-relaxed">{cfg.message}</p>
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border ${cfg.badge}`}>
            <Sparkles className="w-3.5 h-3.5" />
            Tu solicitud ha sido analizada por inteligencia artificial
          </div>
          <div className="mt-10 pt-6 border-t border-slate-100">
            <p className="text-xs text-slate-400">
              Recibirás un email de confirmación en <span className="font-medium text-slate-600">{data.email}</span>
            </p>
          </div>
        </div>
      </main>
    );
  }

  // ── Wizard ────────────────────────────────────────────
  const currentErrors = errors;

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/40 flex flex-col">
      {/* Header */}
      <header className="px-6 py-5 border-b border-slate-200/60 bg-white/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center shadow-sm">
              <Sun className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight">Inmobiliaria del Sol</h1>
              <p className="text-xs text-slate-500 leading-tight">Málaga · Encuentra tu próximo hogar</p>
            </div>
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            <span className="font-semibold text-slate-700">{step + 1}</span> / {STEPS.length}
          </p>
        </div>
      </header>

      {/* Progress bar */}
      <div className="px-6 pt-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex gap-1.5">
            {STEPS.map((label, i) => (
              <div key={i} className="flex-1">
                <div className={`h-1.5 rounded-full transition-all duration-500 ${
                  i < step ? "bg-blue-600" : i === step ? "bg-blue-600" : "bg-slate-200"
                }`} />
                <p className={`text-[10px] mt-2 uppercase tracking-wider font-medium transition-colors hidden sm:block ${
                  i === step ? "text-blue-700" : i < step ? "text-slate-500" : "text-slate-300"
                }`}>
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 py-10">
        <div ref={stepRef} className="max-w-2xl mx-auto step-enter">

          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-3">
                  Hola, <span className="text-blue-600">¿cómo te llamas?</span>
                </h2>
                <p className="text-slate-600 text-lg">
                  Empecemos por conocerte. Solo te llevará un minuto.
                </p>
              </div>
              <div className="space-y-3">
                <Field
                  icon={User}
                  label="Nombre completo"
                  placeholder="María García López"
                  value={data.fullName}
                  onChange={v => update("fullName", v)}
                  error={currentErrors.fullName}
                  autoFocus
                />
                <Field
                  icon={Mail}
                  label="Email"
                  type="email"
                  placeholder="maria@ejemplo.com"
                  value={data.email}
                  onChange={v => update("email", v)}
                  error={currentErrors.email}
                />
                <Field
                  icon={Phone}
                  label="Teléfono"
                  type="tel"
                  placeholder="+34 612 345 678"
                  value={data.phone}
                  onChange={v => update("phone", v)}
                  error={currentErrors.phone}
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-3">
                  ¿Qué tipo de <span className="text-blue-600">inmueble buscas?</span>
                </h2>
                <p className="text-slate-600 text-lg">
                  Elige la opción que mejor se ajuste a lo que quieres.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {PROPERTY_TYPES.map(opt => {
                  const Icon = opt.icon;
                  const selected = data.propertyType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => update("propertyType", opt.value)}
                      className={`p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-2.5 ${
                        selected
                          ? "border-blue-600 bg-blue-50 shadow-md shadow-blue-100 scale-[1.02]"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
                      }`}
                    >
                      <Icon className={`w-7 h-7 transition-colors ${selected ? "text-blue-600" : "text-slate-400"}`} strokeWidth={1.75} />
                      <span className={`text-sm font-medium ${selected ? "text-blue-700" : "text-slate-700"}`}>
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              {currentErrors.propertyType && <p className="text-rose-600 text-sm">{currentErrors.propertyType}</p>}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-3">
                  ¿<span className="text-blue-600">Dónde y cuándo</span> te imaginas viviendo?
                </h2>
                <p className="text-slate-600 text-lg">
                  Cuéntanos las zonas que te interesan y tu plazo objetivo.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <label className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  Zonas de interés
                  <span className="text-slate-400 font-normal text-xs ml-1">puedes elegir varias</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {ZONES.map(zone => {
                    const selected = data.zones.includes(zone);
                    return (
                      <button
                        key={zone}
                        type="button"
                        onClick={() => toggleZone(zone)}
                        className={`px-3.5 py-1.5 rounded-full text-sm border transition-all ${
                          selected
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : "bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:bg-slate-50"
                        }`}
                      >
                        {zone}
                      </button>
                    );
                  })}
                </div>
                {currentErrors.zones && <p className="text-rose-600 text-sm mt-3">{currentErrors.zones}</p>}
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <label className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-slate-400" />
                  ¿Cuándo te gustaría mudarte?
                </label>
                <div className="space-y-2">
                  {TIMELINES.map(opt => (
                    <SelectCard
                      key={opt.value}
                      label={opt.label}
                      description={opt.description}
                      selected={data.timeline === opt.value}
                      onClick={() => update("timeline", opt.value)}
                    />
                  ))}
                </div>
                {currentErrors.timeline && <p className="text-rose-600 text-sm mt-3">{currentErrors.timeline}</p>}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-3">
                  Hablemos de <span className="text-blue-600">números</span>
                </h2>
                <p className="text-slate-600 text-lg">
                  Esto nos ayuda a mostrarte opciones que encajen contigo.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <label className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-slate-400" />
                  Rango de presupuesto
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <BudgetInput
                    label="Desde"
                    placeholder="100.000"
                    value={data.budgetMin}
                    onChange={v => update("budgetMin", v)}
                    error={currentErrors.budgetMin}
                  />
                  <BudgetInput
                    label="Hasta"
                    placeholder="200.000"
                    value={data.budgetMax}
                    onChange={v => update("budgetMax", v)}
                    error={currentErrors.budgetMax}
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <label className="text-sm font-semibold text-slate-800 mb-3">¿Necesitas financiación hipotecaria?</label>
                <div className="space-y-2">
                  {FINANCING_OPTIONS.map(opt => (
                    <SelectCard
                      key={opt.value}
                      label={opt.label}
                      description={opt.description}
                      selected={data.needsFinancing === opt.value}
                      onClick={() => update("needsFinancing", opt.value)}
                    />
                  ))}
                </div>
                {currentErrors.needsFinancing && <p className="text-rose-600 text-sm mt-3">{currentErrors.needsFinancing}</p>}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-3">
                  <span className="text-blue-600">Casi terminamos</span> 🎉
                </h2>
                <p className="text-slate-600 text-lg">
                  ¿Hay algo más que debamos saber para ayudarte mejor?
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <label className="text-sm font-semibold text-slate-800 mb-2 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-slate-400" />
                  Comentarios
                  <span className="text-slate-400 font-normal text-xs ml-1">opcional</span>
                </label>
                <textarea
                  value={data.comments}
                  onChange={e => update("comments", e.target.value)}
                  rows={4}
                  maxLength={500}
                  placeholder="Cuéntanos lo que sea relevante: necesidades especiales, fechas concretas, preferencias..."
                  className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-3 text-sm focus:outline-none focus:border-blue-600 resize-none transition-colors placeholder:text-slate-400"
                />
                <p className="text-xs text-slate-400 mt-1 text-right tabular-nums">{data.comments.length} / 500</p>
              </div>

              <label className={`flex items-start gap-3 p-5 bg-white rounded-2xl border-2 cursor-pointer transition-all ${
                data.gdprConsent ? "border-blue-600 bg-blue-50/40" : "border-slate-200 hover:border-slate-300"
              }`}>
                <input
                  type="checkbox"
                  checked={data.gdprConsent}
                  onChange={e => update("gdprConsent", e.target.checked)}
                  className="mt-0.5 h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Shield className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-semibold text-slate-900">Consentimiento de tratamiento de datos</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Acepto el tratamiento de mis datos personales por <strong>Inmobiliaria del Sol</strong> para gestionar mi solicitud, conforme al RGPD (UE) 2016/679 y la LOPDGDD. Puedo revocar este consentimiento en cualquier momento.
                  </p>
                </div>
              </label>
              {currentErrors.gdprConsent && <p className="text-rose-600 text-sm">{currentErrors.gdprConsent}</p>}

              {serverError && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl">
                  <p className="text-rose-700 text-sm font-medium">Algo salió mal</p>
                  <p className="text-rose-600 text-xs mt-1">{serverError}</p>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Footer with navigation */}
      <footer className="px-6 py-4 bg-white/80 backdrop-blur border-t border-slate-200/60 sticky bottom-0">
        <div className="max-w-2xl mx-auto flex justify-between items-center gap-3">
          <button
            type="button"
            onClick={prev}
            disabled={step === 0 || submitting}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Atrás
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={next}
              className="px-6 py-3 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 flex items-center gap-2 transition-all shadow-sm hover:shadow-md"
            >
              Siguiente
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="px-6 py-3 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 disabled:opacity-70 disabled:cursor-wait flex items-center gap-2 transition-all shadow-sm hover:shadow-md"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analizando con IA...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Enviar solicitud
                </>
              )}
            </button>
          )}
        </div>
      </footer>
    </main>
  );
}

// ── Subcomponents ────────────────────────────────────────

function Field({
  icon: Icon, label, value, onChange, error, type = "text", placeholder, autoFocus,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5 text-slate-400" strokeWidth={2} />
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={`w-full rounded-xl border-2 px-3.5 py-3 text-base focus:outline-none transition-colors placeholder:text-slate-400 ${
          error ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-600"
        }`}
      />
      {error && <p className="text-rose-600 text-xs mt-1.5">{error}</p>}
    </div>
  );
}

function SelectCard({
  label, description, selected, onClick,
}: {
  label: string;
  description: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between gap-3 ${
        selected
          ? "border-blue-600 bg-blue-50/60"
          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/40"
      }`}
    >
      <div>
        <div className={`font-medium text-sm ${selected ? "text-blue-700" : "text-slate-900"}`}>{label}</div>
        <div className="text-xs text-slate-500 mt-0.5">{description}</div>
      </div>
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
        selected ? "border-blue-600 bg-blue-600" : "border-slate-300"
      }`}>
        {selected && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
      </div>
    </button>
  );
}

function BudgetInput({
  label, value, onChange, error, placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <p className="text-xs text-slate-500 mb-1.5 font-medium">{label}</p>
      <div className="relative">
        <input
          type="number"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-xl border-2 pl-3.5 pr-9 py-3 text-lg font-medium focus:outline-none transition-colors placeholder:text-slate-300 ${
            error ? "border-rose-300 focus:border-rose-500" : "border-slate-200 focus:border-blue-600"
          }`}
        />
        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">€</span>
      </div>
      {error && <p className="text-rose-600 text-xs mt-1.5">{error}</p>}
    </div>
  );
}
