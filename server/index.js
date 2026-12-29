import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { analyzePassword, generatePassword } from '../shared/password.js'

const app = express()
const PORT = Number(process.env.PORT) || 3001
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

app.disable('x-powered-by')
app.use(cors({ origin: CLIENT_ORIGIN }))
app.use(express.json({ limit: '16kb' }))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'password-utility-api' })
})

app.post('/api/analyze', (req, res) => {
  const { password } = req.body ?? {}

  if (typeof password !== 'string') {
    return res.status(400).json({ error: 'password must be a string' })
  }
  if (password.length > 1024) {
    return res.status(400).json({ error: 'password is too long' })
  }

  return res.json({ result: analyzePassword(password) })
})

app.post('/api/generate', (req, res) => {
  const body = req.body ?? {}
  const length = Number(body.length)

  if (!Number.isInteger(length) || length < 8 || length > 64) {
    return res.status(400).json({ error: 'length must be an integer between 8 and 64' })
  }

  const options = {
    length,
    includeLowercase: body.includeLowercase !== false,
    includeUppercase: body.includeUppercase !== false,
    includeNumbers: body.includeNumbers !== false,
    includeSymbols: body.includeSymbols !== false,
  }

  if (!options.includeLowercase && !options.includeUppercase && !options.includeNumbers && !options.includeSymbols) {
    return res.status(400).json({ error: 'select at least one character type' })
  }

  const password = generatePassword(options)
  return res.json({ password, length: password.length, options })
})

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' })
})

app.use((err, req, res, next) => {
  console.error('API error:', err.message)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`Password Utility API running on http://localhost:${PORT}`)
})
