import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  climatePortfolioControllerGetReviewQueueOptions,
  climatePortfolioControllerGetReviewQueueQueryKey,
  climatePortfolioControllerReviewDefaultMutation,
  climatePortfolioControllerReviewProApplicationMutation,
  climatePortfolioControllerReviewProMutation,
} from '@/api/@tanstack/react-query.gen'
import type { ReviewPortfolioDto } from '@/api/types.gen'
import { toast } from '@/hooks/use-toast'
import { handleServerError } from '@/utils/handle-server-error'
import {
  parseReviewQueueResponse,
  type ReviewTarget,
  reviewTargetLabels,
} from './review-types'

export type ReviewInput = {
  id: string
  target: ReviewTarget
  decision: ReviewPortfolioDto['decision']
  message?: string
}

export function usePortfolioReviews() {
  const queryClient = useQueryClient()
  const queryKey = climatePortfolioControllerGetReviewQueueQueryKey()
  const queueQuery = useQuery({
    ...climatePortfolioControllerGetReviewQueueOptions(),
    select: parseReviewQueueResponse,
  })
  const mutationOptions = {
    onError: (error: unknown) => handleServerError(error),
  }
  const reviewDefault = useMutation({
    ...climatePortfolioControllerReviewDefaultMutation(),
    ...mutationOptions,
  })
  const reviewApplication = useMutation({
    ...climatePortfolioControllerReviewProApplicationMutation(),
    ...mutationOptions,
  })
  const reviewPro = useMutation({
    ...climatePortfolioControllerReviewProMutation(),
    ...mutationOptions,
  })

  const review = async ({ id, target, decision, message }: ReviewInput) => {
    const body: ReviewPortfolioDto = {
      decision,
      ...(message?.trim() ? { message: message.trim() } : {}),
    }
    const options = { body, path: { id } }

    if (target === 'default') {
      await reviewDefault.mutateAsync(options)
    } else if (target === 'pro-application') {
      await reviewApplication.mutateAsync(options)
    } else {
      await reviewPro.mutateAsync(options)
    }

    await queryClient.invalidateQueries({ queryKey })
    toast({
      title: 'Review saved',
      description: `${reviewTargetLabels[target]} marked as ${decision
        .replace(/_/g, ' ')
        .toLowerCase()}.`,
    })
  }

  return {
    queueQuery,
    review,
    isReviewing:
      reviewDefault.isPending ||
      reviewApplication.isPending ||
      reviewPro.isPending,
  }
}
