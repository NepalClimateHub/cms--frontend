import { describe, expect, it } from 'vitest'
import { parseClimatePortfolioResponse } from './types'

describe('parseClimatePortfolioResponse', () => {
  it('unwraps the API envelope and keeps valid portfolio state', () => {
    expect(
      parseClimatePortfolioResponse({
        data: {
          id: 'portfolio-1',
          activeVersion: 'PRO',
          defaultDraft: { description: 'Climate work' },
          defaultStatus: 'NEEDS_CLARIFICATION',
          defaultReviewMessage: 'Add more detail',
          proApplication: { motivation: 'A long enough motivation' },
          proApplicationStatus: 'APPROVED',
          proDraft: { projects: [{ title: 'Project one' }] },
          proStatus: 'PENDING_REVIEW',
        },
        meta: {},
      })
    ).toMatchObject({
      id: 'portfolio-1',
      activeVersion: 'PRO',
      defaultStatus: 'NEEDS_CLARIFICATION',
      proApplicationStatus: 'APPROVED',
      proStatus: 'PENDING_REVIEW',
    })
  })

  it('returns null for an empty portfolio and defaults unknown state safely', () => {
    expect(parseClimatePortfolioResponse({ data: null })).toBeNull()
    expect(
      parseClimatePortfolioResponse({
        id: 'portfolio-2',
        activeVersion: 'OTHER',
        defaultStatus: 'OTHER',
      })
    ).toMatchObject({ activeVersion: 'DEFAULT', defaultStatus: 'DRAFT' })
  })
})
