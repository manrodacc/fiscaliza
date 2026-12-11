// Entorno de prueba aislado: nunca se conecta a la base real.
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
const raw = JSON.parse(await readFile(new URL('../supabase/contenido_inicial.json', import.meta.url), 'utf8'))
const modules = raw.map(m => {
  const id = randomUUID()
  return { ...m, id, estado: 'revision_pendiente', responsable: 'Equipo de prueba', fecha_revision: '2026-12-09', preguntas: m.preguntas.map(q => ({ ...q, id: randomUUID(), modulo_id: id, orden: 1, formato: 'opcion' })) }
})
const sessions = new Set()
const events = []
const surveys = []
const requests = []
const adminId = randomUUID()
const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS')
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return }
  const url = new URL(req.url, 'http://127.0.0.1:54329')
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : null
  function json(value, code = 200) { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(value)) }
  const endpoint = url.pathname.split('/').pop()
  if (url.pathname === '/__qa') return json({ modules, events, surveys, sessions: sessions.size, requests })
  requests.push({ method: req.method, path: url.pathname })
  let tokenUser
  try { tokenUser = JSON.parse(Buffer.from((req.headers.authorization || '').split('.')[1], 'base64url')).sub } catch { /* visitante */ }
  const isAdmin = tokenUser === adminId && (req.headers.authorization || '').endsWith('firma-local')
  if (['modulos', 'preguntas'].includes(endpoint) && req.method !== 'GET' && !isAdmin) return json({ code: '42501', message: 'sin permiso' }, 403)
  if (endpoint === 'token') {
    if (body.password !== 'prueba-local') return json({ error: 'invalid_grant', error_description: 'Credenciales de prueba inválidas' }, 400)
    const userId = body.email === 'sinpermiso@example.test' ? '00000000-0000-4000-8000-000000000000' : adminId
    const token = ['eyJhbGciOiJIUzI1NiJ9', Buffer.from(JSON.stringify({ sub: userId, exp: Math.floor(Date.now()/1000) + 3600, role: 'authenticated' })).toString('base64url'), 'firma-local'].join('.')
    return json({ access_token: token, refresh_token: 'refresh-local', expires_in: 3600, token_type: 'bearer', user: { id: userId, email: body.email, aud: 'authenticated', role: 'authenticated' } })
  }
  if (endpoint === 'logout') { res.writeHead(204); return res.end() }
  if (endpoint === 'admins') return json(isAdmin ? { user_id: adminId } : null)
  if (endpoint === 'modulos') {
    const id = url.searchParams.get('id')?.replace('eq.', '')
    let row = modules.find(m => m.id === id)
    if (req.method === 'POST') { row = { ...body, id: randomUUID(), preguntas: [] }; modules.push(row) }
    if (req.method === 'PATCH') { if (!row) return json({ code: 'PGRST116' }, 406); Object.assign(row, body) }
    const object = req.headers.accept?.includes('object')
    let rows = id || req.method === 'POST' ? (row ? [row] : []) : modules
    if (!isAdmin) rows = rows.filter(m => ['publicado', 'revision_pendiente'].includes(m.estado))
    const states = url.searchParams.get('estado')
    if (states) rows = rows.filter(m => states.includes(m.estado))
    rows = [...rows].sort((a, b) => a.orden - b.orden || a.slug.localeCompare(b.slug))
    if (object && !rows.length) return json({ code: 'PGRST116' }, 406)
    return json(object ? rows[0] : rows)
  }
  if (endpoint === 'preguntas') {
    if (req.method === 'POST') {
      for (const q of body) {
        const m = modules.find(m => m.id === q.modulo_id)
        if (!m) return json({ code: '23503' }, 409)
        const index = m.preguntas.findIndex(item => item.id === q.id)
        if (index < 0) m.preguntas.push(q); else m.preguntas[index] = q
      }
      return json(req.headers.prefer?.includes('return=representation') ? body : null, 201)
    }
    if (req.method === 'DELETE') { const ids = url.searchParams.get('id'); for (const m of modules) if (url.searchParams.get('modulo_id') === `eq.${m.id}`) m.preguntas = m.preguntas.filter(q => !ids?.includes(q.id)) }
    return json(null, 201)
  }
  if (endpoint === 'sesiones') {
    if (sessions.has(body.id)) return json({ code: '23505', message: 'duplicate key' }, 409)
    sessions.add(body.id); return json(null, 201)
  }
  if (endpoint === 'eventos') {
    if (req.method === 'GET') return json(events)
    if (!sessions.has(body.sesion_id)) return json({ code: '23503' }, 409)
    events.push({ ...body, id: events.length + 1 }); return json(null, 201)
  }
  if (endpoint === 'encuesta_usabilidad') { surveys.push(body); return json(null, 201) }
  if (endpoint.startsWith('v_') && !isAdmin) return json([])
  if (endpoint === 'v_indicadores') return json(Array.from({ length: 6 }, (_, i) => ({ orden: i + 1, indicador: ['Mejora de comprensión', 'Finalización', 'Comprensión', 'Consulta de fuente', 'Intención de acción', 'Usabilidad'][i], valor: null, meta: [20, 70, 75, 60, 60, 4][i], unidad: i === 5 ? 'puntos' : '%' })))
  if (endpoint.startsWith('v_')) return json([])
  json({ message: 'Ruta de prueba no disponible' }, 404)
})
server.listen(54329, '127.0.0.1', () => console.log('API aislada de prueba: http://127.0.0.1:54329'))
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5174', '--strictPort', '--bypass-lock'], { stdio: 'inherit', env: { ...process.env, VITE_SUPABASE_URL: 'http://127.0.0.1:54329', VITE_SUPABASE_ANON_KEY: 'clave-publica-de-prueba' } })
vite.on('exit', code => { server.close(); process.exitCode = code || 0 })
function stop() { vite.kill(); server.close(); process.exit() }
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
