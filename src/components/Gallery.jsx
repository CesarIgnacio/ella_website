import React from 'react'

export function Gallery({
  isHome,
  selectedYear,
  selectedCategory,
  hasWorks,
  displayedWorks,
  isEditor,
  onUploadClick,
  onReplaceClick,
  onDeleteClick,
}) {
  return (
    <section className="gallery">
      <div className="gallery-header">
        <h2>{isHome ? 'Highlights' : `${selectedYear} collection`}</h2>
        <p className="gallery-sub">
          {isHome
            ? 'A rotating selection of pieces from the studio.'
            : `${selectedCategory} created in ${selectedYear}.`}
        </p>
      </div>
      {(!hasWorks && !isEditor) ? (
        <div className="no-works">
          <span className="pulse-text">Beatiful art in process...</span>
        </div>
      ) : (
        <div className="gallery-grid">
          {displayedWorks.map((work, index) => (
            <figure key={`${work.title}-${index}`} className="art-card">
              <div className="art-frame">
                <img src={work.image} alt={work.title} />
              </div>
              {isEditor && selectedCategory && selectedYear && (
                <>
                  <button
                    className="bubble-button edit"
                    type="button"
                    onClick={() => onReplaceClick(index)}
                  >
                    ✎
                  </button>
                  <button
                    className="bubble-button delete"
                    type="button"
                    onClick={() => onDeleteClick(index)}
                  >
                    ×
                  </button>
                </>
              )}
              <figcaption>{work.title}</figcaption>
            </figure>
          ))}
          {isEditor && selectedCategory && selectedYear && (
            <button
              type="button"
              className="art-card add-art-card"
              onClick={onUploadClick}
            >
              <div className="add-art-frame">+ Upload Artwork</div>
            </button>
          )}
        </div>
      )}
    </section>
  )
}

