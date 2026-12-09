export function safeOfficialUrl(value) {
  try {
    const url = new URL(value)
    const official = url.hostname === 'gob.pe' || url.hostname.endsWith('.gob.pe')
    return url.protocol === 'https:' && official && !url.username && !url.password ? url.href : null
  } catch { return null }
}

export function moduleReady(module, pilot = false) {
  const questions = [...(module.preguntas || [])].sort((a, b) => a.orden - b.orden)
  const questionReady = type => {
    const q = questions.find(item => item.tipo === type)
    return q?.enunciado?.trim() && q.explicacion?.trim() && q.respuesta_correcta?.trim() &&
      (q.formato === 'corta' || (q.formato === 'opcion' && q.opciones?.filter(x => x.trim()).length >= 2 && q.opciones.includes(q.respuesta_correcta)))
  }
  return Boolean(['que_significa', 'que_hago', 'ejemplo', 'que_verificar', 'fuente_nombre', 'fecha_revision', 'responsable'].every(key => module[key]?.trim()) &&
    safeOfficialUrl(module.fuente_url) && module.ideas_clave?.length === 3 && module.ideas_clave.every(idea => idea.trim()) &&
    questionReady('salida') && (!pilot || (questionReady('pre') && questionReady('post'))))
}

export function normalizeAnswer(value) {
  return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ')
}
