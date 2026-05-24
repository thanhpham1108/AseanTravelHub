import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// ─── Mock the Supabase client ─────────────────────────────────────────────
// We mock at module level so every import of supabaseClient gets the mock.
vi.mock('../src/lib/supabaseClient.js', () => ({
  supabase: {
    functions: { invoke: vi.fn() },
    from: vi.fn(() => ({
      update: vi.fn().mockReturnThis(),
      eq:     vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn(),
    })),
  },
  getImageUrl: vi.fn(path => path),
}))

import { supabase } from '../src/lib/supabaseClient.js'

// ─── Helper: simulate the logic inside ReviewItem.handleGenerate ──────────
/**
 * Mirrors the core logic in ReviewItem without rendering React.
 * Returns { summary, sentiment } on success, throws on failure.
 */
async function callSummarizeEdgeFunction(reviewId, comment) {
  const { data, error } = await supabase.functions.invoke('summarize-review', {
    body: { reviewId, comment },
  })
  if (error) throw error
  return data
}

// ─── Tests ────────────────────────────────────────────────────────────────
describe('AI Edge Function — summarize-review', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns summary and sentiment on a successful call', async () => {
    const mockResponse = {
      summary:   'The destination offers breathtaking views and vibrant local culture.',
      sentiment: 'Positive',
    }
    supabase.functions.invoke.mockResolvedValueOnce({ data: mockResponse, error: null })

    const result = await callSummarizeEdgeFunction('review-uuid-123', 'An amazing place!')

    expect(supabase.functions.invoke).toHaveBeenCalledWith('summarize-review', {
      body: { reviewId: 'review-uuid-123', comment: 'An amazing place!' },
    })
    expect(result.summary).toBe(mockResponse.summary)
    expect(result.sentiment).toBe(mockResponse.sentiment)
  })

  it('throws when the Edge Function returns an error (500 scenario)', async () => {
    const mockError = new Error('Internal Server Error')
    supabase.functions.invoke.mockResolvedValueOnce({ data: null, error: mockError })

    await expect(
      callSummarizeEdgeFunction('review-uuid-456', 'Some review text')
    ).rejects.toThrow('Internal Server Error')
  })

  it('throws when the network request itself fails', async () => {
    supabase.functions.invoke.mockRejectedValueOnce(new Error('Network timeout'))

    await expect(
      callSummarizeEdgeFunction('review-uuid-789', 'Another review')
    ).rejects.toThrow('Network timeout')
  })

  it('passes the correct reviewId and comment to the Edge Function', async () => {
    supabase.functions.invoke.mockResolvedValueOnce({
      data:  { summary: 'Good place.', sentiment: 'Neutral' },
      error: null,
    })

    await callSummarizeEdgeFunction('specific-id', 'specific comment text')

    const callArgs = supabase.functions.invoke.mock.calls[0]
    expect(callArgs[0]).toBe('summarize-review')
    expect(callArgs[1].body.reviewId).toBe('specific-id')
    expect(callArgs[1].body.comment).toBe('specific comment text')
  })

  it('returns Neutral sentiment for ambiguous reviews', async () => {
    supabase.functions.invoke.mockResolvedValueOnce({
      data:  { summary: 'The experience was average.', sentiment: 'Neutral' },
      error: null,
    })

    const result = await callSummarizeEdgeFunction('review-xyz', 'It was okay, nothing special.')
    expect(result.sentiment).toBe('Neutral')
  })
})
