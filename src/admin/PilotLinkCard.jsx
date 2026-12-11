import { useRef, useState } from 'react'

export default function PilotLinkCard({ slug }) {
  const inputRef = useRef(null)
  const [copyState, setCopyState] = useState({ url: '', status: '' })
  const link = new URL(slug ? `/modulo/${encodeURIComponent(slug)}` : '/', window.location.origin)
  link.searchParams.set('piloto', '1')
  const url = link.href
  const status = copyState.url === url ? copyState.status : ''

  async function copyLink() {
    setCopyState({ url, status: 'copying' })
    try {
      await navigator.clipboard.writeText(url)
      setCopyState({ url, status: 'copied' })
    } catch {
      setCopyState({ url, status: 'failed' })
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }

  return <section className="card stack pilot-link-card" aria-labelledby={slug ? 'piloto-tema-title' : 'piloto-general-title'}>
    <div><span className="eyebrow">Invitar a los participantes</span><h2 id={slug ? 'piloto-tema-title' : 'piloto-general-title'}>Prueba piloto{slug ? ' de este tema' : ''}</h2></div>
    <p>{slug ? 'Este enlace abre directamente este tema en modo piloto.' : 'Este enlace abre Fiscaliza en modo piloto para elegir un tema.'} Envíelo por WhatsApp; el visitante solo tiene que abrirlo.</p>
    <label className="field">Enlace para compartir<input ref={inputRef} type="text" value={url} readOnly onFocus={event => event.target.select()} spellCheck={false} /></label>
    <button className="btn secondary" type="button" onClick={copyLink} disabled={status === 'copying'}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V3H4v13h4" /></svg>
      {status === 'copying' ? 'Copiando enlace…' : 'Copiar enlace del piloto'}
    </button>
    <p className={`pilot-copy-status ${status === 'copied' ? 'saved-message' : 'secondary-text'}`} role="status">
      {status === 'copied' ? '✓ Enlace copiado. Ya puede enviarlo por WhatsApp.' : status === 'failed' ? 'No se pudo copiar automáticamente. El enlace quedó seleccionado; cópielo desde el campo.' : ''}
    </p>
  </section>
}
