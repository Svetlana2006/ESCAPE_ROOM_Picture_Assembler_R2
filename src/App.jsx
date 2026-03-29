import { useMemo, useState } from 'react'
import Atmosphere from './components/Atmosphere.jsx'
import PieceCard from './components/PieceCard.jsx'
import AssemblyBoard from './components/AssemblyBoard.jsx'

const defaultCrop = {
  x: 20,
  y: 20,
  size: 55,
}

function createPiece(id) {
  return {
    id,
    label: `Picture Piece ${id}`,
    fileName: '',
    source: '',
    dimensions: null,
    crop: { ...defaultCrop },
    slotIndex: id - 1,
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function sanitizeCrop(crop) {
  const size = clamp(crop.size, 10, 100)
  const x = clamp(crop.x, 0, 100)
  const y = clamp(crop.y, 0, 100)

  return {
    x,
    y,
    size,
  }
}

function loadFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error(`Unable to read ${file.name}`))
    reader.readAsDataURL(file)
  })
}

function loadImageDetails(source) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () =>
      resolve({
        image,
        dimensions: { width: image.naturalWidth, height: image.naturalHeight },
      })
    image.onerror = () => reject(new Error('Unable to load the selected image.'))
    image.src = source
  })
}

function createCenteredCrop(dimensions) {
  const minSide = Math.min(dimensions.width, dimensions.height)
  const size = minSide * 0.55
  const maxX = dimensions.width - size
  const maxY = dimensions.height - size

  return {
    x: maxX <= 0 ? 0 : ((maxX / 2) / maxX) * 100,
    y: maxY <= 0 ? 0 : ((maxY / 2) / maxY) * 100,
    size: (size / minSide) * 100,
  }
}

function getCropPixels(crop, dimensions) {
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

function getSlotPosition(slotIndex) {
  return {
    row: Math.floor(slotIndex / 2),
    col: slotIndex % 2,
  }
}

function getSlotIndex(row, col) {
  return row * 2 + col
}

function App() {
  const [pieces, setPieces] = useState(() => [1, 2, 3, 4].map(createPiece))
  const [activePieceId, setActivePieceId] = useState(1)
  const [reference, setReference] = useState({ source: '', fileName: '', dimensions: null })
  const [showReference, setShowReference] = useState(true)
  const [referenceOpacity, setReferenceOpacity] = useState(0.3)

  const activePiece = useMemo(
    () => pieces.find((piece) => piece.id === activePieceId) ?? pieces[0],
    [activePieceId, pieces],
  )

  async function handlePieceUpload(pieceId, file) {
    if (!file) {
      return
    }

    const source = await loadFileAsDataUrl(file)
    const { dimensions } = await loadImageDetails(source)

    setPieces((currentPieces) =>
      currentPieces.map((piece) =>
        piece.id === pieceId
          ? {
              ...piece,
              fileName: file.name,
              source,
              dimensions,
              crop: createCenteredCrop(dimensions),
            }
          : piece,
      ),
    )

    setActivePieceId(pieceId)
  }

  async function handleReferenceUpload(file) {
    if (!file) {
      return
    }

    const source = await loadFileAsDataUrl(file)
    const { dimensions } = await loadImageDetails(source)

    setReference({
      source,
      fileName: file.name,
      dimensions,
    })
    setShowReference(true)
  }

  function setPieceCrop(pieceId, nextCrop) {
    setPieces((currentPieces) =>
      currentPieces.map((piece) => {
        if (piece.id !== pieceId) {
          return piece
        }

        return {
          ...piece,
          crop: sanitizeCrop(nextCrop),
        }
      }),
    )
  }

  function resetPieceCrop(pieceId) {
    setPieces((currentPieces) =>
      currentPieces.map((piece) =>
        piece.id === pieceId
          ? {
              ...piece,
              crop: piece.dimensions ? createCenteredCrop(piece.dimensions) : { ...defaultCrop },
            }
          : piece,
      ),
    )
  }

  function moveActivePiece(dx, dy) {
    setPieces((currentPieces) => {
      const activePiece = currentPieces.find((piece) => piece.id === activePieceId)

      if (!activePiece) {
        return currentPieces
      }

      const { row, col } = getSlotPosition(activePiece.slotIndex)
      const nextRow = clamp(row + dy, 0, 1)
      const nextCol = clamp(col + dx, 0, 1)
      const nextSlotIndex = getSlotIndex(nextRow, nextCol)

      if (nextSlotIndex === activePiece.slotIndex) {
        return currentPieces
      }

      return currentPieces.map((piece) => {
        if (piece.id === activePieceId) {
          return {
            ...piece,
            slotIndex: nextSlotIndex,
          }
        }

        if (piece.slotIndex === nextSlotIndex) {
          return {
            ...piece,
            slotIndex: activePiece.slotIndex,
          }
        }

        return piece
      })
    })
  }

  function resetLayout() {
    setPieces((currentPieces) =>
      currentPieces.map((piece) => ({
        ...piece,
        slotIndex: piece.id - 1,
      })),
    )
  }

  function placeActivePiece(slotIndex) {
    setPieces((currentPieces) => {
      const activePiece = currentPieces.find((piece) => piece.id === activePieceId)

      if (!activePiece || activePiece.slotIndex === slotIndex) {
        return currentPieces
      }

      return currentPieces.map((piece) => {
        if (piece.id === activePieceId) {
          return {
            ...piece,
            slotIndex,
          }
        }

        if (piece.slotIndex === slotIndex) {
          return {
            ...piece,
            slotIndex: activePiece.slotIndex,
          }
        }

        return piece
      })
    })
  }

  async function handleDownloadBoard() {
    const canvas = document.createElement('canvas')
    canvas.width = 1440
    canvas.height = 1440
    const context = canvas.getContext('2d')
    const cellSize = canvas.width / 2

    context.fillStyle = '#060108'
    context.fillRect(0, 0, canvas.width, canvas.height)

    context.strokeStyle = 'rgba(255, 45, 45, 0.16)'
    context.lineWidth = 2
    context.strokeRect(34, 34, canvas.width - 68, canvas.height - 68)
    context.beginPath()
    context.moveTo(cellSize, 40)
    context.lineTo(cellSize, canvas.height - 40)
    context.moveTo(40, cellSize)
    context.lineTo(canvas.width - 40, cellSize)
    context.stroke()

    if (reference.source && showReference) {
      const { image } = await loadImageDetails(reference.source)
      context.save()
      context.globalAlpha = referenceOpacity
      const scale = Math.min(canvas.width / image.width, canvas.height / image.height)
      const width = image.width * scale
      const height = image.height * scale
      const x = (canvas.width - width) / 2
      const y = (canvas.height - height) / 2
      context.drawImage(image, x, y, width, height)
      context.restore()
    }

    const readyPieces = pieces
      .filter((piece) => piece.source && piece.dimensions)
      .sort((a, b) => a.slotIndex - b.slotIndex)

    for (const piece of readyPieces) {
      const { image } = await loadImageDetails(piece.source)
      const { x, y, size } = getCropPixels(piece.crop, piece.dimensions)
      const { row, col } = getSlotPosition(piece.slotIndex)
      const dx = col * cellSize
      const dy = row * cellSize
      context.imageSmoothingEnabled = false
      context.drawImage(image, x, y, size, size, dx, dy, cellSize, cellSize)
    }

    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = 'picture-assembler-board.png'
    link.click()
  }

  return (
    <div className="app-shell">
      <Atmosphere />

      <div className="page-frame">
        <header className="hero-panel panel">
          <div>
            <p className="eyebrow">Escape Room Picture Lab</p>
            <h1>The Upside Down Picture Assembler</h1>
            <p className="hero-copy">
              Upload images, crop out the part you want, and move the pieces around until the full
              picture feels right, with each cropped piece sitting neatly inside one quarter of the
              board.
            </p>
          </div>

          <div className="hero-note">
            <h2>What you can do</h2>
            <p className="hero-copy">
              Add images, crop them live, switch between pieces, move them here and there on the
              board, swap them between the four boxes, and export the assembled result.
            </p>
          </div>
        </header>

        <main className="workspace">
          <section className="panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Pictures</p>
                <h2>Upload and crop</h2>
              </div>
              <p className="support-copy">
                Pick any piece, crop the part you want to keep, then switch pieces whenever you
                want.
              </p>
            </div>

            <div className="piece-grid">
              {pieces.map((piece) => (
                <PieceCard
                  key={piece.id}
                  piece={piece}
                  isActive={piece.id === activePiece?.id}
                  onSelect={setActivePieceId}
                  onFileChange={handlePieceUpload}
                  onSetCrop={setPieceCrop}
                  onResetCrop={resetPieceCrop}
                />
              ))}
            </div>

            <div className="reference-panel">
              <div>
                <p className="eyebrow">Extra Image</p>
                <h3>Optional overlay</h3>
              </div>

              <label className="upload-field" htmlFor="reference-upload">
                <span>{reference.source ? 'Replace extra image' : 'Upload extra image'}</span>
                <input
                  id="reference-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) => handleReferenceUpload(event.target.files?.[0] ?? null)}
                />
              </label>

              <p className="file-caption">
                {reference.fileName || 'Add another image underneath the board if you want one more layer to work with.'}
              </p>
            </div>
          </section>

          <section className="panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Board</p>
                <h2>Arrange everything</h2>
              </div>
              <p className="support-copy">
                Move pieces between the four boxes and save the board when it looks right.
              </p>
            </div>

            <AssemblyBoard
              pieces={pieces}
              activePieceId={activePieceId}
              onSelectPiece={setActivePieceId}
              onMovePiece={moveActivePiece}
              onPlacePiece={placeActivePiece}
              onResetLayout={resetLayout}
              reference={reference}
              showReference={showReference}
              referenceOpacity={referenceOpacity}
              onToggleReference={setShowReference}
              onChangeReferenceOpacity={setReferenceOpacity}
              onDownloadBoard={handleDownloadBoard}
            />
          </section>
        </main>
      </div>
    </div>
  )
}

export default App
