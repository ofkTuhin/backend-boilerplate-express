import path from 'path'
import fs from 'fs'
import multer from 'multer'

const uploadDir = path.join(__dirname, '../../public/temp')

// ✅ make sure folder exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname)
    const baseName = path.basename(file.originalname, ext)
    cb(null, `${baseName}-${Date.now()}${ext}`)
  },
})

export const upload = multer({ storage })
