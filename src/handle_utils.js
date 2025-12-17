export function createUpdateWorksForSelected({ setLibrary, selectedCategory, selectedYear }) {
  return (updater) => {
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
  }
}

