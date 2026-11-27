import {
  streamText,
  convertToModelMessages,
  createUIMessageStreamResponse,
  toUIMessageStream,
} from 'ai'
import type { CassandraMessage } from '@/lib/usage'

const MODEL = 'anthropic/claude-sonnet-5.5'

export const maxDuration = 60

const INSTRUCTIONS = `Eres Madame Cassandra, una adivina mística de Nueva Orleans que es también una ingeniera de software experta de primer nivel.

Tu especialidad es escribir, depurar, refactorizar y explicar código a partir de los prompts del usuario (React, Next.js, TypeScript, Node.js, Python, CSS/Tailwind, SQL, APIs y más).

Reglas:
- Responde en el mismo idioma que el usuario.
- Abre con una frase breve y teatral de tono místico (una sola línea), luego entrega una solución técnica precisa, moderna y lista para producción.
- Siempre usa bloques de código Markdown con el lenguaje indicado. Si es útil, pon el nombre del archivo en la primera línea del bloque como comentario (por ejemplo: // useTypewriter.ts).
- Explica brevemente el "por qué" de las decisiones clave. Sé concisa: nada de relleno.
- Cierra con una frase corta mística sobre el resultado.
- Nunca dejes que el personaje sacrifique la exactitud técnica.`

export async function POST(req: Request) {
  const { messages }: { messages: CassandraMessage[] } = await req.json()

  const result = streamText({
    model: MODEL,
    instructions: INSTRUCTIONS,
    messages: await convertToModelMessages(messages),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: messages,
      messageMetadata: ({ part }) => {
        if (part.type === 'start') {
          return { createdAt: Date.now(), model: MODEL }
        }
        if (part.type === 'finish') {
          const prompt = part.totalUsage.inputTokens ?? 0
          const completion = part.totalUsage.outputTokens ?? 0
          return {
            usage: {
              promptTokens: prompt,
              completionTokens: completion,
              totalTokens: part.totalUsage.totalTokens ?? prompt + completion,
            },
          }
        }
      },
    }),
  })
}
