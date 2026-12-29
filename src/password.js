// Phase 1: local password logic. Phase 2 will move analysis and generation to the API.
const STRENGTH_LABELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong']

const COMMON_PASSWORDS = new Set([
  'password', 'password1', 'password123', 'passw0rd', '123456', '12345678',
  '123456789', '1234567890', 'qwerty', 'qwerty123', 'qwertyuiop', 'abc123',
  'letmein', 'welcome', 'admin', 'iloveyou', 'monkey', 'dragon', 'football',
  'master', 'sunshine', 'princess', 'login', '111111', '000000', '654321',
  '666666', '121212', '1q2w3e4r',
])

export function analyzePassword(password) {
  if (!password) return null

  const checks = {
    length: password.length >= 12,
    lower: /[a-z]/.test(password),
    upper: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  }

  const classes = [checks.lower, checks.upper, checks.number, checks.symbol].filter(Boolean).length

  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (classes >= 3) score += 1
  if (classes === 4 && password.length >= 12) score += 1

  // Basic penalties so obviously weak passwords do not look strong.
  const normalized = password.toLowerCase()
  const lettersAndDigits = normalized.replace(/[^a-z0-9]/g, '')
  if (COMMON_PASSWORDS.has(normalized) || COMMON_PASSWORDS.has(lettersAndDigits)) {
    score = Math.min(score, 1)
  }
  if (/^(.)\1+$/.test(password)) score = 0
  if (/^[0-9]+$/.test(password)) score = Math.min(score, 1)

  score = Math.max(0, Math.min(4, score))

  return {
    score,
    label: STRENGTH_LABELS[score],
    checks,
    classes,
  }
}

const LOWER = 'abcdefghijklmnopqrstuvwxyz'
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const NUMBERS = '0123456789'
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?'
const ALL_CHARS = LOWER + UPPER + NUMBERS + SYMBOLS

// Pick a random index without modulo bias.
function randomIndex(max) {
  const limit = Math.floor(0x100000000 / max) * max
  const buffer = new Uint32Array(1)
  let value
  do {
    crypto.getRandomValues(buffer)
    value = buffer[0]
  } while (value >= limit)
  return value % max
}

function pick(chars) {
  return chars[randomIndex(chars.length)]
}

export function generatePassword(length) {
  const size = Math.max(8, Math.min(64, Number(length) || 16))

  // Start with one character from each class, then fill and shuffle.
  const chars = [pick(LOWER), pick(UPPER), pick(NUMBERS), pick(SYMBOLS)]
  while (chars.length < size) chars.push(pick(ALL_CHARS))

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }

  return chars.join('')
}
