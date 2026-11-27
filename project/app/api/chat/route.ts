// API route is no longer used.
// Chat requests are sent directly from the client to the Groq API
// using native fetch with NEXT_PUBLIC_GROQ_API_KEY.
export async function POST() {
  return new Response(
    JSON.stringify({ error: 'This endpoint is deprecated. Use client-side Groq API directly.' }),
    { status: 410, headers: { 'Content-Type': 'application/json' } },
  )
}
