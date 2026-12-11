import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AppContext } from './AppContext'
import { supabase } from '../lib/supabase'
import { flushEvents } from '../lib/analytics'
import { readLocal, writeLocal } from '../lib/storage'

export function AppProvider({ children }) {
  const { pathname } = useLocation()
  const calculatorRoute = pathname.replace(/\/+$/, '') === '/calculadora'
  const publicRoute = !pathname.startsWith('/admin') && !calculatorRoute
  const [modules, setModules] = useState([])
  const [fetching, setFetching] = useState(false)
  const [loadedPath, setLoadedPath] = useState('')
  const [error, setError] = useState('')
  const [refreshError, setRefreshError] = useState('')
  const [progress, setProgress] = useState(() => readLocal('fiscaliza_progreso', {}))
  const [storageError, setStorageError] = useState(false)
  const request = useRef(0)
  const readyPath = useRef('')

  const load = useCallback(async (options = {}) => {
    if (calculatorRoute) return false
    const background = options.background && readyPath.current === pathname
    const current = ++request.current
    if (!background) { setFetching(true); setError('') }
    try {
      if (!supabase) throw new Error('Falta configurar la conexión a Supabase.')
      const { data, error: err } = await supabase.from('modulos').select('*, preguntas(*)')
        .in('estado', ['publicado', 'revision_pendiente']).order('orden').order('slug')
      if (err) throw err
      if (current !== request.current) return false
      setModules(data || [])
      readyPath.current = pathname
      setError(''); setRefreshError('')
      return true
    } catch {
      if (current !== request.current) return false
      const message = 'No pudimos cargar los temas. Revise su conexión e intente de nuevo.'
      if (background) setRefreshError('No se pudo actualizar el contenido. Se conserva la versión cargada.')
      else setError(message)
      return false
    } finally {
      if (current === request.current) { setLoadedPath(pathname); setFetching(false) }
    }
  }, [pathname, calculatorRoute])

  useEffect(() => {
    if (publicRoute) void load()
    return () => { request.current += 1 }
  }, [load, publicRoute])

  useEffect(() => {
    if (calculatorRoute) return
    const sync = () => {
      void flushEvents().catch(() => {})
      if (publicRoute && document.visibilityState === 'visible') void load({ background: true })
    }
    const visible = () => { if (document.visibilityState === 'visible') sync() }
    window.addEventListener('focus', sync)
    window.addEventListener('online', sync)
    document.addEventListener('visibilitychange', visible)
    void flushEvents().catch(() => {})
    return () => {
      window.removeEventListener('focus', sync)
      window.removeEventListener('online', sync)
      document.removeEventListener('visibilitychange', visible)
    }
  }, [load, publicRoute, calculatorRoute])

  function complete(id, correct, details = {}) {
    const next = { ...progress, [id]: { ...details, correct, completedAt: new Date().toISOString() } }
    if (!writeLocal('fiscaliza_progreso', next)) setStorageError(true)
    setProgress(next)
  }

  const loading = publicRoute && (fetching || loadedPath !== pathname)
  return <AppContext.Provider value={{ modules, loading, error, refreshError, reload: load, progress, complete, storageError }}>{children}</AppContext.Provider>
}
