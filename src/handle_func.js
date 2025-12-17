import { createUpdateWorksForSelected } from './handle_utils.js'

export function createHandlers(deps) {
  const {
    setSelectedCategory,
    setSelectedYear,
    setIsModalOpen,
    setIsEditor,
    setUsername,
    setPassword,
    setAuthError,
    setCategoryName,
    setCategoryError,
    setRenameDrafts,
    setRenameErrors,
    setShowAddCategoryForm,
    setShowYearFormFor,
    setYearValue,
    setYearError,
    setTheme,
    setLibrary,
    library,
    selectedCategory,
    selectedYear,
    isEditor,
    username,
    password,
    editorCookieName,
    editorUsername,
    editorPassword,
    dbAddType,
    dbDeleteType,
    dbRenameType,
    dbAddYear,
    dbDeleteYear,
    uploadBase,
    fileInputRef,
    replaceFileRef,
    replaceTargetIndex,
    setReplaceTargetIndex,
  } = deps

  const updateWorksForSelected = createUpdateWorksForSelected({
    setLibrary,
    selectedCategory,
    selectedYear,
  })

  const handleGoHome = () => {
    setSelectedCategory(null)
    setSelectedYear(null)
  }

  const handleSelectCategory = (event) => {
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
  }

  const handleYearClick = (event) => {
    const yearValue = Number(event.currentTarget.dataset.year)
    if (Number.isNaN(yearValue)) return
    setSelectedYear(yearValue)
  }

  const handleOpenModal = () => {
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
  }

  const handleUsernameChange = (event) => {
    setUsername(event.target.value)
  }

  const handlePasswordChange = (event) => {
    setPassword(event.target.value)
  }

  const handleLogin = (event) => {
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
  }

  const handleLogout = () => {
    setIsEditor(false)
    document.cookie = `${editorCookieName}=; path=/; max-age=0`
    setUsername('')
    setPassword('')
  }

  const handleCategoryNameChange = (event) => {
    setCategoryName(event.target.value)
    setCategoryError('')
  }

  const handleYearChange = (event) => {
    setYearValue(event.target.value)
    setYearError('')
  }

  const handleToggleTheme = () => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  }

  const handleAddCategory = async (event) => {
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
  }

  const handleDeleteCategory = async (event) => {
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
    if (setShowYearFormFor === category) {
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
  }

  const handleRenameDraftChange = (category, value) => {
    setRenameDrafts((current) => ({ ...current, [category]: value }))
    setRenameErrors((current) => {
      if (!current[category]) return current
      const next = { ...current }
      delete next[category]
      return next
    })
  }

  const handleRenameCommit = async (category) => {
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
  }

  const handleAddYear = async (event) => {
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
  }

  const handleDeleteYear = async (event) => {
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
  }

  const handleAddArtworkClick = () => {
    if (!isEditor || !selectedCategory || !selectedYear) return
    fileInputRef.current?.click()
  }

  const handleFileChange = (event) => {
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
  }

  const handleReplaceArtwork = (event) => {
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
  }

  const handleDeleteArtwork = (index) => {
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
  }

  return {
    handleGoHome,
    handleSelectCategory,
    handleYearClick,
    handleOpenModal,
    handleCloseModal,
    handleUsernameChange,
    handlePasswordChange,
    handleLogin,
    handleLogout,
    handleCategoryNameChange,
    handleYearChange,
    handleToggleTheme,
    handleAddCategory,
    handleDeleteCategory,
    handleRenameDraftChange,
    handleRenameCommit,
    handleAddYear,
    handleDeleteYear,
    handleAddArtworkClick,
    handleFileChange,
    handleReplaceArtwork,
    handleDeleteArtwork,
  }
}

