const API_BASE = import.meta.env.VITE_API_URL || ''

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`)
    error.status = response.status
    throw error
  }

  return data
}

export function analyzePasswordApi(password, signal) {
  return request('/api/analyze', {
    method: 'POST',
    body: JSON.stringify({ password }),
    signal,
  })
}

export function generatePasswordApi(options) {
  return request('/api/generate', {
    method: 'POST',
    body: JSON.stringify(options),
  })
}

export function getPreferences(token) {
  return request('/api/preferences', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export function savePreferences(token, preferences) {
  return request('/api/preferences', {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(preferences),
  })
}
