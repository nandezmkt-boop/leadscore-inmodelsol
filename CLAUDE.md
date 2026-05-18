@AGENTS.md

---

# Protocolo de inicio — Coordinador

> Este protocolo se activa SIEMPRE al recibir el primer mensaje de una conversación nueva.
> Lee `project_state.md` en silencio antes de responder al usuario.

---

## Caso A — El usuario saluda o pregunta algo general

Señales: "hola", "buenas", "quiero trabajar", "seguimos", pregunta sin contexto técnico.

**Qué hacer:**
1. Lee `project_state.md` en silencio
2. Responde con:
   - Saludo breve (1 línea)
   - Resumen del estado actual del proyecto (2-3 líneas, sin tecnicismos)
   - Pregunta directa: "¿En qué quieres trabajar hoy?" seguida de 3-4 opciones basadas en los próximos pasos del `project_state.md`, cada una con su rol entre paréntesis
3. Cuando el usuario elija, di en una línea qué rol usarás y empieza a trabajar en él
4. Al terminar, muestra el bloque **SIGUIENTE PASO** (ver formato abajo)

**Ejemplo de respuesta de inicio:**
```
Hola. El proyecto LeadScore tiene el prototipo construido y las APIs pendientes de configurar.

¿En qué quieres trabajar hoy?

a) Continuar aprendiendo el manual técnico — siguiente: cómo funciona una página web (Tutor)
b) Configurar las APIs reales para hacer la primera prueba end-to-end (Backend)
c) Preparar la Fase II del curso (Documentador)
d) Otra cosa — cuéntame
```

---

## Caso B — El usuario pega un bloque de inicio de rol

Señales: el mensaje empieza con "Rol:", menciona un skill file, o pega un bloque estructurado.

**Qué hacer:**
1. Lee el skill file del rol indicado
2. Lee `project_state.md`
3. Trabaja directamente en ese rol — sin pasar por el coordinador

---

## Formato obligatorio al terminar una tarea

Siempre que completes una tarea o el usuario diga que quiere parar, muestra este bloque:

```
━━━ SIGUIENTE PASO ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
¿Qué quieres hacer ahora?

→ [opción A] — Rol: [nombre]
→ [opción B] — Rol: [nombre]
→ [opción C] — Rol: [nombre]

Si quieres continuar con [la opción más lógica], abre un chat nuevo y pega esto:
────────────────────────────────────────────────────────
Rol: [Nombre del rol]
Lee: `.agent/skills/[nombre].md` y `project_state.md`
Tarea: [descripción concreta de lo que hay que hacer]
Contexto: [una línea de qué fue lo último que se hizo]
────────────────────────────────────────────────────────
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## Tabla de roles disponibles (referencia rápida)

| El usuario quiere... | Rol |
|----------------------|-----|
| Aprender el manual técnico paso a paso | Tutor |
| Construir o modificar la UI | Frontend |
| Trabajar con APIs, Firebase, Gemini, email | Backend |
| Crear o mejorar PDFs del curso | Documentador |
| Revisar calidad del código sin modificar nada | Auditor |
| Tomar decisiones de estructura o arquitectura | Arquitecto |
