import { describe, expect, it } from 'vitest'
import {
  buildVerificationUrl,
  displayVerificationUrl,
  formatCertificateDate,
  formatCertificateIssueDate,
  getCertificateTitle,
  getCertificateTypeLabel,
  getVerificationOrigin,
  todayLocalIsoDate,
  toIsoDateInput,
} from './certificate-utils'

describe('certificate date formatting', () => {
  it('formats date-only strings without timezone shift', () => {
    expect(formatCertificateDate('2024-06-07')).toBe('June 7, 2024')
    expect(formatCertificateDate('2024-01-01')).toBe('January 1, 2024')
  })

  it('formats midnight-UTC timestamps as the same calendar date', () => {
    expect(formatCertificateDate('2026-10-11T00:00:00.000Z')).toBe('October 11, 2026')
    expect(formatCertificateIssueDate('2026-10-01T00:00:00.000Z')).toBe('01 October 2026')
  })

  it('returns empty string for missing values and passes through invalid ones', () => {
    expect(formatCertificateDate(null)).toBe('')
    expect(formatCertificateIssueDate(undefined)).toBe('')
    expect(formatCertificateDate('not-a-date')).toBe('not-a-date')
  })

  it('builds today as a local calendar date', () => {
    // 00:30 local on Jan 2 must stay Jan 2 regardless of UTC offset
    expect(todayLocalIsoDate(new Date(2026, 0, 2, 0, 30))).toBe('2026-01-02')
  })

  it('extracts the date portion for date inputs', () => {
    expect(toIsoDateInput('2024-06-07T00:00:00.000Z')).toBe('2024-06-07')
    expect(toIsoDateInput(null)).toBe('')
  })
})

describe('certificate labels', () => {
  it('maps types to titles', () => {
    expect(getCertificateTitle('VOLUNTEER')).toBe('CERTIFICATE OF APPRECIATION')
    expect(getCertificateTitle('WORKSHOP')).toBe('CERTIFICATE OF PARTICIPATION')
    expect(getCertificateTitle('internship')).toBe('CERTIFICATE OF INTERNSHIP')
    expect(getCertificateTitle(undefined)).toBe('CERTIFICATE OF APPRECIATION')
  })

  it('maps types to role labels', () => {
    expect(getCertificateTypeLabel('WORKSHOP')).toBe('Participant')
    expect(getCertificateTypeLabel('INTERNSHIP')).toBe('Intern')
    expect(getCertificateTypeLabel('CUSTOM')).toBe('Custom')
  })
})

describe('verification URL', () => {
  it('defaults to the current origin and keeps printed text in sync with the QR target', () => {
    const origin = getVerificationOrigin(undefined, 'https://cms.nepalclimatehub.org')
    expect(buildVerificationUrl(origin, 'ABCD1234EFGH5678')).toBe(
      'https://cms.nepalclimatehub.org/verify?code=ABCD1234EFGH5678'
    )
    expect(displayVerificationUrl(origin)).toBe('cms.nepalclimatehub.org/verify')
  })

  it('honours an override and strips trailing slashes', () => {
    const origin = getVerificationOrigin(' https://nepalclimatehub.org/ ', 'http://localhost:5173')
    expect(origin).toBe('https://nepalclimatehub.org')
  })
})
