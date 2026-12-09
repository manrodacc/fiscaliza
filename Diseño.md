---
name: fiscaliza-diseno-movil
description: Guía de diseño visual de FISCALIZA, mobile-first, moderno y pensado para comerciantes adultos mayores con poca experiencia digital. Usar SIEMPRE que se cree o modifique cualquier componente, pantalla, color, tipografía, botón, formulario, tarjeta, semáforo o estilo con Tailwind en FISCALIZA, y cuando se revise accesibilidad, legibilidad o usabilidad en celular, aunque el usuario solo diga "mejora el diseño" o "hazlo más bonito".
---

# FISCALIZA: diseño móvil, moderno y accesible

## 1. Principio rector
El usuario típico es un **comerciante de mercado, a menudo mayor de 50 años, con celular de gama media, sol directo, poco tiempo y manos ocupadas**. Moderno no significa pequeño ni sofisticado: significa **limpio, amplio, claro y sin fricción**.

> Una pantalla = una idea = una acción principal.

Diseñar **primero para 360 px de ancho**. Escritorio solo es una versión centrada (`max-w-md mx-auto` o `max-w-2xl`).

## 2. Reglas no negociables

| Regla | Valor |
|---|---|
| Tamaño de texto base | **18 px mínimo** (`text-lg`), idealmente 20 px en lectura |
| Texto secundario | Nunca menor a **16 px** (`text-base`) |
| Títulos | 28–32 px, `font-bold` |
| Área táctil | **Mínimo 56 px de alto** (`min-h-14`), ideal 64 px en el botón principal |
| Separación entre botones | **≥ 12 px** (`gap-3`) |
| Contraste texto/fondo | **≥ 7:1** (AAA) en texto normal; nunca menos de 4.5:1 |
| Interlineado | `leading-relaxed` (1.6) |
| Ancho de línea | ≤ 60 caracteres (`max-w-prose`) |
| Pasos por tema | Máximo 3 |
| Información solo por color | **Prohibido**: siempre ícono + texto |

## 3. Paleta (Tailwind v4)
Tono cálido y confiable (verde azulado), sobre fondo crema que cansa menos la vista que el blanco puro.

Definir en `src/index.css`:

```css
@import "tailwindcss";

@theme {
  --color-fondo: #faf8f3;        /* crema */
  --color-superficie: #ffffff;
  --color-texto: #1c1917;        /* casi negro */
  --color-texto-suave: #44403c;  /* contraste 9:1 sobre fondo */
  --color-primario: #115e59;     /* teal-800, texto blanco encima 7.6:1 */
  --color-primario-hover: #134e4a;
  --color-acento: #b45309;       /* ámbar oscuro para avisos */
  --color-ok: #166534;           /* verde */
  --color-ok-fondo: #dcfce7;
  --color-alerta: #92400e;       /* amarillo/ámbar */
  --color-alerta-fondo: #fef3c7;
  --color-neutro: #44403c;       /* gris */
  --color-neutro-fondo: #e7e5e4;
  --color-error: #991b1b;
  --color-error-fondo: #fee2e2;
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

html { font-size: 18px; }
body { background: var(--color-fondo); color: var(--color-texto); }
```

Usar tokens así: `bg-primario text-white`, `bg-superficie`, `text-texto-suave`.

**Tipografía:** fuente del sistema (carga instantánea, cero datos extra). Evitar fuentes decorativas, cursivas y textos en mayúsculas largos.

## 4. Estilo "moderno"
- **Tarjetas** blancas con `rounded-2xl`, `shadow-sm`, borde `border border-stone-200` y mucho padding (`p-5`).
- **Bordes redondeados grandes** (`rounded-xl` a `rounded-2xl`) en botones y tarjetas.
- **Espacio en blanco generoso**: secciones separadas por `space-y-6`.
- **Íconos grandes con etiqueta** (emoji o `lucide-react` a 28–32 px), nunca ícono solo.
- **Una sola fuente, 3 pesos** como máximo (normal, semibold, bold).
- Transiciones suaves de 150 ms; respetar `prefers-reduced-motion`.
- Sin gradientes llamativos, sin sombras duras, sin fondos con imagen detrás de texto.

## 5. Componentes base

### Botón principal (CTA)
```jsx
<button className="w-full min-h-16 rounded-2xl bg-primario px-6 text-xl font-bold text-white
  shadow-sm active:scale-[0.98] hover:bg-primario-hover
  focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-acento">
  Empezar
</button>
```

### Botón secundario
```jsx
<button className="w-full min-h-14 rounded-2xl border-2 border-primario bg-superficie px-6
  text-lg font-semibold text-primario active:scale-[0.98]">
  Repetir módulo
</button>
```

### Tarjeta de módulo
```jsx
<button className="flex w-full items-center gap-4 rounded-2xl border border-stone-200 bg-superficie
  p-5 text-left shadow-sm active:scale-[0.99]">
  <span className="text-4xl" aria-hidden>🪪</span>
  <span className="flex-1">
    <span className="block text-xl font-bold">Mi negocio y el RUC</span>
    <span className="block text-base text-texto-suave">2 minutos</span>
  </span>
  {/* <Semaforo estado="gris" /> */}
</button>
```

### Semáforo (ícono + texto + color)
| Estado | Texto | Ícono | Clases |
|---|---|---|---|
| verde | "Lo domina" | ✓ | `bg-ok-fondo text-ok` |
| amarillo | "Por reforzar" | ! | `bg-alerta-fondo text-alerta` |
| gris | "Sin revisar" | – | `bg-neutro-fondo text-neutro` |

Estilo: píldora `rounded-full px-3 py-1 text-base font-semibold`.

### Opción de respuesta
Tarjeta grande tocable, `min-h-16`, `border-2`, con letra o círculo a la izquierda. Al elegir: borde primario y fondo suave. En el feedback: correcta `border-ok bg-ok-fondo` + "✓ Correcta"; incorrecta `border-error bg-error-fondo` + "✗ No es esta". Nunca solo color.

### Barra de progreso
Alta (`h-4`), `rounded-full`, con texto encima: **"Paso 2 de 3"**. Los números siempre visibles.

### Aviso legal
Caja con `bg-alerta-fondo`, `border-l-4 border-acento`, `p-4`, texto 16 px: *"Esta información es orientativa y no sustituye asesoría individual. La normativa puede cambiar."*

## 6. Estructura de pantalla móvil
```
┌──────────────────────┐
│ Encabezado simple    │  logo/nombre + botón "Inicio"
├──────────────────────┤
│ Progreso: Paso 1 de 3│
│                      │
│ Contenido (1 idea)   │  scrolleable
│                      │
├──────────────────────┤
│ [ BOTÓN PRINCIPAL ]  │  fijo abajo, con safe-area
└──────────────────────┘
```
- CTA fijo abajo: `sticky bottom-0 bg-fondo/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]`.
- Contenedor: `mx-auto min-h-dvh max-w-md px-4`.
- Navegación **siempre visible** para volver; un botón "Atrás" con texto, no solo flecha.

## 7. Lenguaje de la interfaz
- Frases **cortas** (máx. 15 palabras), en voz activa.
- Trato **respetuoso y consistente**: usar *"usted"* en instrucciones (decidir una vez y mantenerlo en todo el sitio).
- Verbos claros en botones: **"Empezar"**, **"Siguiente"**, **"Ver la respuesta"**, **"Consultar fuente oficial"**.
- Sin jerga: no "dashboard", "módulo" sí se entiende; evitar "feedback", "onboarding", "tooltip".
- Errores amables: *"No pasa nada, vamos a revisarlo juntos."* Nunca *"Incorrecto"* a secas.
- Explicar cada término tributario en la misma frase (ej. "RUC: el número que identifica su negocio ante SUNAT").

## 8. Accesibilidad mínima
- `lang="es"` en `index.html` y `<meta name="viewport" content="width=device-width, initial-scale=1">`. **No bloquear el zoom.**
- Orden lógico de foco, `focus-visible` con contorno grueso.
- Todo ícono decorativo con `aria-hidden`; botones con texto o `aria-label`.
- Campos con `<label>` visible (no solo placeholder).
- Respetar `@media (prefers-reduced-motion: reduce)`.
- Texto alternativo o transcripción para todo video; las infografías descargables también como imagen con `alt`.
- Que la web funcione bien con **tamaño de fuente del sistema aumentado**: usar `rem`, no `px` fijos en alturas de texto.

## 9. Rendimiento (poca conexión)
- Sin librerías de UI pesadas ni fuentes web.
- Imágenes en WebP/SVG, con `loading="lazy"` y dimensiones fijas.
- Iconos: emoji o `lucide-react` importando solo los necesarios.
- Mostrar **esqueletos de carga** y un mensaje claro si falla la red: *"No hay conexión. Intente de nuevo."* con botón **"Reintentar"**.
- Objetivo: primera carga < 150 KB de JS comprimido.

## 10. Panel admin
Puede ser más denso (lo usa el equipo), pero mantiene: texto ≥ 16 px, botones ≥ 44 px, misma paleta. Usable en celular y en laptop. Formularios en una columna, con etiquetas arriba y botón **Guardar** fijo.

## 11. Cosas a evitar
- Texto gris claro sobre blanco, letra de 12–14 px, botones pequeños juntos.
- Menús hamburguesa escondidos, gestos (deslizar, mantener presionado), carruseles automáticos.
- Modales que tapan todo, temporizadores, mensajes que desaparecen solos.
- Rankings, puntajes comparativos o colores rojos que avergüencen.
- Información que dependa solo del color o del hover.
- Animaciones largas o con rebotes.

## 12. Lista de verificación antes de entregar una pantalla
- [ ] ¿Se lee bien a 360 px de ancho y con sol (contraste alto)?
- [ ] ¿Texto ≥ 18 px y botones ≥ 56 px?
- [ ] ¿Hay una sola acción principal, clara y abajo?
- [ ] ¿El semáforo y los estados tienen ícono + texto?
- [ ] ¿Está visible el aviso legal donde corresponde?
- [ ] ¿Un adulto mayor podría usarla sin explicación?
- [ ] ¿Carga rápido con conexión lenta y falla con gracia?

Funcionamiento y flujo: skill `fiscaliza-funcionamiento`. Datos: skill `fiscaliza-base-de-datos`.
