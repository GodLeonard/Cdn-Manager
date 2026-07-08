const BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const body = await res.json()
      if (body.detail) detail = typeof body.detail === 'string' ? body.detail : detail
    } catch {
      /* non-JSON error body */
    }
    throw new Error(detail)
  }
  if (res.status === 204) return null
  return res.json()
}

export const api = {
  getHcps: () => request('/hcps'),
  getInteractions: () => request('/interactions'),
  createInteraction: (data) =>
    request('/interactions', { method: 'POST', body: JSON.stringify(data) }),
  updateInteraction: (id, data) =>
    request(`/interactions/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteInteraction: (id) => request(`/interactions/${id}`, { method: 'DELETE' }),
  sendChat: (message, threadId) =>
    request('/chat', {
      method: 'POST',
      body: JSON.stringify({ message, thread_id: threadId }),
    }),
}
