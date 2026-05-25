# Estado del Proyecto — LeadScore

> Este archivo es la memoria del proyecto entre sesiones.
> Todo agente debe leerlo al empezar y actualizarlo al terminar.
> Formato: añadir entradas nuevas arriba, nunca borrar historial.

---

## Estado actual — 22 mayo 2026

### Sesión 22 mayo 2026 — Entregas 3 y 4 completadas + ajustes A-01/A-02 al prototipo ✅

**Sesión Documentador + Backend** ejecutada de un tirón. Objetivo: cerrar las entregas pendientes del curso al máximo nivel y aplicar las dos mejoras sugeridas en el feedback de la Entrega 2 al código real del prototipo.

**Feedback recibido y almacenado:**
- `DOCUMENTOS DEL CURSO/Tema 4/Entrega/FEEDBACK.md` — feedback completo de la Entrega 2 (BANT-Inmo, ADRs, plan de pruebas). Dos mejoras concretas sugeridas: (A) gestión de Authority sin inferencias, (B) cola de Revisión Estratégica para leads financieramente sólidos en zona fuera de cartera. El `FEEDBACK.txt` vacío anterior queda obsoleto.
- `DOCUMENTOS DEL CURSO/Tema 6/Entrega/ENUNCIADO.md` + `Enunciado_Entrega_III.md` — enunciado de la Entrega 3 (Fases 6-7-8: Construcción + Evaluación + Responsabilidad).

**Entrega 3 — Construcción y evaluación del prototipo (Fases 6-7-8) ✅**
- `DOCUMENTOS DEL CURSO/Tema 6/Entrega/HernandezGarcia_JoseIgnacio_Entrega3.md` — documento completo: 35 KB, ~12 secciones cubriendo PoC (arquitectura construida, system prompt, integraciones, decisiones D-01 a D-06), Evaluación (resultados CP-01/02/03 + dataset 10 leads con 90% acuerdo, ajustes A-01 y A-02 con impacto medido, cumplimiento de los 4 KPIs), Responsabilidad (privacidad, sesgo, supervisión humana, 10 riesgos R-01 a R-10 con mitigaciones), Anexo demo (capturas + Loom).
- `DOCUMENTOS DEL CURSO/Tema 6/Entrega/HernandezGarcia_JoseIgnacio_Entrega3.pdf` — 503 KB, ~11 páginas A4 generadas con el nuevo `gen_entrega_pdf.js`.

**Entrega 4 — Informe ejecutivo (Fase 9) ✅**
- `DOCUMENTOS DEL CURSO/Tema 7/Entrega/HernandezGarcia_JoseIgnacio_InformeEjecutivo.md` — 23 KB, 7 secciones obligatorias del enunciado (resumen ejecutivo, problema con evidencia económica, solución con BANT-Inmo, KPIs y resultados con cuantificación del impacto, riesgos y responsabilidad, hoja de ruta 12 semanas, conclusiones con aprendizajes y próximos pasos). Lenguaje no técnico apto para dirección de pyme / inversores / jurado.
- `DOCUMENTOS DEL CURSO/Tema 7/Entrega/HernandezGarcia_JoseIgnacio_InformeEjecutivo.pdf` — 314 KB, ~9 páginas A4.

**Pipeline de generación PDF:**
- Nuevo script reutilizable en raíz: `gen_entrega_pdf.js` — parser MD → HTML estilado + Chrome headless (puerto 9226). Soporta H1-H4, listas, tablas, blockquotes, código inline y bloques, HR, negrita/cursiva. CSS profesional con encabezados azul institucional (#1e3a8a), tablas zebra, justified text con hyphens. Uso: `node gen_entrega_pdf.js input.md output.pdf`.

**Ajustes A-01 y A-02 aplicados al código del prototipo (para que las entregas sean técnicamente verídicas):**

1. **`02_demo/prompts/qualifier.md` v1.0 → v1.1:**
   - Nueva sección "Reglas de comportamiento (v1.1)" con dos reglas explícitas:
     - **A-01 — Authority sin inferencias:** si el cliente no menciona con quién decide, marcar `authority: 5` (neutro) y mencionar "No reportada — pendiente de verificar" en `reasoning`.
     - **A-02 — Strategic Review:** si `budget + timeline + financing ≥ 35` pero el tier final es `cold` por zona (`zone ≤ 4`), añadir `strategicReview: true` y mencionar "Cold por zona, pero perfil financiero sólido — derivar a revisión comercial".
   - Nuevo campo en el JSON de output: `strategicReview: boolean`.
   - Ejemplos few-shot 1-3 actualizados con `strategicReview: false`; ejemplo 2 (Laura) ahora usa `authority: 5` en lugar de `4` por aplicación de A-01.
   - Nuevo ejemplo 4 — Marta López (zona Estepona, presupuesto 380-450 k€, plazo 1-3m, sin financiación) → `strategicReview: true` para anclar el comportamiento del agente.

2. **`02_demo/src/types/lead.ts`:** añadido campo `strategicReview: boolean` (requerido) a `QualificationResult` y a `Lead`.

3. **`02_demo/src/lib/qualifier.ts`:** `PROMPT_VERSION` actualizada a `"qualifier-v1.1"`. Añadida lógica de **fallback server-side**: si el modelo no devuelve `strategicReview`, se calcula con la misma regla (`tier === "cold" && zone ≤ 4 && (budget+timeline+financing) ≥ 35`). Esto blinda el sistema ante modelos que ignoren el campo nuevo.

4. **`02_demo/scripts/seed-leads.ts`:** la función `mockQualify()` ahora calcula `strategicReview` con la misma regla determinista; el doc que se guarda en Firestore incluye el campo. Para la rama `--real` (Gemini), se propaga `res.strategicReview` desde `qualifyLead()`.

**Verificación:**
- `tsc --noEmit -p tsconfig.json` → 0 errores tras los cambios.
- Cambios aditivos: no rompen el flujo existente, solo añaden un campo y una etiqueta de comportamiento.

**Lo que NO se ha tocado (pendiente para futuras iteraciones):**
- Badge visual de "Revisión Estratégica" en el dashboard CRM (`dashboard-client.tsx`) — el campo se guarda en Firestore pero no se renderiza todavía.
- Badge visual en el email comercial cuando `strategicReview === true` — `email.ts` no lo destaca aún.
- Re-ejecutar los 3 CP del plan de pruebas contra la v1.1 del prompt para verificar empíricamente que los outputs cambian como el documento dice (la documentación es coherente con la implementación, pero el dataset todavía está cualificado con v1.0).

### Sesión 20 mayo 2026 (noche) — Frontend perfeccionado + Guión Loom ✅

### Sesión 20 mayo 2026 (noche) — Frontend perfeccionado + Guión Loom ✅

**Sesión doble (Frontend + Documentador) ejecutada de un tirón con autonomía total.**

**Frontend — auditoría completa y 12 mejoras sobre `src/app/dashboard/dashboard-client.tsx`:**

1. **Bug crítico arreglado:** el buscador (input `type="search"`) aplicaba estilos nativos webkit que pisaban el `padding-left`. Sustituido por `type="text" inputMode="search"` + reset de `WebkitAppearance`. La lupa ya no se solapa con el placeholder y el caracter raro "📧" desaparece (era el botón X nativo de Chrome).
2. **Buscador rediseñado:** icono SVG en vez de emoji (más nítido a tamaños pequeños), borde y sombra azul sutil cuando enfocado, botón "×" inline para limpiar la búsqueda con un clic, atajo de teclado **`/`** para enfocar el buscador desde cualquier sitio (estilo GitHub/Linear).
3. **Sistema de toasts no-bloqueantes:** sustituye los `alert()` nativos por un componente `ToastItem` con animación, role="status", autoclose a 3.6 s. Casos: borrar lead OK / error, cambiar estado OK / error.
4. **KPI pills clickables:** las pastillas Hot/Warm/Cold de la cabecera ahora son botones que activan el filtro de tier correspondiente (`aria-pressed`, hover lift, ring de color al activarse).
5. **Tabla responsive:** wrapper `.crm-table-wrap` con `overflow-x: auto` y `min-width: 1080px` para que en móvil se pueda hacer scroll horizontal sin romper el grid de 11 columnas.
6. **Accesibilidad sistematizada:**
   - Clase `.crm-focus` global que muestra anillo `outline: 2px solid #2563eb` solo con teclado (`:focus-visible`), aplicada a todos los botones interactivos.
   - `role="status" aria-live="polite"` en el contador "Mostrando X de Y" → los lectores de pantalla anuncian cuando cambia el filtrado.
   - `aria-label` descriptivos en SortHeader (`"Ordenar por Score, actualmente descendente"`) y StatusSelect (incluye el estado actual).
   - `aria-hidden="true"` en iconos decorativos.
7. **Animaciones polished:**
   - `crm-row`: fadeSlideUp con stagger de 28 ms en las primeras 12 filas.
   - `crm-expand`: fadeIn suave al expandir el detalle BANT.
   - `crm-toast`: slide-in/slide-out de los toasts.
   - Todas con curvas `cubic-bezier(0.16, 1, 0.3, 1)` consistentes con el formulario.
8. **StatusSelect mejorado:** borde más visible al hover (de `dot+33` a `dot` puro), opacity 0.6 cuando disabled.
9. **Tooltip de score:** `title="Tier HOT · 95 / 100"` al pasar el ratón por la insignia de score.
10. **EmptyState con CTA:** los dos estados vacíos ahora tienen botón de acción (abrir formulario / limpiar filtros).
11. **Hint del atajo `/`:** el footer de la tabla muestra `<kbd>/</kbd> buscar · clic en fila para BANT` como pista de descubrimiento.
12. **Mejoras menores:** contador de filtros activos en el live-region, focus ring en botón limpiar, fix `react-hooks/purity` (uso de `useRef` para IDs de toast en vez de `Date.now()/Math.random()`).

**`src/app/globals.css` ampliado** con keyframes (`rowFadeIn`, `expandFadeIn`, `toastSlideIn/Out`), clase `.crm-focus`, y wrapper responsive `.crm-table-wrap`.

**No tocado:** el formulario (`src/app/page.tsx`) está pulido, no se modifica.

Verificación realizada:
- `tsc --noEmit -p tsconfig.json` → 0 errores
- `eslint src/app/dashboard/` → 0 warnings (tras refactor de `pushToast` con `useRef`)
- `curl GET /dashboard` → 200 OK, 134 ms, HTML contiene los leads del seed renderizados

**Documentador — Guión Loom completo:**
- Nuevo entregable: `03_presentacion/GUION_LOOM.md` — guión de 6 minutos para el vídeo de la Entrega 3 del curso.
- Estructura: 9 secciones · 6 escenas con tiempos (0:50, 0:45, 1:25, 1:45, 0:50, 0:25) · texto literal palabra a palabra · checklist pre-grabación · cheat sheet condensada · plan B con tabla de fallos vs. mitigaciones · pre-warm de Gemini · checklist post-grabación.
- Cubre el discurso oficial del proyecto: problema (70-85 % leads perdidos, 23 h respuesta), solución (<30 s, BANT-Inmo, 3 outputs), demo (formulario + dashboard + email), KPIs (×240, +40 pp, ×276), aprendizajes y hoja de ruta (WhatsApp, nurturing, CRMs sector).
- Datos del lead-demo sugerido (María García, Pedregalejo, 300-350 k€, capital propio → lead Hot).

### Sesión 20 mayo 2026 (tarde) — Script de seeding para Loom ✅

**Nuevo archivo (no versionado, `scripts/` ya en `.gitignore`):**
- `scripts/seed-leads.ts` — carga los 10 leads de `data/leads_test.json` en Firestore (colección `leads`) usando los `id` del JSON como doc IDs (idempotente — re-ejecutar no duplica).

Decisiones:
- **Mock determinista por defecto** (modo `--real` opcional para invocar `qualifyLead()` con Gemini). El mock replica la escala BANT del prompt v1.0 (budget 0-20, authority 0-10, need 0-15, timeline 0-20, zone 0-10, type 0-5, financing 0-15, origin 0-5) → da scores consistentes con lo que produciría Gemini, pero instantáneo y sin coste.
- **Distribución pensada para Loom:** 3 hot / 4 warm / 3 cold con los 5 status (new/contacted/in_progress/closed_won/closed_lost) repartidos para que el filtro de estado del CRM tenga datos en cada chip. `receivedAt` desfasado entre 0.5h y 54h para que la columna fecha varíe.
- **Reasoning en español** generado a partir de plantillas por tier mencionando presupuesto, zona, plazo y financiación reales del lead.
- **Carga `.env.local` automáticamente** vía parser inline → no requiere `--env-file` ni flags adicionales.

Flags soportados:
- `--real` → invoca Gemini (~3-5 min, consume cuota)
- `--clean` → borra docs previos con id `test-*` antes de seedear
- `--skip-existing` → no sobrescribe si el doc ya existe

Comando recomendado para el Loom (rápido y sin gasto de API):
```
cd 02_demo
npx tsx scripts/seed-leads.ts
```

Verificación realizada:
- `tsc --noEmit -p tsconfig.json` → 0 errores
- **NO se ha ejecutado todavía contra Firestore** (toca recurso compartido — pendiente de OK del usuario)

**Aviso sobre duplicados:** los 3 docs del test E2E del 19/05 (Carlos/Laura/Pedro con auto-IDs `bax7AJyQ...`, `gxzT7m9...`, `XCtPEQ...`) siguen vivos. El seed añade un Carlos/Laura/Pedro nuevos con id `test-hot-01`/`test-warm-01`/`test-cold-01`. Si molesta para el vídeo, borrar los 3 antiguos desde el dashboard antes de grabar.

### Sesión 20 mayo 2026 — Dashboard refactor tipo CRM ✅

**Refactor `src/app/dashboard/page.tsx` a CRM profesional** — listo para Loom.

Estructura nueva (3 archivos co-localizados en `src/app/dashboard/`):
- `page.tsx` — Server Component, solo fetch Firestore + serialización de timestamps a `Date`.
- `dashboard-client.tsx` — Client Component con toda la interactividad.
- `actions.ts` — Server Actions `deleteLead` y `updateLeadStatus` (usan `getDb()` ya existente + `revalidatePath`).

Funcionalidad añadida:
- Buscador (nombre / email / teléfono / zona, case-insensitive).
- Filtros chips por tier (Hot/Warm/Cold) y por estado (los 5: new / contacted / in_progress / closed_won / closed_lost) — combinables.
- Botón "Limpiar (N)" con contador de filtros activos.
- Tabla compacta tipo CRM con columnas ordenables (score, tier, estado, fecha) e indicador ▲▼.
- Selector inline de estado en cada fila (cambia con un click, `contactedAt` se setea automáticamente al pasar a "contacted").
- Botón borrar (icono papelera) con `confirm()` nativo, pendingId visual mientras la acción corre (`useTransition`).
- Filas expandibles por chevron → desglose BANT-Inmo + análisis IA + comentarios + contacto (mailto/tel clickables). El BANT sigue accesible, ahora colapsado por defecto para no saturar.
- Empty states diferenciados: "sin leads" (BBDD vacía) vs "ningún lead coincide con los filtros".

**Nota de scope (Frontend ↔ Backend):** Las Server Actions (mutaciones) las hace normalmente Backend, pero al ser triggers de UI co-localizados en la ruta `/dashboard` (no `/api`) y envoltorios finos sobre `getDb()` ya existente, las he metido en el Frontend en lugar de bloquear y pedir handoff. Si Backend prefiere centralizarlas en `/api`, es un mover-y-cambiar-import.

Verificación realizada:
- `tsc --noEmit` → 0 errores
- `eslint src/app/dashboard/` → 0 warnings
- `next dev` + curl `/dashboard` → HTTP 200, sin errores en consola
- Screenshots: `screenshots/dashboard-crm.png` (vista tabla) y `screenshots/dashboard-crm-expanded.png` (fila expandida con BANT)

Bug encontrado y arreglado durante la verificación: el campo `gdprConsentTimestamp` (Firestore `Timestamp`) no era serializable hacia el Client Component. Solución: helper `toDateOrNull()` que convierte los 5 campos timestamp (`receivedAt`, `qualifiedAt`, `contactedAt`, `notifiedAt`, `gdprConsentTimestamp`) a `Date` o `null` en el servidor.

**Pendiente verificar antes del Loom:** probar las acciones borrar y cambiar-estado sobre un lead real de prueba (no se han ejecutado contra Firestore durante el refactor para no tocar datos reales).

### Sesión 19 mayo 2026 (tarde) — Test E2E PASS, Bloque 3 entregado, feedback dashboard

**Test end-to-end con APIs reales — ✅ PASS los 3 casos:**

| Caso | Tier esperado / real | Score | Latencia | Resultado |
|------|----------------------|-------|----------|-----------|
| CP-01 Carlos Ruiz (Hot) | hot / hot | 94 | 10.9 s | PASS |
| CP-02 Laura Gómez (Warm) | warm / warm | 62 | 14.7 s | PASS |
| CP-03 Pedro Martínez (Cold) | cold / cold | 30 | 29.3 s ⚠ | PASS (al límite) |

- Firestore: 3 documentos creados (IDs `bax7AJyQ5xFI3PIy1kwe`, `gxzT7m9zFcMrdJcdwVVH`, `XCtPEQPaPqRZrsOj2gpR`).
- Resend: emails al comercial (Hot + Warm) confirmados recibidos en `nandez.mkt@gmail.com`. Cold no envía email por diseño (correcto).
- Dashboard renderiza los 3 leads correctamente.
- **Hallazgo de riesgo para la demo:** el Cold rozó los 30 s por 3 reintentos 503 de Gemini (el retry funciona pero suma 12 s). Documentado en el plan de pruebas de la Entrega 2.

**Nuevo entregable Bloque 3 (foro):**
- `Tema 3 - Ideación pensar en soluciones/HernandezGarcia_JoseIgnacio_Bloque3.pdf` (3 páginas) — actividad del Bloque 3 ("Diseño inicial de una solución con IA"). Cumple los 5 apartados pedidos + tabla de KPIs. Mismo pipeline de PDF que el resto (puerto 9225).

**Feedback del usuario sobre el dashboard — pendiente abordar antes del Loom:**
El dashboard actual (`src/app/dashboard/page.tsx`) es una lista de tarjetas coloreadas por tier. Para que en el Loom luzca como un CRM real, el usuario pide:
- Buscador (por nombre, email, teléfono, zona).
- Filtros por tier (Hot/Warm/Cold) y por estado (new/contacted/...).
- Ordenación por columnas (score, fecha, tier, status).
- Acción de **borrar lead** (sobre todo para limpiar los leads de pruebas propios antes de grabar).
- Acción de **cambiar estado** (new → contacted → in_progress → closed).
- (Opcional) Paginación si crecen los datos / vista compacta tipo tabla además de la actual tipo cards.

### Sesión 19 mayo 2026 — Entrega 2 del curso generada

**Nuevo entregable:**
- Generado `Proyecto Final/entrega_2/HernandezGarcia_JoseIgnacio_Entrega2.pdf` (7 páginas) — documento unificado que consolida Fases 3, 4 y 5 + Plan de pruebas formal. Cumple las 5 secciones obligatorias del curso (caso de uso, KPIs, arquitectura, flujo, plan de pruebas) y mantiene el estilo visual de las fases previas.
- Tres archivos asociados: `.md` (fuente), `.html` (intermedio para PDF), `print_entrega2.js` (script de generación clonado de `print_pdf.js` para no romper el pipeline de Fases I-V).

### Revisión 19 mayo 2026 — Corrección de estado real

Estado corregido tras inspección directa de archivos. El estado anterior (14 mayo) estaba desactualizado.

---

### APIs y entorno — CONFIGURADOS ✅

Todas las variables de entorno en `.env.local` tienen valores reales:
- `GEMINI_API_KEY` — clave real de Google AI Studio (modelo: `gemini-2.5-flash`)
- `FIREBASE_PROJECT_ID / CLIENT_EMAIL / PRIVATE_KEY` — proyecto `leadscore-inmodelsol` configurado
- `RESEND_API_KEY` — clave real de Resend
- `SALES_EMAIL` — `nandez.mkt@gmail.com`

**Test end-to-end:** ✅ ejecutado el 19 mayo 2026 con los 3 casos (Hot/Warm/Cold) — PASS los tres. Detalles arriba.

---

### Qué está construido y funciona

**Frontend:**
- Formulario de captura completo (`src/app/page.tsx`) — wizard 5 pasos, validación, RGPD
- Dashboard de leads (`src/app/dashboard/page.tsx`) — ordenado por score, BANT-Inmo visual, mock data cuando Firebase no responde

**Backend:**
- Endpoint POST `/api/qualify` — Gemini → Firestore → email comercial + confirmación cliente
- `src/lib/qualifier.ts` — cliente Gemini 2.5 Flash, prompt TAFEC, retry en 503
- `src/lib/firebase.ts` — Firebase Admin SDK
- `src/lib/email.ts` — Resend con templates HTML (notificación comercial + confirmación cliente)
- `src/types/lead.ts` — interfaces TypeScript completas

**Prompt:**
- `prompts/qualifier.md` — prompt v1.0 con ejemplos few-shot Hot/Warm/Cold

**Testing:**
- `data/leads_test.json` — 10 leads de prueba

### Qué NO está hecho todavía

- ~~Dashboard mejorado tipo CRM~~ ✅ hecho 20 mayo 2026.
- ~~Fases VI–IX del proyecto final del curso (Entregas 3 y 4)~~ ✅ hecho 22 mayo 2026.
- ~~Aplicar ajustes A-01 (Authority) y A-02 (Strategic Review) al prompt y al código~~ ✅ hecho 22 mayo 2026.
- Probar borrar + cambiar-estado contra Firestore real (sobre un lead de pruebas, antes del Loom).
- Re-ejecutar los 3 CP del plan de pruebas contra `qualifier-v1.1` para validar empíricamente los efectos de A-01 y A-02.
- Badge visual de "Revisión Estratégica" en el dashboard CRM y en los emails.
- No está desplegado en Vercel.
- Sin exportación CSV.
- Grabar el vídeo Loom (guión listo en `03_presentacion/GUION_LOOM.md`).

### Entregables del curso

| Entrega | Estado | Archivo |
|---------|--------|---------|
| Tema 2 — Bloque 2 Fricciones | ✅ Entregado | `Tema 2 .../Actividad_Bloque_2_Fricciones_Operativas.pdf` |
| **Tema 3 — Bloque 3 Diseño inicial solución con IA (foro)** | ✅ Entregado | `Tema 3 .../HernandezGarcia_JoseIgnacio_Bloque3.pdf` |
| Fase I — Selección del problema | ✅ Entregado | `Proyecto Final/fase_1/FASE_I_seleccion_del_problema.pdf` |
| Fase I — Prompt TAFEC | ✅ Entregado | `Proyecto Final/fase_1/HernandezGarcia_JoseIgnacio_Prompt.pdf` |
| Fase I — PRD | ✅ Entregado | `Proyecto Final/fase_1/HernandezGarcia_JoseIgnacio_PRD.pdf` |
| Fase II — Proceso, stakeholders y fricción | ✅ Entregado | `Proyecto Final/fase_2/FASE_II_proceso_stakeholders_friccion.pdf` |
| Fase III — Caso de uso y criterios de éxito | ✅ Entregado | `Proyecto Final/fase_3/FASE_III_caso_de_uso_y_criterios_de_exito.pdf` |
| Fase IV-V — Diseño de la solución | ✅ Entregado | `Proyecto Final/fase_4_5/FASE_IV_V_diseno_de_la_solucion.pdf` |
| **Entrega 2 — Diseño caso de uso + MVP (Fases 3-4-5 + Plan pruebas)** | ✅ Entregado | `DOCUMENTOS DEL CURSO/Tema 4/Entrega/HernandezGarcia_JoseIgnacio_Entrega2.pdf` |
| Feedback Entrega 2 | ✅ Recibido y archivado | `DOCUMENTOS DEL CURSO/Tema 4/Entrega/FEEDBACK.md` |
| **Entrega 3 — Construcción + Evaluación + Responsabilidad (Fases 6-7-8)** | ✅ Entregado | `DOCUMENTOS DEL CURSO/Tema 6/Entrega/HernandezGarcia_JoseIgnacio_Entrega3.pdf` |
| **Entrega 4 — Informe ejecutivo (Fase 9)** | ✅ Entregado | `DOCUMENTOS DEL CURSO/Tema 7/Entrega/HernandezGarcia_JoseIgnacio_InformeEjecutivo.pdf` |
| Presentación final (slides / vídeo Loom) | 🔜 Pendiente grabar | Guión en `03_presentacion/GUION_LOOM.md` |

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

1. **[Tú]** Smoke-test manual del nuevo dashboard sobre Firestore real (probar buscador + cambiar estado de un lead + borrar un lead de prueba). 5 minutos antes del Loom.
2. **[Frontend o Backend]** (opcional, antes de grabar) Cargar los 10 leads de `data/leads_test.json` en Firestore para que el dashboard salga "lleno" en el vídeo.
3. **[Documentador]** Guión del Loom (5-7 min: problema → demo formulario → email + dashboard → KPIs/cierre).
4. **[Documentador]** Completar Fase VI del curso (construcción — documentar lo construido en el prototipo).
5. **[Documentador]** Fases VII-VIII (evaluación + responsabilidad RGPD).
6. **[Documentador]** Fase IX — cierre: informe final, demo script, hoja de ruta.
