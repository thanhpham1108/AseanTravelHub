import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import toast from 'react-hot-toast'

/**
 * Custom hook for fetching and managing reviews for a given destination.
 * @param {string} destinationId
 */
export function useReviews(destinationId) {
  const [reviews, setReviews]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  const fetchReviews = useCallback(async () => {
    if (!destinationId) return
    setLoading(true)
    setError(null)
    const { data, error: err } = await supabase
      .from('reviews')
      .select('*')
      .eq('destination_id', destinationId)
      .order('created_at', { ascending: false })

    if (err) {
      setError(err.message)
      toast.error('Failed to load reviews.')
    } else {
      setReviews(data)
    }
    setLoading(false)
  }, [destinationId])

  useEffect(() => { fetchReviews() }, [fetchReviews])

  /**
   * Add a new review.
   * @param {string} comment
   */
  const addReview = async (comment) => {
    const { data, error: err } = await supabase
      .from('reviews')
      .insert([{ destination_id: destinationId, comment }])
      .select()
      .single()

    if (err) throw new Error(err.message)

    setReviews(prev => [data, ...prev])
    return data
  }

  /**
   * Update the summary and sentiment fields for a single review (from AI response).
   * @param {string} reviewId
   * @param {string} summary
   * @param {string} sentiment
   */
  const updateReviewSummary = useCallback(async (reviewId, summary, sentiment) => {
    const { data, error: err } = await supabase
      .from('reviews')
      .update({ summary, sentiment })
      .eq('id', reviewId)
      .select()
      .single()

    if (err) throw new Error(err.message)

    setReviews(prev =>
      prev.map(r => r.id === reviewId ? { ...r, summary: data.summary, sentiment: data.sentiment } : r)
    )
    return data
  }, [])

  return { reviews, loading, error, addReview, updateReviewSummary, fetchReviews }
}
