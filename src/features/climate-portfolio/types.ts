import type {
  DefaultPortfolioDto,
  ProApplicationDto,
  ProPortfolioDto,
} from '@/api/types.gen'

export type PortfolioReviewStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'NEEDS_CLARIFICATION'

export type PortfolioVersion = 'DEFAULT' | 'PRO'

export type ClimatePortfolio = {
  id: string
  activeVersion: PortfolioVersion
  defaultDraft: DefaultPortfolioDto | null
  defaultPublished: DefaultPortfolioDto | null
  defaultStatus: PortfolioReviewStatus
  defaultReviewMessage: string | null
  proApplication: ProApplicationDto | null
  proApplicationStatus: PortfolioReviewStatus
  proApplicationMessage: string | null
  proDraft: ProPortfolioDto | null
  proPublished: ProPortfolioDto | null
  proStatus: PortfolioReviewStatus
  proReviewMessage: string | null
}

const statuses = new Set<PortfolioReviewStatus>([
  'DRAFT',
  'PENDING_REVIEW',
  'APPROVED',
  'REJECTED',
  'NEEDS_CLARIFICATION',
])

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const nullableRecord = <T>(value: unknown): T | null =>
  isRecord(value) ? (value as T) : null

const status = (value: unknown): PortfolioReviewStatus =>
  typeof value === 'string' && statuses.has(value as PortfolioReviewStatus)
    ? (value as PortfolioReviewStatus)
    : 'DRAFT'

const message = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value : null

/** The endpoint is currently described as `unknown` in OpenAPI. Keep its runtime
 * validation in one place until the backend publishes a response DTO. */
export function parseClimatePortfolioResponse(
  response: unknown
): ClimatePortfolio | null {
  if (!isRecord(response)) return null
  const candidate = 'data' in response ? response.data : response
  if (!isRecord(candidate) || typeof candidate.id !== 'string') return null

  return {
    id: candidate.id,
    activeVersion: candidate.activeVersion === 'PRO' ? 'PRO' : 'DEFAULT',
    defaultDraft: nullableRecord<DefaultPortfolioDto>(candidate.defaultDraft),
    defaultPublished: nullableRecord<DefaultPortfolioDto>(
      candidate.defaultPublished
    ),
    defaultStatus: status(candidate.defaultStatus),
    defaultReviewMessage: message(candidate.defaultReviewMessage),
    proApplication: nullableRecord<ProApplicationDto>(candidate.proApplication),
    proApplicationStatus: status(candidate.proApplicationStatus),
    proApplicationMessage: message(candidate.proApplicationMessage),
    proDraft: nullableRecord<ProPortfolioDto>(candidate.proDraft),
    proPublished: nullableRecord<ProPortfolioDto>(candidate.proPublished),
    proStatus: status(candidate.proStatus),
    proReviewMessage: message(candidate.proReviewMessage),
  }
}
