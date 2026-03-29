import { useRef } from 'react'

const MIN_CROP = 10

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function cropToPixels(crop, dimensions) {
  const minSide = Math.min(dimensions.width, dimensions.height)
  const size = (crop.size / 100) * minSide
  const maxX = dimensions.width - size
  const maxY = dimensions.height - size

  return {
    x: (crop.x / 100) * maxX,
    y: (crop.y / 100) * maxY,
    size,
  }
}

function pixelsToCrop(pixelCrop, dimensions) {
  const minSide = Math.min(dimensions.width, dimensions.height)
  const sizePercent = (pixelCrop.size / minSide) * 100
  const maxX = dimensions.width - pixelCrop.size
  const maxY = dimensions.height - pixelCrop.size

  return {
    x: maxX <= 0 ? 0 : (pixelCrop.x / maxX) * 100,
    y: maxY <= 0 ? 0 : (pixelCrop.y / maxY) * 100,
    size: sizePercent,
  }
}

function clampPixelCrop(pixelCrop, dimensions) {
  const minSide = Math.min(dimensions.width, dimensions.height)
  const minSize = (MIN_CROP / 100) * minSide
  const size = clamp(pixelCrop.size, minSize, minSide)
  const x = clamp(pixelCrop.x, 0, dimensions.width - size)
  const y = clamp(pixelCrop.y, 0, dimensions.height - size)

  return { x, y, size }
}

function CropEditor({ source, crop, dimensions, onChange }) {
  const stageRef = useRef(null)
  const dragRef = useRef(null)

  function getPoint(event) {
    const rect = stageRef.current?.getBoundingClientRect()

    if (!rect) {
      return { x: 0, y: 0 }
    }

    return {
      x: clamp(((event.clientX - rect.left) / rect.width) * dimensions.width, 0, dimensions.width),
      y: clamp(((event.clientY - rect.top) / rect.height) * dimensions.height, 0, dimensions.height),
    }
  }

  function startDrag(event) {
    const point = getPoint(event)
    const handle = event.target.dataset.handle
    const role = event.target.dataset.role

    let mode = 'draw'

    if (handle) {
      mode = 'resize'
    } else if (role === 'crop-frame') {
      mode = 'move'
    }

    dragRef.current = {
      mode,
      handle,
      startPoint: point,
      startCrop: cropToPixels(crop, dimensions),
    }

    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function updateCrop(nextPixelCrop) {
    onChange(pixelsToCrop(clampPixelCrop(nextPixelCrop, dimensions), dimensions))
  }

  function updateDrag(event) {
    const drag = dragRef.current

    if (!drag) {
      return
    }

    const point = getPoint(event)
    const dx = point.x - drag.startPoint.x
    const dy = point.y - drag.startPoint.y
    const startRight = drag.startCrop.x + drag.startCrop.size
    const startBottom = drag.startCrop.y + drag.startCrop.size

    if (drag.mode === 'draw') {
      const size = Math.max(Math.abs(dx), Math.abs(dy))
      const nextPixelCrop = {
        x: dx >= 0 ? drag.startPoint.x : drag.startPoint.x - size,
        y: dy >= 0 ? drag.startPoint.y : drag.startPoint.y - size,
        size,
      }

      updateCrop(nextPixelCrop)
      return
    }

    if (drag.mode === 'move') {
      updateCrop({
        x: drag.startCrop.x + dx,
        y: drag.startCrop.y + dy,
        size: drag.startCrop.size,
      })
      return
    }

    if (drag.handle === 'nw') {
      const size = Math.max(startRight - point.x, startBottom - point.y)
      updateCrop({
        x: startRight - size,
        y: startBottom - size,
        size,
      })
    }

    if (drag.handle === 'ne') {
      const size = Math.max(point.x - drag.startCrop.x, startBottom - point.y)
      updateCrop({
        x: drag.startCrop.x,
        y: startBottom - size,
        size,
      })
    }

    if (drag.handle === 'sw') {
      const size = Math.max(startRight - point.x, point.y - drag.startCrop.y)
      updateCrop({
        x: startRight - size,
        y: drag.startCrop.y,
        size,
      })
    }

    if (drag.handle === 'se') {
      const size = Math.max(point.x - drag.startCrop.x, point.y - drag.startCrop.y)
      updateCrop({
        x: drag.startCrop.x,
        y: drag.startCrop.y,
        size,
      })
    }
  }

  function endDrag(event) {
    if (dragRef.current) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    dragRef.current = null
  }

  const overlayCrop = cropToPixels(crop, dimensions)
  const widthPercent = (overlayCrop.size / dimensions.width) * 100
  const heightPercent = (overlayCrop.size / dimensions.height) * 100
  const leftPercent = (overlayCrop.x / dimensions.width) * 100
  const topPercent = (overlayCrop.y / dimensions.height) * 100

  return (
    <div className="crop-editor">
      <div
        ref={stageRef}
        className="crop-stage__image crop-stage__image--interactive"
        style={{
          aspectRatio: `${dimensions.width} / ${dimensions.height}`,
        }}
        onPointerDown={startDrag}
        onPointerMove={updateDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <img src={source} alt="Uploaded source" draggable="false" />
        <div
          className="crop-stage__frame"
          data-role="crop-frame"
          style={{
            left: `${leftPercent}%`,
            top: `${topPercent}%`,
            width: `${widthPercent}%`,
            height: `${heightPercent}%`,
          }}
        >
          <span className="crop-stage__handle crop-stage__handle--nw" data-handle="nw" />
          <span className="crop-stage__handle crop-stage__handle--ne" data-handle="ne" />
          <span className="crop-stage__handle crop-stage__handle--sw" data-handle="sw" />
          <span className="crop-stage__handle crop-stage__handle--se" data-handle="se" />
        </div>
      </div>
      <p className="crop-editor__hint">
        Drag to draw a square crop, drag inside the frame to move it, and drag the corners to
        fine-tune it.
      </p>
    </div>
  )
}

export default CropEditor
