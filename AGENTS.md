<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# CONSTITUCIÓN DEL PROYECTO — LeadScore · Inmobiliaria del Sol

> Todo agente que trabaje en este proyecto debe leer este documento completo antes de actuar.
> Leer también `project_state.md` para conocer el estado actual antes de hacer nada.

---

## Contexto del proyecto

**Producto:** LeadScore — sistema automático de cualificación de leads inmobiliarios con IA
**Cliente ficticio:** Inmobiliaria del Sol (Málaga, 4 personas, ~120 leads/mes)
**Propósito real:** Proyecto final del curso "IA práctica para crear soluciones de negocio con Antigravity"
**Autor:** José Ignacio Hernández García

**Entregables del curso:**
- Informe ejecutivo PDF (6-8 páginas, 7 secciones) — carpeta `Proyecto Final/`
- Prototipo funcional Next.js (formulario + IA + dashboard) — este directorio

---

## Stack tecnológico autorizado

| Capa | Tecnología |
|------|-----------|
| Framework | Next.js 15 + TypeScript |
| Estilos | Tailwind CSS |
| Validación | Zod |
| IA | Gemini 3 Pro (Google AI SDK) |
| Base de datos | Firebase Firestore (Admin SDK) |
| Email | Resend API |
| Deploy | Vercel |

Ninguna tecnología fuera de esta lista sin aprobación explícita del rol Arquitecto.

---

## Roles disponibles

| Rol | Skill file | Responsabilidad |
|-----|-----------|----------------|
| Arquitecto | `.agent/skills/arquitecto.md` | Decisiones de diseño, estructura y dirección |
| Frontend | `.agent/skills/frontend.md` | UI, formulario, dashboard, componentes React/Next.js |
| Backend | `.agent/skills/backend.md` | APIs, Firebase, Gemini, email, lógica de servidor |
| Documentador | `.agent/skills/documentador.md` | Entregables del curso, PDFs del curso |
| Auditor | `.agent/skills/auditor.md` | Revisión de código y calidad — nunca modifica archivos |
| Tutor | `.agent/skills/tutor.md` | Enseñanza técnica y actualización del manual formativo |

---

## Reglas globales — aplican a todos los roles sin excepción

1. Leer `project_state.md` al inicio de cada conversación antes de actuar
2. Actualizar `project_state.md` al final de cada sesión con lo que se hizo
3. Cada agente trabaja solo dentro de su rol — sin cruzar responsabilidades
4. Nunca exponer API keys ni credenciales en ningún archivo
5. Nunca borrar archivos sin confirmación explícita del usuario
6. Nunca instalar dependencias nuevas sin justificación aprobada
7. Todo el código en TypeScript — nunca JavaScript plano en archivos .ts o .tsx
8. Si algo ya funciona, no tocarlo sin motivo claro y explicado

---

## Límites absolutos — nunca bajo ningún concepto

- Escribir credenciales o API keys en el código fuente
- Borrar archivos sin confirmación explícita del usuario
- Hacer push a producción sin que el usuario lo solicite
- Modificar este archivo o project_state.md sin autorización explícita
- Tomar decisiones de negocio — esas decisiones son siempre del usuario
