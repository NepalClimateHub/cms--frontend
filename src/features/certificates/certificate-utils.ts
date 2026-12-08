/**
 * Certificate dates (joined / ended / issued) are calendar dates. The backend
 * stores them as midnight UTC and returns either `YYYY-MM-DD` or an ISO
 * timestamp at `T00:00:00.000Z`. Formatting them in the viewer's local
 * timezone shifts them by a day west of UTC, so always format in UTC.
 */
const toDate = (value: string): Date | null => {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

/** e.g. "June 7, 2024" */
export function formatCertificateDate(value?: string | null): string {
  if (!value) return ''
  const d = toDate(value)
  if (!d) return value
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** e.g. "07 June 2024" */
export function formatCertificateIssueDate(value?: string | null): string {
  if (!value) return ''
  const d = toDate(value)
  if (!d) return value
  const day = String(d.getUTCDate()).padStart(2, '0')
  const month = d.toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' })
  return `${day} ${month} ${d.getUTCFullYear()}`
}

/** Today's date in the user's local timezone as `YYYY-MM-DD` (for date inputs). */
export function todayLocalIsoDate(now: Date = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** `YYYY-MM-DD` part of a date/ISO string (for prefilling date inputs). */
export function toIsoDateInput(value?: string | null): string {
  if (!value) return ''
  return value.split('T')[0]
}

export function getCertificateTitle(type?: string): string {
  const upper = (type || 'VOLUNTEER').toUpperCase()
  switch (upper) {
    case 'VOLUNTEER':
    case 'APPRECIATION':
      return 'CERTIFICATE OF APPRECIATION'
    case 'WORKSHOP':
    case 'PARTICIPATION':
      return 'CERTIFICATE OF PARTICIPATION'
    default:
      return `CERTIFICATE OF ${upper}`
  }
}

/** Short label shown after the role, e.g. "Climate Fellow (Intern)". */
export function getCertificateTypeLabel(type?: string): string {
  const upper = (type || 'VOLUNTEER').toUpperCase()
  const labels: Record<string, string> = {
    VOLUNTEER: 'Volunteer',
    INTERNSHIP: 'Intern',
    TRAINING: 'Trainee',
    WORKSHOP: 'Participant',
    PARTICIPATION: 'Participant',
    SERVICE: 'Service',
    EMPLOYMENT: 'Employee',
  }
  return labels[upper] ?? upper.charAt(0) + upper.slice(1).toLowerCase()
}

/**
 * Origin hosting the public `/verify` page. Printed text and QR code must point
 * at the same, working URL. On the production CMS this resolves to the public
 * site (https://nepalclimatehub.org) via VITE_CERTIFICATE_VERIFY_ORIGIN; set
 * that variable to override it. Falls back to the current origin (e.g. in local
 * dev, where the CMS serves /verify itself).
 */
export function getVerificationOrigin(
  override: string | undefined,
  currentOrigin: string
): string {
  return (override?.trim() || currentOrigin).replace(/\/+$/, '')
}

export function buildVerificationUrl(origin: string, code: string): string {
  return `${origin}/verify?code=${encodeURIComponent(code)}`
}

/** Human-readable form of the verify page URL, e.g. "cms.nepalclimatehub.org/verify". */
export function displayVerificationUrl(origin: string): string {
  return `${origin.replace(/^https?:\/\//i, '')}/verify`
}
