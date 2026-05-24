import { useState, useEffect, useCallback } from 'react'
import { supabase, getImageUrl } from '../lib/supabaseClient.js'
import toast from 'react-hot-toast'

/**
 * Custom hook for fetching, creating, updating, and deleting destinations.
 */
export function useDestinations() {
  const [destinations, setDestinations] = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState(null)

  // ── Fetch all ──────────────────────────────────────────────────────────────
  const fetchDestinations = useCallback(async () => {
    setLoading(true)
    setError(null)
    const { data, error: err } = await supabase
      .from('destinations')
      .select('*')
      .order('created_at', { ascending: false })

    if (err) {
      setError(err.message)
      toast.error('Failed to load destinations.')
    } else {
      setDestinations(
        data.map(d => ({ ...d, image_url: getImageUrl(d.image_url) }))
      )
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchDestinations() }, [fetchDestinations])

  // ── Create ─────────────────────────────────────────────────────────────────
  /**
   * @param {{ name: string, description: string, imageFile: File }} params
   */
  const createDestination = async ({ name, description, imageFile }) => {
    // 1. Upload image to Storage
    const ext      = imageFile.name.split('.').pop()
    const filePath = `${crypto.randomUUID()}.${ext}`

    const { error: uploadErr } = await supabase.storage
      .from('destinations')
      .upload(filePath, imageFile, { cacheControl: '3600', upsert: false })

    if (uploadErr) throw new Error(`Image upload failed: ${uploadErr.message}`)

    // 2. Insert record with storage path (not full URL)
    const { data, error: insertErr } = await supabase
      .from('destinations')
      .insert([{ name, description, image_url: filePath }])
      .select()
      .single()

    if (insertErr) {
      // Rollback image upload
      await supabase.storage.from('destinations').remove([filePath])
      throw new Error(insertErr.message)
    }

    setDestinations(prev => [
      { ...data, image_url: getImageUrl(filePath) },
      ...prev,
    ])
    return data
  }

  // ── Update ─────────────────────────────────────────────────────────────────
  /**
   * @param {string} id
   * @param {{ name?: string, description?: string }} updates
   */
  const updateDestination = async (id, updates) => {
    const { data, error: err } = await supabase
      .from('destinations')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (err) throw new Error(err.message)

    setDestinations(prev =>
      prev.map(d => d.id === id ? { ...d, ...data, image_url: getImageUrl(data.image_url) } : d)
    )
    return data
  }

  // ── Delete ─────────────────────────────────────────────────────────────────
  /**
   * Delete a destination record AND its image from Storage.
   * @param {string} id
   * @param {string} storagePath  — the raw storage path stored in image_url column
   */
  const deleteDestination = async (id, storagePath) => {
    // 1. Delete image from Storage (ignore errors — may already be gone)
    if (storagePath) {
      // Extract just the file path if a full URL was passed
      const path = storagePath.includes('/storage/v1/object/public/destinations/')
        ? storagePath.split('/storage/v1/object/public/destinations/')[1]
        : storagePath

      await supabase.storage.from('destinations').remove([path])
    }

    // 2. Delete DB record (reviews cascade automatically)
    const { error: err } = await supabase
      .from('destinations')
      .delete()
      .eq('id', id)

    if (err) throw new Error(err.message)

    setDestinations(prev => prev.filter(d => d.id !== id))
  }

  return { destinations, loading, error, fetchDestinations, createDestination, updateDestination, deleteDestination }
}
