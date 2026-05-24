import { useState } from 'react'
import { useDestinations } from '../hooks/useDestinations.js'
import DestinationForm from '../components/DestinationForm.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import { truncateText } from '../utils/helpers.js'
import toast from 'react-hot-toast'

export default function AdminPage() {
  const { destinations, loading, createDestination, updateDestination, deleteDestination } = useDestinations()

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingId, setEditingId]           = useState(null)

  // ── Create ────────────────────────────────────────────────────────────────
  async function handleCreate(formData) {
    if (!formData.imageFile) {
      toast.error('Please select an image for the destination.')
      return
    }
    try {
      await createDestination(formData)
      toast.success('Destination created!')
      setShowCreateForm(false)
    } catch (err) {
      toast.error(`Error: ${err.message}`)
    }
  }

  // ── Update ────────────────────────────────────────────────────────────────
  async function handleUpdate(id, formData) {
    try {
      await updateDestination(id, { name: formData.name, description: formData.description })
      toast.success('Destination updated!')
      setEditingId(null)
    } catch (err) {
      toast.error(`Error: ${err.message}`)
    }
  }

  // ── Delete ────────────────────────────────────────────────────────────────
  async function handleDelete(dest) {
    if (!window.confirm(`Delete "${dest.name}"? This cannot be undone.`)) return
    try {
      await deleteDestination(dest.id, dest.image_url)
      toast.success('Destination deleted.')
    } catch (err) {
      toast.error(`Error: ${err.message}`)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-neutral-text">Admin — Destinations</h1>
        {!showCreateForm && (
          <button
            className="btn-primary text-sm"
            onClick={() => { setShowCreateForm(true); setEditingId(null) }}
          >
            + Add Destination
          </button>
        )}
      </div>

      {/* Create form */}
      {showCreateForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">New Destination</h2>
          <DestinationForm
            submitLabel="Create Destination"
            onSubmit={handleCreate}
            onCancel={() => setShowCreateForm(false)}
          />
        </div>
      )}

      {/* List */}
      {loading && <LoadingSpinner label="Loading destinations…" />}

      {!loading && destinations.length === 0 && (
        <p className="text-slate-400 text-sm text-center py-12">No destinations yet. Create the first one above.</p>
      )}

      <div className="space-y-4">
        {destinations.map(dest => (
          <div key={dest.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {editingId === dest.id ? (
              /* Edit form */
              <div className="p-6">
                <h2 className="text-lg font-semibold mb-4">Editing: {dest.name}</h2>
                <DestinationForm
                  initial={{ name: dest.name, description: dest.description }}
                  submitLabel="Save Changes"
                  onSubmit={fd => handleUpdate(dest.id, fd)}
                  onCancel={() => setEditingId(null)}
                />
              </div>
            ) : (
              /* Read view */
              <div className="flex items-center gap-4 p-4">
                {dest.image_url && (
                  <img
                    src={dest.image_url}
                    alt={dest.name}
                    className="h-16 w-24 object-cover rounded-lg flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-neutral-text truncate">{dest.name}</p>
                  <p className="text-sm text-slate-500 mt-0.5">{truncateText(dest.description, 80)}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    className="btn-ghost text-xs px-3 py-1.5"
                    onClick={() => { setEditingId(dest.id); setShowCreateForm(false) }}
                  >
                    Edit
                  </button>
                  <button
                    className="btn-danger text-xs px-3 py-1.5"
                    onClick={() => handleDelete(dest)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
