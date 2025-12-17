import React from 'react'

export function Topbar({
  viewTitle,
  isEditor,
  isLight,
  handleLogout,
  handleToggleTheme,
  handleOpenModal,
}) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Portfolio</p>
        <h1 className="page-title">{viewTitle}</h1>
      </div>
      <div className="topbar-actions">
        <span className={`role-chip ${isEditor ? 'editor' : ''}`}>
          {isEditor ? 'Editor' : 'Guest'}
        </span>
        {isEditor && (
          <button className="ghost-button" onClick={handleLogout}>
            Logout
          </button>
        )}
        <button
          className={`icon-button ${isLight ? '' : 'ghost'}`}
          aria-label="Toggle theme"
          onClick={handleToggleTheme}
        >
          {isLight ? '☀️' : '🌙'}
        </button>
        <button
          className="profile-button"
          aria-label="Sign in"
          onClick={handleOpenModal}
        >
          <span className="profile-icon">👤</span>
        </button>
      </div>
    </header>
  )
}

