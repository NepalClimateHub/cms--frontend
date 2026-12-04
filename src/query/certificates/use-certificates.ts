import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { client } from '@/api/client.gen'
import { Meta } from '@/schemas/shared'
import { toast } from 'sonner'
import { parseError } from '@/utils/parse-error'

export interface PublicCertificateDetails {
  certificateNumber: string
  name: string
  role: string
  teamName?: string | null
  dateJoined: string
  dateEnded: string | null
  duration: string
  certificateType: string
  profilePicture: string | null
  issuedAt?: string
  organization: string
}

export interface PublicVerificationResponse {
  valid: boolean
  status: 'VERIFIED' | 'NOT_FOUND' | 'REVOKED'
  message?: string
  certificate?: PublicCertificateDetails
}

export interface AdminCertificateResponse {
  id: string
  certificateNumber: string
  verificationCode?: string
  certificateType: string
  role: string
  teamName?: string | null
  dateJoined: string
  dateEnded: string | null
  duration: string
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED'
  issuedAt: string
  revokedAt?: string | null
  revocationReason?: string | null
  volunteer: {
    id: string
    fullName: string
    email?: string | null
    profilePictureUrl?: string | null
  }
  verificationCount: number
  createdAt: string
}

export interface CertificateLog {
  id: string
  result: string
  requestedAt: string
  ipHash?: string | null
  userAgent?: string | null
}

export interface CreateCertificatePayload {
  volunteerId?: string
  fullName?: string
  email?: string
  profilePictureUrl?: string
  certificateType: string
  role: string
  teamName?: string
  dateJoined: string
  dateEnded?: string
  issuedAt?: string
}

const GENERIC_PARSE_ERROR = 'An unexpected error occurred. Please try again.'

/**
 * The backend wraps errors as `{ error: { statusCode, message, ... } }` and the
 * hey-api client surfaces that body as `result.error` (without throwing).
 * Extract the server message, falling back to a context-specific one.
 */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (!error || typeof error !== 'object') return fallback
  const message = parseError(error)
  return message && message !== GENERIC_PARSE_ERROR ? message : fallback
}

const VERIFY_UNAVAILABLE_MESSAGE =
  'We could not verify the certificate right now. Please try again later.'

export const useVerifyCertificate = () => {
  return useMutation({
    mutationFn: async (code: string): Promise<PublicVerificationResponse> => {
      const result = await client
        .post({
          url: '/api/v1/public/certificates/verify',
          body: { code },
        })
        .catch(() => {
          // fetch() only rejects on network failures (offline, DNS, CORS)
          throw new Error(
            "We couldn't connect to the verification server. Please check your connection and try again."
          )
        })

      const httpStatus = result.response?.status

      if (result.error) {
        // 404 = no record for this code, 400 = malformed code. Both mean the
        // submitted code does not identify a certificate. (No `message`: the
        // UI uses its presence to tell "no record" from "record not valid".)
        if (httpStatus === 404 || httpStatus === 400) {
          return { valid: false, status: 'NOT_FOUND' }
        }
        throw new Error(getApiErrorMessage(result.error, VERIFY_UNAVAILABLE_MESSAGE))
      }

      const data = result.data as PublicVerificationResponse | undefined
      // A body that isn't a verification response (e.g. an HTML page served
      // because the API URL is misconfigured) is a server problem, not proof
      // that the certificate doesn't exist.
      if (!data || typeof data.valid !== 'boolean') {
        throw new Error(VERIFY_UNAVAILABLE_MESSAGE)
      }

      return data
    },
  })
}

export const useGetCertificates = (params: Record<string, unknown>) => {
  return useQuery({
    queryKey: ['certificates', params],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await client.get({
        url: '/api/v1/admin/certificates',
        query: params,
      })
      if (response.error) {
        throw new Error(getApiErrorMessage(response.error, 'Failed to fetch certificates'))
      }
      return (
        (response.data as {
          data: AdminCertificateResponse[]
          meta: Meta
        }) ?? { data: [], meta: { count: 0 } }
      )
    },
  })
}

export const useGetCertificate = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['certificate', id],
    queryFn: async () => {
      const response = await client.get({
        url: `/api/v1/admin/certificates/${id}`,
      })
      if (response.error) {
        throw new Error(getApiErrorMessage(response.error, 'Failed to fetch certificate'))
      }
      return response.data as { data: AdminCertificateResponse }
    },
    enabled: Boolean(id) && enabled,
  })
}

export const useCreateCertificate = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateCertificatePayload) => {
      const response = await client.post({
        url: '/api/v1/admin/certificates',
        body: data,
      })
      if (response.error) {
        throw new Error(getApiErrorMessage(response.error, 'Failed to create certificate'))
      }
      return response.data as { data: AdminCertificateResponse }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates'] })
      toast.success('Certificate created successfully')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to create certificate')
    },
  })
}

export const useRegenerateCertificateCode = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await client.post({
        url: `/api/v1/admin/certificates/${id}/regenerate-code`,
      })
      if (response.error) {
        throw new Error(getApiErrorMessage(response.error, 'Failed to regenerate verification code'))
      }
      return response.data as {
        data: {
          certificateId: string
          certificateNumber: string
          verificationCode: string
        }
      }
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['certificates'] })
      queryClient.invalidateQueries({ queryKey: ['certificate', id] })
      toast.success('Verification code regenerated successfully')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to regenerate verification code')
    },
  })
}

export const useRevokeCertificate = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const response = await client.post({
        url: `/api/v1/admin/certificates/${id}/revoke`,
        body: { reason },
      })
      if (response.error) {
        throw new Error(getApiErrorMessage(response.error, 'Failed to revoke certificate'))
      }
      return response.data as { data: AdminCertificateResponse }
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['certificates'] })
      queryClient.invalidateQueries({ queryKey: ['certificate', id] })
      toast.success('Certificate revoked successfully')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to revoke certificate')
    },
  })
}

export const useGetCertificateLogs = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['certificate-logs', id],
    queryFn: async () => {
      const response = await client.get({
        url: `/api/v1/admin/certificates/${id}/logs`,
      })
      if (response.error) {
        throw new Error(getApiErrorMessage(response.error, 'Failed to fetch certificate logs'))
      }
      return (
        (response.data as { data: CertificateLog[] }) ?? { data: [] }
      )
    },
    enabled: Boolean(id) && enabled,
  })
}
