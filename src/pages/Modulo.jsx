import { useEffect, useRef, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { AppLink, DataState, Legal, Notice, PageHeading, Source } from '../components/UI'
import { trackEvent } from '../lib/analytics'
import { assessAnswers, moduleReady, questionsFor, summarizeAnswers } from '../lib/content'

function Questions({ questions, onAnswer, pilot = false }) {
  const [answers, setAnswers] = useState({})
  const answered = questions.every(q => answers[q.id]?.trim())
  return <form className="stack" onSubmit={event => {
    event.preventDefault()
    if (answered) onAnswer(assessAnswers(questions, answers))
  }}>
    {questions.map((question, index) => <fieldset className="question-block stack" key={question.id}>
      <legend className="question-title"><span className="question-count">Pregunta {index + 1} de {questions.length}</span>{question.enunciado}</legend>
      {question.formato === 'corta' ? <div className="field"><label htmlFor={`respuesta-${question.id}`}>Su respuesta</label>
        <input id={`respuesta-${question.id}`} aria-describedby={`privacidad-${question.id}`} value={answers[question.id] || ''} onChange={event => setAnswers(previous => ({ ...previous, [question.id]: event.target.value }))} maxLength={200} required autoComplete="off" />
        <span id={`privacidad-${question.id}`} className="secondary-text">No escriba datos personales.</span>
      </div> : <div className="answer-options">{question.opciones.map((option, i) => <label className={`answer-option ${answers[question.id] === option ? 'selected' : ''}`} key={`${i}-${option}`}>
        <input type="radio" name={`respuesta-${question.id}`} value={option} checked={answers[question.id] === option} onChange={() => setAnswers(previous => ({ ...previous, [question.id]: option }))} required />
        <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + i)}</span><span>{option}</span>
      </label>)}</div>}
    </fieldset>)}
    <p className="secondary-text">{pilot ? 'Estas preguntas nos ayudan a evaluar el aprendizaje. No son una calificación.' : 'Tómese su tiempo. Responda todas las preguntas para continuar.'}</p>
    <div className="sticky-action"><button className="btn primary" disabled={!answered}>{pilot ? 'Continuar' : questions.length === 1 ? 'Ver la respuesta' : 'Ver las respuestas'}</button></div>
  </form>
}

function AnswerReview({ results }) {
  return <div className="stack">{results.map(({ question, correct }, index) => <section className={`card feedback-card ${correct ? 'success-panel' : 'reinforce-panel'}`} key={question.id}>
    <span className="question-count">Pregunta {index + 1} de {results.length}</span>
    <h2>{correct ? '✓ Su respuesta es correcta' : '! No pasa nada, seguimos aprendiendo'}</h2>
    <p>{question.enunciado}</p><p><strong>La respuesta adecuada:</strong><br />{question.respuesta_correcta}</p><p>{question.explicacion}</p>
  </section>)}</div>
}

function ModuleFlow({ module: currentModule, pilot }) {
  // Una revisión en otra pestaña no reemplaza un recorrido que ya se está respondiendo.
  const [module] = useState(currentModule)
  const { complete } = useApp()
  const [phase, setPhase] = useState(pilot ? 'pre' : 'capsule')
  const [results, setResults] = useState({})
  const [commitment, setCommitment] = useState('')
  const [committed, setCommitted] = useState(false)
  const started = useRef(false)
  const finished = useRef(false)
  const titleRef = useRef(null)
  const summary = summarizeAnswers(results.salida || [])

  useEffect(() => {
    if (!started.current) { started.current = true; void trackEvent({ tipo: 'inicio_modulo', modulo_id: module.id }) }
  }, [module.id])
  useEffect(() => { titleRef.current?.focus(); window.scrollTo(0, 0) }, [phase])
  function finish() {
    if (!finished.current) {
      complete(module.id, summary.correct, summary)
      void trackEvent({ tipo: 'fin_modulo', modulo_id: module.id })
      finished.current = true
    }
    setPhase('done')
  }
  function answer(type, answers) {
    for (const { question, correct } of answers) {
      void trackEvent({ tipo: 'respuesta', modulo_id: module.id, pregunta_id: question.id, fase: type, es_correcta: correct })
    }
    setResults(previous => ({ ...previous, [type]: answers }))
    if (type === 'pre') setPhase('capsule')
    else if (type === 'salida') setPhase('feedback')
    else finish()
  }
  const step = ['pre', 'capsule'].includes(phase) ? 1 : phase === 'salida' ? 2 : 3
  const exitCount = questionsFor(module, 'salida').length
  const phaseTitle = {
    pre: 'Antes de empezar', capsule: module.titulo, salida: 'Pruebe lo aprendido',
    feedback: summary.correct ? '¡Una idea más para su negocio!' : 'Vamos a revisarlo juntos',
    post: 'Para terminar el piloto', done: 'Un paso más. Bien hecho.',
  }[phase]
  return <div className="stack">
    <AppLink to="/temas" className="back-link">Volver a temas</AppLink>
    <div className="steps-header"><span>Paso {step} de 3</span><span>{step === 1 ? 'Lea' : step === 2 ? 'Responda' : 'Aprenda y actúe'}</span></div>
    <div className="step-bars" aria-hidden="true">{[1, 2, 3].map(n => <span key={n} className={n <= step ? 'filled' : ''} />)}</div>
    <h1 ref={titleRef} tabIndex={-1}>{phaseTitle}</h1>
    {module.estado === 'revision_pendiente' && <Notice>Contenido en revisión. Confirme la información en la fuente oficial.</Notice>}
    {phase === 'capsule' && <>
      <section className="key-ideas"><span className="eyebrow">Quédese con estas 3 ideas</span><ul className="check-list">{module.ideas_clave.map((idea, i) => <li key={i}>{idea}</li>)}</ul></section>
      <section className="reading-block"><h2>Qué significa</h2><p>{module.que_significa}</p></section>
      <section className="reading-block"><h2>Qué hago en mi negocio</h2><p>{module.que_hago}</p></section>
      <section className="example-block"><span className="eyebrow">{module.caso_puesto || 'Caso del puesto'}</span><h2>Un ejemplo del mercado</h2><p>{module.ejemplo}</p></section>
      <section className="reading-block"><h2>Qué debo verificar</h2><p>{module.que_verificar}</p></section>
      <Source module={module} /><Legal />
      <div className="sticky-action"><button className="btn primary" onClick={() => setPhase('salida')}>{exitCount === 1 ? 'Siguiente: una pregunta' : `Siguiente: ${exitCount} preguntas`}</button></div>
    </>}
    {['pre', 'salida', 'post'].includes(phase) && <Questions key={phase} questions={questionsFor(module, phase)} onAnswer={answers => answer(phase, answers)} pilot={phase !== 'salida'} />}
    {phase === 'feedback' && <>
      <p className="answer-summary">{summary.correctAnswers} de {summary.totalAnswers} respuestas acertadas. {summary.correct ? '¡Siga aprendiendo!' : 'Puede repasar con calma.'}</p>
      <AnswerReview results={results.salida} /><Source module={module} />
      <section className="card stack"><div><span className="eyebrow">Un pequeño compromiso · opcional</span><h2>¿Qué le gustaría hacer?</h2></div>
        {committed ? <p className="saved-message" role="status">✓ Su compromiso quedó guardado en este celular.</p> : <>
          <label className="field">Elija una acción<select value={commitment} onChange={e => setCommitment(e.target.value)}><option value="">Quiero elegir…</option><option>Consultaré la fuente oficial</option><option>Revisaré la información de mi negocio</option><option>Consultaré mis dudas con SUNAT</option></select></label>
          <button className="btn secondary" disabled={!commitment} onClick={() => { void trackEvent({ tipo: 'compromiso', modulo_id: module.id, detalle: commitment }); setCommitted(true) }}>Guardar mi compromiso</button>
        </>}
      </section><Legal />
      <div className="sticky-action"><button className="btn primary" onClick={() => pilot ? setPhase('post') : finish()}>{pilot ? 'Continuar con el piloto' : 'Terminar y guardar progreso'}</button></div>
    </>}
    {phase === 'done' && <>
      <section className="card success-panel"><span className="feedback-symbol" aria-hidden="true">✓</span><h2>Tema completado</h2><p>{summary.correct ? 'Lo domina. Puede regresar cuando lo necesite.' : 'Por reforzar. Puede repetirlo con calma cuando lo desee.'}</p></section>
      {pilot && <><h2>Lo aprendido en el piloto</h2>{['pre', 'post'].map(type => <section className="stack" key={type}><h2>{type === 'pre' ? 'Antes de aprender' : 'Después de aprender'}</h2><AnswerReview results={results[type]} /></section>)}<Source module={module} /></>}
      <AppLink className="btn primary" to="/progreso">Ver mi progreso</AppLink>
      <AppLink className="btn secondary" to="/temas">Volver a temas</AppLink>
      <button className="btn secondary" onClick={() => { finished.current = false; setResults({}); setCommitted(false); setCommitment(''); setPhase(pilot ? 'pre' : 'capsule'); void trackEvent({ tipo: 'inicio_modulo', modulo_id: module.id }) }}>Repetir módulo</button><Legal />
    </>}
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
