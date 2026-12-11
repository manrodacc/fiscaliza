import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { assessAnswers, moduleReady, normalizeAnswer, questionsFor, safeOfficialUrl, summarizeAnswers } from '../src/lib/content.js'
const seed = JSON.parse(await readFile(new URL('../supabase/contenido_inicial.json', import.meta.url), 'utf8'))
const ready = item => ({ ...item, responsable: 'Equipo de prueba', fecha_revision: '2026-12-09', preguntas: item.preguntas.map(q => ({ ...q, formato: 'opcion', orden: 1 })) })
test('los seis temas contienen cápsula completa y preguntas espejo distintas', () => {
  assert.equal(seed.length, 6)
  for (const item of seed) {
    assert.equal(moduleReady(ready(item), true), true, item.slug)
    assert.notEqual(item.preguntas.find(q => q.tipo === 'pre').enunciado, item.preguntas.find(q => q.tipo === 'post').enunciado)
  }
})
test('no inicia un recorrido incompleto ni un piloto sin preguntas espejo', () => {
  const item = ready(seed[0])
  assert.equal(moduleReady({ ...item, preguntas: [] }), false)
  assert.equal(moduleReady({ ...item, fuente_url: 'javascript:alert(1)' }), false)
  assert.equal(moduleReady({ ...item, responsable: ' ' }), false)
  const regular = { ...item, preguntas: item.preguntas.filter(q => q.tipo === 'salida') }
  assert.equal(moduleReady(regular), true)
  assert.equal(moduleReady(regular, true), false)
})
test('no habilita una pregunta con opciones o respuesta correcta incompletas', () => {
  const item = ready(seed[0])
  item.preguntas = [{ ...item.preguntas.find(q => q.tipo === 'salida'), respuesta_correcta: 'Otra respuesta' }]
  assert.equal(moduleReady(item), false)
  item.preguntas[0].formato = 'corta'
  assert.equal(moduleReady(item), true)
})
test('restringe enlaces a fuentes oficiales HTTPS sin credenciales', () => {
  assert.ok(safeOfficialUrl('https://www.sunat.gob.pe/'))
  assert.ok(safeOfficialUrl('https://gob.pe/114269'))
  for (const value of ['https://sunat.gob.pe.ejemplo.com', 'https://falso-gob.pe', 'http://sunat.gob.pe', 'https://usuario:clave@sunat.gob.pe', 'javascript:alert(1)', '']) assert.equal(safeOfficialUrl(value), null)
})
test('respuestas cortas toleran espacios, mayúsculas y tildes', () => {
  assert.equal(normalizeAnswer('  RÉGIMEN   Tributario '), normalizeAnswer('regimen tributario'))
  assert.notEqual(normalizeAnswer('boleta'), normalizeAnswer('factura'))
})

test('todas las preguntas nuevas se muestran en su fase y en el orden guardado', () => {
  const module = { preguntas: [
    { id: 'b', tipo: 'salida', orden: 2 }, { id: 'post2', tipo: 'post', orden: 2 },
    { id: 'a', tipo: 'salida', orden: 1 }, { id: 'post1', tipo: 'post', orden: 1 },
    { id: 'pre', tipo: 'pre', orden: 1 },
  ] }
  assert.deepEqual(questionsFor(module, 'salida').map(q => q.id), ['a', 'b'])
  assert.deepEqual(questionsFor(module, 'post').map(q => q.id), ['post1', 'post2'])
  assert.deepEqual(questionsFor(module, 'pre').map(q => q.id), ['pre'])
  assert.equal(module.preguntas[0].id, 'b', 'no modifica el orden del contenido recibido')
})

test('una segunda pregunta inválida no queda oculta detrás de la primera válida', () => {
  const module = ready(seed[0])
  module.preguntas.push({ ...module.preguntas.find(q => q.tipo === 'salida'), id: 'nueva', orden: 2, explicacion: '' })
  assert.equal(moduleReady(module), false)
  module.preguntas.at(-1).explicacion = 'Explicación completa'
  assert.equal(moduleReady(module), true)
})

test('el progreso y la revisión consideran cada respuesta, incluso de formato mixto', () => {
  const questions = [
    { id: 'opcion', formato: 'opcion', respuesta_correcta: 'Consultar SUNAT' },
    { id: 'corta', formato: 'corta', respuesta_correcta: 'Régimen tributario' },
  ]
  const results = assessAnswers(questions, { opcion: 'Otra opción', corta: ' REGIMEN   TRIBUTARIO ' })
  assert.deepEqual(results.map(result => result.correct), [false, true])
  assert.deepEqual(summarizeAnswers(results), { correct: false, correctAnswers: 1, totalAnswers: 2 })
  assert.equal(summarizeAnswers(assessAnswers(questions, { opcion: 'Consultar SUNAT', corta: 'Régimen tributario' })).correct, true)
  assert.equal(summarizeAnswers([]).correct, false)
})
