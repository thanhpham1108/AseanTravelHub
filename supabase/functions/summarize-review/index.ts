// supabase/functions/summarize-review/index.ts
// Supabase Edge Function — called from the React frontend.
// Sends a review comment to OpenRouter and returns a 1-sentence summary + sentiment.

import { createClient } from 'jsr:@supabase/supabase-js@2'

const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY')!
const OPENROUTER_MODEL   = Deno.env.get('OPENROUTER_MODEL') ?? 'google/gemini-2.5-flash'

const corsHeaders = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { reviewId, comment } = await req.json() as { reviewId: string; comment: string }

    if (!reviewId || !comment) {
      return new Response(
        JSON.stringify({ error: 'reviewId and comment are required.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    // ── 1. Call OpenRouter ──────────────────────────────────────────────────
    const aiResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type':  'application/json',
        'HTTP-Referer':  'https://asean-travel-hub.app',  // Update to your actual domain
        'X-Title':       'ASEAN Travel Hub',
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: [
          {
            role: 'system',
            content:
              'You are a travel review analyst. Given a user review, respond ONLY with a valid JSON object ' +
              '(no markdown, no extra text) with exactly two fields:\n' +
              '  "summary"   : a single sentence summarizing the review\n' +
              '  "sentiment" : one of "Positive", "Neutral", or "Negative"\n',
          },
          { role: 'user', content: `Review: ${comment}` },
        ],
        max_tokens: 200,
      }),
    })

    if (!aiResponse.ok) {
      const errText = await aiResponse.text()
      throw new Error(`OpenRouter error ${aiResponse.status}: ${errText}`)
    }

    const aiData    = await aiResponse.json()
    const rawContent: string = aiData.choices?.[0]?.message?.content ?? ''

    // ── 2. Parse AI response ────────────────────────────────────────────────
    let summary  = ''
    let sentiment = 'Neutral'
    try {
      const parsed = JSON.parse(rawContent)
      summary   = parsed.summary   ?? ''
      sentiment = parsed.sentiment ?? 'Neutral'
    } catch {
      // Fallback: use raw text as summary
      summary   = rawContent.trim()
      sentiment = 'Neutral'
    }

    // ── 3. Persist to Supabase ──────────────────────────────────────────────
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const { error: updateError } = await supabase
      .from('reviews')
      .update({ summary, sentiment })
      .eq('id', reviewId)

    if (updateError) throw new Error(`DB update failed: ${updateError.message}`)

    // ── 4. Return result ────────────────────────────────────────────────────
    return new Response(
      JSON.stringify({ summary, sentiment }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  } catch (err) {
    console.error('[summarize-review]', err)
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  }
})
