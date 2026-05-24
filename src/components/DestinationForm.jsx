import { useState } from 'react'
import { validateDestinationInput } from '../utils/helpers.js'

/**
 * Reusable form for creating or editing a destination.
 *
 * @param {{
 *   initial?: { name: string, description: string },
 *   onSubmit: (data: { name: string, description: string, imageFile?: File }) => Promise<void>,
 *   onCancel?: () => void,
 *   submitLabel?: string
 * }} props
 */
export default function DestinationForm({ initial = {}, onSubmit, onCancel, submitLabel = 'Save' }) {
  const [name, setName]               = useState(initial.name        ?? '')
  const [description, setDescription] = useState(initial.description ?? '')
  const [imageFile, setImageFile]     = useState(null)
  const [errors, setErrors]           = useState({})
  const [submitting, setSubmitting]   = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const validation = validateDestinationInput({ name, description })
    if (Object.keys(validation).length > 0) {
      setErrors(validation)
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      await onSubmit({ name: name.trim(), description: description.trim(), imageFile })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-neutral-text mb-1" htmlFor="dest-name">
          Destination Name <span className="text-error">*</span>
        </label>
        <input
          id="dest-name"
          className="input"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. Ha Long Bay, Vietnam"
          required
        />
        {errors.name && <p className="mt-1 text-xs text-error">{errors.name}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-neutral-text mb-1" htmlFor="dest-desc">
          Description <span className="text-error">*</span>
        </label>
        <textarea
          id="dest-desc"
          className="input min-h-[100px] resize-y"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Describe the destination…"
          required
        />
        {errors.description && <p className="mt-1 text-xs text-error">{errors.description}</p>}
      </div>

      {/* Image upload */}
      <div>
        <label className="block text-sm font-medium text-neutral-text mb-1" htmlFor="dest-img">
          Image {!initial.name && <span className="text-error">*</span>}
        </label>
        <input
          id="dest-img"
          type="file"
          accept="image/*"
          className="block w-full text-sm text-slate-500 file:mr-3 file:py-1.5 file:px-4
                     file:rounded-md file:border-0 file:text-sm file:font-semibold
                     file:bg-teal-50 file:text-brand-teal hover:file:bg-teal-100 cursor-pointer"
          onChange={e => setImageFile(e.target.files?.[0] ?? null)}
        />
        {initial.name && !imageFile && (
          <p className="mt-1 text-xs text-slate-400">Leave blank to keep the existing image.</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost">
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
