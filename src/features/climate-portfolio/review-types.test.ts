import { describe, expect, it } from 'vitest'
import { parseReviewQueueResponse } from './review-types'

describe('parseReviewQueueResponse', () => {
  const user = {
    id: 'user-1',
    username: 'maya',
    fullName: 'Maya Rai',
    email: 'maya@example.com',
    profilePhotoUrl: null,
  }

  it('creates a separate entry for every pending submission', () => {
    expect(
      parseReviewQueueResponse({
        data: [
          {
            id: 'portfolio-1',
            user,
            defaultStatus: 'PENDING_REVIEW',
            defaultDraft: { description: 'Climate education work' },
            defaultSubmittedAt: '2026-12-20T10:00:00.000Z',
            proApplicationStatus: 'PENDING_REVIEW',
            proApplication: {
              motivation: 'I want to present my climate work clearly.',
            },
            proApplicationSubmittedAt: '2026-12-21T10:00:00.000Z',
            proStatus: 'DRAFT',
          },
        ],
        meta: {},
      })
    ).toMatchObject([
      {
        key: 'portfolio-1:default',
        target: 'default',
        user,
      },
      {
        key: 'portfolio-1:pro-application',
        target: 'pro-application',
        user,
      },
    ])
  })

  it('ignores non-pending, incomplete, and malformed queue items', () => {
    expect(
      parseReviewQueueResponse({
        data: [
          {
            id: 'portfolio-1',
            user,
            defaultStatus: 'APPROVED',
            defaultDraft: { description: 'Already reviewed' },
          },
          {
            id: 'portfolio-2',
            user,
            proStatus: 'PENDING_REVIEW',
            proDraft: null,
          },
          { id: 'portfolio-3', user: null },
        ],
      })
    ).toEqual([])
    expect(parseReviewQueueResponse(null)).toEqual([])
  })
})
