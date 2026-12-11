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
  return publicationIssues(module).length === 0 && (!pilot || (questionReady('pre') && questionReady('post')))
}

export function publicationIssues(module) {
  const fields = {
    que_significa: 'Qué significa', que_hago: 'Qué hago en mi negocio', ejemplo: 'Ejemplo del mercado',
    que_verificar: 'Qué debo verificar', fuente_nombre: 'Nombre de la fuente',
    responsable: 'Responsable de la revisión', fecha_revision: 'Fecha de revisión',
  }
  const issues = Object.entries(fields).filter(([key]) => !module[key]?.trim()).map(([, label]) => label)
  if (!safeOfficialUrl(module.fuente_url)) issues.push('Enlace oficial válido')
  if (module.ideas_clave?.length !== 3 || !module.ideas_clave.every(idea => idea?.trim())) issues.push('las tres ideas clave')
  const exitQuestions = questionsFor(module, 'salida')
  if (!exitQuestions.length) issues.push('al menos una pregunta de Salida (para todos los visitantes)')
  else if (!exitQuestions.every(questionValid)) issues.push('completar todas las preguntas de Salida')
  return issues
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
