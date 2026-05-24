import { describe, it, expect } from 'vitest'
import {
  truncateText,
  formatDate,
  validateDestinationInput,
  validateReviewInput,
  sentimentBadgeClass,
} from '../src/utils/helpers.js'

// ─── truncateText ──────────────────────────────────────────────────────────
describe('truncateText', () => {
  it('returns the string unchanged when it is within the limit', () => {
    expect(truncateText('Hello', 10)).toBe('Hello')
  })

  it('truncates and appends ellipsis when the string exceeds the limit', () => {
    const result = truncateText('Hello World', 5)
    expect(result).toBe('Hello…')
  })

  it('returns an empty string for non-string input', () => {
    expect(truncateText(null, 10)).toBe('')
    expect(truncateText(undefined, 10)).toBe('')
  })
})

// ─── formatDate ───────────────────────────────────────────────────────────
describe('formatDate', () => {
  it('formats an ISO date string into a readable date', () => {
    const result = formatDate('2024-01-15T00:00:00.000Z')
    expect(result).toContain('2024')
    expect(result).toContain('January')
    expect(result).toContain('15')
  })

  it('returns an empty string for falsy input', () => {
    expect(formatDate(null)).toBe('')
    expect(formatDate('')).toBe('')
  })
})

// ─── validateDestinationInput ─────────────────────────────────────────────
describe('validateDestinationInput', () => {
  it('returns no errors for valid input', () => {
    const errors = validateDestinationInput({
      name: 'Ha Long Bay',
      description: 'A stunning natural wonder in Vietnam.',
    })
    expect(errors).toEqual({})
  })

  it('returns an error when name is empty', () => {
    const errors = validateDestinationInput({ name: '', description: 'Some description here.' })
    expect(errors.name).toBeDefined()
  })

  it('returns an error when name is too short', () => {
    const errors = validateDestinationInput({ name: 'A', description: 'Some description here.' })
    expect(errors.name).toBeDefined()
  })

  it('returns an error when name exceeds 100 characters', () => {
    const longName = 'A'.repeat(101)
    const errors = validateDestinationInput({ name: longName, description: 'Some description.' })
    expect(errors.name).toBeDefined()
  })

  it('returns an error when description is empty', () => {
    const errors = validateDestinationInput({ name: 'Valid Name', description: '' })
    expect(errors.description).toBeDefined()
  })

  it('returns an error when description is too short', () => {
    const errors = validateDestinationInput({ name: 'Valid Name', description: 'Short' })
    expect(errors.description).toBeDefined()
  })

  it('returns errors for both fields when both are invalid', () => {
    const errors = validateDestinationInput({ name: '', description: '' })
    expect(errors.name).toBeDefined()
    expect(errors.description).toBeDefined()
  })
})

// ─── validateReviewInput ──────────────────────────────────────────────────
describe('validateReviewInput', () => {
  it('returns no errors for a valid comment', () => {
    const errors = validateReviewInput('This destination was absolutely stunning!')
    expect(errors).toEqual({})
  })

  it('returns an error for an empty comment', () => {
    const errors = validateReviewInput('')
    expect(errors.comment).toBeDefined()
  })

  it('returns an error for a comment that is too short', () => {
    const errors = validateReviewInput('OK')
    expect(errors.comment).toBeDefined()
  })
})

// ─── sentimentBadgeClass ──────────────────────────────────────────────────
describe('sentimentBadgeClass', () => {
  it('returns the positive class for "Positive"', () => {
    expect(sentimentBadgeClass('Positive')).toBe('badge-positive')
  })

  it('is case-insensitive', () => {
    expect(sentimentBadgeClass('positive')).toBe('badge-positive')
    expect(sentimentBadgeClass('NEGATIVE')).toBe('badge-negative')
  })

  it('returns the neutral class for unknown sentiment', () => {
    expect(sentimentBadgeClass('Unknown')).toBe('badge-neutral')
    expect(sentimentBadgeClass(null)).toBe('badge-neutral')
  })
})
