import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useNavigate, useParams, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Brand, Icon, Loading, Notice, PageHeading } from '../components/UI'
import { prepareModule, saveModule } from '../lib/adminContent'
import { useApp } from '../context/AppContext'
import ThemeToggle from '../components/ThemeToggle'
import PilotLinkCard from './PilotLinkCard'

function useAdmin() {
  const [auth, setAuth] = useState({ loading: true, user: null, allowed: false, error: '' })
  useEffect(() => {
    if (!supabase) return
    let active = true
    let generation = 0
    async function verify(session) {
      const current = ++generation
      if (!session) { if (active) setAuth({ loading: false, user: null, allowed: false, error: '' }); return }
      const { data, error } = await supabase.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle()
      if (!active || current !== generation) return
      if (error) {
        setAuth({ loading: false, user: null, allowed: false, error: 'No se pudo verificar su acceso. Revise su conexión y vuelva a ingresar.' })
      } else if (!data) {
        await supabase.auth.signOut()
        if (active) setAuth({ loading: false, user: null, allowed: false, error: 'Sin permiso. Solo el equipo administrador puede ingresar.' })
      } else setAuth({ loading: false, user: session.user, allowed: true, error: '' })
    }
    void supabase.auth.getSession().then(({ data }) => verify(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, session) => { queueMicrotask(() => { if (active) void verify(session) }) })
    return () => { active = false; data.subscription.unsubscribe() }
  }, [])
  return auth
}

function Login({ auth }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (auth.allowed) return <Navigate to="/admin" replace />
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (err) throw err
    } catch { setError('No se pudo iniciar sesión. Revise sus credenciales y su conexión.') }
    finally { setBusy(false) }
  }
  return <div className="login-page"><span className="login-icon"><Icon name="lock" size={36} /></span><PageHeading eyebrow="Equipo Fiscaliza" title="Administración">Ingrese con su cuenta autorizada.</PageHeading><form className="card stack" onSubmit={submit}><label className="field">Correo electrónico<input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></label><label className="field">Contraseña<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>{(error || auth.error) && <p className="form-error" role="alert">{error || auth.error}</p>}<button className="btn primary" disabled={busy}>{busy ? 'Comprobando acceso…' : 'Ingresar'}</button></form><Link className="back-link" to="/">Volver a la web pública</Link></div>
}

function ModuleList() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    setLoading(true); setError('')
    const { data, error: err } = await supabase.from('modulos').select('*').order('orden')
    if (err) setError('No pudimos cargar los módulos.')
    else setRows(data || [])
    setLoading(false)
  }, [])
  useEffect(() => { void load() }, [load])
  return <div className="stack"><PageHeading eyebrow="Gestión de contenido" title="Módulos de aprendizaje">Edite el contenido y revise las fuentes antes de publicar.</PageHeading><PilotLinkCard /><Link className="btn primary" to="/admin/modulos/nuevo" state={{ nextOrder: Math.max(0, ...rows.map(row => Number(row.orden) || 0)) + 1 }}>Crear módulo</Link>
    {loading ? <Loading /> : error ? <Notice>{error}<button className="btn secondary" onClick={load}>Reintentar</button></Notice> : rows.length ? <div className="module-list">{rows.map(module => <Link className="admin-module-row" key={module.id} to={`/admin/modulos/${module.id}`}><span className="module-icon" aria-hidden="true">{module.icono || '📘'}</span><div><h2>{module.titulo}</h2><p>Orden {module.orden} · {labels[module.estado]}</p><span className="secondary-text">{module.responsable || 'Responsable por asignar'}</span></div><span className="edit-label">Editar</span></Link>)}</div> : <Notice>Aún no hay módulos. Cree el primero.</Notice>}</div>
}

const labels = { borrador: 'Borrador', publicado: 'Publicado', revision_pendiente: 'En revisión', suspendido: 'Suspendido' }
const blankModule = { slug: '', orden: 7, titulo: '', descripcion: '', icono: '📘', estado: 'borrador', responsable: '', fecha_revision: '', fuente_nombre: '', fuente_url: '', aviso_normativo: 'La normativa puede cambiar. Verifique en la fuente oficial.', que_significa: '', que_hago: '', ejemplo: '', que_verificar: '', ideas_clave: ['', '', ''], caso_puesto: '' }
const moduleKeys = Object.keys(blankModule)
const newQuestion = (questions) => ({ id: crypto.randomUUID(), tipo: 'salida', formato: 'opcion', enunciado: '', opciones: ['', '', ''], respuesta_correcta: '', explicacion: '', orden: Math.max(0, ...questions.filter(q => q.tipo === 'salida').map(q => Number(q.orden) || 0)) + 1 })

function Editor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { reload } = useApp()
  const [form, setForm] = useState(() => ({ ...blankModule, orden: location.state?.nextOrder || blankModule.orden }))
  const [questions, setQuestions] = useState([])
  const [deleted, setDeleted] = useState([])
  const [loading, setLoading] = useState(id !== 'nuevo')
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState(location.state?.savedMessage || '')
  const [busy, setBusy] = useState(false)
  const [deleteCandidate, setDeleteCandidate] = useState(null)
  const [savedPreview, setSavedPreview] = useState(null)
  const savedId = useRef(id === 'nuevo' ? null : id)
  const load = useCallback(async () => {
    if (id === 'nuevo') return
    setLoading(true); setLoadError('')
    try {
      const { data, error: err } = await supabase.from('modulos').select('*, preguntas(*)').eq('id', id).single()
      if (err) throw err
      setForm(Object.fromEntries(moduleKeys.map(key => [key, key === 'ideas_clave' ? [0, 1, 2].map(i => data.ideas_clave?.[i] || '') : data[key] ?? blankModule[key]])))
      setQuestions((data.preguntas || []).sort((a, b) => a.orden - b.orden || a.id.localeCompare(b.id)))
      setSavedPreview({ slug: data.slug, state: data.estado })
    } catch { setLoadError('No pudimos abrir este módulo. Revise su conexión o vuelva a la lista.') }
    finally { setLoading(false) }
  }, [id])
  useEffect(() => { void load() }, [load])
  function update(key, value) { setForm(previous => ({ ...previous, [key]: value })); setMessage('') }
  function updateQuestion(index, key, value) {
    setQuestions(previous => previous.map((q, i) => {
      if (i !== index) return q
      if (key === 'tipo') return { ...q, tipo: value, orden: Math.max(0, ...previous.filter((other, n) => n !== index && other.tipo === value).map(other => Number(other.orden) || 0)) + 1 }
      if (key === 'formato') return { ...q, formato: value, opciones: value === 'opcion' && q.opciones.length < 2 ? ['', '', ''] : q.opciones, respuesta_correcta: '' }
      return { ...q, [key]: value }
    }))
    setMessage('')
  }
  function changeOption(index, optionIndex, value) {
    setQuestions(previous => previous.map((q, i) => i !== index ? q : {
      ...q, opciones: q.opciones.map((option, n) => n === optionIndex ? value : option),
      respuesta_correcta: q.opciones[optionIndex] && q.respuesta_correcta === q.opciones[optionIndex] ? value : q.respuesta_correcta,
    }))
    setMessage('')
  }
  function removeOption(index, optionIndex) {
    setQuestions(previous => previous.map((q, i) => i !== index ? q : {
      ...q, opciones: q.opciones.filter((_, n) => n !== optionIndex),
      respuesta_correcta: q.respuesta_correcta === q.opciones[optionIndex] ? '' : q.respuesta_correcta,
    }))
    setMessage('')
  }
  async function save(event) {
    event.preventDefault()
    if (busy) return
    setError(''); setMessage('')
    let prepared
    try { prepared = prepareModule(form, questions) }
    catch (err) { setError(err.message); return }
    setBusy(true)
    try {
      const result = await saveModule(supabase, { id: savedId.current, ...prepared, deleted })
      savedId.current = result.id
      setDeleted([])
      setForm({ ...prepared.module, fecha_revision: prepared.module.fecha_revision || '' })
      setQuestions(prepared.questions)
      setSavedPreview({ slug: prepared.module.slug, state: result.state })
      const count = prepared.questions.filter(q => q.tipo === 'salida').length
      const savedMessage = `Módulo y ${prepared.questions.length} preguntas guardados. ${count} de salida para los visitantes; las pre y post se ven solo en el piloto. Estado: ${labels[result.state]}.`
      setMessage(savedMessage)
      void reload({ background: true })
      if (id === 'nuevo') navigate(`/admin/modulos/${result.id}`, { replace: true, state: { savedMessage } })
    } catch (err) {
      if (err.moduleId) savedId.current = err.moduleId
      if (err.draftSaved) setSavedPreview(null)
      setError(err.message)
    } finally { setBusy(false) }
  }
  if (loading) return <Loading />
  if (loadError) return <div className="stack"><Notice>{loadError}</Notice><button className="btn secondary" onClick={load}>Reintentar</button><Link to="/admin" className="back-link">Volver a módulos</Link></div>
  const field = (key, label, multiline = false, required = false, type = 'text') => <label key={key} className="field">{label}{multiline ? <textarea value={form[key]} onChange={e => update(key, e.target.value)} rows={4} required={required} /> : <input type={type} value={form[key]} onChange={e => update(key, e.target.value)} required={required} min={type === 'number' ? 1 : undefined} step={type === 'number' ? 1 : undefined} />}</label>
  const publicCount = questions.filter(q => q.tipo === 'salida').length
  const pilotCount = questions.length - publicCount
  return <div className="stack">
    <Link to="/admin" className="back-link">Volver a módulos</Link>
    <PageHeading eyebrow="Editor de contenido" title={id === 'nuevo' ? 'Nuevo módulo' : 'Editar módulo'}>El contenido público se lee directamente desde Supabase.</PageHeading>
    {savedPreview && ['publicado', 'revision_pendiente'].includes(savedPreview.state) && <div className="preview-links">
      <Link className="btn secondary" to={`/modulo/${savedPreview.slug}`} target="_blank" rel="noopener noreferrer">Ver como visitante</Link>
      <Link className="btn secondary" to={`/modulo/${savedPreview.slug}?piloto=1`} target="_blank" rel="noopener noreferrer">Ver en modo piloto</Link>
    </div>}
    {savedPreview && ['publicado', 'revision_pendiente'].includes(savedPreview.state) && <PilotLinkCard slug={savedPreview.slug} />}
    <form onSubmit={save} className="editor-form"><fieldset disabled={busy} className="stack editor-fields">
      <section className="card stack"><h2>Información del tema</h2>
        {field('titulo', 'Título', false, true)}{field('slug', 'Slug para la URL (ejemplo: ruc)', false, true)}{field('descripcion', 'Descripción breve', true)}
        <div className="two-columns">{field('icono', 'Ícono (emoji)')}{field('orden', 'Orden de aparición', false, true, 'number')}</div>
        <label className="field">Estado<select value={form.estado} onChange={e => update('estado', e.target.value)}>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      </section>
      <section className="card stack"><h2>Cápsula de aprendizaje</h2><p className="secondary-text">Procure que pueda leerse en 1-2 minutos.</p>
        {[0, 1, 2].map(i => <label className="field" key={i}>Idea clave {i + 1}<input value={form.ideas_clave[i]} onChange={e => update('ideas_clave', form.ideas_clave.map((idea, n) => n === i ? e.target.value : idea))} /></label>)}
        {field('que_significa', 'Qué significa', true)}{field('que_hago', 'Qué hago en mi negocio', true)}{field('caso_puesto', 'Nombre del caso del puesto')}{field('ejemplo', 'Ejemplo del mercado', true)}{field('que_verificar', 'Qué debo verificar', true)}
      </section>
      <section className="card stack"><h2>Revisión y fuente oficial</h2>{field('responsable', 'Responsable de la revisión')}{field('fecha_revision', 'Fecha de revisión', false, false, 'date')}{field('fuente_nombre', 'Nombre de la fuente')}{field('fuente_url', 'Enlace oficial', false, false, 'url')}{field('aviso_normativo', 'Aviso de cambio normativo', true)}</section>
      <section className="stack"><h2>Preguntas</h2>
        <Notice kind="info"><b>Salida:</b> las responden todos los visitantes. Puede publicar usando solo preguntas de Salida.<br /><b>Antes (pre) y Después (post):</b> son opcionales para publicar; se necesitan únicamente para el piloto (<b>?piloto=1</b>). Todas se muestran según su orden dentro de cada momento.</Notice>
        <p className="secondary-text">{publicCount} de salida · {pilotCount} del piloto. Mantenga las preguntas breves.</p>
        {questions.map((q, index) => <section key={q.id} className="card stack question-editor">
          <h3>Pregunta {index + 1}</h3>
          <div className="two-columns"><label className="field">Momento<select value={q.tipo} onChange={e => updateQuestion(index, 'tipo', e.target.value)}><option value="pre">Antes (solo piloto)</option><option value="salida">Salida (todos los visitantes)</option><option value="post">Después (solo piloto)</option></select></label>
            <label className="field">Formato<select value={q.formato} onChange={e => updateQuestion(index, 'formato', e.target.value)}><option value="opcion">Opciones</option><option value="corta">Respuesta corta</option></select></label></div>
          <label className="field">Enunciado<textarea rows={3} value={q.enunciado} onChange={e => updateQuestion(index, 'enunciado', e.target.value)} required /></label>
          {q.formato === 'opcion' && <>{q.opciones.map((option, i) => <div className="option-editor" key={i}><label className="field">Opción {i + 1}<input value={option} onChange={e => changeOption(index, i, e.target.value)} /></label><button className="btn secondary" type="button" disabled={q.opciones.length <= 2} onClick={() => removeOption(index, i)}>Quitar opción {i + 1}</button></div>)}
            <button className="btn secondary" type="button" onClick={() => updateQuestion(index, 'opciones', [...q.opciones, ''])}>Añadir opción</button></>}
          <label className="field">Respuesta correcta{q.formato === 'opcion' ? <select value={q.respuesta_correcta} onChange={e => updateQuestion(index, 'respuesta_correcta', e.target.value)} required><option value="">Seleccione una opción</option>{q.opciones.filter(Boolean).map((option, i) => <option value={option} key={i}>{option}</option>)}</select> : <input value={q.respuesta_correcta} onChange={e => updateQuestion(index, 'respuesta_correcta', e.target.value)} required />}</label>
          <label className="field">Explicación<textarea rows={3} value={q.explicacion} onChange={e => updateQuestion(index, 'explicacion', e.target.value)} required /></label>
          <label className="field">Orden en este momento<input type="number" min="1" step="1" value={q.orden} onChange={e => updateQuestion(index, 'orden', e.target.value)} required /></label>
          {deleteCandidate === q.id ? <div className="stack"><Notice>Esta pregunta se eliminará al guardar el módulo.</Notice><button type="button" className="btn danger" onClick={() => { setDeleted(previous => [...previous, q.id]); setQuestions(previous => previous.filter(item => item.id !== q.id)); setDeleteCandidate(null); setMessage('') }}>Confirmar eliminación</button><button type="button" className="btn secondary" onClick={() => setDeleteCandidate(null)}>Conservar pregunta</button></div> : <button type="button" className="btn danger" onClick={() => setDeleteCandidate(q.id)}>Eliminar pregunta</button>}
        </section>)}
        <button type="button" className="btn secondary" onClick={() => { setQuestions(previous => [...previous, newQuestion(previous)]); setMessage('') }}>Añadir pregunta</button>
      </section>
      <div className="sticky-action">{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="saved-message" role="status">✓ {message}</p>}<button className="btn primary" disabled={busy}>{busy ? 'Guardando…' : 'Guardar módulo y preguntas'}</button></div>
    </fieldset></form>
  </div>
}

function csvCell(value) { return `"${String(value ?? '').replace(/^[=+@\-\t\r]/, "'$&").replaceAll('"', '""')}"` }

function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [exporting, setExporting] = useState(false)
  const [exportMessage, setExportMessage] = useState('')
  const load = useCallback(async () => {
    setData(null); setError('')
    const results = await Promise.all(['v_indicadores', 'v_comprension_por_modulo', 'v_finalizacion_por_modulo'].map(view => supabase.from(view).select('*')))
    if (results.some(r => r.error)) setError('No se pudieron cargar los indicadores. Compruebe las vistas y los permisos de administrador.')
    else setData({ indicators: results[0].data, comprehension: results[1].data, completion: results[2].data })
  }, [])
  useEffect(() => { void load() }, [load])
  async function exportCsv() {
    setExporting(true); setExportMessage('')
    try {
      const rows = []
      for (let start = 0; ; start += 1000) {
        const { data: batch, error: err } = await supabase.from('eventos').select('*').order('id').range(start, start + 999)
        if (err) throw err
        rows.push(...batch)
        if (batch.length < 1000) break
      }
      if (!rows.length) { setExportMessage('Todavía no hay eventos para exportar.'); return }
      const columns = ['id', 'sesion_id', 'modulo_id', 'tipo', 'fase', 'pregunta_id', 'es_correcta', 'detalle', 'created_at']
      const csv = '\uFEFF' + [columns.join(','), ...rows.map(row => columns.map(col => csvCell(row[col])).join(','))].join('\r\n')
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'fiscaliza-eventos.csv'; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
      setExportMessage(`Se exportaron ${rows.length} eventos anónimos.`)
    } catch { setExportMessage('No se pudo exportar. Revise su conexión e intente de nuevo.') }
    finally { setExporting(false) }
  }
  return <div className="stack"><PageHeading eyebrow="Resultados del piloto" title="Indicadores">Las metas son referencias de diseño. Los valores corresponden a datos medidos.</PageHeading><button className="btn secondary" onClick={exportCsv} disabled={exporting}>{exporting ? 'Preparando CSV…' : 'Exportar eventos CSV'}</button>{exportMessage && <p role="status">{exportMessage}</p>}{error ? <><Notice>{error}</Notice><button className="btn secondary" onClick={load}>Reintentar</button></> : !data ? <Loading /> : <><div className="indicator-grid">{data.indicators.map((row, i) => <section className="card indicator" key={row.orden ?? i}><h2>{row.indicador}</h2><strong>{row.valor == null ? 'Sin datos' : `${Number(row.valor).toLocaleString('es-PE', { maximumFractionDigits: 1 })} ${row.unidad === '%' ? '%' : row.unidad === 'pp' ? 'pp' : row.unidad || ''}`}</strong><p>Meta: ≥ {row.meta} {row.unidad}</p></section>)}</div>{!data.indicators.length && <Notice>Aún no hay indicadores disponibles.</Notice>}<MetricsTable title="Comprensión por tema" rows={data.comprehension} fields={['respuestas', 'pct_correctas']} labels={['Respuestas', 'Aciertos (%)']} /><MetricsTable title="Finalización por tema" rows={data.completion} fields={['iniciaron', 'completaron', 'pct_finalizacion']} labels={['Inicios', 'Completados', 'Finalización (%)']} /></>}</div>
}

function MetricsTable({ title, rows, fields, labels: headings }) {
  return <section><h2>{title}</h2>{rows.length ? <div className="table-scroll"><table><thead><tr><th>Tema</th>{headings.map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={row.modulo_id || i}><th>{row.titulo || row.modulo || row.slug || 'Tema'}</th>{fields.map(field => <td key={field}>{row[field] == null ? 'Sin datos' : Number(row[field]).toLocaleString('es-PE', { maximumFractionDigits: 1 })}</td>)}</tr>)}</tbody></table></div> : <Notice>Todavía no hay datos medidos para mostrar.</Notice>}</section>
}

export default function Admin() {
  const auth = useAdmin()
  const [logoutError, setLogoutError] = useState('')
  if (!supabase) return <main className="admin-main"><Notice>Configure VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY para acceder.</Notice><Link to="/">Volver al inicio</Link></main>
  if (auth.loading) return <main className="admin-main"><Loading /></main>
  return <><header className="site-header"><div className="header-inner"><Brand /><div className="admin-header-tools"><span className="admin-tag">Administración</span><ThemeToggle /></div></div></header><main className="admin-main">{auth.allowed && <nav className="admin-nav" aria-label="Administración"><Link to="/admin">Módulos</Link><Link to="/admin/dashboard">Indicadores</Link><button onClick={async () => { const { error } = await supabase.auth.signOut(); if (error) setLogoutError('No se pudo cerrar sesión. Intente de nuevo.') }}>Cerrar sesión</button></nav>}{logoutError && <Notice>{logoutError}</Notice>}<Routes><Route path="login" element={<Login auth={auth} />} /><Route index element={auth.allowed ? <ModuleList /> : <Navigate to="/admin/login" replace />} /><Route path="modulos/:id" element={auth.allowed ? <Editor key={window.location.pathname} /> : <Navigate to="/admin/login" replace />} /><Route path="dashboard" element={auth.allowed ? <Dashboard /> : <Navigate to="/admin/login" replace />} /><Route path="*" element={<Navigate to="/admin" replace />} /></Routes></main></>
}
