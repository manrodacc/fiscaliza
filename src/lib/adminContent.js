import { moduleReady, normalizeAnswer, questionValid, safeOfficialUrl } from './content.js'

export function prepareModule(form, questions) {
  const module = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]))
  if (!module.titulo) throw new Error('Escriba el título del módulo.')
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(module.slug)) throw new Error('Use un slug con letras minúsculas, números y guiones.')
  if (!['borrador', 'publicado', 'revision_pendiente', 'suspendido'].includes(module.estado)) throw new Error('Seleccione un estado válido.')
  module.orden = Number(module.orden)
  if (!Number.isInteger(module.orden) || module.orden < 1) throw new Error('El orden del módulo debe ser un número entero mayor que cero.')
  if (module.fuente_url && !safeOfficialUrl(module.fuente_url)) throw new Error('La fuente debe ser una dirección HTTPS oficial de gob.pe o SUNAT.')
  module.fecha_revision = module.fecha_revision || null
  module.ideas_clave = (module.ideas_clave || []).map(idea => idea.trim())
  const prepared = questions.map((q, index) => {
    const question = {
      id: q.id, tipo: q.tipo, formato: q.formato, orden: Number(q.orden),
      enunciado: q.enunciado.trim(), respuesta_correcta: q.respuesta_correcta.trim(), explicacion: q.explicacion.trim(),
      opciones: q.formato === 'opcion' ? (q.opciones || []).map(option => option.trim()).filter(Boolean) : [],
    }
    if (!['pre', 'salida', 'post'].includes(question.tipo)) throw new Error(`Pregunta ${index + 1}: seleccione un momento válido.`)
    if (!Number.isInteger(question.orden) || question.orden < 1) throw new Error(`Pregunta ${index + 1}: el orden debe ser un número entero mayor que cero.`)
    if (!questionValid(question)) throw new Error(`Pregunta ${index + 1}: complete el enunciado, la explicación y la respuesta correcta. Use al menos dos opciones distintas si eligió opciones.`)
    return question
  })
  if (new Set(prepared.map(q => q.id)).size !== prepared.length) throw new Error('Hay preguntas repetidas. Vuelva a abrir el módulo.')
  if (module.estado === 'publicado') {
    if (!moduleReady({ ...module, preguntas: prepared }, true)) throw new Error('Para publicar, complete la cápsula, las tres ideas, fuente, responsable, fecha y preguntas pre, salida y post.')
    const pre = new Set(prepared.filter(q => q.tipo === 'pre').map(q => normalizeAnswer(q.enunciado)))
    if (prepared.some(q => q.tipo === 'post' && pre.has(normalizeAnswer(q.enunciado)))) throw new Error('Las preguntas pre y post deben ser diferentes, con dificultad equivalente.')
  }
  return { module, questions: prepared }
}

export async function saveModule(client, { id, module, questions, deleted = [] }) {
  let moduleId = id
  let draftSaved = false
  try {
    const draft = { ...module, estado: 'borrador' }
    const response = moduleId
      ? await client.from('modulos').update(draft).eq('id', moduleId).select('id').single()
      : await client.from('modulos').insert(draft).select('id').single()
    if (response.error) throw response.error
    moduleId = response.data.id
    draftSaved = true
    if (questions.length) {
      const { data, error } = await client.from('preguntas').upsert(questions.map(q => ({ ...q, modulo_id: moduleId }))).select('id')
      if (error) throw error
      if (questions.some(q => !data?.some(row => row.id === q.id))) throw new Error('No se confirmó el guardado de todas las preguntas. Vuelva a guardar.')
    }
    if (deleted.length) {
      const { error } = await client.from('preguntas').delete().in('id', deleted).eq('modulo_id', moduleId)
      if (error) throw error
    }
    const { data, error } = await client.from('modulos').update({ estado: module.estado }).eq('id', moduleId).select('id,estado').single()
    if (error) throw error
    if (data.estado !== module.estado) throw new Error('No se confirmó el estado del módulo. Vuelva a guardar.')
    return { id: moduleId, state: data.estado }
  } catch (error) {
    const message = error.code === '23505' ? 'El slug ya existe. Elija otro nombre para el enlace.'
      : error.code === '23503' ? 'No se pudo aplicar el cambio porque hay registros relacionados. Conserve la pregunta o revise sus referencias.'
      : error.code === '42501' ? 'Su cuenta no tiene permiso para guardar estos cambios.'
      : error.message?.startsWith('No se confirmó') ? error.message
      : 'No se completó el guardado. Revise su conexión e intente de nuevo.'
    throw Object.assign(new Error(`${message}${draftSaved ? ' El módulo queda como borrador hasta completar el guardado.' : ''}`), { moduleId, draftSaved })
  }
}
