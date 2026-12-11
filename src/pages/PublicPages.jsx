import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { AppLink, DataState, Icon, Legal, ModuleCard, Notice, PageHeading, Source } from '../components/UI'
import MarketIllustration from '../components/MarketIllustration'
import { ensureSession } from '../lib/analytics'
import { supabase } from '../lib/supabase'

export function Inicio() {
  const { modules, progress } = useApp()
  const completed = modules.filter(m => progress[m.id]).length
  return <div className="stack home-page">
    <section className="hero-section">
      <div className="hero-copy"><span className="eyebrow"><span className="eyebrow-line" /> Para comerciantes de La Hermelinda</span>
        <h1>Lo tributario,<br /><span>un poco más claro.</span></h1>
        <p>RUC, comprobantes y fechas. Resuelva sus dudas con ejemplos de su día a día.</p>
        <div className="hero-facts"><span><Icon name="clock" size={21} /> 2–3 minutos por tema</span><span><Icon name="check" size={21} /> Sin crear una cuenta</span></div>
        <AppLink to="/temas" className="btn primary">{completed ? 'Seguir aprendiendo' : 'Empezar a aprender'}</AppLink>
        <span className="hero-caption">Gratis. A su ritmo. Desde su celular.</span>
      </div>
      <figure className="market-panel"><div className="market-panel-heading"><span>De nuestro mercado</span><span>Trujillo, Perú</span></div><MarketIllustration /><figcaption>Aprendemos con situaciones de su negocio.</figcaption></figure>
    </section>
    <section className="how-section"><div className="how-intro"><span className="eyebrow">Sin complicarse</span><h2>Un ratito para aprender.</h2><p>Elija un tema y siga tres pasos.</p></div><div className="how-grid">
      {[['book', 'Lea un ejemplo', 'Una situación que conoce.'], ['check', 'Responda una pregunta', 'Sin apuro ni calificaciones.'], ['leaf', 'Elija una acción', 'Algo útil para su negocio.']].map(([icon, title, text]) => <div className="how-item" key={title}><span className="how-icon"><Icon name={icon} size={27} /></span><div><h3>{title}</h3><p>{text}</p></div></div>)}
    </div></section>
    <section className="home-topics"><div className="section-title"><div><span className="eyebrow">Empezamos por lo cotidiano</span><h2>¿Qué quiere aprender?</h2></div><Icon name="book" size={28} /></div><DataState><div className="module-list">{modules.slice(0, 3).map(module => <ModuleCard key={module.id} module={module} compact />)}</div><AppLink className="btn secondary all-topics" to="/temas">Ver todos los temas</AppLink></DataState></section>
    <section className="verify-promo"><span className="promo-icon"><Icon name="shield" size={34} /></span><div><span className="eyebrow">Antes de reenviar</span><h2>¿Se lo dijeron en el mercado?</h2><p>Compruebe los mensajes sobre impuestos en una fuente oficial.</p><AppLink className="text-link" to="/verifica">Consultar fuentes de SUNAT</AppLink></div></section>
    <Legal />
  </div>
}

export function Temas() {
  const { modules, progress } = useApp()
  const completed = modules.filter(m => progress[m.id]).length
  return <div className="stack"><PageHeading eyebrow="Aprenda a su ritmo" title="Un tema para cada duda">Elija por dónde empezar. Puede volver cuando lo necesite.</PageHeading>
    <DataState><div className="progress-inline"><span><strong>{completed} de {modules.length}</strong> temas completados</span><AppLink to="/progreso">Ver mi progreso</AppLink></div><div className="module-list">{modules.map(module => <ModuleCard key={module.id} module={module} />)}</div></DataState><Legal /></div>
}

export function Progreso() {
  const { modules, progress } = useApp()
  const completed = modules.filter(m => progress[m.id])
  const totalAnswers = completed.reduce((total, module) => total + (progress[module.id].totalAnswers || 1), 0)
  const correctAnswers = completed.reduce((total, module) => total + (progress[module.id].correctAnswers ?? (progress[module.id].correct ? 1 : 0)), 0)
  const reinforce = completed.filter(m => !progress[m.id].correct)
  const percent = modules.length ? Math.round(completed.length / modules.length * 100) : 0
  return <div className="stack"><PageHeading eyebrow="Cada paso cuenta" title="Mi progreso">Lo que aprendió se guarda en este navegador.</PageHeading><DataState>
    <section className="card progress-card"><div className="progress-heading"><span className="big-number">{completed.length}<small> de {modules.length}</small></span><span className="progress-leaf"><Icon name="leaf" size={40} /></span></div><h2>Temas completados</h2><div className="progress-bar" role="progressbar" aria-label="Temas completados" aria-valuenow={completed.length} aria-valuemin={0} aria-valuemax={modules.length}><span style={{ width: `${percent}%` }} /></div><p>{completed.length ? 'Siga a su ritmo. Puede repetir cualquier tema.' : 'Un pequeño comienzo hace la diferencia.'}</p><div className="accuracy"><strong>{completed.length ? `${Math.round(correctAnswers / totalAnswers * 100)} %` : '—'}</strong><span>Aciertos en los temas completados</span></div></section>
    <Notice kind="info">Este semáforo muestra comprensión de los temas. No evalúa su formalidad ni su cumplimiento tributario.</Notice>
    {reinforce.length > 0 && <section><h2>Para repasar con calma</h2><p>Repetir también es aprender.</p><div className="module-list">{reinforce.map(module => <ModuleCard key={module.id} module={module} compact />)}</div></section>}
    <section><h2>Su recorrido</h2><div className="module-list">{modules.map(module => <ModuleCard key={module.id} module={module} compact />)}</div></section>
    <AppLink to="/temas" className="btn primary">Seguir aprendiendo</AppLink><AppLink to="/encuesta" className="btn secondary">Compartir mi opinión</AppLink></DataState><Legal /></div>
}

export function Encuesta() {
  const [score, setScore] = useState('')
  const [comment, setComment] = useState('')
  const [state, setState] = useState('')
  const [error, setError] = useState('')
  async function submit(event) {
    event.preventDefault()
    setError(''); setState('saving')
    try {
      const id = await ensureSession()
      const { error: err } = await supabase.from('encuesta_usabilidad').insert({ sesion_id: id, puntaje: Number(score), comentario: comment.trim() || null })
      if (err) throw err
      setState('done')
    } catch { setState(''); setError('No pudimos enviar su opinión. Revise su conexión e intente de nuevo.') }
  }
  return <div className="stack"><PageHeading eyebrow="Su experiencia nos ayuda" title="¿Cómo le fue?">Su opinión nos ayuda a hacer Fiscaliza más sencillo.</PageHeading>{state === 'done' ? <section className="card success-panel" role="status"><Icon name="check" size={44} /><h2>Gracias por su opinión</h2><p>Su respuesta se envió de forma anónima.</p><AppLink to="/temas" className="btn primary">Volver a temas</AppLink></section> : <form className="card stack" onSubmit={submit}>
    <fieldset><legend>¿Qué tan fácil fue usar Fiscaliza?</legend><div className="score-options">{[1, 2, 3, 4, 5].map(value => <label key={value} className={`score-option ${score === String(value) ? 'selected' : ''}`}><input type="radio" name="puntaje" value={value} checked={score === String(value)} onChange={e => setScore(e.target.value)} required /><span>{value}</span></label>)}</div><div className="score-labels"><span>1 · Muy difícil</span><span>5 · Muy fácil</span></div></fieldset>
    <label className="field">¿Qué fue confuso? <span className="secondary-text">Opcional</span><textarea value={comment} onChange={e => setComment(e.target.value)} maxLength={500} rows={4} aria-describedby="privacy-note" /><span className="secondary-text">{comment.length}/500 caracteres</span></label><Notice><span id="privacy-note">No escriba nombres, RUC, claves SOL, teléfonos, correos ni otros datos personales.</span></Notice>
    {error && <p className="form-error" role="alert">{error}</p>}<button className="btn primary" disabled={!score || state === 'saving'}>{state === 'saving' ? 'Enviando…' : 'Enviar mi opinión'}</button></form>}<AppLink to="/progreso" className="back-link">Volver a mi progreso</AppLink></div>
}

export function Verifica() {
  const { modules } = useApp()
  return <div className="stack"><PageHeading eyebrow="Información que da confianza" title="Verifique antes de compartir">Un mensaje reenviado puede estar incompleto. Consulte siempre la fuente oficial.</PageHeading>
    <section className="card"><span className="feature-icon"><Icon name="shield" size={34} /></span><h2>Haga estas tres comprobaciones</h2><ul className="check-list"><li>Revise quién publica: busque un canal oficial de SUNAT.</li><li>Compruebe la fecha: una regla puede haber cambiado.</li><li>Lea el contexto: no todos los negocios tienen las mismas obligaciones.</li></ul><p>Nunca comparta su clave SOL ni la escriba en Fiscaliza.</p></section>
    <DataState><section className="stack"><h2>Fuentes de cada tema</h2>{modules.map(module => <div key={module.id}><h3 className="source-title">{module.titulo}</h3><Source module={module} /></div>)}</section></DataState><Legal /></div>
}

export function NoEncontrado() {
  return <div className="stack"><PageHeading title="No encontramos esta página">Puede volver a los temas para continuar.</PageHeading><AppLink to="/temas" className="btn primary">Volver a temas</AppLink></div>
}
