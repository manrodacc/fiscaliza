const paths = {
  ruc: <><rect x="3" y="5" width="24" height="20" rx="3" /><circle cx="11" cy="13" r="3" /><path d="M6.5 21c.5-4 8.5-4 9 0M19 11h4m-4 5h4m-4 5h3" /></>,
  regimen: <><circle cx="15" cy="15" r="12" /><path d="m20 10-3 7-7 3 3-7Zm-5-7v3m12 9h-3M15 27v-3M3 15h3" /></>,
  comprobantes: <><path d="M7 3h16v24l-4-2-4 2-4-2-4 2ZM11 9h8m-8 5h8m-8 5h4" /></>,
  compras: <><path d="m3 5 3 1 3 15h15l3-11H7m3 7h15M12 10V5m8 5V5" /><circle cx="12" cy="26" r="1.5" /><circle cx="23" cy="26" r="1.5" /></>,
  fechas: <><rect x="4" y="6" width="22" height="21" rx="3" /><path d="M4 12h22M10 3v6m10-6v6m-9 11 3 3 6-7" /></>,
  mitos: <><circle cx="13" cy="13" r="9" /><path d="m20 20 7 7m-18-14 3 3 5-6" /></>,
}

export default function TopicIcon({ slug, fallback }) {
  const defaults = { ruc: '🪪', regimen: '🧭', comprobantes: '🧾', compras: '🛒', fechas: '📅', mitos: '🔎' }
  return paths[slug] && (!fallback || fallback === defaults[slug]) ? <svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[slug]}</svg> : <span aria-hidden="true">{fallback || '📘'}</span>
}
