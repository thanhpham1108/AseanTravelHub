// ─── Formatting ──────────────────────────────────────────────────────────────

/**
 * Truncate a string to a maximum length and append an ellipsis.
 * @param {string} text
 * @param {number} [maxLength=120]
 * @returns {string}
 */
export function truncateText(text, maxLength = 120) {
  if (typeof text !== 'string') return ''
  return text.length <= maxLength ? text : text.slice(0, maxLength).trimEnd() + '…'
}

/**
 * Format an ISO date string into a human-readable date.
 * @param {string} isoString
 * @returns {string}
 */
export function formatDate(isoString) {
  if (!isoString) return ''
  return new Date(isoString).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })
}

// ─── Validation ──────────────────────────────────────────────────────────────

/**
 * Validate destination form input before submission.
 * Returns an object of field → error message, or an empty object if valid.
 * @param {{ name: string, description: string }} input
 * @returns {Record<string, string>}
 */
export function validateDestinationInput({ name = '', description = '' } = {}) {
  const errors = {}

  if (!name.trim()) {
    errors.name = 'Destination name is required.'
  } else if (name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.'
  } else if (name.trim().length > 100) {
    errors.name = 'Name must be 100 characters or fewer.'
  }

  if (!description.trim()) {
    errors.description = 'Description is required.'
  } else if (description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.'
  }

  return errors
}

/**
 * Validate a review comment before submission.
 * @param {string} comment
 * @returns {Record<string, string>}
 */
export function validateReviewInput(comment = '') {
  const errors = {}
  if (!comment.trim()) {
    errors.comment = 'Review comment cannot be empty.'
  } else if (comment.trim().length < 5) {
    errors.comment = 'Comment must be at least 5 characters.'
  }
  return errors
}

// ─── Sentiment helpers ────────────────────────────────────────────────────────

/**
 * Map a sentiment string to a Tailwind badge class.
 * @param {'Positive'|'Negative'|'Neutral'|string} sentiment
 * @returns {string}
 */
export function sentimentBadgeClass(sentiment) {
  switch ((sentiment ?? '').toLowerCase()) {
    case 'positive': return 'badge-positive'
    case 'negative': return 'badge-negative'
    default:         return 'badge-neutral'
  }
}
