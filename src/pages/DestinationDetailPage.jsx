import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase, getImageUrl } from '../lib/supabaseClient.js'
import { useReviews } from '../hooks/useReviews.js'
import { validateReviewInput } from '../utils/helpers.js'
import ReviewItem from '../components/ReviewItem.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import toast from 'react-hot-toast'

export default function DestinationDetailPage() {
  const { id } = useParams()
  const [destination, setDestination] = useState(null)
  const [destLoading, setDestLoading] = useState(true)

  const { reviews, loading: reviewsLoading, addReview, updateReviewSummary } = useReviews(id)
  const [comment, setComment]   = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Fetch destination details
  useEffect(() => {
    async function load() {
      setDestLoading(true)
      const { data, error } = await supabase
        .from('destinations')
        .select('*')
        .eq('id', id)
        .single()

      if (error) toast.error('Could not load destination.')
      else setDestination({ ...data, image_url: getImageUrl(data.image_url) })
      setDestLoading(false)
    }
    load()
  }, [id])

  async function handleAddReview(e) {
    e.preventDefault()
    const errors = validateReviewInput(comment)
    if (errors.comment) { setFormError(errors.comment); return }
    setFormError('')
    setSubmitting(true)
    try {
      await addReview(comment.trim())
      setComment('')
      toast.success('Review added!')
    } catch (err) {
      toast.error('Failed to add review.')
    } finally {
      setSubmitting(false)
    }
  }

  if (destLoading) return <LoadingSpinner label="Loading destination…" size="lg" />
  if (!destination) return (
    <div className="text-center py-20 text-slate-400">
      <p className="text-lg font-semibold">Destination not found.</p>
      <Link to="/" className="text-brand-teal underline text-sm mt-2 inline-block">← Back to Home</Link>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Back */}
      <Link to="/" className="text-brand-teal text-sm hover:underline">← All Destinations</Link>

      {/* Hero section */}
      <div className="rounded-2xl overflow-hidden shadow-lg">
        {destination.image_url && (
          <img
            src={destination.image_url}
            alt={destination.name}
            className="w-full h-72 object-cover"
          />
        )}
        <div className="bg-white p-6">
          <h1 className="text-3xl font-bold text-neutral-text mb-3">{destination.name}</h1>
          <p className="text-slate-600 leading-review">{destination.description}</p>
        </div>
      </div>

      {/* Reviews section */}
      <section>
        <h2 className="text-xl font-bold text-neutral-text mb-4">Reviews</h2>

        {/* Add review form */}
        <form onSubmit={handleAddReview} className="bg-white border border-slate-200 rounded-xl p-5 mb-6 space-y-3">
          <label className="block text-sm font-medium text-neutral-text" htmlFor="review-comment">
            Leave a Review
          </label>
          <textarea
            id="review-comment"
            className="input min-h-[80px] resize-y"
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Share your experience…"
          />
          {formError && <p className="text-xs text-error">{formError}</p>}
          <button type="submit" disabled={submitting} className="btn-primary text-sm">
            {submitting ? 'Posting…' : 'Post Review'}
          </button>
        </form>

        {/* Review list */}
        {reviewsLoading && <LoadingSpinner label="Loading reviews…" />}
        {!reviewsLoading && reviews.length === 0 && (
          <p className="text-slate-400 text-sm text-center py-8">No reviews yet. Be the first!</p>
        )}
        <div className="space-y-4">
          {reviews.map(review => (
            <ReviewItem
              key={review.id}
              review={review}
              onSummaryUpdated={updateReviewSummary}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
