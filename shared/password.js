export const STRENGTH_LABELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong']

export const DEFAULT_GENERATOR_OPTIONS = {
  length: 16,
  includeLowercase: true,
  includeUppercase: true,
  includeNumbers: true,
  includeSymbols: true,
}

const COMMON_PASSWORDS = new Set([
  'password', 'password1', 'password123', 'passw0rd', '123456', '12345678',
  '123456789', '1234567890', 'qwerty', 'qwerty123', 'qwertyuiop', 'abc123',
  'letmein', 'welcome', 'admin', 'iloveyou', 'monkey', 'dragon', 'football',
  'master', 'sunshine', 'princess', 'login', '111111', '000000', '654321',
  '666666', '121212', '1q2w3e4r',
])

const COMMON_WORDS = [
  'password', 'qwerty', 'admin', 'welcome', 'letmein', 'iloveyou', 'monkey',
  'dragon', 'football', 'master', 'sunshine', 'princess', 'login',
]

const SEQUENCES = ['abcdefghijklmnopqrstuvwxyz', '0123456789', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm']

function hasSequentialRun(value) {
  const lower = value.toLowerCase()
  for (const sequence of SEQUENCES) {
    for (let i = 0; i <= sequence.length - 4; i += 1) {
      const run = sequence.slice(i, i + 4)
      const reversed = [...run].reverse().join('')
      if (lower.includes(run) || lower.includes(reversed)) return true
    }
  }
  return false
}

function isCommonPassword(value) {
  const normalized = value.toLowerCase()
  const lettersAndDigits = normalized.replace(/[^a-z0-9]/g, '')
  if (COMMON_PASSWORDS.has(normalized) || COMMON_PASSWORDS.has(lettersAndDigits)) return true
  return COMMON_WORDS.some((word) => normalized.includes(word))
}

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

  const weaknesses = []
  const recommendations = []

  if (password.length < 8) weaknesses.push('Too short (under 8 characters).')
  else if (password.length < 12) weaknesses.push('Short (under 12 characters).')
  if (!checks.lower) weaknesses.push('Missing lowercase letters.')
  if (!checks.upper) weaknesses.push('Missing uppercase letters.')
  if (!checks.number) weaknesses.push('Missing numbers.')
  if (!checks.symbol) weaknesses.push('Missing symbols.')

  const common = isCommonPassword(password)
  if (common) weaknesses.push('Contains a common password or common word.')

  const repeated = /(.)\1{2,}/.test(password)
  if (repeated) weaknesses.push("Contains repeated characters (for example 'aaa').")

  const sequential = hasSequentialRun(password)
  if (sequential) weaknesses.push("Contains a predictable sequence (for example '1234' or 'abcd').")

  const onlyDigits = /^[0-9]+$/.test(password)
  if (onlyDigits) weaknesses.push('Uses numbers only.')

  const allSame = /^(.)\1+$/.test(password)
  if (allSame) weaknesses.push('Uses only one repeated character.')

  if (common) score = Math.min(score, 1)
  if (repeated) score = Math.min(score, 1)
  if (sequential) score = Math.min(score, 2)
  if (onlyDigits) score = Math.min(score, 1)
  if (allSame) score = 0
  score = Math.max(0, Math.min(4, score))

  if (password.length < 12) recommendations.push('Use at least 12 characters.')
  if (!checks.lower || !checks.upper || !checks.number || !checks.symbol) {
    recommendations.push('Mix uppercase letters, lowercase letters, numbers, and symbols.')
  }
  if (common) recommendations.push("Avoid common words like 'password', 'admin', or 'qwerty'.")
  if (repeated) recommendations.push('Avoid repeating the same character many times.')
  if (sequential) recommendations.push("Avoid sequences like '1234', 'abcd', or 'qwerty'.")
  if (onlyDigits) recommendations.push('Do not use numbers only.')
  recommendations.push('Use a unique password for every account.')
  recommendations.push('Consider using a password manager.')

  return {
    score,
    label: STRENGTH_LABELS[score],
    checks,
    classes,
    weaknesses,
    recommendations,
  }
}

const CHARSETS = {
  includeLowercase: 'abcdefghijklmnopqrstuvwxyz',
  includeUppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  includeNumbers: '0123456789',
  includeSymbols: '!@#$%^&*()-_=+[]{};:,.?',
}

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

export function normalizeGeneratorOptions(input = {}) {
  const source = typeof input === 'number' ? { length: input } : input
  const length = Math.max(8, Math.min(64, Number(source.length) || 16))
  const options = {
    length,
    includeLowercase: source.includeLowercase !== false,
    includeUppercase: source.includeUppercase !== false,
    includeNumbers: source.includeNumbers !== false,
    includeSymbols: source.includeSymbols !== false,
  }

  if (!options.includeLowercase && !options.includeUppercase && !options.includeNumbers && !options.includeSymbols) {
    return { ...DEFAULT_GENERATOR_OPTIONS, length }
  }

  return options
}

export function generatePassword(input = {}) {
  const options = normalizeGeneratorOptions(input)
  const selectedSets = Object.entries(CHARSETS)
    .filter(([key]) => options[key])
    .map(([, chars]) => chars)
  const allChars = selectedSets.join('')

  // Start with one character from each selected class, then fill and shuffle.
  const chars = selectedSets.map((set) => pick(set))
  while (chars.length < options.length) chars.push(pick(allChars))

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }

  return chars.join('')
}
