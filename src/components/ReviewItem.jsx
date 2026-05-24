import { useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import { sentimentBadgeClass, formatDate } from '../utils/helpers.js'
import toast from 'react-hot-toast'

/**
 * Renders a single review with an AI "Generate Summary" button.
 *
 * @param {{ review: object, onSummaryUpdated: (id: string, summary: string, sentiment: string) => void }} props
 */
export default function ReviewItem({ review, onSummaryUpdated }) {
  const [generating, setGenerating] = useState(false)
  const [localSummary, setLocalSummary]     = useState(review.summary   ?? null)
  const [localSentiment, setLocalSentiment] = useState(review.sentiment ?? null)

  const hasSummary = Boolean(localSummary)

  async function handleGenerate() {
    setGenerating(true)
    try {
      // Call the Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('summarize-review', {
        body: { reviewId: review.id, comment: review.comment },
      })

      if (error) throw error

      const { summary, sentiment } = data

      // Optimistic UI update
      setLocalSummary(summary)
      setLocalSentiment(sentiment)

      // Persist to DB via the parent hook callback
      await onSummaryUpdated(review.id, summary, sentiment)
      toast.success('Summary generated!')
    } catch (err) {
      console.error('AI summarization error:', err)
      toast.error('Failed to generate summary. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
      {/* Original comment */}
      <p className="text-neutral-text leading-review">{review.comment}</p>

      {/* Metadata */}
      {review.created_at && (
        <p className="text-xs text-slate-400">{formatDate(review.created_at)}</p>
      )}

      {/* AI Output — shown if summary exists */}
      {hasSummary ? (
        <div className="bg-teal-50 border border-teal-200 rounded-lg p-3 space-y-1">
          <p className="text-sm text-teal-900 font-medium">✨ AI Summary</p>
          <p className="text-sm text-teal-800 leading-relaxed">{localSummary}</p>
          {localSentiment && (
            <span className={sentimentBadgeClass(localSentiment)}>
              {localSentiment}
            </span>
          )}
        </div>
      ) : (
        /* Generate button */
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="btn-ghost flex items-center gap-2 text-sm"
          aria-label="Generate AI summary for this review"
        >
          {generating ? (
            <>
              <span className="h-4 w-4 rounded-full border-2 border-brand-teal border-t-transparent animate-spin" />
              Processing…
            </>
          ) : (
            <>
              <span aria-hidden="true">✨</span>
              Generate with AI
            </>
          )}
        </button>
      )}
    </div>
  )
}
