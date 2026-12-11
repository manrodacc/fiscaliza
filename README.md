# Fiscaliza

Web de microaprendizaje tributario para comerciantes del mercado La Hermelinda, Trujillo. Implementada con React, Vite, Tailwind CSS y Supabase siguiendo `Funcionamiento.md`, `Diseño.md` y `Bd.md`.

## Ejecutar

```sh
npm install
npm run dev
```

Copie `.env.example` a `.env` si configura otra instancia. Use la URL y la clave **anon/publishable** de Supabase. La clave `service_role` nunca pertenece al navegador.

La instancia configurada ya tiene los seis módulos, las tablas y las vistas descritas en `Bd.md`. Al revisar la conexión, los módulos no contenían cápsulas ni preguntas. La aplicación muestra “Contenido en preparación” hasta que el contenido esté completo; no sustituye los registros de Supabase por datos inventados.

## Cargar el contenido inicial

1. Abra el SQL Editor de su proyecto en Supabase.
2. Ejecute `supabase/contenido_inicial.sql` en esa instancia existente.
3. Revise cada tema en `/admin`: asigne al responsable real, valide sus fuentes y actualice la fecha antes del piloto.
4. Cambie a “Publicado” cuando el equipo haya validado el contenido.

El archivo incluye seis cápsulas y 18 preguntas (pre, salida y post). Su ejecución es transaccional y repetible: solo completa módulos vacíos y sin preguntas; conserva los IDs existentes y no reemplaza temas editados. Los deja en `revision_pendiente`, con advertencia visible. No cambia tablas ni permisos. El JSON es material para cargar la base y para pruebas; la web pública siempre consulta Supabase.

**El SQL no se ejecutó contra la base remota:** el proyecto solo proporciona credenciales públicas de lectura de contenido y escritura de eventos. Se necesita una sesión administradora del proyecto para ejecutar ese archivo. También puede completar las cápsulas manualmente desde el editor de la web con una cuenta autorizada.

Para regenerarlo después de modificar `supabase/contenido_inicial.json`:

```sh
npm run seed:generate
```

Fuentes consultadas el 9 de diciembre de 2026:

- [SUNAT: inscripción en el RUC](https://centrovirtual.sunat.gob.pe/tramites/inscribete-ruc) y [actualización](https://orientacion.sunat.gob.pe/modificacion-de-datos-ruc-empresas).
- [SUNAT: regímenes tributarios](https://emprender.sunat.gob.pe/ruc/regimenes-tributarios-mype/regimenes-tributarios).
- [SUNAT: boleta electrónica](https://cpe.sunat.gob.pe/tipos_de_comprobantes/boleta) y [factura](https://cpe.sunat.gob.pe/tipos_de_comprobantes/factura).
- [SUNAT: Código Tributario, artículo 97](https://www.sunat.gob.pe/legislacion/codigo/libro2/libro.pdf).
- [SUNAT: cronograma mensual 2026](https://www.sunat.gob.pe/orientacion/cronogramas/2026/cObligacionMensual2026.html).
- [SUNAT: alertas sobre mensajes fraudulentos](https://www.gob.pe/114269-alerta-sunat).

La consulta de fuentes no sustituye la validación académica y normativa del equipo. El calendario enlazado corresponde a 2026 y debe actualizarse para otro ejercicio.

## Administración

Cree la cuenta del equipo en Supabase Auth y agréguela a `public.admins` mediante las herramientas de administración existentes del proyecto. Desactive el registro público en Auth. La web no ofrece registro.

- `/admin/login`: email y contraseña con Supabase Auth.
- `/admin`: lista de módulos, incluidos borradores y suspendidos.
- `/admin/modulos/nuevo`: creación de un tema sin cambiar código.
- `/admin/modulos/:id`: orden, estado, cápsula, fuentes y preguntas de opción o respuesta corta.
- `/admin/dashboard`: seis indicadores, comprensión y finalización por tema; exportación CSV paginada.

En la lista de módulos hay un apartado **Prueba piloto** con el botón **Copiar enlace del piloto**. Copia el enlace general para enviarlo a los participantes por WhatsApp. En el editor de un módulo visible aparece el mismo botón para compartir solo ese tema. La dirección usa el dominio actual de la web (el de Vercel al abrir el despliegue), sin configuración adicional. Si el navegador impide copiar, el campo del enlace queda seleccionado para copiarlo manualmente.

El acceso se verifica en `admins`. Una cuenta sin autorización se cierra. La protección real de los datos depende además de las políticas RLS de la instancia descritas en `Bd.md`.

El guardado del editor mantiene el módulo como borrador mientras guarda sus preguntas y restaura el estado elegido al terminar. Se confirma la recepción de todas las preguntas antes de restaurar el estado público. Si una operación falla, muestra el error y permite reintentar usando el mismo ID, incluso si se estaba creando un módulo nuevo. No es una transacción remota única: un fallo puede dejar un borrador parcialmente guardado.

## Recorrido y privacidad

Rutas públicas: `/`, `/temas`, `/modulo/:slug`, `/progreso`, `/encuesta` y `/verifica`.

El recorrido normal tiene tres pasos: cápsula, preguntas de salida y retroalimentación con fuente y compromiso opcional. Todas las preguntas de cada momento se muestran según su orden; no se descartan las adicionales. Se debe responder a todas antes de continuar. El semáforo verde requiere acertarlas todas y el porcentaje de aciertos considera cada respuesta. El progreso se confirma al finalizar. Una repetición reemplaza la última comprensión guardada de ese tema. El contenido se actualiza al entrar a cada pantalla y al recuperar el foco o la conexión. Un recorrido en curso conserva su versión; se abre de nuevo desde Temas para usar la última guardada.

Agregue `?piloto=1` al enlace de inicio o QR para habilitar todas las preguntas pre y post. Las de salida se muestran a todos los visitantes; las pre y post solo aparecen en el piloto. Para publicar el recorrido normal basta con al menos una pregunta de salida y la cápsula completa; las preguntas pre y post son opcionales para esa publicación. El parámetro se conserva en la navegación pública. La revisión de las respuestas espejo aparece al terminar, después del postest.

Una sesión anónima se crea antes de insertar eventos. El progreso se guarda en localStorage. Los eventos que no se envían se conservan temporalmente en una cola local y se reintentan al recuperar conexión o abrir la aplicación; no se solicita lectura después de insertarlos. El envío tiene semántica de al menos una vez: una respuesta de red perdida puede provocar eventos repetidos. La encuesta confirma envío únicamente si Supabase lo acepta; si falla, conserva el formulario para reintentar.

No se envía el texto escrito en respuestas cortas: solo su corrección. No se solicitan nombres, RUC, claves SOL, montos, teléfonos ni correos al público. La encuesta advierte que no se incluyan datos personales y limita el comentario a 500 caracteres. No hay cookies de terceros ni rankings.

## Calculadora demo educativa

La pestaña **Calculadora**, a la derecha de Progreso, abre `/calculadora`. Se practica con un precio ficticio en soles: se elige **No incluye IGV** o **Ya incluye IGV** y se muestran base, IGV y precio total. Acepta coma o punto decimal y hasta dos decimales, sin separadores de miles; los cálculos se redondean a centavos para que los importes sumen correctamente.

Es una pantalla extra, fuera de los seis módulos y de los indicadores. No determina impuestos por pagar, crédito fiscal ni regímenes, y no aplica tasas especiales. El precio vive únicamente en el estado del componente: no se envía, no se guarda en almacenamiento del navegador y no se agrega a la URL. En esta ruta también se desactivan las consultas de módulos y la sincronización de sesiones y eventos, incluso al recuperar foco o conexión.

La tasa total usada es 18 %, incluida la promoción municipal, revisada el 10 de diciembre de 2026 en [SUNAT](https://emprender.sunat.gob.pe/principales-impuestos/impuesto-general-las-ventas-igv/impuesto-general-las-ventas). La constante, la fuente y la fecha se mantienen en `src/lib/calculadora.js`. Antes de cada publicación o piloto, volver a revisar la fuente y actualizar la fecha. Si hay dudas, cambiar `REVISION_VERIFICADA` a `false`: se oculta la pestaña y la ruta muestra **Revisión pendiente** sin calcular.

La pantalla conserva siempre el aviso de práctica y el enlace oficial. No modifica el informe académico ni amplía su evaluación al cálculo de obligaciones reales. Se comprobaron los ejemplos de 100 sin IGV y 118 con IGV, ambos separadores decimales, valores inválidos, redondeo, temas claro/oscuro y navegación a 360 px. Al entrar directamente a la calculadora en la API local aislada y usarla, se registraron cero peticiones a la API, cero sesiones y cero eventos. Al salir hacia Temas, la carga habitual de contenido vuelve a funcionar.

## Apariencia y movimiento

El botón del encabezado permite cambiar entre claro y oscuro, también en administración. Su etiqueta indica el tema que activará. La elección se guarda en este navegador (`fiscaliza_tema`); antes de elegir, se usa la preferencia del dispositivo. El tema se aplica antes de cargar React para evitar un destello de la paleta opuesta.

Las transiciones de página, tarjetas, botones, selección de respuestas y confirmaciones son breves. Se desactivan cuando el dispositivo indica `prefers-reduced-motion: reduce`. Se mantienen la tipografía del sistema, los avisos y los controles grandes.

## Comprobaciones

```sh
npm test
npm run build
```

Las pruebas automatizadas comprueban guardados completos y parciales, rechazo de permisos, errores al eliminar, normalización de opciones, preguntas adicionales por fase, evaluación de respuestas múltiples y que las cápsulas estén completas, que un piloto requiera preguntas espejo, que las opciones sean válidas, que las fuentes sean enlaces oficiales seguros y que las respuestas cortas toleren tildes y espacios.

También se comprobaron en navegador: vista de 360 px, navegación pública, estado de contenido pendiente en la base real, protección de `/admin`, conservación del parámetro piloto, respuesta acertada y por reforzar, persistencia tras recargar, compromiso opcional, encuesta, edición y guardado, indicadores, descarga CSV y cierre de sesión. Los recorridos con respuestas y las escrituras de administración se probaron con una API local aislada; no se verificó escritura administrativa en la instancia remota sin una cuenta autorizada.

Para reproducir las pruebas manuales sin alterar el piloto real:

```sh
npm run qa
```

Abra `http://127.0.0.1:5174`. Usa una API de prueba en `127.0.0.1:54329`, datos solo en memoria y credenciales ficticias: `admin@example.test` / `prueba-local`. Este comando no se usa para producción. Deténgalo con Ctrl+C.

## Vercel

Configure este directorio como raíz, build `npm run build`, salida `dist`, y las dos variables `VITE_SUPABASE_*`. `vercel.json` permite abrir directamente las rutas internas. La web no se ha publicado desde esta sesión.
