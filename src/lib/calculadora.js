export const TASA_TOTAL = 0.18
export const FECHA_REVISION = '10 de diciembre de 2026'
export const REVISION_VERIFICADA = true
export const FUENTE_IGV = 'https://emprender.sunat.gob.pe/principales-impuestos/impuesto-general-las-ventas-igv/impuesto-general-las-ventas'
export const TASA_TEXTO = new Intl.NumberFormat('es-PE', { style: 'percent', maximumFractionDigits: 2 }).format(TASA_TOTAL)

export function leerPrecio(value) {
  const text = value.trim()
  // Precios en soles, sin separadores de miles y con hasta dos decimales.
  if (!/^(?:\d+(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(text)) return null
  const [whole, fraction = ''] = text.replace(',', '.').split('.')
  const cents = Number(whole || '0') * 100 + Number(fraction.padEnd(2, '0'))
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null
}

export function calcularEjemplo(value, incluyeIgv = false) {
  const inputCents = leerPrecio(value)
  if (inputCents === null) return null
  const baseCents = incluyeIgv ? Math.round(inputCents / (1 + TASA_TOTAL)) : inputCents
  const totalCents = incluyeIgv ? inputCents : baseCents + Math.round(baseCents * TASA_TOTAL)
  if (!Number.isSafeInteger(totalCents)) return null
  return { base: baseCents / 100, igv: (totalCents - baseCents) / 100, total: totalCents / 100 }
}
