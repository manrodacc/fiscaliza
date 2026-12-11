import { useState } from 'react'
import { Calculator, Info } from 'lucide-react'
import { PageHeading } from '../components/UI'
import { calcularEjemplo, FECHA_REVISION, FUENTE_IGV, REVISION_VERIFICADA, TASA_TEXTO } from '../lib/calculadora'

const soles = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export default function Calculadora() {
  const [price, setPrice] = useState('')
  const [included, setIncluded] = useState(false)
  const result = REVISION_VERIFICADA ? calcularEjemplo(price, included) : null
  const invalid = price.trim() !== '' && result === null

  return <div className="stack calculator-page">
    <PageHeading eyebrow="Practique con un ejemplo" title="Calculadora demo">Separe el IGV de un precio de ejemplo.</PageHeading>
    {REVISION_VERIFICADA ? <>
      <section className="card stack calculator-input">
        <div role="group" aria-label="¿El precio de ejemplo incluye IGV?" className="calculator-modes">
          <button type="button" className={`btn secondary ${!included ? 'selected' : ''}`} aria-pressed={!included} onClick={() => setIncluded(false)}>No incluye IGV</button>
          <button type="button" className={`btn secondary ${included ? 'selected' : ''}`} aria-pressed={included} onClick={() => setIncluded(true)}>Ya incluye IGV</button>
        </div>
        <div className="field">
          <label htmlFor="precio-ejemplo">Precio de ejemplo en soles</label>
          <input id="precio-ejemplo" type="text" inputMode="decimal" autoComplete="off" spellCheck={false} value={price}
            onChange={event => setPrice(event.target.value)} aria-invalid={invalid} aria-describedby={`precio-ayuda${invalid ? ' precio-error' : ''}`} />
          <span id="precio-ayuda" className="secondary-text">Use un precio ficticio, como 100 o 45,50. Hasta dos decimales, sin separadores de miles.</span>
        </div>
        {invalid && <p id="precio-error" className="form-error" role="alert">Escriba un número mayor que cero, por ejemplo 100 o 45.50.</p>}
      </section>
      <div aria-live="polite" aria-atomic="true" className="calculator-live">
        {result ? <section className="card calculator-result" aria-label="Resultado del ejemplo">
          <div className="inline-icon"><Calculator size={28} aria-hidden="true" /><h2>Así queda el ejemplo</h2></div>
          <dl className="calculator-amounts">
            <div><dt>Precio sin IGV</dt><dd>{soles.format(result.base)}</dd></div>
            <div><dt>IGV ({TASA_TEXTO})</dt><dd>{soles.format(result.igv)}</dd></div>
            <div className="calculator-total"><dt>Precio total</dt><dd>{soles.format(result.total)}</dd></div>
          </dl>
          <p className="secondary-text">El {TASA_TEXTO} es la tasa que se ve en los comprobantes (IGV más Impuesto de Promoción Municipal).</p>
        </section> : <p className="calculator-empty">Escriba un precio válido para ver el ejemplo.</p>}
      </div>
    </> : <section className="card"><h2>Revisión pendiente</h2><p>Estamos verificando la tasa en SUNAT antes de mostrar esta demo.</p></section>}
    <aside className="notice calculator-notice" aria-labelledby="ejemplo-aviso">
      <Info size={26} aria-hidden="true" /><div className="stack">
        <h2 id="ejemplo-aviso">Ejemplo para practicar</h2>
        <p>Esta demo <strong>no calcula lo que usted debe pagar</strong> a SUNAT ni reemplaza a un contador. No se guarda ningún monto.</p>
        <p>Algunos productos o actividades tienen reglas distintas (por ejemplo, ciertos alimentos pueden estar exonerados). Verifique su caso en la fuente oficial. La normativa puede cambiar.</p>
        <p>Tasa revisada el {FECHA_REVISION}.</p>
        <a className="text-link" href={FUENTE_IGV} target="_blank" rel="noopener noreferrer">Consultar fuente oficial (SUNAT)</a>
      </div>
    </aside>
    <p className="secondary-text">Esta práctica es independiente de los módulos y no cuenta en el piloto.</p>
  </div>
}
