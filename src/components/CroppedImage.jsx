import { useEffect, useRef } from 'react'

function getCropPixels(crop, dimensions) {
  const minSide = Math.min(dimensions.width, dimensions.height)
  const size = (crop.size / 100) * minSide
  const maxX = dimensions.width - size
  const maxY = dimensions.height - size
  const x = (crop.x / 100) * maxX
  const y = (crop.y / 100) * maxY

  return { x, y, size }
}

function CroppedImage({ source, crop, dimensions, alt, className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current

    if (!canvas || !source || !crop || !dimensions) {
      return
    }

    const context = canvas.getContext('2d')
    const image = new Image()

    image.onload = () => {
      const { x, y, size } = getCropPixels(crop, dimensions)

      canvas.width = 640
      canvas.height = 640
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.imageSmoothingEnabled = false
      context.drawImage(image, x, y, size, size, 0, 0, canvas.width, canvas.height)
    }

    image.src = source
  }, [crop, dimensions, source])

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        overflow: 'hidden',
        aspectRatio: '1 / 1',
      }}
    >
      <canvas ref={canvasRef} aria-label={alt} className="cropped-canvas" />
    </div>
  )
}

export default CroppedImage
