import { useTheme } from '../context/ThemeContext'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === 'dark'
  return <button className="theme-toggle" type="button" onClick={toggleTheme}
    aria-label={`Cambiar a tema ${dark ? 'claro' : 'oscuro'}`}
    title={`Tema actual: ${dark ? 'oscuro' : 'claro'}`}>
    <span className="theme-toggle-icon" aria-hidden="true"><svg key={theme} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></> : <path d="M20.7 13A9 9 0 0 1 11 3.3 9 9 0 1 0 20.7 13Z" />}
    </svg></span><span>{dark ? 'Claro' : 'Oscuro'}</span>
  </button>
}
