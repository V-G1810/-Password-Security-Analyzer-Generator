import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { analyzePassword, generatePassword } from '../shared/password.js'
import { isSupabaseConfigured, getUserFromToken, createUserClient } from './supabase.js'

const app = express()
const PORT = Number(process.env.PORT) || 3001
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

app.disable('x-powered-by')
app.use(cors({ origin: CLIENT_ORIGIN }))
app.use(express.json({ limit: '16kb' }))

function getBearerToken(req) {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Bearer ')) return null
  return header.slice(7).trim() || null
}

function validatePreferences(body) {
  const length = Number(body.length)

  if (!Number.isInteger(length) || length < 8 || length > 64) {
    return { error: 'length must be an integer between 8 and 64' }
  }

  const preferences = {
    length,
    include_lowercase: body.includeLowercase !== false,
    include_uppercase: body.includeUppercase !== false,
    include_numbers: body.includeNumbers !== false,
    include_symbols: body.includeSymbols !== false,
  }

  if (!preferences.include_lowercase && !preferences.include_uppercase && !preferences.include_numbers && !preferences.include_symbols) {
    return { error: 'select at least one character type' }
  }

  return { preferences }
}

function toPreferenceResponse(row) {
  if (!row) return null

  return {
    length: row.length,
    includeLowercase: row.include_lowercase,
    includeUppercase: row.include_uppercase,
    includeNumbers: row.include_numbers,
    includeSymbols: row.include_symbols,
    updatedAt: row.updated_at,
  }
}

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'password-utility-api',
    supabaseConfigured: isSupabaseConfigured,
  })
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

// Phase 3: saved generator preferences. Never accepts or stores a password.
app.get('/api/preferences', async (req, res) => {
  const token = getBearerToken(req)
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' })
  }

  const { user, error } = await getUserFromToken(token)
  if (error) {
    return res.status(401).json({ error })
  }

  const db = createUserClient(token)
  const { data, error: dbError } = await db
    .from('security_preferences')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle()

  if (dbError) {
    console.error('Preferences read error:', dbError.message)
    return res.status(500).json({ error: 'Could not load preferences.' })
  }

  return res.json({ preferences: toPreferenceResponse(data) })
})

app.put('/api/preferences', async (req, res) => {
  const token = getBearerToken(req)
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' })
  }

  const { user, error } = await getUserFromToken(token)
  if (error) {
    return res.status(401).json({ error })
  }

  const { preferences, error: validationError } = validatePreferences(req.body ?? {})
  if (validationError) {
    return res.status(400).json({ error: validationError })
  }

  const db = createUserClient(token)
  const { data, error: dbError } = await db
    .from('security_preferences')
    .upsert({ user_id: user.id, ...preferences }, { onConflict: 'user_id' })
    .select('*')
    .single()

  if (dbError) {
    console.error('Preferences save error:', dbError.message)
    return res.status(500).json({ error: 'Could not save preferences.' })
  }

  return res.json({ preferences: toPreferenceResponse(data) })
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
