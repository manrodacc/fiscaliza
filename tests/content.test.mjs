import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { moduleReady, normalizeAnswer, safeOfficialUrl } from '../src/lib/content.js'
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
