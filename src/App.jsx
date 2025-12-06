import { useCallback, useMemo, useState } from 'react'
import './App.css'

const artLibrary = {
  Paintings: [
    {
      year: 2025,
      works: [
        {
          title: 'Tide Lines',
          image:
            'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1200&q=80',
        },
        {
          title: 'Nocturne Study',
          image:
            'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
        },
        {
          title: 'Warm Echoes',
          image:
            'https://images.unsplash.com/photo-1465311440653-ba9b1d9b0f5b?auto=format&fit=crop&w=1200&q=80',
        },
        {
          title: 'Glass Horizon',
          image:
            'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1200&q=80',
        },
        {
          title: 'Still Night',
          image:
            'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80',
        },
        {
          title: 'Chromatic Drift',
          image:
            'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
        },
      ],
    },
    {
      year: 2023,
      works: [
        {
          title: 'Scarlet Bloom',
          image:
            'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1200&q=80',
        },
        {
          title: 'Sunset Field',
          image:
            'https://images.unsplash.com/photo-1465311440653-ba9b1d9b0f5b?auto=format&fit=crop&w=1200&q=80',
        },
        {
          title: 'Rain Memory',
          image:
            'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
        },
      ],
    },
  ],
  Prints: [
    {
      year: 2024,
      works: [
        {
          title: 'Lumen I',
          image:
            'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1200&q=80',
        },
        {
          title: 'Shadow Bloom',
          image:
            'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80',
        },
        {
          title: 'Folded Air',
          image:
            'https://images.unsplash.com/photo-1465311440653-ba9b1d9b0f5b?auto=format&fit=crop&w=1200&q=80',
        },
      ],
    },
    {
      year: 2022,
      works: [
        {
          title: 'Stone Atlas',
          image:
            'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1200&q=80',
        },
        {
          title: 'Soft Grid',
          image:
            'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
        },
        {
          title: 'Ember',
          image:
            'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1200&q=80',
        },
      ],
    },
  ],
}

const highlightedWorks = [
  {
    title: 'Studio Light',
    image:
      'https://images.unsplash.com/photo-1465311440653-ba9b1d9b0f5b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Indigo Coast',
    image:
      'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Morning Lines',
    image:
      'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1200&q=80',
  },
]

export function App() {
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [selectedYear, setSelectedYear] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditor, setIsEditor] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  const sortedCategories = useMemo(
    () => Object.keys(artLibrary),
    [],
  )

  const yearsForCategory = useMemo(() => {
    if (!selectedCategory) return []
    return artLibrary[selectedCategory]
      .map(({ year }) => year)
      .sort((a, b) => b - a)
  }, [selectedCategory])

  const displayedWorks = useMemo(() => {
    if (selectedCategory && selectedYear) {
      const collection = artLibrary[selectedCategory].find(
        (entry) => entry.year === selectedYear,
      )
      return collection?.works ?? []
    }
    return highlightedWorks
  }, [selectedCategory, selectedYear])

  const viewTitle = selectedCategory && selectedYear
    ? `${selectedCategory} • ${selectedYear}`
    : 'Featured Highlights'

  const handleGoHome = useCallback(() => {
    setSelectedCategory(null)
    setSelectedYear(null)
  }, [])

  const handleSelectCategory = useCallback((event) => {
    const category = event.currentTarget.dataset.category
    if (!category) return
    setSelectedCategory(category)
    const latestYear = artLibrary[category]
      ?.map(({ year }) => year)
      .sort((a, b) => b - a)?.[0]
    setSelectedYear(latestYear ?? null)
  }, [])

  const handleYearClick = useCallback((event) => {
    const yearValue = Number(event.currentTarget.dataset.year)
    if (Number.isNaN(yearValue)) return
    setSelectedYear(yearValue)
  }, [])

  const handleOpenModal = useCallback(() => {
    setIsModalOpen(true)
  }, [])

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false)
  }, [])

  const handleUsernameChange = useCallback((event) => {
    setUsername(event.target.value)
  }, [])

  const handlePasswordChange = useCallback((event) => {
    setPassword(event.target.value)
  }, [])

  const handleLogin = useCallback(
    (event) => {
      event.preventDefault()
      if (!username || !password) {
        setAuthError('Enter a username and password to continue.')
        return
      }
      setIsEditor(true)
      setAuthError('')
      handleCloseModal()
    },
    [username, password, handleCloseModal],
  )

  const handleLogout = useCallback(() => {
    setIsEditor(false)
    setUsername('')
    setPassword('')
  }, [])

  const isHome = !selectedCategory || !selectedYear

  return (
    <div className="app-shell">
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

          {sortedCategories.map((category) => (
            <div key={category} className="nav-section">
              <button
                className={`nav-button category ${selectedCategory === category ? 'active' : ''}`}
                data-category={category}
                onClick={handleSelectCategory}
              >
                {category}
              </button>
              {selectedCategory === category && (
                <div className="year-list">
                  {yearsForCategory.map((year) => (
                    <button
                      key={year}
                      className={`nav-button year ${selectedYear === year ? 'active' : ''}`}
                      data-year={year}
                      onClick={handleYearClick}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </aside>

      <main className="content">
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
              className="profile-button"
              aria-label="Sign in"
              onClick={handleOpenModal}
            >
              <span className="profile-icon">👤</span>
            </button>
          </div>
        </header>

        <section className="intro">
          <div>
            <p className="eyebrow">Contemporary works</p>
            <p className="intro-text">
              Exploring color, texture, and light through large-scale paintings
              and intimate print editions. Select a year to browse the archive
              or stay here for a snapshot of current highlights.
            </p>
          </div>
        </section>

        <section className="gallery">
          <div className="gallery-header">
            <h2>{isHome ? 'Highlights' : `${selectedYear} collection`}</h2>
            <p className="gallery-sub">
              {isHome
                ? 'A rotating selection of pieces from the studio.'
                : `${selectedCategory} created in ${selectedYear}.`}
            </p>
          </div>
          <div className="gallery-grid">
            {displayedWorks.map((work) => (
              <figure key={work.title} className="art-card">
                <div className="art-frame">
                  <img src={work.image} alt={work.title} />
                </div>
                <figcaption>{work.title}</figcaption>
                {isEditor && <span className="edit-pill">Edit</span>}
              </figure>
            ))}
          </div>
        </section>
      </main>

      {isModalOpen && (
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
      )}
    </div>
  )
}
