---
name: fiscaliza-funcionamiento
description: Explica cómo funciona la web FISCALIZA (plataforma de microaprendizaje tributario para comerciantes del mercado La Hermelinda, Trujillo). Usar SIEMPRE que se vaya a crear, modificar o depurar pantallas, flujos, rutas, lógica de progreso, semáforo, preguntas, pretest/postest, compromiso de acción, encuesta, panel admin o dashboard de FISCALIZA, aunque el usuario no mencione la palabra "funcionamiento". Define qué hace cada pantalla, el flujo del usuario, reglas de negocio y qué queda fuera de alcance.
---

# FISCALIZA: funcionamiento de la web

## 1. Qué es
Web móvil de **microaprendizaje tributario** para comerciantes del mercado La Hermelinda (Trujillo). Convierte información oficial de SUNAT en **cápsulas de 1–2 minutos**, con ejemplo del mercado, pregunta de comprobación y retroalimentación con fuente oficial.

- Es un **prototipo académico** (curso Aplicaciones Informáticas Contables, UPAO).
- **No reemplaza** a SUNAT ni a un contador.
- **El usuario público no tiene cuenta.** Solo el admin inicia sesión.
- Stack: React + Vite + Tailwind CSS + Supabase, desplegado en Vercel.

## 2. Dos áreas de la app

| Área | Quién | Acceso |
|---|---|---|
| Web pública | Comerciantes | Enlace o QR, sin login |
| Panel admin | Equipo del proyecto | `/admin` con email y contraseña (Supabase Auth) |

## 3. Rutas

| Ruta | Pantalla |
|---|---|
| `/` | Inicio |
| `/temas` | Selector de los 6 módulos |
| `/modulo/:slug` | Recorrido del módulo (cápsula, pregunta, feedback) |
| `/progreso` | Tablero de progreso y semáforo |
| `/calculadora` | Demo educativa para separar el IGV de un precio ficticio |
| `/encuesta` | Encuesta de usabilidad |
| `/verifica` | Verifica antes de compartir (enlaces oficiales) |
| `/admin/login` | Login admin |
| `/admin` | Lista de módulos |
| `/admin/modulos/:id` | Editor de módulo y sus preguntas |
| `/admin/dashboard` | Indicadores del piloto |

Vercel necesita `vercel.json` con rewrite a `/` para que estas rutas no den 404.

## 4. Los 6 módulos
1. Mi negocio y el RUC
2. ¿Qué régimen me corresponde?
3. Comprobantes sin confusión
4. Comprar con sustento
5. Fechas y obligaciones
6. Mitos vs. información oficial

Los módulos **viven en la base de datos**, no en el código. El admin los crea y edita.

## 5. Flujo del usuario (máximo 3 pasos por tema)

```
Inicio → Temas → [Paso 1: Cápsula] → [Paso 2: Pregunta] → [Paso 3: Feedback + Fuente + Compromiso] → Progreso
```

### Paso 1: Cápsula
Estructura **fija** con estos bloques, en este orden:
1. **Qué significa**
2. **Qué hago en mi negocio**
3. **Ejemplo** (el "Caso del puesto": frutas, abarrotes, transporte o compra de mercadería)
4. **Qué debo verificar**
5. **Fuente oficial** (enlace + fecha de revisión)

Más **3 ideas clave** destacadas arriba. Debe leerse en 1–2 minutos. Mostrar siempre el aviso: *"La normativa puede cambiar. Verifique en la fuente oficial."*

### Paso 2: Pregunta de salida
Una o más preguntas **situacionales**, de selección (opciones) o de respuesta corta. Se muestran todas las preguntas de salida según su orden, dentro del paso 2. El usuario no puede avanzar hasta responderlas todas, pero **no hay penalización**.

### Paso 3: Retroalimentación
- Revisa cada respuesta y explica si acertó, **sin tono de reproche**.
- Explica **por qué** esa opción es la adecuada.
- Muestra **fuente y fecha de revisión**.
- Ofrece el botón **"Consultar fuente oficial"** (registra clic).
- Ofrece el **Compromiso de acción** voluntario (ej. "Revisaré mi régimen", "Consultaré la fuente oficial"). Se puede omitir.
- Botones: **Repetir módulo** y **Volver a temas**.

## 6. Modo piloto (pretest y postest)
Se activa con el parámetro `?piloto=1` en la URL (el QR del piloto lo incluye). Fuera del piloto, esos pasos no aparecen. El visitante no tiene que escribir el parámetro: el administrador usa **Copiar enlace del piloto** en la lista de módulos o en el editor y comparte ese enlace. Se utiliza automáticamente el dominio actual de la web.

- **Antes de la cápsula:** todas las **preguntas "pre"** del módulo, según su orden.
- **Después del feedback:** todas las **preguntas "post"**, de dificultad equivalente a las pre, pero **no idénticas**.
- El protocolo del informe: pretest de 5–6 preguntas, uso de 2–3 módulos en 10–15 min, postest equivalente.
- Las respuestas se guardan como eventos con `fase = 'pre'` o `'post'`.
- Las preguntas pre y post son necesarias solo para el piloto. No son requisito para publicar el recorrido normal, que necesita al menos una pregunta de salida y la cápsula completa.

## 7. Progreso y semáforo
El progreso se guarda **en el celular** (localStorage) y los eventos se envían **de forma anónima** a Supabase.

**Semáforo por módulo** (siempre con ícono y texto, no solo color):

| Estado | Condición |
|---|---|
| Verde | Módulo completado y todas las preguntas de salida correctas |
| Amarillo | Módulo completado con al menos un error: **por reforzar** |
| Gris | Aún no revisado |

Reglas:
- El semáforo mide **comprensión**, nunca formalidad ni cumplimiento tributario.
- **No hay ranking público** ni comparación entre usuarios.
- El tablero muestra: módulos completados (ej. "3 de 6"), % de aciertos de todas las preguntas respondidas y lista de temas por reforzar.
- El contenido se vuelve a consultar al cambiar de pantalla o regresar a la pestaña. Un recorrido ya iniciado conserva sus preguntas para no perder respuestas; para tomar la nueva versión, el visitante vuelve a Temas y abre el módulo otra vez.

## 8. Eventos que se registran (anónimos)

| Evento (`tipo`) | Cuándo |
|---|---|
| `inicio_modulo` | Al abrir la cápsula |
| `fin_modulo` | Al terminar el feedback |
| `respuesta` | Al responder (con `fase`, `pregunta_id`, `es_correcta`) |
| `clic_fuente` | Al pulsar "Consultar fuente oficial" |
| `compromiso` | Al registrar un compromiso (`detalle` con el texto) |

Más la **encuesta de usabilidad** (puntaje 1–5 y comentario abierto "¿Qué fue confuso?").

**Nunca** registrar nombres, RUC, claves SOL, montos de ventas, teléfono ni nada identificable.

## 9. Sesión anónima
Al primer ingreso: generar `crypto.randomUUID()`, guardarlo en localStorage (`fiscaliza_sesion_id`) e insertarlo en `sesiones`. Se reutiliza en todos los eventos. Sin login, sin cookies de terceros.

## 10. Reglas de contenido
- Cada módulo tiene **responsable, fecha de revisión, fuente oficial y aviso de cambio normativo**.
- **Nunca asignar un régimen automáticamente.** Se explican criterios y se envía al canal SUNAT.
- Estado `revision_pendiente` → se muestra con aviso visible "Contenido en revisión".
- Estado `suspendido` o `borrador` → no se muestra al público.
- Avisos permanentes: *"Este contenido no sustituye asesoría individual"* y *"La normativa puede cambiar"*.
- Lenguaje cotidiano; todo tecnicismo se explica en la misma línea.

## 11. Panel admin
- **Login** con Supabase Auth. Solo usuarios presentes en la tabla `admins` acceden; si no, mostrar "Sin permiso" y cerrar sesión.
- **Módulos:** crear, editar, reordenar (`orden`), cambiar estado, cambiar responsable y fecha de revisión.
- **Cápsula:** editar los 5 bloques + 3 ideas clave + caso del puesto.
- **Preguntas:** crear/editar/borrar por tipo (`pre`, `post`, `salida`), con opciones, respuesta correcta y explicación. Las de salida aparecen para todos; pre y post solo en piloto. Todas se muestran en su momento, según el orden. El editor ofrece enlaces para probar ambas vistas.
- **Dashboard:** 6 indicadores contra sus metas, comprensión y finalización por módulo, botón **Exportar CSV**.

### Indicadores y metas del piloto

| Indicador | Meta |
|---|---|
| Mejora de comprensión (postest − pretest) | ≥ 20 puntos porcentuales |
| Finalización de módulos | ≥ 70 % |
| Comprensión por tema | ≥ 75 % |
| Consulta de fuente oficial | ≥ 60 % |
| Intención de acción | ≥ 60 % |
| Usabilidad percibida | ≥ 4.0 / 5 |

Los datos salen de las vistas `v_indicadores`, `v_comprension_por_modulo` y `v_finalizacion_por_modulo`. Estas son metas de diseño, **no resultados obtenidos**; el dashboard solo muestra lo que realmente se midió.

## 12. Fuera de alcance
Registro de usuarios públicos, asesoría individual, cálculo de impuestos reales por pagar, conexión con SUNAT, medición del cumplimiento real, rankings, recopilación de datos personales.

## 13. Criterios de aceptación
- Un módulo se completa en **2–3 minutos** y **máximo 3 pasos**.
- Cada respuesta tiene retroalimentación **con fuente**.
- Funciona **sin login**, en un celular común y con conexión lenta.
- Los 6 módulos tienen contenido revisado antes del piloto.
- Un admin puede agregar un módulo nuevo sin tocar el código.

## 14. Estructura de carpetas sugerida
```
src/
├── lib/supabase.js
├── hooks/        useSesion.js, useProgreso.js, useModulos.js, useAdmin.js
├── components/   BotonGrande, TarjetaModulo, Semaforo, AvisoLegal, Capsula, Pregunta, Feedback
├── pages/        Inicio, Temas, Modulo, Progreso, Encuesta, Verifica
├── admin/        Login, ListaModulos, EditorModulo, Dashboard, RutaProtegida
└── App.jsx
```

## 15. Antes de dar por terminado un cambio
- ¿Respeta el máximo de 3 pasos y no pide datos personales?
- ¿Los avisos legales siguen visibles?
- ¿El semáforo usa ícono + texto?
- ¿Los eventos se insertan **sin `.select()`**?
- Para diseño visual, consultar también la skill `fiscaliza-diseno-movil`; para datos, `fiscaliza-base-de-datos`.

## Pantalla extra: Calculadora demo

La ruta `/calculadora` permite practicar con un precio ficticio y separar la tasa total de IGV e IPM revisada en SUNAT. Está fuera de los seis módulos, no forma parte del piloto ni de sus indicadores y no modifica el alcance del informe. No consulta Supabase, no registra eventos y no guarda montos. Usa avisos permanentes y enlaza a la fuente oficial; nunca calcula obligaciones reales ni recomienda regímenes. La tasa, fuente y fecha se mantienen en `src/lib/calculadora.js`; si la revisión queda pendiente, se oculta su pestaña y se bloquea el cálculo.
