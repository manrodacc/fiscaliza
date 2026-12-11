export function safeOfficialUrl(value) {
  try {
    const url = new URL(value)
    const official = url.hostname === 'gob.pe' || url.hostname.endsWith('.gob.pe')
    return url.protocol === 'https:' && official && !url.username && !url.password ? url.href : null
  } catch { return null }
}

export function moduleReady(module, pilot = false) {
  const questionReady = type => {
    const questions = questionsFor(module, type)
    return questions.length > 0 && questions.every(questionValid)
  }
  return Boolean(['que_significa', 'que_hago', 'ejemplo', 'que_verificar', 'fuente_nombre', 'fecha_revision', 'responsable'].every(key => module[key]?.trim()) &&
    safeOfficialUrl(module.fuente_url) && module.ideas_clave?.length === 3 && module.ideas_clave.every(idea => idea.trim()) &&
    questionReady('salida') && (!pilot || (questionReady('pre') && questionReady('post'))))
}

export function questionsFor(module, type) {
  return (module.preguntas || []).filter(q => q.tipo === type)
    .sort((a, b) => Number(a.orden) - Number(b.orden) || String(a.id || a.enunciado).localeCompare(String(b.id || b.enunciado)))
}

export function questionValid(q) {
  if (!q.enunciado?.trim() || !q.explicacion?.trim() || !q.respuesta_correcta?.trim()) return false
  if (q.formato === 'corta') return true
  const options = (q.opciones || []).map(option => option.trim()).filter(Boolean)
  return q.formato === 'opcion' && options.length >= 2 &&
    new Set(options.map(normalizeAnswer)).size === options.length && options.includes(q.respuesta_correcta.trim())
}

export function assessAnswers(questions, answers) {
  return questions.map(question => ({
    question,
    correct: question.formato === 'corta'
      ? normalizeAnswer(answers[question.id] || '') === normalizeAnswer(question.respuesta_correcta)
      : (answers[question.id] || '').trim() === question.respuesta_correcta.trim(),
  }))
}

export function summarizeAnswers(results) {
  const correctAnswers = results.filter(result => result.correct).length
  return { correct: results.length > 0 && correctAnswers === results.length, correctAnswers, totalAnswers: results.length }
}

export function normalizeAnswer(value) {
  return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ')
}
