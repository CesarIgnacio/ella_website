import React from 'react'

export function Sidebar({
  isHome,
  sortedCategories,
  selectedCategory,
  selectedYear,
  yearsByCategory,
  handleGoHome,
  handleSelectCategory,
  handleYearClick,
  isEditor,
  handleDeleteCategory,
  renameDrafts,
  renameErrors,
  handleRenameDraftChange,
  handleRenameCommit,
  handleDeleteYear,
  showAddCategoryForm,
  setShowAddCategoryForm,
  handleAddCategory,
  categoryName,
  handleCategoryNameChange,
  categoryError,
  showYearFormFor,
  setShowYearFormFor,
  handleAddYear,
  yearValue,
  handleYearChange,
  yearError,
  setYearError,
  setYearValue,
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">E</div>
        <div>
          <p className="brand-name">Ella Studio</p>
          <p className="brand-sub">Painter & printmaker</p>
        </div>
      </div>

      <div className="nav">
        <button
          className={`nav-button ${isHome ? 'active' : ''}`}
          onClick={handleGoHome}
        >
          Home
        </button>

        {sortedCategories.map((category) => {
          const years = yearsByCategory[category] ?? []
          return (
            <div key={category} className="nav-section">
              <div className="nav-header">
                {isEditor ? (
                  <input
                    className={`rename-input ${selectedCategory === category ? 'active' : ''}`}
                    value={renameDrafts[category] ?? category}
                    onFocus={() => {
                      handleSelectCategory({ currentTarget: { dataset: { category } } })
                      if (years[0]) {
                        handleYearClick({ currentTarget: { dataset: { year: years[0] } } })
                      }
                    }}
                    onChange={(event) => handleRenameDraftChange(category, event.target.value)}
                    onBlur={() => handleRenameCommit(category)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        handleRenameCommit(category)
                      }
                      if (event.key === 'Escape') {
                        event.preventDefault()
                        handleRenameDraftChange(category, category)
                      }
                    }}
                  />
                ) : (
                  <button
                    className={`nav-button category ${selectedCategory === category ? 'active' : ''}`}
                    data-category={category}
                    onClick={handleSelectCategory}
                  >
                    {category}
                  </button>
                )}
                {isEditor && (
                  <button
                    className="icon-button danger"
                    aria-label={`Delete ${category}`}
                    data-category={category}
                    onClick={handleDeleteCategory}
                  >
                    ×
                  </button>
                )}
              </div>
              {selectedCategory === category && (
                <div className="year-list">
                  {years.map((year) => (
                    <div key={year} className="year-row">
                      <button
                        className={`nav-button year ${selectedYear === year ? 'active' : ''}`}
                        data-year={year}
                        onClick={handleYearClick}
                      >
                        {year}
                      </button>
                      {isEditor && (
                        <button
                          className="icon-button danger"
                          aria-label={`Delete year ${year}`}
                          data-category={category}
                          data-year={year}
                          onClick={handleDeleteYear}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  {isEditor && (
                    showYearFormFor === category ? (
                      <form className="add-category" onSubmit={handleAddYear}>
                        <label className="field">
                          <span>Add year</span>
                          <div className="rename-row">
                            <input
                              type="number"
                              min="2000"
                              value={yearValue}
                              onChange={handleYearChange}
                              placeholder="2025"
                            />
                            <button type="submit" className="primary-button">
                              Add
                            </button>
                            <button
                              type="button"
                              className="ghost-button"
                              onClick={() => {
                                setShowYearFormFor(null)
                                setYearValue('')
                                setYearError('')
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </label>
                        {yearError && <p className="auth-error">{yearError}</p>}
                      </form>
                    ) : (
                      <button
                        type="button"
                        className="add-trigger"
                        onClick={() => {
                          setShowYearFormFor(category)
                          setYearValue('')
                          setYearError('')
                        }}
                      >
                        + Add year
                      </button>
                    )
                  )}
                </div>
              )}
              {isEditor && renameErrors[category] && (
                <p className="auth-error">{renameErrors[category]}</p>
              )}
            </div>
          )
        })}

        {isEditor && (
          showAddCategoryForm ? (
            <form className="add-category" onSubmit={handleAddCategory}>
              <label className="field">
                <span>Add category</span>
                <input
                  type="text"
                  value={categoryName}
                  onChange={handleCategoryNameChange}
                  placeholder="e.g. Drawings"
                />
              </label>
              {categoryError && <p className="auth-error">{categoryError}</p>}
              <div className="rename-row">
                <button type="submit" className="primary-button">
                  Add
                </button>
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => {
                    setShowAddCategoryForm(false)
                    setCategoryName('')
                    setYearError('')
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              className="add-trigger"
              type="button"
              onClick={() => setShowAddCategoryForm(true)}
            >
              + Add category
            </button>
          )
        )}
      </div>
    </aside>
  )
}

