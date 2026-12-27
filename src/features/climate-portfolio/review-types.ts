import type {
  DefaultPortfolioDto,
  ProApplicationDto,
  ProPortfolioDto,
} from '@/api/types.gen'

export type ReviewTarget = 'default' | 'pro-application' | 'pro'

export type ReviewQueueUser = {
  id: string
  username: string | null
  fullName: string
  email: string
  profilePhotoUrl: string | null
}

type ReviewQueueEntryBase = {
  key: string
  portfolioId: string
  user: ReviewQueueUser
  submittedAt: string | null
}

export type ReviewQueueEntry =
  | (ReviewQueueEntryBase & {
      target: 'default'
      submission: DefaultPortfolioDto
    })
  | (ReviewQueueEntryBase & {
      target: 'pro-application'
      submission: ProApplicationDto
    })
  | (ReviewQueueEntryBase & {
      target: 'pro'
      submission: ProPortfolioDto
    })

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const nullableString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value : null

const parseUser = (value: unknown): ReviewQueueUser | null => {
  if (!isRecord(value)) return null
  if (
    typeof value.id !== 'string' ||
    typeof value.fullName !== 'string' ||
    typeof value.email !== 'string'
  ) {
    return null
  }

  return {
    id: value.id,
    username: nullableString(value.username),
    fullName: value.fullName,
    email: value.email,
    profilePhotoUrl: nullableString(value.profilePhotoUrl),
  }
}

/**
 * The backend review queue is currently described as `unknown` in OpenAPI.
 * Validate its envelope here and flatten each pending review into its own card.
 */
export function parseReviewQueueResponse(
  response: unknown
): ReviewQueueEntry[] {
  if (!isRecord(response) || !Array.isArray(response.data)) return []

  return response.data.flatMap((candidate): ReviewQueueEntry[] => {
    if (!isRecord(candidate) || typeof candidate.id !== 'string') return []
    const user = parseUser(candidate.user)
    if (!user) return []

    const common = {
      portfolioId: candidate.id,
      user,
    }
    const entries: ReviewQueueEntry[] = []

    if (
      candidate.defaultStatus === 'PENDING_REVIEW' &&
      isRecord(candidate.defaultDraft)
    ) {
      entries.push({
        ...common,
        key: `${candidate.id}:default`,
        target: 'default',
        submittedAt: nullableString(candidate.defaultSubmittedAt),
        submission: candidate.defaultDraft as DefaultPortfolioDto,
      })
    }

    if (
      candidate.proApplicationStatus === 'PENDING_REVIEW' &&
      isRecord(candidate.proApplication)
    ) {
      entries.push({
        ...common,
        key: `${candidate.id}:pro-application`,
        target: 'pro-application',
        submittedAt: nullableString(candidate.proApplicationSubmittedAt),
        submission: candidate.proApplication as ProApplicationDto,
      })
    }

    if (
      candidate.proStatus === 'PENDING_REVIEW' &&
      isRecord(candidate.proDraft)
    ) {
      entries.push({
        ...common,
        key: `${candidate.id}:pro`,
        target: 'pro',
        submittedAt: nullableString(candidate.proSubmittedAt),
        submission: candidate.proDraft as ProPortfolioDto,
      })
    }

    return entries
  })
}

export const reviewTargetLabels: Record<ReviewTarget, string> = {
  default: 'Default portfolio',
  'pro-application': 'Pro application',
  pro: 'Pro portfolio',
}
