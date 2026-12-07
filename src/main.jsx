import React from 'react'
import ReactDOM from 'react-dom/client'
import WeatherDashboard from './WeatherDashboard.jsx'
import './index.css'

// 寫入類 /api 請求需帶 X-Admin-Token；token 存在本機瀏覽器，401 時重新詢問
const TOKEN_KEY = 'weatherAdminToken'
const nativeFetch = window.fetch.bind(window)
const getToken = () => { try { return localStorage.getItem(TOKEN_KEY) || '' } catch { return '' } }
window.fetch = async (input, init = {}) => {
  const url = typeof input === 'string' ? input : input.url
  const method = (init.method || 'GET').toUpperCase()
  if (method === 'GET' || !new URL(url, location.href).pathname.startsWith('/api/')) return nativeFetch(input, init)
  const send = (token) => {
    const headers = new Headers(init.headers || {})
    if (token) headers.set('X-Admin-Token', token)
    return nativeFetch(input, { ...init, headers })
  }
  let res = await send(getToken())
  if (res.status === 401) {
    const token = (window.prompt('請輸入管理員 Token（ADMIN_TOKEN）') || '').trim()
    if (token) {
      try { localStorage.setItem(TOKEN_KEY, token) } catch {}
      res = await send(token)
    }
  }
  return res
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <WeatherDashboard />
  </React.StrictMode>,
)
