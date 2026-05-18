# Estado del Proyecto — LeadScore

> Este archivo es la memoria del proyecto entre sesiones.
> Todo agente debe leerlo al empezar y actualizarlo al terminar.
> Formato: añadir entradas nuevas arriba, nunca borrar historial.

---

## Estado actual — 14 mayo 2026

### Sesión 14 mayo 2026 — Lo que se hizo hoy

**Entregables del curso completados:**
- Generado `Tema 2 .../Actividad_Bloque_2_Fricciones_Operativas.pdf` (análisis empresa distribución tecnología, 4 secciones, 10 fricciones clasificadas)
- Generado `Proyecto Final/fase_1/HernandezGarcia_JoseIgnacio_Prompt.pdf` (prompt TAFEC completo con ejemplos few-shot Hot/Warm/Cold)
- Generado `Proyecto Final/fase_1/HernandezGarcia_JoseIgnacio_PRD.pdf` (PRD completo: KPIs, 8 features, arquitectura, stack, timeline 4 semanas)
- Creada utilidad `gen_pdf.js` — genera PDFs sin headers/footer de Chrome vía CDP

**UI / Dashboard:**
- Añadida función `getMockLeads()` en `src/app/dashboard/page.tsx` — el dashboard muestra datos de ejemplo cuando Firebase no está configurado (sin necesidad de credenciales reales)

**Sistema de agentes completo:**
- Creado `formacion/MANUAL_FORMATIVO.md` — manual formativo con 17 bloques, índice completo, glosario ~60 términos
- Creados todos los skill files: arquitecto, frontend, backend, documentador, auditor, **tutor** (este último creado hoy)
- `agents.md` actualizado con los 6 roles incluyendo Tutor

**Aprendizaje — conceptos explicados hoy (rol Tutor):**
- 4.2 Tailwind CSS
- 6.1 TypeScript
- 8.1 Framework (qué es un framework)
- 8.2 Next.js
- Concepto extra: diferencia Antigravity / Claude Code / Agent Manager
- Concepto extra: multi-agent orchestration (Agent Manager nativo, Claude Code manual)
- Concepto extra: optimización de tokens por rol (conversaciones separadas = menos contexto acumulado)

---

### Qué está construido y funciona

**Frontend:**
- Formulario de captura completo (`src/app/page.tsx`)
  - 8 campos: nombre, email, teléfono, zonas (multi-select), tipo inmueble, presupuesto min/max, plazo, financiación, comentarios
  - Validación client-side con Zod
  - Checkbox RGPD obligatorio
  - Estados: idle → loading → success (muestra score/tier) | error
- Dashboard de leads (`src/app/dashboard/page.tsx`)
  - Ordenado por score descendente
  - Desglose BANT-Inmo visual (8 barras)
  - Código de colores por tier
  - Funciona con datos mock cuando Firebase no está configurado

**Backend:**
- Endpoint POST `/api/qualify` (`src/app/api/qualify/route.ts`)
  - Validación Zod del body
  - Llamada a Gemini via `qualifyLead()`
  - Guardado en Firestore
  - Notificación email si tier = hot | warm
- `src/lib/qualifier.ts` — cliente Gemini con prompt TAFEC
- `src/lib/firebase.ts` — cliente Firebase Admin SDK
- `src/lib/email.ts` — cliente Resend con template HTML
- `src/types/lead.ts` — interfaces TypeScript completas

**Prompt:**
- `prompts/qualifier.md` — prompt v1.0 con 3 ejemplos few-shot (Hot/Warm/Cold)

**Testing:**
- `data/leads_test.json` — 10 leads de prueba (3 hot, 4 warm, 3 cold)

### Qué NO está hecho todavía

- APIs reales no configuradas (GEMINI_API_KEY, Firebase credentials, RESEND_API_KEY están como placeholders en .env.local)
- No se ha hecho test end-to-end con datos reales
- No está desplegado en Vercel
- Sin funcionalidad de cambio de estado de leads desde el dashboard
- Sin exportación CSV

### Entregables del curso

| Entrega | Estado | Archivo |
|---------|--------|---------|
| Fase I — Prompt TAFEC | ✅ Entregado | `Proyecto Final/fase_1/HernandezGarcia_JoseIgnacio_Prompt.pdf` |
| Fase I — PRD | ✅ Entregado | `Proyecto Final/fase_1/HernandezGarcia_JoseIgnacio_PRD.pdf` |
| Tema 2 — Bloque 2 Fricciones | ✅ Entregado | `Tema 2 .../Actividad_Bloque_2_Fricciones_Operativas.pdf` |
| Fases II-IX | 🔜 Pendiente | — |
| Informe ejecutivo completo | 🔜 Pendiente | — |
| Demo script | 🔜 Pendiente | — |

### Decisiones técnicas tomadas

- **Gemini en lugar de GPT/Claude:** nativo de Antigravity, free tier, ecosistema Google coherente con Firebase
- **Firebase en lugar de Supabase:** MCP oficial en Antigravity, sin servidor, free tier suficiente
- **Tailwind en lugar de CSS manual:** velocidad de desarrollo, consistencia visual automática
- **Next.js en lugar de React + Express separados:** un solo proyecto, un solo lenguaje, menos complejidad
- **Mock data en dashboard:** permite ver la interfaz sin credenciales reales configuradas

### Sistema de agentes configurado

- `agents.md` — constitución del proyecto ✅
- `project_state.md` — este archivo ✅
- `.agent/skills/arquitecto.md` ✅
- `.agent/skills/frontend.md` ✅
- `.agent/skills/backend.md` ✅
- `.agent/skills/documentador.md` ✅
- `.agent/skills/auditor.md` ✅
- `.agent/skills/tutor.md` ✅

### Cómo elegir el rol en cada sesión

| Quiero... | Rol a cargar |
|-----------|-------------|
| Aprender el manual técnico | Tutor — leer `.agent/skills/tutor.md` |
| Construir/modificar UI | Frontend — leer `.agent/skills/frontend.md` |
| Trabajar con APIs, Firebase, Gemini | Backend — leer `.agent/skills/backend.md` |
| Crear/mejorar PDFs del curso | Documentador — leer `.agent/skills/documentador.md` |
| Revisar calidad del código | Auditor — leer `.agent/skills/auditor.md` |
| Tomar decisiones de estructura | Arquitecto — leer `.agent/skills/arquitecto.md` |

### Próximos pasos prioritarios

1. **[Tutor]** Continuar aprendizaje — siguiente concepto: **1.2 Qué pasa cuando abres una página web** (ver `formacion/MANUAL_FORMATIVO.md` para el orden completo)
2. **[Backend]** Configurar variables de entorno reales (GEMINI_API_KEY, Firebase, RESEND_API_KEY) para test end-to-end
3. **[Documentador]** Completar Fase II del curso (Proceso, Stakeholders y Fricción)
4. **[Arquitecto]** Revisar organización de carpetas del curso (las carpetas `Tema 2/`, `Tema 3/` están sueltas en la raíz, deberían estar dentro de una carpeta `contenido_curso/` o similar)
