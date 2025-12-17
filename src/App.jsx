import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import { Sidebar } from './components/Sidebar.jsx'
import { Topbar } from './components/Topbar.jsx'
import { Gallery } from './components/Gallery.jsx'
import { AuthModal } from './components/AuthModal.jsx'
import {
  addType as dbAddType,
  addYear as dbAddYear,
  deleteType as dbDeleteType,
  deleteYear as dbDeleteYear,
  readTypesWithYears,
  renameType as dbRenameType,
  seedIfEmpty,
} from './lib/db'

const initialArtLibrary = {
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
      'https://ella-s3-portfolio-artwork.s3.us-east-2.amazonaws.com/340px-Southern_right_whale4-1872947937.jpeg',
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
  const editorCookieName = 'ella_editor'

  const initialSeed = useMemo(
    () =>
      Object.entries(initialArtLibrary).map(([type, entries]) => ({
        type,
        years: entries.map(({ year }) => year),
      })),
    [],
  )

  const worksByCategoryYear = useMemo(() => {
    const map = {}
    Object.entries(initialArtLibrary).forEach(([type, entries]) => {
      map[type] = {}
      entries.forEach(({ year, works }) => {
        map[type][year] = works
      })
    })
    return map
  }, [])

  const buildLibraryFromYears = useCallback(
    (yearsByType) => {
      const next = {}
      Object.entries(yearsByType).forEach(([type, years]) => {
        next[type] = years.map((year) => ({
          year,
          works: worksByCategoryYear[type]?.[year] ?? [],
        }))
      })
      return next
    },
    [worksByCategoryYear],
  )

  const [library, setLibrary] = useState(initialArtLibrary)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [selectedYear, setSelectedYear] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditor, setIsEditor] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [categoryName, setCategoryName] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [renameDrafts, setRenameDrafts] = useState({})
  const [renameErrors, setRenameErrors] = useState({})
  const [showAddCategoryForm, setShowAddCategoryForm] = useState(false)
  const [showYearFormFor, setShowYearFormFor] = useState(null)
  const [yearValue, setYearValue] = useState('')
  const [yearError, setYearError] = useState('')
  const [theme, setTheme] = useState('dark')
  const fileInputRef = useRef(null)
  const replaceFileRef = useRef(null)
  const [replaceTargetIndex, setReplaceTargetIndex] = useState(null)

  useEffect(() => {
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches
    setTheme(prefersLight ? 'light' : 'dark')
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    const hasEditorCookie = document.cookie
      .split(';')
      .map((chunk) => chunk.trim())
      .some((chunk) => chunk.startsWith(`${editorCookieName}=`))
    if (hasEditorCookie) {
      setIsEditor(true)
    }
  }, [])

  useEffect(() => {
    let active = true
    const loadLibrary = async () => {
      await seedIfEmpty(initialSeed)
      const yearsByType = await readTypesWithYears()
      if (!active) return
      const nextLibrary = buildLibraryFromYears(yearsByType)
      setLibrary(Object.keys(nextLibrary).length ? nextLibrary : initialArtLibrary)
    }
    loadLibrary()
    return () => {
      active = false
    }
  }, [buildLibraryFromYears, initialArtLibrary, initialSeed])

  const sortedCategories = useMemo(
    () => Object.keys(library),
    [library],
  )

  const yearsByCategory = useMemo(() => {
    const map = {}
    Object.entries(library).forEach(([cat, entries]) => {
      map[cat] = entries.map(({ year }) => year).sort((a, b) => b - a)
    })
    return map
  }, [library])

  const yearsForCategory = useMemo(() => {
    if (!selectedCategory) return []
    return library[selectedCategory]
      .map(({ year }) => year)
      .sort((a, b) => b - a)
  }, [selectedCategory, library])

  const displayedWorks = useMemo(() => {
    if (selectedCategory && selectedYear) {
      const collection = library[selectedCategory]?.find(
        (entry) => entry.year === selectedYear,
      )
      return collection?.works ?? []
    }
    return highlightedWorks
  }, [library, selectedCategory, selectedYear])

  const viewTitle = selectedCategory && selectedYear
    ? `${selectedCategory} • ${selectedYear}`
    : 'Featured Highlights'
  const hasWorks = displayedWorks.length > 0

  const handleGoHome = useCallback(() => {
    setSelectedCategory(null)
    setSelectedYear(null)
  }, [])

  const handleSelectCategory = useCallback((event) => {
    const category = event.currentTarget.dataset.category
    if (!category) return
    setSelectedCategory(category)
    const latestYear = library[category]
      ?.map(({ year }) => year)
      ?.sort((a, b) => b - a)?.[0]
    setSelectedYear(latestYear ?? null)
    setShowYearFormFor(null)
    setYearValue('')
    setYearError('')
  }, [library])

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

  const editorUsername = 'ellahepner'
  const editorPassword = 'Alohomora'
  const isLight = theme === 'light'

  const handleLogin = useCallback(
    (event) => {
      event.preventDefault()
      if (!username || !password) {
        setAuthError('Enter a username and password to continue.')
        return
      }
      if (username.trim() !== editorUsername || password !== editorPassword) {
        setAuthError('Invalid username or password.')
        return
      }
      setIsEditor(true)
      document.cookie = `${editorCookieName}=1; path=/; max-age=604800`
      setAuthError('')
      handleCloseModal()
    },
    [username, password, handleCloseModal, editorUsername, editorPassword, editorCookieName],
  )

  const handleLogout = useCallback(() => {
    setIsEditor(false)
    document.cookie = `${editorCookieName}=; path=/; max-age=0`
    setUsername('')
    setPassword('')
  }, [editorCookieName])

  const handleCategoryNameChange = useCallback((event) => {
    setCategoryName(event.target.value)
    setCategoryError('')
  }, [])

  const handleYearChange = useCallback((event) => {
    setYearValue(event.target.value)
    setYearError('')
  }, [])

  const handleToggleTheme = useCallback(() => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  }, [])

  const handleAddCategory = useCallback(
    async (event) => {
      event.preventDefault()
      if (!isEditor) return
      const trimmed = categoryName.trim()
      if (!trimmed) {
        setCategoryError('Enter a category name.')
        return
      }
      if (library[trimmed]) {
        setCategoryError('Category already exists.')
        return
      }
      await dbAddType(trimmed)
      setLibrary((current) => ({
        ...current,
        [trimmed]: [],
      }))
      setCategoryName('')
      setShowAddCategoryForm(false)
    },
    [categoryName, isEditor, library],
  )

  const handleDeleteCategory = useCallback(
    async (event) => {
      if (!isEditor) return
      const category = event.currentTarget.dataset.category
      if (!category) return
      setRenameDrafts((current) => {
        const next = { ...current }
        delete next[category]
        return next
      })
      setRenameErrors((current) => {
        const next = { ...current }
        delete next[category]
        return next
      })
      if (showYearFormFor === category) {
        setShowYearFormFor(null)
        setYearValue('')
        setYearError('')
      }
      await dbDeleteType(category)
      setLibrary((current) => {
        const next = { ...current }
        delete next[category]
        return next
      })
      if (selectedCategory === category) {
        setSelectedCategory(null)
        setSelectedYear(null)
      }
    },
    [isEditor, selectedCategory],
  )

  const handleRenameDraftChange = useCallback((category, value) => {
    setRenameDrafts((current) => ({ ...current, [category]: value }))
    setRenameErrors((current) => {
      if (!current[category]) return current
      const next = { ...current }
      delete next[category]
      return next
    })
  }, [])

  const handleRenameCommit = useCallback(
    async (category) => {
      if (!isEditor || !category) return
      const nextName = (renameDrafts[category] ?? category).trim()
      if (!nextName) {
        setRenameErrors((current) => ({ ...current, [category]: 'Enter a new name.' }))
        return
      }
      if (nextName === category) return
      if (library[nextName]) {
        setRenameErrors((current) => ({ ...current, [category]: 'Category already exists.' }))
        return
      }
      await dbRenameType(category, nextName)
      setLibrary((current) => {
        const entries = current[category]
        const next = { ...current }
        delete next[category]
        next[nextName] = entries
        return next
      })
      setRenameDrafts((current) => {
        const next = { ...current }
        delete next[category]
        return next
      })
      setRenameErrors((current) => {
        const next = { ...current }
        delete next[category]
        return next
      })
      if (selectedCategory === category) {
        setSelectedCategory(nextName)
      }
    },
    [isEditor, library, renameDrafts, selectedCategory],
  )

  const handleAddYear = useCallback(
    async (event) => {
      event.preventDefault()
      if (!isEditor || !selectedCategory) return
      const parsed = Number(yearValue)
      if (!yearValue || Number.isNaN(parsed)) {
        setYearError('Enter a valid year.')
        return
      }
      if (library[selectedCategory]?.some(({ year }) => year === parsed)) {
        setYearError('Year already exists.')
        return
      }
      await dbAddYear(selectedCategory, parsed)
      setLibrary((current) => {
        const entries = current[selectedCategory] ?? []
        const nextEntries = [...entries, { year: parsed, works: [] }]
          .sort((a, b) => b.year - a.year)
        return { ...current, [selectedCategory]: nextEntries }
      })
      setSelectedYear(parsed)
      setYearValue('')
      setShowYearFormFor(null)
    },
    [isEditor, library, selectedCategory, yearValue],
  )

  const handleDeleteYear = useCallback(
    async (event) => {
      if (!isEditor) return
      const yearValueAttr = Number(event.currentTarget.dataset.year)
      const category = event.currentTarget.dataset.category
      if (!category || Number.isNaN(yearValueAttr)) return
      await dbDeleteYear(category, yearValueAttr)
      setLibrary((current) => {
        const entries = current[category] ?? []
        const nextEntries = entries.filter(({ year }) => year !== yearValueAttr)
        return { ...current, [category]: nextEntries }
      })
      if (selectedCategory === category && selectedYear === yearValueAttr) {
        setSelectedYear(null)
      }
    },
    [isEditor, selectedCategory, selectedYear],
  )

  const handleAddArtworkClick = useCallback(() => {
    if (!isEditor || !selectedCategory || !selectedYear) return
    fileInputRef.current?.click()
  }, [isEditor, selectedCategory, selectedYear])

  const updateWorksForSelected = useCallback(
    (updater) => {
      setLibrary((current) => {
        const entries = current[selectedCategory] ?? []
        const nextEntries = entries.map((entry) => {
          if (entry.year !== selectedYear) return entry
          const works = entry.works ? [...entry.works] : []
          const nextWorks = updater(works)
          return { ...entry, works: nextWorks }
        })
        return { ...current, [selectedCategory]: nextEntries }
      })
    },
    [selectedCategory, selectedYear],
  )

  const uploadBase = 'http://localhost:4000'

  const handleFileChange = useCallback(
    (event) => {
      const [file] = event.target.files || []
      event.target.value = ''
      const currentCategory = selectedCategory
      const currentYear = selectedYear
      if (!file || !currentCategory || !currentYear) return
      const runUpload = async () => {
        try {
          const formData = new FormData()
          formData.append('image', file)
          formData.append('category', currentCategory)
          formData.append('year', String(currentYear))
          const response = await fetch(`${uploadBase}/upload`, {
            method: 'POST',
            body: formData,
          })
          if (!response.ok) throw new Error('Upload failed')
          const data = await response.json()
          const imageUrl = data?.path ? `${uploadBase}${data.path}` : URL.createObjectURL(file)
          updateWorksForSelected((works) => [
            ...works,
            { title: file.name, image: imageUrl, sourcePath: data?.path ?? null },
          ])
        } catch (error) {
          console.error(error)
          const fallbackUrl = URL.createObjectURL(file)
          updateWorksForSelected((works) => [
            ...works,
            { title: file.name, image: fallbackUrl, sourcePath: null },
          ])
        }
      }
      runUpload()
    },
    [selectedCategory, selectedYear, updateWorksForSelected, uploadBase],
  )

  const handleReplaceArtwork = useCallback(
    (event) => {
      const [file] = event.target.files || []
      event.target.value = ''
      if (!file || replaceTargetIndex == null) return
      const currentCategory = selectedCategory
      const currentYear = selectedYear
      if (!currentCategory || !currentYear) {
        setReplaceTargetIndex(null)
        return
      }
      const runUpload = async () => {
        try {
          const formData = new FormData()
          formData.append('image', file)
          formData.append('category', currentCategory)
          formData.append('year', String(currentYear))
          const response = await fetch(`${uploadBase}/upload`, {
            method: 'POST',
            body: formData,
          })
          if (!response.ok) throw new Error('Upload failed')
          const data = await response.json()
          const imageUrl = data?.path ? `${uploadBase}${data.path}` : URL.createObjectURL(file)
          updateWorksForSelected((works) => {
            const next = [...works]
            if (next[replaceTargetIndex]) {
              next[replaceTargetIndex] = {
                ...next[replaceTargetIndex],
                title: file.name,
                image: imageUrl,
                sourcePath: data?.path ?? null,
              }
            }
            return next
          })
        } catch (error) {
          console.error(error)
          const fallbackUrl = URL.createObjectURL(file)
          updateWorksForSelected((works) => {
            const next = [...works]
            if (next[replaceTargetIndex]) {
              next[replaceTargetIndex] = {
                ...next[replaceTargetIndex],
                title: file.name,
                image: fallbackUrl,
                sourcePath: null,
              }
            }
            return next
          })
        } finally {
          setReplaceTargetIndex(null)
        }
      }
      runUpload()
    },
    [replaceTargetIndex, selectedCategory, selectedYear, updateWorksForSelected, uploadBase],
  )

  const handleDeleteArtwork = useCallback(
    (index) => {
      if (!isEditor || !selectedCategory || !selectedYear) return
      const shouldDelete = window.confirm('Do you want to delete this image?')
      if (!shouldDelete) return
      const entry = library[selectedCategory]?.find((item) => item.year === selectedYear)
      const work = entry?.works?.[index]
      const removeFromState = () => {
        updateWorksForSelected((works) => works.filter((_, idx) => idx !== index))
      }
      if (work?.sourcePath) {
        fetch(`${uploadBase}/delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path: work.sourcePath }),
        }).finally(removeFromState)
      } else {
        removeFromState()
      }
    },
    [isEditor, library, selectedCategory, selectedYear, updateWorksForSelected],
  )

  const isHome = !selectedCategory || !selectedYear

  return (
    <div className="app-shell">
      <Sidebar
        isHome={isHome}
        sortedCategories={sortedCategories}
        selectedCategory={selectedCategory}
        selectedYear={selectedYear}
        yearsByCategory={yearsByCategory}
        handleGoHome={handleGoHome}
        handleSelectCategory={handleSelectCategory}
        handleYearClick={handleYearClick}
        isEditor={isEditor}
        handleDeleteCategory={handleDeleteCategory}
        renameDrafts={renameDrafts}
        renameErrors={renameErrors}
        handleRenameDraftChange={handleRenameDraftChange}
        handleRenameCommit={handleRenameCommit}
        handleDeleteYear={handleDeleteYear}
        showAddCategoryForm={showAddCategoryForm}
        setShowAddCategoryForm={setShowAddCategoryForm}
        handleAddCategory={handleAddCategory}
        categoryName={categoryName}
        handleCategoryNameChange={handleCategoryNameChange}
        categoryError={categoryError}
        showYearFormFor={showYearFormFor}
        setShowYearFormFor={setShowYearFormFor}
        handleAddYear={handleAddYear}
        yearValue={yearValue}
        handleYearChange={handleYearChange}
        yearError={yearError}
        setYearError={setYearError}
        setYearValue={setYearValue}
      />

      <main className="content">
        <Topbar
          viewTitle={viewTitle}
          isEditor={isEditor}
          isLight={isLight}
          handleLogout={handleLogout}
          handleToggleTheme={handleToggleTheme}
          handleOpenModal={handleOpenModal}
        />

        {isHome && (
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
        )}

        <Gallery
          isHome={isHome}
          selectedYear={selectedYear}
          selectedCategory={selectedCategory}
          hasWorks={hasWorks}
          displayedWorks={displayedWorks}
          isEditor={isEditor}
          onUploadClick={() => fileInputRef.current?.click()}
          onReplaceClick={(index) => {
            setReplaceTargetIndex(index)
            replaceFileRef.current?.click()
          }}
          onDeleteClick={handleDeleteArtwork}
        />
      </main>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden-file"
        onChange={handleFileChange}
        aria-hidden="true"
        tabIndex={-1}
      />
      <input
        ref={replaceFileRef}
        type="file"
        accept="image/*"
        className="hidden-file"
        onChange={handleReplaceArtwork}
        aria-hidden="true"
        tabIndex={-1}
      />

      <AuthModal
        isModalOpen={isModalOpen}
        handleCloseModal={handleCloseModal}
        handleLogin={handleLogin}
        username={username}
        handleUsernameChange={handleUsernameChange}
        password={password}
        handlePasswordChange={handlePasswordChange}
        authError={authError}
      />
    </div>
  )
}
