import type React from 'react'
import { useMemo } from 'react'
import { type ErrorCorrectionLevel, encodeQrMatrix } from './qr-matrix'

/**
 * Renders a QR code as an inline SVG (no canvas), so it prints crisply and is
 * captured correctly by html2canvas.
 */
interface QRCodeProps {
  value: string
  size?: number
  level?: ErrorCorrectionLevel
  fgColor?: string
  bgColor?: string
  includeMargin?: boolean
  className?: string
  title?: string
}

export const QRCodeSVG: React.FC<QRCodeProps> = ({
  value,
  size = 128,
  level = 'M',
  fgColor = '#000000',
  bgColor = '#ffffff',
  includeMargin = true,
  className = '',
  title,
}) => {
  const matrix = useMemo(() => encodeQrMatrix(value, level), [value, level])

  if (!matrix.length) {
    return null
  }

  const matrixSize = matrix.length
  const margin = includeMargin ? 4 : 0
  const totalSize = matrixSize + margin * 2

  // Single path of dark modules for performance
  let path = ''
  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      if (matrix[r][c]) {
        path += `M${c + margin},${r + margin}h1v1h-1z`
      }
    }
  }

  return (
    <svg
      role='img'
      aria-label={title || 'QR Code'}
      viewBox={`0 0 ${totalSize} ${totalSize}`}
      width={size}
      height={size}
      className={className}
      style={{ shapeRendering: 'crispEdges' }}
    >
      {title && <title>{title}</title>}
      <rect width={totalSize} height={totalSize} fill={bgColor} />
      <path d={path} fill={fgColor} />
    </svg>
  )
}
