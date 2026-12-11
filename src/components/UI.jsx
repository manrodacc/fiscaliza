import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { trackEvent } from '../lib/analytics'
import { safeOfficialUrl } from '../lib/content'
import ThemeToggle from './ThemeToggle'
import TopicIcon from './TopicIcon'
import { Calculator } from 'lucide-react'
import { REVISION_VERIFICADA } from '../lib/calculadora'
export function Icon({ name, size = 26, ...props }) {
  const paths = {
    home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" />,
    book: <path d="M12 5v16M3 3h5a4 4 0 0 1 4 2 4 4 0 0 1 4-2h5v16h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3Z" />,
    chart: <path d="M4 3v18h17M9 16v-5m5 5V7m5 9V4" />,
    shield: <><path d="m12 2 8 3v6c0 5-8 11-8 11S4 16 4 11V5Z" /><path d="m8 11 3 3 5-6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6m0-10v1" /></>,
    leaf: <><path d="M20 3S4 1 4 12a7 7 0 0 0 7 7c11 0 9-16 9-16Z" /><path d="M3 21 15 9" /></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name] || paths.book}</svg>
}
export function AppLink({ to, children, ...props }) {
  const { search } = useLocation()
  const pilot = new URLSearchParams(search).get('piloto') === '1'
  return <Link to={`${to}${pilot ? `${to.includes('?') ? '&' : '?'}piloto=1` : ''}`} {...props}>{children}</Link>
}
export function Brand() {
  return <AppLink to="/" className="brand" aria-label="Fiscaliza, inicio"><span className="brand-icon"><Icon name="leaf" size={29} /></span><span>fiscaliza<span className="brand-dot">.</span><small>Para su negocio</small></span></AppLink>
}
export function Shell() {
  const { search, pathname } = useLocation()
  const { storageError, refreshError, reload } = useApp()
  const calculatorRoute = pathname.replace(/\/+$/, '') === '/calculadora'
  const pilot = new URLSearchParams(search).get('piloto') === '1'
  return <>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <header className="site-header"><div className="header-inner"><Brand /><ThemeToggle /></div></header>
    <div className="nav-wrap"><nav className="main-nav" aria-label="Navegación principal">
      {[['/', 'home', 'Inicio'], ['/temas', 'book', 'Temas'], ['/progreso', 'chart', 'Progreso'], ...(REVISION_VERIFICADA ? [['/calculadora', 'calculator', 'Calculadora']] : [])].map(([path, icon, label]) =>
        <NavLink key={path} to={`${path}${pilot ? '?piloto=1' : ''}`} end={path === '/'}>{icon === 'calculator' ? <Calculator size={24} aria-hidden="true" /> : <Icon name={icon} size={24} />}<span>{label}</span></NavLink>)}
    </nav></div>
    <main id="contenido" className="public-main" tabIndex={-1}>
      {pilot && !calculatorRoute && <div className="pilot-banner"><Icon name="info" /> Modo piloto: incluye preguntas antes y después de aprender.</div>}
      {storageError && <Notice>Su navegador no permite guardar el progreso. Permanecerá disponible durante esta visita.</Notice>}
      {refreshError && !calculatorRoute && <Notice>{refreshError}<button className="btn secondary" onClick={() => reload({ background: true })}>Actualizar contenido</button></Notice>}
      <div className="page-enter" key={pathname}><Outlet /></div>
    </main>
    <footer className="site-footer"><div className="footer-top"><span className="footer-brand">fiscaliza.</span><span>Un paso pequeño. Un negocio más informado.</span></div>
      <p>Prototipo académico · UPAO<br />Aplicaciones Informáticas Contables</p>
      <div className="footer-links"><AppLink to="/verifica">Fuentes oficiales</AppLink><AppLink to="/encuesta">Dar mi opinión</AppLink><Link to="/admin">Administración</Link></div>
      <p className="legal-line">Este contenido no sustituye asesoría individual. La normativa puede cambiar.</p>
    </footer>
  </>
}
export function Notice({ children, kind = 'warning' }) {
  return <div className={`notice ${kind}`}><Icon name="info" size={24} /><div>{children}</div></div>
}
export function Legal() {
  return <Notice>Esta información es orientativa y no sustituye asesoría individual. La normativa puede cambiar. Verifique en la fuente oficial.</Notice>
}
export function Loading() {
  return <div className="loading" role="status"><span className="skeleton" /><span className="skeleton" /><span className="skeleton" /><p>Cargando contenido…</p></div>
}
export function DataState({ children }) {
  const { loading, error, reload, modules } = useApp()
  if (loading) return <Loading />
  if (error) return <div className="card" role="alert"><h2>No hay conexión</h2><p>{error}</p><button className="btn secondary" onClick={reload}>Reintentar</button></div>
  if (!modules.length) return <Notice>Los temas se están preparando. Vuelva a visitarnos pronto.</Notice>
  return children
}
export function Status({ result }) {
  const state = !result ? 'neutral' : result.correct ? 'success' : 'warning'
  return <span className={`status ${state}`}><span aria-hidden="true">{!result ? '−' : result.correct ? '✓' : '!'}</span>{!result ? 'Sin revisar' : result.correct ? 'Lo domina' : 'Por reforzar'}</span>
}
export function ModuleCard({ module, compact = false }) {
  const { progress } = useApp()
  return <AppLink to={`/modulo/${module.slug}`} className={`module-card ${compact ? 'compact' : ''}`}>
    <span className={`module-icon icon-${(module.orden - 1) % 6}`} aria-hidden="true"><TopicIcon slug={module.slug} fallback={module.icono} /></span>
    <div className="module-copy"><h3>{module.titulo}</h3>{!compact && <p>{module.descripcion}</p>}<div className="module-meta"><span><Icon name="clock" size={18} /> 2–3 minutos</span><Status result={progress[module.id]} /></div>
      {module.estado === 'revision_pendiente' && <span className="review-label">Contenido en revisión</span>}
    </div>
  </AppLink>
}
export function Source({ module }) {
  const url = safeOfficialUrl(module.fuente_url)
  return <section className="source-card"><div className="inline-icon"><Icon name="shield" /><h3>Fuente oficial</h3></div><p>{module.fuente_nombre || 'Fuente pendiente de revisión'}</p><p className="secondary-text">Revisión: {module.fecha_revision ? new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(module.fecha_revision + 'T12:00:00Z')) : 'pendiente'}<br />Responsable: {module.responsable || 'por asignar'}</p>
    {module.aviso_normativo && <p className="secondary-text">{module.aviso_normativo}</p>}
    {url ? <a className="btn secondary" href={url} target="_blank" rel="noopener noreferrer" onClick={() => { void trackEvent({ tipo: 'clic_fuente', modulo_id: module.id }) }}>Consultar fuente oficial</a> : <p>Enlace oficial pendiente.</p>}
  </section>
}
export function PageHeading({ eyebrow, title, children }) {
  return <div className="page-heading">{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1>{children && <p>{children}</p>}</div>
}
