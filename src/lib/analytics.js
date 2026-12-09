import { supabase } from './supabase'
import { readLocal, writeLocal } from './storage'
let sessionId
let sessionPromise
let flushing
const QUEUE = 'fiscaliza_eventos_pendientes'
export async function ensureSession() {
  if (!supabase) throw new Error('No se ha configurado la conexión.')
  if (!sessionId) {
    try { sessionId = localStorage.getItem('fiscaliza_sesion_id') } catch { /* sesión en memoria */ }
    if (!sessionId) {
      sessionId = crypto.randomUUID()
      try { localStorage.setItem('fiscaliza_sesion_id', sessionId) } catch { /* sesión en memoria */ }
    }
  }
  if (!sessionPromise) {
    sessionPromise = supabase.from('sesiones').insert({ id: sessionId }).then(({ error }) => {
      if (error && error.code !== '23505') { sessionPromise = null; throw error }
      return sessionId
    })
  }
  return sessionPromise
}
export async function flushEvents() {
  if (flushing) return flushing
  flushing = (async () => {
    const id = await ensureSession()
    let queue = readLocal(QUEUE, [])
    while (queue.length) {
      const item = queue[0]
      const { error } = await supabase.from('eventos').insert({ ...item.payload, sesion_id: id })
      if (error) throw error
      queue = readLocal(QUEUE, []).filter(event => event.key !== item.key)
      writeLocal(QUEUE, queue)
    }
  })().finally(() => { flushing = null })
  return flushing
}
export function trackEvent(payload) {
  const queue = readLocal(QUEUE, [])
  queue.push({ key: crypto.randomUUID(), payload: { ...payload, created_at: new Date().toISOString() } })
  writeLocal(QUEUE, queue.slice(-300))
  return flushEvents().catch(() => false)
}
