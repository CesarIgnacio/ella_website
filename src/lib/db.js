import initSqlJs from 'sql.js'

const STORAGE_KEY = 'ellaStudioDb'
let dbInstance = null

const base64FromBuffer = (buffer) => {
  let binary = ''
  buffer.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  return btoa(binary)
}

const bufferFromBase64 = (value) => {
  const binary = atob(value)
  const length = binary.length
  const bytes = new Uint8Array(length)
  for (let i = 0; i < length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

const ensureSchema = (db) => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS art_types (
      name TEXT PRIMARY KEY
    );
    CREATE TABLE IF NOT EXISTS art_years (
      type_name TEXT NOT NULL,
      year INTEGER NOT NULL,
      PRIMARY KEY (type_name, year)
    );
  `)
}

const persist = (db) => {
  const data = db.export()
  const b64 = base64FromBuffer(data)
  localStorage.setItem(STORAGE_KEY, b64)
}

const loadDb = async () => {
  if (dbInstance) return dbInstance
  const SQL = await initSqlJs({
    locateFile: (file) => `https://sql.js.org/dist/${file}`,
  })
  const saved = localStorage.getItem(STORAGE_KEY)
  const db = saved
    ? new SQL.Database(bufferFromBase64(saved))
    : new SQL.Database()
  ensureSchema(db)
  dbInstance = { db, SQL }
  return dbInstance
}

const seedIfEmpty = async (seed) => {
  const { db } = await loadDb()
  const count = db.exec('SELECT COUNT(*) as total FROM art_types')
  const total = count?.[0]?.values?.[0]?.[0] ?? 0
  if (total > 0) return
  seed.forEach(({ type, years }) => {
    db.run('INSERT INTO art_types (name) VALUES (?)', [type])
    years.forEach((year) => {
      db.run('INSERT INTO art_years (type_name, year) VALUES (?, ?)', [type, year])
    })
  })
  persist(db)
}

const readTypesWithYears = async () => {
  const { db } = await loadDb()
  const typeRows = db.exec('SELECT name FROM art_types ORDER BY name ASC')
  const types = typeRows?.[0]?.values?.map(([name]) => name) ?? []
  const yearsByType = {}
  types.forEach((type) => {
    const yearsResult = db.exec(
      'SELECT year FROM art_years WHERE type_name = ? ORDER BY year DESC',
      [type],
    )
    yearsByType[type] = yearsResult?.[0]?.values?.map(([year]) => year) ?? []
  })
  return yearsByType
}

const addType = async (type) => {
  const { db } = await loadDb()
  db.run('INSERT INTO art_types (name) VALUES (?)', [type])
  persist(db)
}

const renameType = async (oldName, newName) => {
  const { db } = await loadDb()
  db.run('UPDATE art_types SET name = ? WHERE name = ?', [newName, oldName])
  db.run('UPDATE art_years SET type_name = ? WHERE type_name = ?', [newName, oldName])
  persist(db)
}

const deleteType = async (type) => {
  const { db } = await loadDb()
  db.run('DELETE FROM art_years WHERE type_name = ?', [type])
  db.run('DELETE FROM art_types WHERE name = ?', [type])
  persist(db)
}

const addYear = async (type, year) => {
  const { db } = await loadDb()
  db.run('INSERT INTO art_years (type_name, year) VALUES (?, ?)', [type, year])
  persist(db)
}

const deleteYear = async (type, year) => {
  const { db } = await loadDb()
  db.run('DELETE FROM art_years WHERE type_name = ? AND year = ?', [type, year])
  persist(db)
}

export {
  addType,
  addYear,
  deleteType,
  deleteYear,
  loadDb,
  readTypesWithYears,
  renameType,
  seedIfEmpty,
}

