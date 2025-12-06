import { useCallback, useMemo, useState } from 'react'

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
    <div className="min-h-screen bg-[radial-gradient(circle_at_20%_20%,#162034_0%,#0f131c_38%,#0b0f16_100%)] text-slate-100 flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-black/70 border-b lg:border-b-0 lg:border-r border-slate-800/80 backdrop-blur flex flex-col lg:flex-col gap-6 px-5 py-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 grid place-items-center rounded-xl bg-gradient-to-br from-[#5a7dfd] to-[#7ac4ff] text-slate-900 font-bold tracking-wide">
            E
          </div>
          <div>
            <p className="m-0 font-bold text-lg">Ella Studio</p>
            <p className="m-0 text-slate-400 text-sm">Painter & printmaker</p>
          </div>
        </div>

        <div className="flex flex-row flex-wrap lg:flex-col gap-2">
          <button
            className={`w-full text-left px-3 py-2 rounded-lg border border-transparent bg-transparent text-slate-200 transition
              hover:border-slate-700 hover:bg-slate-700/30 ${isHome ? 'border-[#4268ff] bg-[#4268ff]/20 text-white' : ''}`}
            onClick={handleGoHome}
          >
            Home
          </button>

          {sortedCategories.map((category) => (
            <div key={category} className="flex flex-col gap-1 min-w-[140px]">
              <button
                className={`w-full text-left px-3 py-2 rounded-lg border border-transparent font-semibold text-slate-100 transition
                  hover:border-slate-700 hover:bg-slate-700/30 ${selectedCategory === category ? 'border-[#4268ff] bg-[#4268ff]/20 text-white' : ''}`}
                data-category={category}
                onClick={handleSelectCategory}
              >
                {category}
              </button>
              {selectedCategory === category && (
                <div className="flex flex-col gap-1 pl-2">
                  {yearsForCategory.map((year) => (
                    <button
                      key={year}
                      className={`w-full text-left px-3 py-2 rounded-lg border border-transparent text-slate-400 text-sm transition
                        hover:border-slate-700 hover:bg-slate-700/30 ${selectedYear === year ? 'border-[#4268ff] bg-[#4268ff]/20 text-white' : ''}`}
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

      <main className="flex-1 flex flex-col gap-7 px-9 py-8">
        <header className="flex items-center justify-between gap-3">
          <div>
            <p className="m-0 uppercase tracking-[0.12em] text-xs text-slate-400">Portfolio</p>
            <h1 className="m-0 mt-1 text-3xl font-bold tracking-tight">{viewTitle}</h1>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-2 rounded-full border font-semibold ${isEditor
                ? 'bg-[#4268ff]/15 border-[#4268ff] text-[#dbe4ff]'
                : 'bg-white/5 border-slate-800 text-slate-200'
                }`}
            >
              {isEditor ? 'Editor' : 'Guest'}
            </span>
            {isEditor && (
              <button
                className="rounded-lg border border-slate-700 bg-white/5 px-3 py-2 text-slate-100 hover:border-slate-500"
                onClick={handleLogout}
              >
                Logout
              </button>
            )}
            <button
              className="w-10 h-10 rounded-xl border border-slate-700 bg-gradient-to-br from-[#1c2535] to-[#141a27] grid place-items-center text-slate-100 hover:border-[#4268ff] hover:shadow-[0_10px_30px_rgba(66,104,255,0.2)]"
              aria-label="Sign in"
              onClick={handleOpenModal}
            >
              <span className="text-base">👤</span>
            </button>
          </div>
        </header>

        <section className="rounded-2xl border border-[#4268ff]/30 bg-gradient-to-br from-[#4268ff]/15 to-[#0a101a]/90 px-6 py-4">
          <div>
            <p className="m-0 uppercase tracking-[0.12em] text-xs text-[#8ea1c9]">Contemporary works</p>
            <p className="mt-2 mb-0 max-w-3xl text-slate-200 leading-7">
              Exploring color, texture, and light through large-scale paintings
              and intimate print editions. Select a year to browse the archive
              or stay here for a snapshot of current highlights.
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div>
            <h2 className="m-0 text-xl font-semibold">
              {isHome ? 'Highlights' : `${selectedYear} collection`}
            </h2>
            <p className="mt-2 mb-0 text-slate-400">
              {isHome
                ? 'A rotating selection of pieces from the studio.'
                : `${selectedCategory} created in ${selectedYear}.`}
            </p>
          </div>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
            {displayedWorks.map((work) => (
              <figure
                key={work.title}
                className="relative m-0 p-3 rounded-xl border border-white/10 bg-white/5 flex flex-col gap-2"
              >
                <div className="relative overflow-hidden rounded-lg aspect-[4/5] bg-slate-900/80 border border-white/10">
                  <img
                    src={work.image}
                    alt={work.title}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </div>
                <figcaption className="text-slate-100 font-semibold tracking-tight">
                  {work.title}
                </figcaption>
                {isEditor && (
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full border border-white/20 bg-white/15 text-sm text-[#dbe4ff]">
                    Edit
                  </span>
                )}
              </figure>
            ))}
          </div>
        </section>
      </main>

      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black/70 grid place-items-center z-50 p-4"
          onClick={handleCloseModal}
        >
          <div
            className="w-full max-w-md bg-[#0f131c] border border-slate-800 rounded-xl shadow-2xl p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="m-0 uppercase tracking-[0.12em] text-xs text-slate-400">Sign in</p>
                <h3 className="m-0 mt-1 text-xl font-semibold">Switch to editor</h3>
              </div>
              <button
                className="rounded-lg border border-slate-700 bg-white/5 px-3 py-2 text-slate-100 hover:border-slate-500"
                onClick={handleCloseModal}
              >
                Close
              </button>
            </div>
            <form className="flex flex-col gap-3 mt-4" onSubmit={handleLogin}>
              <label className="flex flex-col gap-1 text-slate-200 font-semibold">
                <span>Username</span>
                <input
                  type="text"
                  value={username}
                  onChange={handleUsernameChange}
                  placeholder="artist@example.com"
                  className="rounded-lg border border-slate-700 bg-white/5 text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#4268ff]"
                />
              </label>
              <label className="flex flex-col gap-1 text-slate-200 font-semibold">
                <span>Password</span>
                <input
                  type="password"
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder="••••••••"
                  className="rounded-lg border border-slate-700 bg-white/5 text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#4268ff]"
                />
              </label>
              {authError && <p className="m-0 text-[#f78fa7] font-semibold">{authError}</p>}
              <button
                type="submit"
                className="rounded-lg border border-[#4268ff] bg-gradient-to-br from-[#5a7dfd] to-[#4a7dff] text-slate-900 font-bold px-4 py-3 shadow-[0_14px_30px_rgba(66,104,255,0.35)] hover:brightness-105"
              >
                Enter edit mode
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
