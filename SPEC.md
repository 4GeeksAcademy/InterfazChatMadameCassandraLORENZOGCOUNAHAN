# SPEC.md — Especificación del Proyecto

## 1. Función del proyecto

Construir un prototipo funcional de interfaz de chat que se comunique con un modelo de lenguaje real (Groq) a través de una API externa, exponiendo métricas de consumo de tokens y uso en tiempo real, con persistencia de sesión en el navegador.

## 2. Usuario objetivo

Usuarios internos de una consultora digital que necesita explorar interfaces con IA. El cliente final quiere entender el funcionamiento interno de la integración: consumo de tokens, métricas de rendimiento y comportamiento de la conversación.

## 3. Límites y alcance

### Incluye (alcance)

- Interfaz de chat funcional con campo de texto y botón de envío
- Comunicación con la API de Groq usando fetch nativo (sin SDK)
- Visualización del historial completo de la conversación (usuario e IA diferenciados)
- Panel de métricas con consumo acumulado de tokens (prompt, completado y total)
- Al menos una métrica adicional visible: nombre del modelo, tiempo de respuesta o tokens por segundo
- Indicador de carga ("pensando...") mientras la API procesa la respuesta
- Manejo de errores de la API con mensajes legibles para el usuario
- Persistencia de la conversación en localStorage (supervivencia tras recarga de página)
- Botón "Borrar conversación" que reinicia el estado y limpia localStorage
- Almacenamiento de la API Key en variable de entorno (.env)

### Excluye (fuera de alcance)

- Diseño visual pulido o producción-ready (prototipo funcional)
- Autenticación de usuarios o sistema de login
- Múltiples sesiones o conversaciones simultáneas
- Streaming de respuestas (respuesta completa)
- Base de datos externa o backend propio
- SDKs o librerías de terceros para llamadas a la API
- Despliegue en producción

## 4. Tecnología

| Capa | Tecnología |
|------|-----------|
| Framework | Next.js (App Router) |
| Lenguaje | TypeScript |
| UI | React + Componentes propios + Tailwind CSS |
| API externa | Groq API (https://api.groq.com/openai/v1/chat/completions) |
| Modelo | Llama 3 (Meta) disponible en Groq |
| Autenticación | Bearer Token en cabecera Authorization |
| Estado | useState (mensajes, carga, métricas) |
| Persistencia | localStorage + useEffect |
| Llamadas API | fetch nativo con async/await |
| Variables de entorno | Archivo .env (NEXT_PUBLIC_GROQ_API_KEY) |

## 5. Diseño inicial con v0.dev (Vercel)

El layout inicial de la interfaz se genera usando **v0.dev**, el generador de componentes de Vercel basado en IA.

### Flujo de trabajo

1. El desarrollador visita https://v0.dev y describe la interfaz deseada, por ejemplo: *"una interfaz de chat con un panel de historial de mensajes y una barra lateral con estadísticas de consumo de tokens"*
2. v0.dev genera un componente React/Next.js con el layout base
3. El código generado se exporta o copia al proyecto
4. Sobre ese punto de partida, el desarrollador conecta manualmente:
   - Llamadas a la API de Groq con fetch
   - Gestión de estado con useState
   - Persistencia con localStorage y useEffect
   - Acumulación y visualización de métricas de tokens

### Archivos generados por v0.dev

El código proveniente de v0.dev se aloja dentro de la carpeta `project/`. Esta carpeta contiene el diseño inicial exportado y los archivos de configuración del proyecto generados automáticamente.

## 6. Estructura del proyecto

```
/
├── .env                      # Variables de entorno (API Key)
├── .gitignore                # Ignorar .env, node_modules, etc.
├── CONTEXT.md                # Documento de contexto del reto
├── SPEC.md                   # Esta especificación
├── next.config.mjs           # Configuración de Next.js
├── package.json              # Dependencias del proyecto
├── pnpm-lock.yaml            # Lockfile de pnpm
├── pnpm-workspace.yaml       # Configuración de workspace de pnpm
├── postcss.config.mjs        # Configuración de PostCSS (Tailwind)
├── tsconfig.json             # Configuración de TypeScript
├── project/                  # Código generado por v0.dev (diseño inicial)
│   ├── components.json       # Configuración de componentes UI
│   ├── next-env.d.ts         # Tipos de Next.js
│   ├── next.config.mjs       # Configuración de Next.js
│   ├── package.json          # Dependencias del proyecto
│   ├── pnpm-lock.yaml        # Lockfile de pnpm
│   ├── pnpm-workspace.yaml   # Configuración de workspace de pnpm
│   ├── postcss.config.mjs    # Configuración de PostCSS (Tailwind)
│   ├── tsconfig.json         # Configuración de TypeScript
│   ├── app/
│   │   ├── globals.css       # Estilos globales (Tailwind)
│   │   ├── layout.tsx        # Layout raíz de la aplicación
│   │   ├── page.tsx          # Página principal (componente de chat)
│   │   └── api/
│   │       └── chat/
│   │           └── route.ts  # Ruta API para proxy a Groq (opcional)
│   ├── components/
│   │   ├── cassandra/
│   │   │   ├── cassandra-app.tsx    # Componente principal del chat
│   │   │   ├── chat-header.tsx      # Cabecera del chat
│   │   │   ├── chat-message.tsx     # Mensaje individual (usuario o IA)
│   │   │   ├── chat-session.tsx     # Sesión/contenedor de mensajes
│   │   │   ├── code-block.tsx       # Renderizado de bloques de código
│   │   │   ├── markdown.tsx         # Renderizado de Markdown
│   │   │   ├── ornaments.tsx        # Elementos decorativos
│   │   │   ├── prompt-input.tsx     # Campo de texto y botón de envío
│   │   │   ├── sidebar.tsx          # Barra lateral con métricas
│   │   │   └── usage-panel.tsx      # Panel de consumo de tokens
│   │   └── ui/
│   │       └── button.tsx           # Componente botón base
│   ├── lib/
│   │   ├── highlight.ts      # Configuración de resaltado de sintaxis
│   │   ├── usage.ts          # Lógica de acumulación de tokens
│   │   └── utils.ts          # Utilidades generales
│   └── public/
│       └── images/           # Imágenes estáticas
```

## 7. Flujo de datos

```
Usuario escribe mensaje
        │
        ▼
useState actualiza lista de mensajes
        │
        ▼
fetch → https://api.groq.com/openai/v1/chat/completions
        │  Headers: Authorization: Bearer <API_KEY>
        │           Content-Type: application/json
        │  Body: { messages: [historial completo], model: "llama3-8b-8192" }
        │
        ├── Éxito (2xx)
        │       ▼
        │   Leer objeto usage de la respuesta
        │   Acumular tokens (prompt, completado, total)
        │   Agregar respuesta de la IA al estado
        │   Guardar en localStorage
        │
        └── Error (no 2xx)
                ▼
            Mostrar mensaje de error legible al usuario
```

## 8. Estado de la aplicación (useState)

| Estado | Tipo | Descripción |
|--------|------|-------------|
| `messages` | `Array<{role, content}>` | Historial completo de la conversación |
| `input` | `string` | Valor actual del campo de texto |
| `isLoading` | `boolean` | Control del indicador de carga |
| `usageData` | `{ promptTokens, completionTokens, totalTokens, ... }` | Métricas acumuladas de la sesión |
| `error` | `string | null` | Mensaje de error legible |

## 9. Persistencia (localStorage)

| Clave | Valor | Cuándo se guarda |
|-------|-------|-------------------|
| `chat_messages` | JSON.stringified Array de mensajes | Después de cada respuesta de la IA |
| `chat_usage` | JSON.stringified Objeto usage acumulado | Después de cada respuesta de la IA |

### Carga inicial (useEffect)

- Al montar el componente, leer `chat_messages` y `chat_usage` de localStorage
- Si existen, restaurarlos en el estado correspondiente

### Borrado

- Botón "Borrar conversación"
- Reinicia `messages` a `[]`
- Reinicia `usageData` a valores iniciales (cero)
- Limpia las claves `chat_messages` y `chat_usage` de localStorage

## 10. Especificación de la llamada API

**Endpoint:** `https://api.groq.com/openai/v1/chat/completions`

**Método:** POST

**Headers:**
```
Authorization: Bearer ${process.env.NEXT_PUBLIC_GROQ_API_KEY}
Content-Type: application/json
```

**Body:**
```json
{
  "model": "llama3-8b-8192",
  "messages": [
    {"role": "user", "content": "Hola"},
    {"role": "assistant", "content": "¡Hola! ¿En qué puedo ayudarte?"},
    {"role": "user", "content": "Nuevo mensaje"}
  ]
}
```

**Respuesta (objeto usage incluido):**
```json
{
  "id": "...",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "llama3-8b-8192",
  "choices": [...],
  "usage": {
    "prompt_tokens": 45,
    "completion_tokens": 120,
    "total_tokens": 165
  }
}
```

## 11. Criterios de evaluación (checklist)

- [ ] Llamada a API Groq con fetch, cabeceras Authorization: Bearer y Content-Type
- [ ] Historial completo enviado en cada llamada (stateless en cliente)
- [ ] async/await con indicador de carga "pensando..."
- [ ] Errores de API capturados y mostrados como mensajes legibles
- [ ] useState gestiona mensajes, carga y métricas correctamente
- [ ] useEffect carga y sincroniza historial desde localStorage
- [ ] Tokens del objeto usage acumulados y mostrados correctamente
- [ ] Conversación persiste tras recarga y puede borrarse manualmente
- [ ] Al menos una métrica adicional visible (modelo, tiempo de respuesta o tokens/s)