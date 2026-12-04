import jsQR from 'jsqr'
import { describe, expect, it } from 'vitest'
import { encodeQrMatrix } from './qr-matrix'

// Rasterise a module matrix into RGBA pixels (with quiet zone) and decode it
// with an independent QR reader, proving the generated code is scannable.
const decodeMatrix = (matrix: boolean[][]): string | null => {
  const scale = 4
  const quiet = 4
  const n = matrix.length
  const width = (n + quiet * 2) * scale
  const pixels = new Uint8ClampedArray(width * width * 4).fill(255)
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!matrix[r][c]) continue
      for (let y = 0; y < scale; y++) {
        for (let x = 0; x < scale; x++) {
          const i =
            ((r + quiet) * scale + y) * width * 4 + ((c + quiet) * scale + x) * 4
          pixels[i] = pixels[i + 1] = pixels[i + 2] = 0
        }
      }
    }
  }
  return jsQR(pixels, width, width)?.data ?? null
}

describe('encodeQrMatrix', () => {
  it.each([
    'https://cms.nepalclimatehub.org/verify?code=8K4N9M2P7X1V5Q3T',
    'http://localhost:5173/verify?code=ABCDEFGHJKLMNPQR',
    'NCH-2026-11-000001',
    // Long enough to require QR version 7+ (version-info blocks)
    `https://cms.nepalclimatehub.org/verify?code=${'A1B2C3D4'.repeat(12)}`,
  ])('produces a scannable QR code for %s', (text) => {
    const matrix = encodeQrMatrix(text)
    expect(matrix.length).toBeGreaterThan(0)
    expect(decodeMatrix(matrix)).toBe(text)
  })

  it('returns an empty matrix for empty input', () => {
    expect(encodeQrMatrix('')).toEqual([])
  })
})
