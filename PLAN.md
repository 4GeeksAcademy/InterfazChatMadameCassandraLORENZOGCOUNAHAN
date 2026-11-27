# PLAN.md — Plan de ejecución del proyecto

## Propósito

Este documento describe la estrategia técnica para implementar el prototipo de interfaz de chat con IA utilizando la API de Groq, según lo definido en CONTEXT.md y SPEC.md. No contiene una lista de tareas ni código; describe el enfoque, la arquitectura y las decisiones técnicas necesarias.

---

## 1. Visión general

El proyecto consiste en construir un frontend en React/Next.js que se integre con la API de Groq mediante **fetch nativo** (sin SDKs de terceros). Cada respuesta de Groq incluye un objeto `usage` con métricas detalladas que deben ser visibles y acumuladas a lo largo de la sesión. La conversación debe persistir en localStorage para sobrevivir a recargas de página.

---

## 2. Arquitectura del sistema

### 2.1. Flujo de comunicación

```
Cliente (Next.js Frontend)
    │
    ├── fetch() POST → https://api.groq.com/openai/v1/chat/completions
    │   ├── Headers:
    │   │   ├── Authorization: Bearer <API_KEY>
    │   │   └── Content-Type: application/json
    │   └── Body:
    │       └── { model, messages: [historial completo] }
    │
    └── ← Respuesta JSON
        ├── choices[0].message.content  → respuesta IA
        ├── usage.prompt_tokens        → tokens de prompt (esta llamada)
        ├── usage.completion_tokens    → tokens de completado (esta llamada)
        ├── usage.total_tokens         → total de esta llamada
        └── usage.total_time           → tiempo de respuesta (métrica adicional)
```

### 2.2. Decisiones arquitectónicas

| Decisión | Justificación |
|----------|---------------|
| **Llamada directa desde el cliente** | Se usa `NEXT_PUBLIC_GROQ_API_KEY` para que el cliente pueda hacer fetch directamente a la API de Groq. El modelo `qwen/qwen3.8-27b` reemplaza a Llama 3 (retirado de Groq). |
| **Sin ruta API de Next.js** | No se necesita un proxy; la llamada va directa del navegador a Groq, simplificando la arquitectura y cumpliendo con el requisito de fetch nativo. |
| **fetch nativo, sin SDK** | No se usa `@ai-sdk/react`, `ai`, ni ninguna librería envoltorio. Todas las cabeceras se configuran manualmente. |
| **useState para todo el estado** | Mensajes, carga, métricas y errores se gestionan con hooks de React, sin librerías externas de estado. |
| **useEffect para persistencia** | Sincronización bidireccional con localStorage: carga al montar, guarda tras cada respuesta. |
| **Acumulación de tokens en el cliente** | Se suman los valores de cada respuesta de Groq en un objeto `usageData` persistente. |

---

## 3. Estructura de datos

### 3.1. Mensajes

Cada mensaje en el historial sigue esta forma:

```typescript
interface Message {
  role: "user" | "assistant";
  content: string;
}
```

El historial completo se envía en cada llamada a la API como `messages: [Message]`.

### 3.2. Métricas de uso

```typescript
interface UsageData {
  promptTokens: number;      // Acumulado de prompt_tokens de todas las respuestas
  completionTokens: number;  // Acumulado de completion_tokens de todas las respuestas
  totalTokens: number;       // Suma de promptTokens + completionTokens
  lastResponse: {
    model: string;            // Nombre del modelo (ej: "qwen/qwen3.8-27b")
    totalTime: number;        // Tiempo total de la última respuesta en segundos
    promptTokens: number;     // Tokens de prompt de la última respuesta
    completionTokens: number; // Tokens de completado de la última respuesta
  };
}
```

---

## 4. Gestión de estado con useState

| Estado | Tipo | Propósito |
|--------|------|-----------|
| `messages` | `Message[]` | Historial completo de la conversación |
| `input` | `string` | Valor actual del campo de texto |
| `isLoading` | `boolean` | Controla la visualización del indicador "pensando..." |
| `usageData` | `UsageData` | Métricas acumuladas y de la última respuesta |
| `error` | `string \| null` | Mensaje de error legible para el usuario |

---

## 5. Llamada a la API de Groq

### 5.1. Endpoint

```
POST https://api.groq.com/openai/v1/chat/completions
```

### 5.2. Cabeceras (configuradas manualmente en cada petición)

```
Authorization: Bearer ${process.env.NEXT_PUBLIC_GROQ_API_KEY}
Content-Type: application/json
```

### 5.3. Cuerpo de la petición

```json
{
  "model": "qwen/qwen3.8-27b",
  "messages": [
    { "role": "user", "content": "Hola" },
    { "role": "assistant", "content": "¡Hola! ¿En qué puedo ayudarte?" },
    { "role": "user", "content": "Nuevo mensaje" }
  ]
}
```

### 5.4. Procesamiento de la respuesta

```json
{
  "id": "chatcmpl-...",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "qwen/qwen3.8-27b",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Respuesta de la IA..."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 45,
    "completion_tokens": 120,
    "total_tokens": 165,
    "total_time": 0.0387
  }
}
```

### 5.5. Manejo asíncrono

- La llamada se realiza con `async/await` dentro de un `try/catch`
- Mientras la petición está en curso, `isLoading = true`
- Si la respuesta tiene un código de estado fuera de 2xx, se lanza un error con un mensaje legible
- Si ocurre un error de red (sin respuesta), se captura en el `catch`

### 5.6. Manejo de errores

| Escenario | Mensaje al usuario |
|-----------|--------------------|
| HTTP 401 (API Key inválida) | "Error de autenticación. Verifica tu API Key de Groq." |
| HTTP 4xx (otro error de cliente) | "La solicitud no pudo procesarse. Revisa los datos enviados." |
| HTTP 5xx (error del servidor) | "El servicio de Groq está teniendo problemas. Intenta de nuevo más tarde." |
| Error de red (sin conexión) | "No se pudo conectar con el servidor. Verifica tu conexión a internet." |
| Error desconocido | "Ocurrió un error inesperado. Intenta de nuevo." |

---

## 6. Persistencia con localStorage

### 6.1. Claves utilizadas

| Clave | Contenido | Momento de guardado |
|-------|-----------|---------------------|
| `chat_messages` | `JSON.stringify(messages)` | Después de cada respuesta exitosa de la IA |
| `chat_usage` | `JSON.stringify(usageData)` | Después de cada respuesta exitosa de la IA |

### 6.2. Carga inicial (useEffect al montar el componente)

```typescript
useEffect(() => {
  const savedMessages = localStorage.getItem("chat_messages");
  const savedUsage = localStorage.getItem("chat_usage");
  if (savedMessages) setMessages(JSON.parse(savedMessages));
  if (savedUsage) setUsageData(JSON.parse(savedUsage));
}, []);
```

### 6.3. Borrado de conversación

- Botón "Borrar conversación"
- Reinicia `messages` a `[]`
- Reinicia `usageData` a valores iniciales (ceros)
- Elimina las claves `chat_messages` y `chat_usage` de localStorage

---

## 7. Componentes de la interfaz

### 7.1. Jerarquía de componentes

```
App (page.tsx)
└── CassandraApp (cassandra-app.tsx)        ← Estado principal (useState)
    ├── ChatHeader (chat-header.tsx)        ← Título decorativo
    ├── ChatSession (chat-session.tsx)      ← Lógica de mensajes + API
    │   ├── ChatMessage (chat-message.tsx)   ← Mensaje individual
    │   │   └── UsageCard (usage-panel.tsx)  ← Métricas de la respuesta
    │   ├── ThinkingMessage                  ← Indicador "pensando..."
    │   ├── Mensaje de error                 ← Error legible + reintentar
    │   └── PromptInput (prompt-input.tsx)   ← Campo de texto + botón enviar
    ├── SessionUsageBar (usage-panel.tsx)    ← Barra de métricas acumuladas
    └── Sidebar (sidebar.tsx)               ← Panel lateral
```

### 7.2. Responsabilidades de cada componente

| Componente | Responsabilidad |
|------------|----------------|
| `cassandra-app.tsx` | Contenedor principal. Mantiene los estados de mensajes, input, isLoading, usageData y error. Pasa manejadores a componentes hijos. |
| `chat-session.tsx` | Renderiza la lista de mensajes, el indicador de carga, el mensaje de error y el campo de entrada. Contiene la lógica de `fetch` a Groq. |
| `chat-message.tsx` | Renderiza un mensaje individual diferenciando visualmente entre `user` y `assistant`. Incluye `UsageCard` si la respuesta tiene métricas. |
| `usage-panel.tsx` | `UsageCard` muestra métricas de una respuesta individual. `SessionUsageBar` muestra totales acumulados de la sesión. |
| `prompt-input.tsx` | Campo de texto y botón de envío. Se deshabilita durante la carga. |
| `sidebar.tsx` | Barra lateral con botón "Borrar conversación". |
| `chat-header.tsx` | Cabecera decorativa del chat. |

---

## 8. Métricas visibles en la interfaz

### 8.1. Por cada respuesta (UsageCard)

- `prompt_tokens`: Tokens de prompt consumidos en esta respuesta
- `completion_tokens`: Tokens de completado generados en esta respuesta
- `total_tokens`: Suma de prompt + completado de esta respuesta
- `model`: Nombre del modelo utilizado (métrica adicional)
- `total_time`: Tiempo total de respuesta en segundos (métrica adicional)

### 8.2. Acumuladas de la sesión (SessionUsageBar)

- Total acumulado de tokens de prompt
- Total acumulado de tokens de completado
- Total combinado de tokens (prompt + completado)
- Número de respuestas recibidas en la sesión

---

## 9. Dependencias del proyecto

Se eliminarán las dependencias del SDK `ai` y se mantendrán solo las necesarias:

| Dependencia | Propósito |
|-------------|-----------|
| `next` | Framework |
| `react` + `react-dom` | UI |
| `lucide-react` | Iconos |
| `react-markdown` | Renderizado de respuestas Markdown |
| `clsx` + `tailwind-merge` | Utilidades de clases CSS |
| `tailwindcss` + `postcss` | Estilos |
| `typescript` | Tipado |

**Se eliminan:** `@ai-sdk/react`, `ai`, `@vercel/analytics`, `class-variance-authority`, `@base-ui/react`, `shadcn`.

---

## 10. Adaptaciones respecto al diseño original de v0.dev

El código generado por v0.dev (contenido en `project/`) utiliza el SDK `ai` de Vercel para la comunicación con la API. Es necesario adaptarlo para cumplir con los requisitos:

1. **Eliminar `useChat` del SDK `@ai-sdk/react`** → Reemplazar por lógica manual con `useState` + `fetch`
2. **Eliminar `streamText`, `convertToModelMessages`, `createUIMessageStreamResponse`, `toUIMessageStream` de `ai`** → No se usa streaming, la respuesta se recibe completa
3. **Eliminar tipo `UIMessage` del SDK** → Reemplazar por tipo propio `Message = {role, content}`
4. **Eliminar dependencia de `@vercel/analytics` en `layout.tsx`** → No necesario para el prototipo
5. **Adaptar `api/chat/route.ts`** → Ya no se usa como proxy; la llamada va directo del cliente a Groq
6. **Conservar componentes visuales** → Los componentes de UI (chat-header, chat-message, prompt-input, sidebar, usage-panel, markdown, code-block, ornaments) se mantienen con su diseño actual, solo se adapta la lógica de estado y comunicación
7. **Conservar estilos** → `globals.css`, tema oscuro "Madame Cassandra", tipografía y colores se mantienen intactos
8. **Actualizar modelo** → Usar `qwen/qwen3.8-27b` en lugar de los modelos retirados de Llama 3

---

## 11. Notas técnicas importantes

- La variable de entorno `NEXT_PUBLIC_GROQ_API_KEY` debe tener el prefijo `NEXT_PUBLIC_` para que Next.js la exponga al cliente (navegador).
- El archivo `.env` no debe estar trackeado por git ni subido a GitHub. El `.gitignore` ya lo protege.
- El historial completo de la conversación se envía en cada petición porque la API de Groq es stateless — no mantiene contexto entre llamadas.
- Los tokens de cada respuesta se suman a los acumulados de la sesión. No se reemplazan.
- El objeto `usage` de Groq incluye `total_time` que puede usarse como métrica adicional (tiempo de respuesta).
- El modelo `qwen/qwen3.8-27b` es el sustituto de Llama 3, que fue retirado de Groq.