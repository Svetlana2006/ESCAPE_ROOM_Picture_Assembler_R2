import CroppedImage from './CroppedImage.jsx'
import CropEditor from './CropEditor.jsx'

function PieceCard({
  piece,
  isActive,
  onSelect,
  onFileChange,
  onSetCrop,
  onResetCrop,
}) {
  const hasImage = Boolean(piece.source)

  return (
    <article className={`piece-card ${isActive ? 'is-active' : ''}`}>
      <div className="piece-card__header">
        <div>
          <p className="eyebrow">Piece {piece.id}</p>
          <h3>{piece.label}</h3>
        </div>
        <button className="ghost-button" type="button" onClick={() => onSelect(piece.id)}>
          {isActive ? 'Focused' : 'Focus'}
        </button>
      </div>

      <label className="upload-field" htmlFor={`piece-upload-${piece.id}`}>
        <span>{hasImage ? 'Replace image' : 'Upload image'}</span>
        <input
          id={`piece-upload-${piece.id}`}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => onFileChange(piece.id, event.target.files?.[0] ?? null)}
        />
      </label>

      <p className="file-caption">
        {piece.fileName || 'Upload an image for this piece and crop the part you want to keep.'}
      </p>

      {hasImage ? (
        <>
          <div className="crop-stage">
            <CropEditor
              source={piece.source}
              crop={piece.crop}
              dimensions={piece.dimensions}
              onChange={(nextCrop) => onSetCrop(piece.id, nextCrop)}
            />
            <div className="crop-stage__preview">
              <span>Live crop</span>
              <CroppedImage
                source={piece.source}
                crop={piece.crop}
                dimensions={piece.dimensions}
                alt={`${piece.label} cropped preview`}
                className="crop-preview"
              />
            </div>
          </div>

          <button className="secondary-button" type="button" onClick={() => onResetCrop(piece.id)}>
            Recenter crop
          </button>
        </>
      ) : (
        <div className="empty-state">
          <p>Upload an image and the crop view will appear here.</p>
        </div>
      )}
    </article>
  )
}

export default PieceCard
