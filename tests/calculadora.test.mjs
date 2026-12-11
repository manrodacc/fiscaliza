import test from 'node:test'
import assert from 'node:assert/strict'
import { calcularEjemplo, leerPrecio, TASA_TOTAL } from '../src/lib/calculadora.js'

test('100 sin IGV muestra 18 de IGV y 118 de total', () => {
  assert.equal(TASA_TOTAL, 0.18)
  assert.deepEqual(calcularEjemplo('100'), { base: 100, igv: 18, total: 118 })
})

test('118 con IGV separa una base de 100 y un IGV de 18', () => {
  assert.deepEqual(calcularEjemplo('118', true), { base: 100, igv: 18, total: 118 })
})

test('coma y punto decimal producen el mismo precio y resultado', () => {
  assert.equal(leerPrecio('45,50'), 4550)
  assert.deepEqual(calcularEjemplo('45,50'), calcularEjemplo('45.50'))
  assert.deepEqual(calcularEjemplo('45,50', true), { base: 38.56, igv: 6.94, total: 45.5 })
  assert.equal(leerPrecio(' 100 '), 10000)
  assert.equal(leerPrecio(',50'), 50)
})

test('vacíos, cero, negativos, texto, separadores ambiguos y desbordamientos no generan resultados', () => {
  for (const input of ['', ' ', '0', '0,00', '-5', 'abc', '100 soles', '1,000.50', '1.000,50', '45,5,0', 'Infinity', '1e309', '12345678901234567890', '0.001']) {
    assert.equal(calcularEjemplo(input), null, input)
    assert.equal(calcularEjemplo(input, true), null, input)
  }
})

test('el redondeo a centavos conserva base más IGV igual al total', () => {
  for (const value of ['0.01', '0.03', '1.05', '45.50', '99.99', '1000.99']) {
    for (const included of [false, true]) {
      const result = calcularEjemplo(value, included)
      assert.equal(Math.round(result.base * 100) + Math.round(result.igv * 100), Math.round(result.total * 100))
    }
  }
})
