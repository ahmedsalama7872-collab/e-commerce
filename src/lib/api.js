export async function api(path, options = {}) {
  const response = await fetch(path.startsWith('/api') ? path : `/api${path}`, {
    ...options,
    credentials: 'same-origin',
    headers: { ...(options.body ? { 'content-type': 'application/json' } : {}), ...options.headers },
  })
  const result = response.status === 204 ? {} : await response.json()
  if (!response.ok) throw new Error(result.error || `Request failed (${response.status}).`)
  return result
}

export const apiJson = (path, body, method = 'POST') => api(path, { method, body: JSON.stringify(body) })
