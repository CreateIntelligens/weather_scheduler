import React from 'react'
import ReactDOM from 'react-dom/client'
import WeatherDashboard from './WeatherDashboard.jsx'
import './index.css'

// 寫入類 /api 請求以 ADMIN_TOKEN 換取 1 小時有效的 session；瀏覽器只保存 session，過期或 401 時重新詢問
const SESSION_KEY = 'weatherAdminSession'
const nativeFetch = window.fetch.bind(window)
try { localStorage.removeItem('weatherAdminToken') } catch {}
const getSession = () => {
  try {
    const v = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    return v && v.exp * 1000 > Date.now() ? v.session : ''
  } catch { return '' }
}
const login = async () => {
  const token = (window.prompt('請輸入管理員 Token（登入後 1 小時內有效）') || '').trim()
  if (!token) return ''
  const res = await nativeFetch('/api/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token })
  })
  if (!res.ok) { window.alert('Token 錯誤，請確認後再試一次'); return '' }
  const d = await res.json()
  try { localStorage.setItem(SESSION_KEY, JSON.stringify({ session: d.session, exp: d.expires_at })) } catch {}
  return d.session
}
window.fetch = async (input, init = {}) => {
  const url = typeof input === 'string' ? input : input.url
  const method = (init.method || 'GET').toUpperCase()
  const path = new URL(url, location.href).pathname
  if (method === 'GET' || !path.startsWith('/api/') || path === '/api/auth/login') return nativeFetch(input, init)
  const send = (session) => {
    const headers = new Headers(init.headers || {})
    if (session) headers.set('X-Session', session)
    return nativeFetch(input, { ...init, headers })
  }
  let res = await send(getSession())
  if (res.status === 401) {
    const session = await login()
    if (session) res = await send(session)
  }
  return res
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <WeatherDashboard />
  </React.StrictMode>,
)
