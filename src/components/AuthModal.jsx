import React from 'react'

export function AuthModal({
  isModalOpen,
  handleCloseModal,
  handleLogin,
  username,
  handleUsernameChange,
  password,
  handlePasswordChange,
  authError,
}) {
  if (!isModalOpen) return null

  return (
    <div className="modal-backdrop" onClick={handleCloseModal}>
      <div
        className="modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <p className="eyebrow">Sign in</p>
            <h3>Switch to editor</h3>
          </div>
          <button
            className="ghost-button"
            onClick={handleCloseModal}
          >
            Close
          </button>
        </div>
        <form className="auth-form" onSubmit={handleLogin}>
          <label className="field">
            <span>Username</span>
            <input
              type="text"
              value={username}
              onChange={handleUsernameChange}
              placeholder="artist@example.com"
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={handlePasswordChange}
              placeholder="••••••••"
            />
          </label>
          {authError && <p className="auth-error">{authError}</p>}
          <button type="submit" className="primary-button">
            Enter edit mode
          </button>
        </form>
      </div>
    </div>
  )
}

