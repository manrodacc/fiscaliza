---
name: fiscaliza-base-de-datos
description: Referencia de la base de datos Supabase (PostgreSQL) de FISCALIZA. Usar SIEMPRE que se escriba código que lea o escriba datos (módulos, preguntas, sesiones, eventos, encuesta, admins), se hagan consultas con supabase-js, se calculen indicadores, se toquen políticas RLS o se agregue una tabla, columna o módulo nuevo. No adivinar nombres de tablas ni columnas: consultar este archivo primero.
---

# FISCALIZA: base de datos (Supabase)

El script completo está en `fiscaliza_supabase.sql`. Este documento explica **cómo está organizada** y **cómo usarla desde React**.

## 1. Idea general
Dos tipos de datos:
1. **Contenido** (lo edita el admin): `modulos` y `preguntas`.
2. **Datos del piloto** (anónimos, los genera el público): `sesiones`, `eventos`, `encuesta_usabilidad`.

Más `admins` para saber quién puede editar.

```
auth.users ──< admins (user_id)

modulos (1) ───< preguntas (N)
   │
   └──< eventos >── sesiones (1)
                        │
                        └──< encuesta_usabilidad
```

## 2. Convenciones
- Nombres en **español, snake_case**: `modulos`, `fecha_revision`, `es_correcta`.
- Claves primarias `uuid` en contenido y sesiones; `bigint identity` en eventos y encuesta.
- Tablas en esquema `public`. Todas con **RLS activado**.
- Fechas `timestamptz`, excepto `fecha_revision` (tipo `date`).

## 3. Tablas

### `admins`
| Columna | Tipo | Nota |
|---|---|---|
| user_id | uuid PK | → `auth.users.id` |
| created_at | timestamptz | |

Función auxiliar `public.is_admin()` devuelve `true` si el usuario autenticado está en esta tabla. Todas las políticas de escritura la usan.

### `modulos`
| Columna | Tipo | Nota |
|---|---|---|
| id | uuid PK | |
| slug | text único | para la URL: `ruc`, `regimen`, `comprobantes`, `compras`, `fechas`, `mitos` |
| orden | int | orden de aparición |
| titulo | text | |
| descripcion | text | frase corta para la tarjeta |
| icono | text | emoji |
| estado | text | `borrador`, `publicado`, `revision_pendiente`, `suspendido` |
| responsable | text | integrante a cargo |
| fecha_revision | date | última verificación normativa |
| fuente_nombre | text | nombre de la fuente oficial |
| fuente_url | text | enlace SUNAT / gob.pe |
| aviso_normativo | text | aviso de que la norma puede cambiar |
| que_significa | text | bloque 1 de la cápsula |
| que_hago | text | bloque 2 |
| ejemplo | text | bloque 3 |
| que_verificar | text | bloque 4 |
| ideas_clave | text[] | las 3 ideas clave |
| caso_puesto | text | "Caso del puesto" |
| created_at, updated_at | timestamptz | `updated_at` se actualiza solo (trigger) |

### `preguntas`
| Columna | Tipo | Nota |
|---|---|---|
| id | uuid PK | |
| modulo_id | uuid FK | → `modulos.id` (borra en cascada) |
| tipo | text | `pre`, `post`, `salida` |
| formato | text | `opcion` o `corta` |
| enunciado | text | |
| opciones | jsonb | arreglo de textos: `["A","B","C"]` |
| respuesta_correcta | text | **texto** de la opción correcta (debe coincidir con una de `opciones`) |
| explicacion | text | retroalimentación |
| orden | int | |

Regla: `pre` y `post` de un módulo deben tener **dificultad equivalente pero no ser idénticas** (pregunta espejo).

### `sesiones`
| Columna | Tipo | Nota |
|---|---|---|
| id | uuid PK | **lo genera el navegador** con `crypto.randomUUID()` |
| created_at | timestamptz | |

Sin ningún dato personal. Un ID por dispositivo/navegador.

### `eventos`
| Columna | Tipo | Nota |
|---|---|---|
| id | bigint PK | |
| sesion_id | uuid FK | → `sesiones.id` |
| modulo_id | uuid FK null | → `modulos.id` |
| tipo | text | `inicio_modulo`, `fin_modulo`, `respuesta`, `clic_fuente`, `compromiso` |
| fase | text null | `pre`, `post`, `salida` (solo en `respuesta`) |
| pregunta_id | uuid null | → `preguntas.id` |
| es_correcta | boolean null | solo en `respuesta` |
| detalle | text null | máx. 200 caracteres; texto del compromiso |
| created_at | timestamptz | |

### `encuesta_usabilidad`
| Columna | Tipo | Nota |
|---|---|---|
| id | bigint PK | |
| sesion_id | uuid FK | |
| puntaje | smallint | 1 a 5 (check) |
| comentario | text null | máx. 500; "¿Qué fue confuso?" |
| created_at | timestamptz | |

## 4. Seguridad (RLS)

| Tabla | Público (anon) | Admin |
|---|---|---|
| modulos | **Lee** solo `publicado` y `revision_pendiente` | Todo |
| preguntas | **Lee** las de módulos visibles | Todo |
| sesiones | Solo **inserta** | Todo |
| eventos | Solo **inserta** | Todo |
| encuesta_usabilidad | Solo **inserta** | Todo |
| admins | Nada | Solo lectura |

Consecuencias en el código:
- El público **no puede leer** `eventos`, `sesiones` ni `encuesta`. Por eso **nunca usar `.select()` después de un `insert`** en esas tablas (fallaría por falta de permiso de lectura).
- Los módulos `borrador` y `suspendido` no se ven fuera del admin.
- Claves: en el navegador usar **solo la clave anon/publishable**. Jamás la `service_role`.
- Las respuestas correctas viajan al navegador (aceptable en este prototipo educativo).

## 5. Vistas de indicadores (solo admin)
Con `security_invoker = true`, respetan RLS: el público no obtiene nada.

| Vista | Devuelve |
|---|---|
| `v_indicadores` | 6 filas: `orden`, `indicador`, `valor`, `meta`, `unidad` |
| `v_comprension_por_modulo` | por módulo: `respuestas`, `pct_correctas`, `cumple_meta` (≥ 75 %) |
| `v_finalizacion_por_modulo` | por módulo: `iniciaron`, `completaron`, `pct_finalizacion` |

### Cómo se calcula cada indicador
| Indicador | Cálculo con eventos |
|---|---|
| Mejora de comprensión | % correctas `fase='post'` − % correctas `fase='pre'` |
| Finalización | pares (sesión, módulo) con `fin_modulo` ÷ con `inicio_modulo` × 100 |
| Comprensión por tema | % correctas con `fase='salida'` por módulo |
| Consulta de fuente | sesiones con `clic_fuente` ÷ total de sesiones × 100 |
| Intención de acción | sesiones con `compromiso` ÷ total de sesiones × 100 |
| Usabilidad | promedio de `puntaje` |

## 6. Ejemplos con supabase-js

### Cliente (`src/lib/supabase.js`)
```js
import { createClient } from '@supabase/supabase-js'
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
```

### Leer módulos con sus preguntas (público)
```js
const { data, error } = await supabase
  .from('modulos')
  .select('*, preguntas(*)')
  .order('orden')
```

### Leer un módulo por slug
```js
const { data } = await supabase
  .from('modulos')
  .select('*, preguntas(*)')
  .eq('slug', slug)
  .single()
```

### Crear la sesión anónima (una vez)
```js
let id = localStorage.getItem('fiscaliza_sesion_id')
if (!id) {
  id = crypto.randomUUID()
  localStorage.setItem('fiscaliza_sesion_id', id)
  await supabase.from('sesiones').insert({ id })   // sin .select()
}
```

### Registrar eventos
```js
// inicio de módulo
await supabase.from('eventos').insert({
  sesion_id, modulo_id, tipo: 'inicio_modulo'
})

// respuesta
await supabase.from('eventos').insert({
  sesion_id, modulo_id, tipo: 'respuesta',
  fase: 'salida', pregunta_id, es_correcta: true
})

// clic en fuente oficial
await supabase.from('eventos').insert({
  sesion_id, modulo_id, tipo: 'clic_fuente'
})

// compromiso de acción
await supabase.from('eventos').insert({
  sesion_id, modulo_id, tipo: 'compromiso', detalle: 'Revisaré mi régimen'
})
```

### Encuesta de usabilidad
```js
await supabase.from('encuesta_usabilidad').insert({
  sesion_id, puntaje: 5, comentario: 'Todo claro'
})
```

### Login y verificación de admin
```js
const { data } = await supabase.auth.signInWithPassword({ email, password })

// ¿es admin? (solo un admin puede leer la tabla)
const { data: fila } = await supabase
  .from('admins').select('user_id').eq('user_id', data.user.id).maybeSingle()
const esAdmin = !!fila
```

### CRUD del admin
```js
// crear módulo
await supabase.from('modulos').insert({ slug: 'nuevo', titulo: 'Nuevo tema', orden: 7 })

// editar
await supabase.from('modulos').update({ estado: 'publicado' }).eq('id', id)

// crear pregunta
await supabase.from('preguntas').insert({
  modulo_id, tipo: 'salida', formato: 'opcion',
  enunciado: '...', opciones: ['A', 'B', 'C'],
  respuesta_correcta: 'B', explicacion: '...', orden: 1
})
```

### Dashboard
```js
const { data: indicadores } = await supabase.from('v_indicadores').select('*')
const { data: porModulo } = await supabase.from('v_comprension_por_modulo').select('*')
```

### Exportar CSV (admin)
Leer `eventos` con `.select('*')`, convertir a CSV en el navegador y descargar. Los eventos ya son anónimos.

## 7. Cómo agregar un módulo nuevo
1. Entrar a `/admin` y crear el módulo (o `insert` en `modulos`) con `slug` único y `orden`.
2. Completar los bloques de la cápsula, fuente, responsable y fecha de revisión.
3. Crear al menos una pregunta `salida` para el público. Agregar preguntas `pre` y `post` si el módulo se utilizará en el piloto; estas no son obligatorias para publicar el recorrido normal.
4. Cambiar `estado` a `publicado` solo cuando el contenido esté revisado con SUNAT.

No hace falta tocar el código ni volver a desplegar.

## 8. Reglas de privacidad
- **Prohibido guardar:** nombres, RUC, claves SOL, montos de venta, teléfonos, correos de usuarios públicos, ubicación, direcciones IP.
- `detalle` y `comentario` son texto libre: **avisar al usuario** que no escriba datos personales y limitar longitud.
- Los resultados se reportan **agregados**.
- Para demostraciones, usar datos ficticios.

## 9. Errores frecuentes
| Síntoma | Causa probable |
|---|---|
| `insert` funciona pero da error de permisos | Se usó `.select()` o `.single()` después del insert |
| No aparecen módulos en la web | `estado` es `borrador` o `suspendido` |
| Dashboard vacío | El usuario no está en `admins`, o no hay eventos aún |
| `supabaseUrl is required` | `.env` mal ubicado o sin prefijo `VITE_`; reiniciar `npm run dev` |
| Error de clave foránea al insertar evento | `sesion_id` no existe en `sesiones` (crear la sesión primero) |
| Cualquiera puede registrarse | Falta desactivar "Allow new users to sign up" en Auth |

## 10. Al modificar la base de datos
- Todo cambio de esquema se hace con SQL versionado (guardar el script).
- Toda tabla nueva: **activar RLS** y crear políticas explícitas.
- Actualizar este archivo cuando cambie algo.

Funcionamiento: skill `fiscaliza-funcionamiento`. Diseño: skill `fiscaliza-diseno-movil`.
