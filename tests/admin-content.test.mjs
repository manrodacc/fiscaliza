import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { prepareModule, saveModule } from '../src/lib/adminContent.js'
import { moduleReady } from '../src/lib/content.js'
const [seed] = JSON.parse(await readFile(new URL('../supabase/contenido_inicial.json', import.meta.url), 'utf8'))
function content() {
  const { preguntas, ...module } = seed
  return {
    module: { ...module, responsable: 'Equipo de prueba', fecha_revision: '2026-12-10', estado: 'publicado' },
    questions: preguntas.map((q, i) => ({ ...q, id: `pregunta-${i}`, formato: 'opcion', orden: 1 })),
  }
}

// Doble de persistencia con fallos controlados para comprobar guardados parciales.
function database({ failQuestions = false, failDelete = false, omitQuestion = false, noPermission = false } = {}) {
  const state = { module: null, questions: [], log: [], inserts: 0 }
  return {
    state,
    from(table) {
      let operation, payload, selected = false
      const chain = {
        update(value) { operation = 'update'; payload = value; return chain },
        insert(value) { operation = 'insert'; payload = value; return chain },
        upsert(value) { operation = 'upsert'; payload = value; return chain },
        delete() { operation = 'delete'; return chain },
        eq() { return chain }, in() { return chain }, select() { selected = true; return chain }, single() { return chain },
        then(resolve, reject) {
          return Promise.resolve().then(() => {
            state.log.push({ table, operation, payload })
            if (noPermission) return { error: { code: '42501' } }
            if (table === 'modulos') {
              if (operation === 'insert') state.inserts += 1
              state.module = { id: 'modulo-guardado', ...state.module, ...payload }
              return { data: selected ? { ...state.module } : null, error: null }
            }
            if (operation === 'upsert') {
              if (failQuestions) return { error: { message: 'sin conexión' } }
              state.questions = structuredClone(payload)
              return { data: omitQuestion ? [] : payload.map(q => ({ id: q.id })), error: null }
            }
            if (operation === 'delete' && failDelete) return { error: { code: '23503' } }
            return { data: null, error: null }
          }).then(resolve, reject)
        },
      }
      return chain
    },
  }
}

test('guardar conserva todas las preguntas nuevas y publica solo después de guardarlas', async () => {
  const value = content()
  value.questions.push({ ...value.questions[1], id: 'nueva', orden: 2 })
  const client = database()
  await saveModule(client, { id: 'existente', ...prepareModule(value.module, value.questions) })
  assert.equal(client.state.questions.length, 4)
  assert.equal(client.state.module.estado, 'publicado')
  assert.equal(client.state.log[0].payload.estado, 'borrador')
  assert.equal(client.state.log.at(-1).payload.estado, 'publicado')
  assert.deepEqual(client.state.questions.map(q => q.id), value.questions.map(q => q.id))
})

test('publica con solo preguntas de salida sin exigir preguntas del piloto', async () => {
  const value = content()
  value.questions = value.questions.filter(q => q.tipo === 'salida')
  const prepared = prepareModule(value.module, value.questions)
  const client = database()
  await saveModule(client, { id: 'existente', ...prepared })
  assert.equal(client.state.module.estado, 'publicado')
  assert.equal(moduleReady({ ...prepared.module, preguntas: prepared.questions }), true)
  assert.equal(moduleReady({ ...prepared.module, preguntas: prepared.questions }, true), false)
})

test('convertir todas las preguntas pre y post a salida no impide guardar ni publicar', async () => {
  const value = content()
  value.questions = value.questions.map((q, index) => ({ ...q, tipo: 'salida', orden: index + 1 }))
  const client = database()
  await saveModule(client, { id: 'existente', ...prepareModule(value.module, value.questions) })
  assert.equal(client.state.questions.length, 3)
  assert.ok(client.state.questions.every(q => q.tipo === 'salida'))
  assert.equal(client.state.module.estado, 'publicado')
})

test('los avisos de publicación nombran los campos que realmente faltan', () => {
  const value = content()
  value.questions = value.questions.filter(q => q.tipo === 'salida')
  value.module.responsable = ''
  value.module.fecha_revision = ''
  assert.throws(() => prepareModule(value.module, value.questions), error => {
    assert.match(error.message, /Responsable de la revisión/)
    assert.match(error.message, /Fecha de revisión/)
    assert.doesNotMatch(error.message, /pre, salida y post/)
    return true
  })
  value.module.responsable = 'Equipo'
  value.module.fecha_revision = '2026-12-10'
  value.questions = []
  assert.throws(() => prepareModule(value.module, value.questions), /al menos una pregunta de Salida/)
})

test('un fallo o una respuesta incompleta al guardar preguntas nunca se anuncia como éxito', async () => {
  for (const failure of [{ failQuestions: true }, { omitQuestion: true }]) {
    const client = database(failure)
    const value = content()
    await assert.rejects(saveModule(client, { id: null, ...prepareModule(value.module, value.questions) }), error => {
      assert.equal(error.moduleId, 'modulo-guardado')
      assert.equal(error.draftSaved, true)
      assert.match(error.message, /borrador/)
      return true
    })
    assert.equal(client.state.module.estado, 'borrador')
    assert.equal(client.state.inserts, 1)
  }
})

test('una eliminación rechazada mantiene el módulo privado y explica las referencias', async () => {
  const client = database({ failDelete: true })
  const value = content()
  await assert.rejects(saveModule(client, { id: 'existente', ...prepareModule(value.module, value.questions), deleted: ['anterior'] }), /registros relacionados.*borrador/)
  assert.equal(client.state.module.estado, 'borrador')
})

test('un rechazo de permisos no afirma que el módulo se haya guardado', async () => {
  const client = database({ noPermission: true })
  const value = content()
  await assert.rejects(saveModule(client, { id: 'existente', ...prepareModule(value.module, value.questions) }), error => {
    assert.equal(error.draftSaved, false)
    assert.match(error.message, /no tiene permiso/)
    return true
  })
  assert.equal(client.state.module, null)
})

test('normaliza espacios de opciones y respuesta correcta antes de guardarlas', () => {
  const value = content()
  const q = value.questions[0]
  q.opciones = q.opciones.map(option => ` ${option} `)
  q.respuesta_correcta = ` ${q.respuesta_correcta} `
  const prepared = prepareModule(value.module, value.questions)
  assert.ok(prepared.questions[0].opciones.includes(prepared.questions[0].respuesta_correcta))
  assert.equal(prepared.questions[0].opciones.some(option => option.startsWith(' ')), false)
})

test('no publica preguntas incompletas, repetidas o con orden inválido', () => {
  for (const change of [
    value => { value.questions[0].opciones = ['Sí', ' si '] },
    value => { value.questions[0].orden = 1.5 },
    value => { value.questions[0].explicacion = '' },
    value => { value.questions.find(q => q.tipo === 'post').enunciado = value.questions.find(q => q.tipo === 'pre').enunciado },
  ]) {
    const value = content(); change(value)
    assert.throws(() => prepareModule(value.module, value.questions))
  }
})
