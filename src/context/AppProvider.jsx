import { useCallback, useEffect, useState } from 'react'
import { AppContext } from './AppContext'
import { supabase } from '../lib/supabase'
import { flushEvents } from '../lib/analytics'
import { readLocal, writeLocal } from '../lib/storage'
export function AppProvider({ children }) {
  const [modules, setModules] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState(() => readLocal('fiscaliza_progreso', {}))
  const [storageError, setStorageError] = useState(false)
  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      if (!supabase) throw new Error('Falta configurar la conexión a Supabase.')
      const { data, error: err } = await supabase.from('modulos').select('*, preguntas(*)')
        .in('estado', ['publicado', 'revision_pendiente']).order('orden')
      if (err) throw err
      setModules(data || [])
    } catch { setError('No pudimos cargar los temas. Revise su conexión e intente de nuevo.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => {
    void load()
    const sync = () => { void flushEvents().catch(() => {}) }
    sync()
    window.addEventListener('online', sync)
    return () => window.removeEventListener('online', sync)
  }, [load])
  function complete(id, correct) {
    const next = { ...progress, [id]: { correct, completedAt: new Date().toISOString() } }
    if (!writeLocal('fiscaliza_progreso', next)) setStorageError(true)
    setProgress(next)
  }
  return <AppContext.Provider value={{ modules, loading, error, reload: load, progress, complete, storageError }}>{children}</AppContext.Provider>
}
