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

El acceso se verifica en `admins`. Una cuenta sin autorización se cierra. La protección real de los datos depende además de las políticas RLS de la instancia descritas en `Bd.md`.

El guardado del editor mantiene el módulo como borrador mientras guarda sus preguntas y restaura el estado elegido al terminar. Si una operación falla, muestra el error y permite reintentar. No es una transacción remota única: un fallo puede dejar un borrador parcialmente guardado.

## Recorrido y privacidad

Rutas públicas: `/`, `/temas`, `/modulo/:slug`, `/progreso`, `/encuesta` y `/verifica`.

El recorrido normal tiene tres pasos: cápsula, pregunta y retroalimentación con fuente y compromiso opcional. El progreso se confirma al finalizar. Una repetición reemplaza la última comprensión guardada de ese tema.

Agregue `?piloto=1` al enlace de inicio o QR para habilitar preguntas pre y post. El parámetro se conserva en la navegación pública. La revisión de las respuestas espejo aparece al terminar, después del postest.

Una sesión anónima se crea antes de insertar eventos. El progreso se guarda en localStorage. Los eventos que no se envían se conservan temporalmente en una cola local y se reintentan al recuperar conexión o abrir la aplicación; no se solicita lectura después de insertarlos. El envío tiene semántica de al menos una vez: una respuesta de red perdida puede provocar eventos repetidos. La encuesta confirma envío únicamente si Supabase lo acepta; si falla, conserva el formulario para reintentar.

No se envía el texto escrito en respuestas cortas: solo su corrección. No se solicitan nombres, RUC, claves SOL, montos, teléfonos ni correos al público. La encuesta advierte que no se incluyan datos personales y limita el comentario a 500 caracteres. No hay cookies de terceros ni rankings.

## Comprobaciones

```sh
npm test
npm run build
```

Las pruebas automatizadas revisan que las cápsulas estén completas, que un piloto requiera preguntas espejo, que las opciones sean válidas, que las fuentes sean enlaces oficiales seguros y que las respuestas cortas toleren tildes y espacios.

También se comprobaron en navegador: vista de 360 px, navegación pública, estado de contenido pendiente en la base real, protección de `/admin`, conservación del parámetro piloto, respuesta acertada y por reforzar, persistencia tras recargar, compromiso opcional, encuesta, edición y guardado, indicadores, descarga CSV y cierre de sesión. Los recorridos con respuestas y las escrituras de administración se probaron con una API local aislada; no se verificó escritura administrativa en la instancia remota sin una cuenta autorizada.

Para reproducir las pruebas manuales sin alterar el piloto real:

```sh
npm run qa
```

Abra `http://127.0.0.1:5174`. Usa una API de prueba en `127.0.0.1:54329`, datos solo en memoria y credenciales ficticias: `admin@example.test` / `prueba-local`. Este comando no se usa para producción. Deténgalo con Ctrl+C.

## Vercel

Configure este directorio como raíz, build `npm run build`, salida `dist`, y las dos variables `VITE_SUPABASE_*`. `vercel.json` permite abrir directamente las rutas internas. La web no se ha publicado desde esta sesión.
