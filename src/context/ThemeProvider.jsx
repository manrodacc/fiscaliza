import { useEffect, useState } from 'react'
import { ThemeContext } from './ThemeContext'

const STORAGE_KEY = 'fiscaliza_tema'

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#151f1e' : '#faf8f3')
  }, [theme])

  useEffect(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)')
    function followSystem(event) {
      try { if (localStorage.getItem(STORAGE_KEY)) return } catch { /* Preferencia solo durante esta visita. */ }
      setTheme(event.matches ? 'dark' : 'light')
    }
    function followOtherTab(event) {
      if (event.key !== STORAGE_KEY) return
      setTheme(event.newValue === 'dark' || event.newValue === 'light' ? event.newValue : preference.matches ? 'dark' : 'light')
    }
    preference.addEventListener('change', followSystem)
    window.addEventListener('storage', followOtherTab)
    return () => {
      preference.removeEventListener('change', followSystem)
      window.removeEventListener('storage', followOtherTab)
    }
  }, [])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem(STORAGE_KEY, next) } catch { /* El selector funciona aunque no haya almacenamiento. */ }
    setTheme(next)
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}
