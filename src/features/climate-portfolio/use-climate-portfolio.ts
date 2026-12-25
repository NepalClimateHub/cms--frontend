import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  climatePortfolioControllerGetMineOptions,
  climatePortfolioControllerGetMineQueryKey,
  climatePortfolioControllerSaveDefaultMutation,
  climatePortfolioControllerSaveProApplicationMutation,
  climatePortfolioControllerSaveProMutation,
  climatePortfolioControllerSubmitDefaultMutation,
  climatePortfolioControllerSubmitProApplicationMutation,
  climatePortfolioControllerSubmitProMutation,
  climatePortfolioControllerSwitchVersionMutation,
} from '@/api/@tanstack/react-query.gen'
import type {
  DefaultPortfolioDto,
  ProApplicationDto,
  ProPortfolioDto,
} from '@/api/types.gen'
import { toast } from '@/hooks/use-toast'
import { handleServerError } from '@/utils/handle-server-error'
import { type PortfolioVersion, parseClimatePortfolioResponse } from './types'

const successMessages = {
  saveDefault: 'Default portfolio draft saved.',
  submitDefault: 'Default portfolio submitted for review.',
  saveApplication: 'Pro application draft saved.',
  submitApplication: 'Pro application submitted for review.',
  savePro: 'Pro portfolio draft saved.',
  submitPro: 'Pro portfolio submitted for review.',
  switchVersion: 'Public portfolio version changed.',
} as const

export function useClimatePortfolio() {
  const queryClient = useQueryClient()
  const queryKey = climatePortfolioControllerGetMineQueryKey()
  const refresh = () => queryClient.invalidateQueries({ queryKey })
  const mutationOptions = (message: string) => ({
    onSuccess: () => {
      void refresh()
      toast({ title: 'Success', description: message })
    },
    onError: (error: unknown) => handleServerError(error),
  })

  const portfolioQuery = useQuery({
    ...climatePortfolioControllerGetMineOptions(),
    select: parseClimatePortfolioResponse,
  })
  const saveDefault = useMutation({
    ...climatePortfolioControllerSaveDefaultMutation(),
    ...mutationOptions(successMessages.saveDefault),
  })
  const submitDefault = useMutation({
    ...climatePortfolioControllerSubmitDefaultMutation(),
    ...mutationOptions(successMessages.submitDefault),
  })
  const saveApplication = useMutation({
    ...climatePortfolioControllerSaveProApplicationMutation(),
    ...mutationOptions(successMessages.saveApplication),
  })
  const submitApplication = useMutation({
    ...climatePortfolioControllerSubmitProApplicationMutation(),
    ...mutationOptions(successMessages.submitApplication),
  })
  const savePro = useMutation({
    ...climatePortfolioControllerSaveProMutation(),
    ...mutationOptions(successMessages.savePro),
  })
  const submitPro = useMutation({
    ...climatePortfolioControllerSubmitProMutation(),
    ...mutationOptions(successMessages.submitPro),
  })
  const switchVersion = useMutation({
    ...climatePortfolioControllerSwitchVersionMutation(),
    ...mutationOptions(successMessages.switchVersion),
  })

  return {
    portfolioQuery,
    saveDefault: (body: DefaultPortfolioDto) =>
      saveDefault.mutateAsync({ body }),
    submitDefault: () => submitDefault.mutateAsync({}),
    saveApplication: (body: ProApplicationDto) =>
      saveApplication.mutateAsync({ body }),
    submitApplication: () => submitApplication.mutateAsync({}),
    savePro: (body: ProPortfolioDto) => savePro.mutateAsync({ body }),
    submitPro: () => submitPro.mutateAsync({}),
    switchVersion: (version: PortfolioVersion) =>
      switchVersion.mutateAsync({ body: { version } }),
    pending: {
      saveDefault: saveDefault.isPending,
      submitDefault: submitDefault.isPending,
      saveApplication: saveApplication.isPending,
      submitApplication: submitApplication.isPending,
      savePro: savePro.isPending,
      submitPro: submitPro.isPending,
      switchVersion: switchVersion.isPending,
    },
  }
}
