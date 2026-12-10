import { useEffect, useRef, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { AppLink, DataState, Legal, Notice, PageHeading, Source } from '../components/UI'
import { trackEvent } from '../lib/analytics'
import { moduleReady, normalizeAnswer } from '../lib/content'

function Question({ question, onAnswer, pilot = false }) {
  const [answer, setAnswer] = useState('')
  return <form className="stack" onSubmit={e => { e.preventDefault(); if (answer.trim()) onAnswer(normalizeAnswer(answer) === normalizeAnswer(question.respuesta_correcta)) }}>
    <fieldset><legend className="question-title">{question.enunciado}</legend>{question.formato === 'corta' ? <label className="field">Su respuesta<input value={answer} onChange={e => setAnswer(e.target.value)} maxLength={200} required autoComplete="off" /><span className="secondary-text">No escriba datos personales.</span></label> : <div className="answer-options">{question.opciones.map((option, i) => <label className={`answer-option ${answer === option ? 'selected' : ''}`} key={`${i}-${option}`}><input type="radio" name="respuesta" value={option} checked={answer === option} onChange={() => setAnswer(option)} required /><span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + i)}</span><span>{option}</span></label>)}</div>}</fieldset>
    <p className="secondary-text">{pilot ? 'Esta pregunta nos ayuda a evaluar el aprendizaje. No es una calificación.' : 'Tómese su tiempo. Aquí aprendemos sin presión.'}</p><div className="sticky-action"><button className="btn primary" disabled={!answer.trim()}>{pilot ? 'Continuar' : 'Ver la respuesta'}</button></div>
  </form>
}

function ModuleFlow({ module, pilot }) {
  const { complete } = useApp()
  const [phase, setPhase] = useState(pilot ? 'pre' : 'capsule')
  const [correct, setCorrect] = useState(null)
  const [pilotAnswers, setPilotAnswers] = useState({})
  const [commitment, setCommitment] = useState('')
  const [committed, setCommitted] = useState(false)
  const started = useRef(false)
  const finished = useRef(false)
  const titleRef = useRef(null)
  const questions = [...module.preguntas].sort((a, b) => a.orden - b.orden)
  const question = type => questions.find(q => q.tipo === type)
  useEffect(() => {
    if (!started.current) { started.current = true; void trackEvent({ tipo: 'inicio_modulo', modulo_id: module.id }) }
  }, [module.id])
  useEffect(() => { titleRef.current?.focus(); window.scrollTo(0, 0) }, [phase])
  function finish() {
    if (!finished.current) {
      complete(module.id, correct)
      void trackEvent({ tipo: 'fin_modulo', modulo_id: module.id })
      finished.current = true
    }
    setPhase('done')
  }
  function answer(type, result) {
    void trackEvent({ tipo: 'respuesta', modulo_id: module.id, pregunta_id: question(type).id, fase: type, es_correcta: result })
    if (type !== 'salida') setPilotAnswers(previous => ({ ...previous, [type]: result }))
    if (type === 'pre') setPhase('capsule')
    else if (type === 'salida') { setCorrect(result); setPhase('feedback') }
    else finish()
  }
  const step = ['pre', 'capsule'].includes(phase) ? 1 : phase === 'salida' ? 2 : 3
  const phaseTitle = { pre: 'Antes de empezar', capsule: module.titulo, salida: 'Pruebe lo aprendido', feedback: correct ? '¡Una idea más para su negocio!' : 'Vamos a revisarlo juntos', post: 'Una última pregunta del piloto', done: 'Un paso más. Bien hecho.' }[phase]
  return <div className="stack"><AppLink to="/temas" className="back-link">Volver a temas</AppLink><div className="steps-header"><span>Paso {step} de 3</span><span>{['pre', 'capsule'].includes(phase) ? 'Lea' : step === 2 ? 'Responda' : 'Aprenda y actúe'}</span></div><div className="step-bars" aria-hidden="true">{[1, 2, 3].map(n => <span key={n} className={n <= step ? 'filled' : ''} />)}</div>
    <h1 ref={titleRef} tabIndex={-1}>{phaseTitle}</h1>
    {module.estado === 'revision_pendiente' && <Notice>Contenido en revisión. Confirme la información en la fuente oficial.</Notice>}
    {phase === 'capsule' && <><section className="key-ideas"><span className="eyebrow">Quédese con estas 3 ideas</span><ul className="check-list">{module.ideas_clave.map((idea, i) => <li key={i}>{idea}</li>)}</ul></section>
      <section className="reading-block"><h2>Qué significa</h2><p>{module.que_significa}</p></section><section className="reading-block"><h2>Qué hago en mi negocio</h2><p>{module.que_hago}</p></section><section className="example-block"><span className="eyebrow">{module.caso_puesto || 'Caso del puesto'}</span><h2>Un ejemplo del mercado</h2><p>{module.ejemplo}</p></section><section className="reading-block"><h2>Qué debo verificar</h2><p>{module.que_verificar}</p></section><Source module={module} /><Legal /><div className="sticky-action"><button className="btn primary" onClick={() => setPhase('salida')}>Siguiente: una pregunta</button></div></>}
    {['pre', 'salida', 'post'].includes(phase) && <Question key={phase} question={question(phase)} onAnswer={result => answer(phase, result)} pilot={phase !== 'salida'} />}
    {phase === 'feedback' && <><section className={`card feedback-card ${correct ? 'success-panel' : 'reinforce-panel'}`}><span className="feedback-symbol" aria-hidden="true">{correct ? '✓' : '!'}</span><h2>{correct ? 'Su respuesta es correcta' : 'No pasa nada, seguimos aprendiendo'}</h2><p><strong>La respuesta adecuada:</strong><br />{question('salida').respuesta_correcta}</p><p>{question('salida').explicacion}</p></section><Source module={module} /><section className="card stack"><div><span className="eyebrow">Un pequeño compromiso · opcional</span><h2>¿Qué le gustaría hacer?</h2></div>{committed ? <p className="saved-message" role="status">✓ Su compromiso quedó guardado en este celular.</p> : <><label className="field">Elija una acción<select value={commitment} onChange={e => setCommitment(e.target.value)}><option value="">Quiero elegir…</option><option>Consultaré la fuente oficial</option><option>Revisaré la información de mi negocio</option><option>Consultaré mis dudas con SUNAT</option></select></label><button className="btn secondary" disabled={!commitment} onClick={() => { void trackEvent({ tipo: 'compromiso', modulo_id: module.id, detalle: commitment }); setCommitted(true) }}>Guardar mi compromiso</button></>}</section><Legal /><div className="sticky-action"><button className="btn primary" onClick={() => pilot ? setPhase('post') : finish()}>{pilot ? 'Continuar con el piloto' : 'Terminar y guardar progreso'}</button></div></>}
    {phase === 'done' && <><section className="card success-panel"><span className="feedback-symbol" aria-hidden="true">✓</span><h2>Tema completado</h2><p>{correct ? 'Lo domina. Puede regresar cuando lo necesite.' : 'Por reforzar. Puede repetirlo con calma cuando lo desee.'}</p></section>{pilot && <section className="card stack"><h2>Lo aprendido en el piloto</h2>{['pre', 'post'].map(type => <div key={type}><h3>{type === 'pre' ? 'Antes de aprender' : 'Después de aprender'} · {pilotAnswers[type] ? '✓ Acertó' : '! Para repasar'}</h3><p>{question(type).enunciado}</p><p><strong>Respuesta adecuada:</strong> {question(type).respuesta_correcta}</p><p>{question(type).explicacion}</p></div>)}</section>}{pilot && <Source module={module} />}<AppLink className="btn primary" to="/progreso">Ver mi progreso</AppLink><AppLink className="btn secondary" to="/temas">Volver a temas</AppLink><button className="btn secondary" onClick={() => { finished.current = false; setCorrect(null); setPilotAnswers({}); setCommitted(false); setCommitment(''); setPhase(pilot ? 'pre' : 'capsule'); void trackEvent({ tipo: 'inicio_modulo', modulo_id: module.id }) }}>Repetir módulo</button><Legal /></>}
  </div>
}

export default function Modulo() {
  const { slug } = useParams()
  const { search } = useLocation()
  const { modules, loading, error } = useApp()
  const module = modules.find(item => item.slug === slug)
  const pilot = new URLSearchParams(search).get('piloto') === '1'
  return <DataState>{!loading && !error && (module ? moduleReady(module, pilot) ? <ModuleFlow key={`${module.id}-${pilot}`} module={module} pilot={pilot} /> : <div className="stack"><AppLink to="/temas" className="back-link">Volver a temas</AppLink><PageHeading eyebrow="Contenido en preparación" title={module.titulo}>Estamos preparando la cápsula y sus preguntas. Puede consultar la fuente oficial mientras tanto.</PageHeading><Notice>El equipo debe completar y revisar este tema antes de iniciar el recorrido{pilot ? ' del piloto' : ''}.</Notice><Source module={module} /><Legal /><AppLink to="/temas" className="btn primary">Ver otros temas</AppLink></div> : <div className="stack"><PageHeading title="No encontramos este tema" /><AppLink className="btn primary" to="/temas">Volver a temas</AppLink></div>)}</DataState>
}
