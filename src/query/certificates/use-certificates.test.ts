import { describe, expect, it } from 'vitest'
import { getApiErrorMessage } from './use-certificates'

describe('getApiErrorMessage', () => {
  it('extracts the message from the backend error envelope', () => {
    // Shape produced by cms--backend AllExceptionsFilter
    const body = {
      error: {
        statusCode: 429,
        message: 'Too many verification attempts. Please try again later.',
        errorName: 'HttpException',
      },
    }
    expect(getApiErrorMessage(body, 'fallback')).toBe(
      'Too many verification attempts. Please try again later.'
    )
  })

  it('uses the first validation message when message is an array', () => {
    const body = { error: { statusCode: 400, message: ['role should not be empty'] } }
    expect(getApiErrorMessage(body, 'fallback')).toBe('role should not be empty')
  })

  it('falls back for non-JSON or empty error bodies', () => {
    expect(getApiErrorMessage('<html>404</html>', 'Failed to fetch')).toBe('Failed to fetch')
    expect(getApiErrorMessage(undefined, 'Failed to fetch')).toBe('Failed to fetch')
    expect(getApiErrorMessage({}, 'Failed to fetch')).toBe('Failed to fetch')
  })
})
