import CroppedImage from './CroppedImage.jsx'

function AssemblyBoard({
  pieces,
  activePieceId,
  onSelectPiece,
  onMovePiece,
  onPlacePiece,
  onResetLayout,
  reference,
  showReference,
  referenceOpacity,
  onToggleReference,
  onChangeReferenceOpacity,
  onDownloadBoard,
}) {
  const activePiece = pieces.find((piece) => piece.id === activePieceId)
  const slots = Array.from({ length: 4 }, (_, slotIndex) =>
    pieces.find((piece) => piece.slotIndex === slotIndex),
  )

  return (
    <div className="assembly-shell">
      <div className="assembly-board">
        {reference?.source && showReference ? (
          <img
            className="assembly-reference"
            src={reference.source}
            alt="Extra board image"
            style={{ opacity: referenceOpacity }}
            draggable="false"
          />
        ) : null}

        <div className="assembly-grid">
          {slots.map((piece, slotIndex) => (
            <button
              key={slotIndex}
              type="button"
              className={`assembly-slot ${piece?.id === activePieceId ? 'is-selected' : ''}`}
              onClick={() => onPlacePiece(slotIndex)}
            >
              <span className="assembly-slot__label">Box {slotIndex + 1}</span>
              {piece?.source ? (
                <div className="assembly-slot__content">
                  <CroppedImage
                    source={piece.source}
                    crop={piece.crop}
                    dimensions={piece.dimensions}
                    alt={`${piece.label} on the board`}
                    className="assembly-slot__media"
                  />
                  <span className="assembly-piece__badge">{piece.id}</span>
                </div>
              ) : (
                <div className="assembly-slot__empty">Place here</div>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="assembly-controls">
        <div className="assembly-controls__header">
          <div>
            <p className="eyebrow">Board controls</p>
            <h3>{activePiece ? activePiece.label : 'Choose a piece'}</h3>
          </div>
          <button className="secondary-button" type="button" onClick={onDownloadBoard}>
            Download board PNG
          </button>
        </div>

        <div className="piece-tabs">
          {pieces.map((piece) => (
            <button
              key={piece.id}
              type="button"
              className={piece.id === activePieceId ? 'is-active' : ''}
              onClick={() => onSelectPiece(piece.id)}
            >
              {piece.id}
            </button>
          ))}
        </div>

        <div className="nudge-grid">
          <button type="button" onClick={() => onMovePiece(0, -1)}>
            Up
          </button>
          <button type="button" onClick={() => onMovePiece(-1, 0)}>
            Left
          </button>
          <button type="button" onClick={() => onMovePiece(1, 0)}>
            Right
          </button>
          <button type="button" onClick={() => onMovePiece(0, 1)}>
            Down
          </button>
        </div>

        <div className="control-row control-row--two">
          <button type="button" onClick={onResetLayout}>
            Reset boxes
          </button>
          <button type="button" onClick={() => onPlacePiece(0)}>
            Send to Box 1
          </button>
        </div>

        <div className="control-row control-row--two">
          <button type="button" onClick={() => onPlacePiece(1)}>
            Send to Box 2
          </button>
          <button type="button" onClick={() => onPlacePiece(2)}>
            Send to Box 3
          </button>
        </div>

        <div className="control-row control-row--two">
          <button type="button" onClick={() => onPlacePiece(3)}>
            Send to Box 4
          </button>
          <button type="button" onClick={onDownloadBoard}>
            Save image
          </button>
        </div>

        <div className="reference-controls">
          <label className="toggle-row">
            <input
              type="checkbox"
              checked={showReference}
              onChange={(event) => onToggleReference(event.target.checked)}
            />
            <span>Show extra image underlay</span>
          </label>

          <label>
            <span>Overlay opacity</span>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={referenceOpacity}
              onChange={(event) => onChangeReferenceOpacity(Number(event.target.value))}
              disabled={!reference?.source || !showReference}
            />
          </label>
        </div>
      </div>
    </div>
  )
}

export default AssemblyBoard
