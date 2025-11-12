const API = 'http://127.0.0.1:4000' // change port if your backend uses a different one

export const setToken = (t) => localStorage.setItem('token', t)
export const getToken = () => localStorage.getItem('token')
export const clearToken = () => localStorage.removeItem('token')

const authHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getToken() || ''}`
})

export async function login(email, password) {
  const res = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  if (!res.ok) {
    const txt = await res.text().catch(()=> '')
    throw new Error(`Login failed (${res.status}): ${txt}`)
  }
  return res.json()
}

export async function listTx() {
  const res = await fetch(`${API}/api/tx`, { headers: authHeaders() })
  if (res.status === 401) {
    clearToken()
    throw new Error('Session expired (401). Please log in again.')
  }
  if (!res.ok) {
    const txt = await res.text().catch(()=> '')
    throw new Error(`Fetch tx failed (${res.status}): ${txt}`)
  }
  return res.json()
}

export async function createTx(tx) {
  const res = await fetch(`${API}/api/tx`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(tx)
  })
  if (res.status === 401) {
    clearToken()
    throw new Error('Session expired (401). Please log in again.')
  }
  if (!res.ok) {
    const txt = await res.text().catch(()=> '')
    throw new Error(`Create tx failed (${res.status}): ${txt}`)
  }
  return res.json()
}
