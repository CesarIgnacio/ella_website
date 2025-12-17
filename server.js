import express from 'express'
import cors from 'cors'
import multer from 'multer'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.use(cors())
app.use(express.json())

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const category = req.body.category || 'uncategorized'
    const year = req.body.year || 'unknown'
    const dest = path.join(__dirname, 'public', 'img', category, year)
    fs.mkdirSync(dest, { recursive: true })
    cb(null, dest)
  },
  filename(req, file, cb) {
    cb(null, file.originalname)
  },
})

const upload = multer({ storage })

app.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Missing file' })
    return
  }
  const category = req.body.category || 'uncategorized'
  const year = req.body.year || 'unknown'
  const publicPath = `/img/${category}/${year}/${req.file.filename}`
  res.json({ path: publicPath, filename: req.file.filename })
})

app.post('/delete', (req, res) => {
  const targetPath = req.body?.path
  if (!targetPath) {
    res.status(400).json({ error: 'Missing path' })
    return
  }
  const resolved = path.join(__dirname, 'public', targetPath.replace(/^\/+/, ''))
  try {
    if (fs.existsSync(resolved)) {
      fs.unlinkSync(resolved)
    }
    res.json({ ok: true })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.use('/img', express.static(path.join(__dirname, 'public', 'img')))

const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
  console.log(`Upload server listening on http://localhost:${PORT}`)
})

