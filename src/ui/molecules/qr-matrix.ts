import QRCode from 'qrcode'

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H'

/**
 * Encode text into a QR module matrix (true = dark module).
 *
 * Uses the `qrcode` library, which implements the full ISO/IEC 18004 spec
 * (all versions, mask selection, version/format info). Returns an empty
 * matrix when the text cannot be encoded (e.g. too long for a QR code).
 */
export function encodeQrMatrix(
  text: string,
  level: ErrorCorrectionLevel = 'M'
): boolean[][] {
  if (!text) return []
  try {
    const { modules } = QRCode.create(text, { errorCorrectionLevel: level })
    const size = modules.size
    return Array.from({ length: size }, (_, row) =>
      Array.from({ length: size }, (_, col) => Boolean(modules.get(row, col)))
    )
  } catch {
    return []
  }
}
