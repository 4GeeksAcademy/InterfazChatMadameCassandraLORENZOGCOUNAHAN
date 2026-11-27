# TASKS.md — Lista de tareas del proyecto

Formato: `TXXX[ ]` = pendiente, `TXXX[✓]` = completado

---

## Fase 1: Cuenta y configuración

**T001[✓]** — Crear cuenta gratuita en https://console.groq.com/

**T002[✓]** — Generar una API Key en Groq Console

**T003[✓]** — Guardar API Key en archivo `.env` como `NEXT_PUBLIC_GROQ_API_KEY`

**T004[✓]** — Verificar que la API Key funciona con una llamada fetch de prueba a https://api.groq.com/openai/v1/chat/completions

**T005[✓]** — Asegurar que `.env` está protegido por `.gitignore` y no se sube a GitHub

---

## Fase 2: Preparación del proyecto

**T006[X]** — Eliminar dependencias del SDK `ai`: `@ai-sdk/react`, `ai`, `@vercel/analytics`, `class-variance-authority`, `@base-ui/react`, `shadcn` del `package.json`

**T007[X]** — Ejecutar `pnpm install` para actualizar el lockfile tras limpiar dependencias

**T008[X]** — Eliminar import de `@vercel/analytics` en `app/layout.tsx`

---

## Fase 3: Tipos y utilidades propias

**T009[X]** — Crear tipo `Message` propio (`{role: "user" | "assistant", content: string}`) en `lib/types.ts` o `lib/usage.ts`, eliminando dependencia de `UIMessage` del SDK

**T010[X]** — Crear tipo `UsageData` con acumulados de sesión y última respuesta

**T011[X]** — Actualizar `lib/usage.ts` para usar los nuevos tipos propios y eliminar imports del SDK `ai`

---

## Fase 4: Llamada a la API de Groq con fetch nativo

**T012[X]** — Implementar función `sendMessage` en `ChatSession` que use `fetch` nativo con `async/await` para llamar a `https://api.groq.com/openai/v1/chat/completions`

**T013[X]** — Configurar cabeceras manualmente en cada petición: `Authorization: Bearer ${NEXT_PUBLIC_GROQ_API_KEY}` y `Content-Type: application/json`

**T014[X]** — Enviar el historial completo de la conversación en el cuerpo de la petición (`messages: [todos los turnos]`)

**T015[X]** — Usar el modelo `qwen/qwen3.8-27b` como modelo determinado

**T016[X]** — Procesar la respuesta JSON de Groq extrayendo `choices[0].message.content` y el objeto `usage`

---

## Fase 5: Estado de la interfaz con useState

**T017[X]** — Gestionar `messages` con `useState<Message[]>([])`

**T018[X]** — Gestionar `input` con `useState<string>("")` para el campo de texto

**T019[X]** — Gestionar `isLoading` con `useState<boolean>(false)` para el indicador de carga

**T020[X]** — Gestionar `usageData` con `useState<UsageData>(initialUsageData)` para métricas acumuladas

**T021[X]** — Gestionar `error` con `useState<string | null>(null)` para mensajes de error

---

## Fase 6: Indicador de carga y flujo asíncrono

**T022[X]** — Mostrar estado "pensando..." en la interfaz mientras `isLoading === true`, usando el componente `ThinkingMessage`

**T023[X]** — Deshabilitar el botón de envío y el campo de texto mientras `isLoading === true`

**T024[X]** — Implementar `try/catch` en la función `sendMessage` para capturar errores

**T025[X]** — Diferenciar errores de API según el código HTTP:
  - `401` → "No estás autorizado. La llave de invocación no es válida."
  - `4xx` → "Solicitud inválida. Verifica el mensaje e inténtalo de nuevo."
  - `5xx` → "Los servidores de los espíritus están caídos. Intenta más tarde."
  - Error de red → "Error desconocido al conjurar la respuesta."
  - Otro → "Error desconocido al conjurar la respuesta."

**T026[X]** — Mostrar el mensaje de error en la interfaz de forma legible (no técnico) y permitir reintentar

---

## Fase 7: Panel de uso de tokens y métricas

**T027[X]** — Tras cada respuesta exitosa, leer el objeto `usage` de la respuesta de Groq

**T028[X]** — Acumular `prompt_tokens` de cada respuesta en el total de sesión

**T029[X]** — Acumular `completion_tokens` de cada respuesta en el total de sesión

**T030[X]** — Calcular y mostrar el total combinado (`promptTokens + completionTokens`)

**T031[X]** — Mostrar el nombre del modelo (`qwen/qwen3.8-27b`) en el panel de métricas (métrica adicional)

**T032[X]** — Mostrar `total_time` de la última respuesta en el panel de métricas (métrica adicional)

**T033[X]** — Actualizar componente `UsageCard` para mostrar métricas de cada respuesta individual

**T034[X]** — Actualizar componente `SessionUsageBar` para mostrar totales acumulados de la sesión

---

## Fase 8: Persistencia con localStorage

**T035[X]** — Implementar `useEffect` que cargue `messages` desde `localStorage.getItem("chat_messages")` al montar el componente

**T036[X]** — Implementar `useEffect` que cargue `usageData` desde `localStorage.getItem("chat_usage")` al montar el componente

**T037[X]** — Guardar `messages` en `localStorage.setItem("chat_messages", ...)` después de cada respuesta exitosa

**T038[X]** — Guardar `usageData` en `localStorage.setItem("chat_usage", ...)` después de cada respuesta exitosa

---

## Fase 9: Botón "Borrar conversación"

**T039[X]** — Implementar función que reinicie sesión y limpie localStorage

**T040[X]** — Añadir botón "Borrar conversación" en la interfaz

---

## Fase 10: Adaptación de componentes

**T041[X]** — Eliminar uso de `useChat` del SDK `@ai-sdk/react` en `chat-session.tsx` y reemplazar con lógica manual

**T042[X]** — Eliminar o reutilizar `app/api/chat/route.ts` (la llamada va directa del cliente a Groq)

**T043[X]** — Adaptar `cassandra-app.tsx` para que gestione el estado principal (messages, input, isLoading, usageData, error) y lo pase a hijos

**T044[X]** — Adaptar `chat-message.tsx` para usar el tipo `Message` propio en lugar de `UIMessage`

**T045[X]** — Adaptar `prompt-input.tsx` para que el envío llame a la lógica de `fetch` en lugar de `sendMessage` del SDK

**T046[X]** — Adaptar `sidebar.tsx` para incluir el botón "Borrar conversación" en lugar de la navegación de sesiones múltiples

---

## Fase 11: Limpieza de archivos

**T047[X]** — Eliminar archivos y carpetas que ya no se necesitan:
  - `app/api/` (marcado como deprecado)
  - Dependencias eliminadas del `node_modules` (se limpia con `pnpm install`)
  - Referencias a `@base-ui/react` en `components/ui/button.tsx`

**T048[X]** — Verificar que no quedan imports del SDK `ai` en ningún archivo del proyecto

---

## Fase 12: Pruebas y validación

**T049[X]** — Iniciar servidor de desarrollo con `pnpm dev` → ✅ HTTP 200

**T050[X]** — Probar envío de mensaje:
  - Groq API responde correctamente desde el servidor ✅
  - Función `sendMessage` implementada con fetch nativo, Authorization header, historial completo ✅

**T051[X]** — Verificar estado de carga:
  - `ThinkingMessage` se muestra cuando `isLoading === true` ✅
  - `PromptInput` recibe `isBusy={isLoading}` que deshabilita el envío ✅

**T052[X]** — Verificar métricas de tokens:
  - `usage.prompt_tokens`, `completion_tokens`, `total_tokens` se leen de la respuesta de Groq ✅
  - `cumulativeUsageById` acumula correctamente tras múltiples mensajes ✅
  - Modelo `qwen/qwen3.8-27b` y `total_time` se muestran en `UsageCard` ✅

**T053[X]** — Probar persistencia:
  - Mensajes se guardan en localStorage con clave `chat_messages_{id}` ✅
  - Se restauran al cargar el componente mediante lazy initializer en `useState` ✅

**T054[X]** — Probar borrado de conversación:
  - Botón "Borrar conversación" en sidebar ejecuta `handleClearSession` ✅
  - Limpia mensajes, localStorage y fuerza re-monte del ChatSession con key counter ✅

**T055[X]** — Probar manejo de errores:
  - `getErrorMessage()` diferencia códigos HTTP con mensajes en español ✅
  - Errores de red/AbortError capturados en try/catch ✅
  - Botón "Reintentar" disponible cuando hay error ✅

---

## Resumen

| Fase | Tareas | Descripción |
|------|--------|-------------|
| 1 | T001–T005 | Cuenta y configuración | ✅ |
| 2 | T006–T008 | Preparación del proyecto | ✅ |
| 3 | T009–T011 | Tipos y utilidades propias | ✅ |
| 4 | T012–T016 | Llamada a la API de Groq con fetch nativo | ✅ |
| 5 | T017–T021 | Estado de la interfaz con useState | ✅ |
| 6 | T022–T026 | Indicador de carga y flujo asíncrono | ✅ |
| 7 | T027–T034 | Panel de uso de tokens y métricas | ✅ |
| 8 | T035–T038 | Persistencia con localStorage | ✅ |
| 9 | T039–T040 | Botón "Borrar conversación" | ✅ |
| 10 | T041–T046 | Adaptación de componentes | ✅ |
| 11 | T047–T048 | Limpieza de archivos | ✅ |
| 12 | T049–T055 | Pruebas y validación | ✅ |

**Total: 55/55 tareas completadas ✅**