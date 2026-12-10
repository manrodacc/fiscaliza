-- FISCALIZA · Contenido inicial consultado el 9 de diciembre de 2026.
-- Ejecutar en el SQL Editor de la instancia Supabase existente.
-- Mantiene revision_pendiente: el equipo debe validar antes del piloto.
-- Solo completa módulos vacíos, sin preguntas. No reemplaza contenido editado.
-- No cambia tablas, políticas, usuarios ni permisos.
begin;
do $seed$
declare
  item jsonb;
  question jsonb;
  module_id uuid;
begin
  for item in select value from jsonb_array_elements($contenido$[
  {
    "slug": "ruc",
    "titulo": "Mi negocio y el RUC",
    "icono": "🪪",
    "orden": 1,
    "descripcion": "Conozca el número que identifica su negocio ante SUNAT.",
    "fuente_nombre": "SUNAT · Inscríbete en el RUC y actualización de datos",
    "fuente_url": "https://orientacion.sunat.gob.pe/inscripcion-al-ruc-empresas",
    "ideas_clave": [
      "El RUC identifica al contribuyente.",
      "Los datos del negocio deben estar actualizados.",
      "Consulte sus dudas en los canales de SUNAT."
    ],
    "que_significa": "RUC significa Registro Único de Contribuyentes. Es el registro que permite identificar a quienes realizan actividades económicas ante SUNAT.",
    "que_hago": "Si va a iniciar un negocio, revise cómo inscribirse. Si ya está inscrito, compruebe que su actividad y sus datos correspondan a su situación actual.",
    "caso_puesto": "Caso del puesto de frutas",
    "ejemplo": "Rosa cambia de actividad en el mercado. En lugar de suponer que todo sigue igual, consulta cómo actualizar los datos de su RUC.",
    "que_verificar": "Revise su inscripción y actividad en SUNAT. La forma de inscripción depende del tipo de contribuyente. No escriba su RUC ni su clave SOL en Fiscaliza.",
    "preguntas": [
      {
        "tipo": "pre",
        "enunciado": "Un comerciante inicia un negocio. ¿Dónde debe consultar sobre su inscripción en el RUC?",
        "opciones": [
          "En un mensaje reenviado",
          "En un canal oficial de SUNAT",
          "En cualquier anuncio"
        ],
        "respuesta_correcta": "En un canal oficial de SUNAT",
        "explicacion": "SUNAT ofrece los requisitos y canales oficiales de inscripción."
      },
      {
        "tipo": "salida",
        "enunciado": "Rosa cambió la actividad de su puesto. ¿Qué debe hacer?",
        "opciones": [
          "Suponer que sus datos siguen vigentes",
          "Revisar cómo actualizar sus datos ante SUNAT",
          "Compartir su clave SOL en un grupo"
        ],
        "respuesta_correcta": "Revisar cómo actualizar sus datos ante SUNAT",
        "explicacion": "Los datos declarados deben reflejar la actividad del negocio. Consulte el procedimiento oficial."
      },
      {
        "tipo": "post",
        "enunciado": "Un vendedor abre un negocio y desconoce el trámite del RUC. ¿Qué fuente elige?",
        "opciones": [
          "Un comentario sin fecha",
          "Una cadena de mensajes",
          "La orientación oficial de SUNAT"
        ],
        "respuesta_correcta": "La orientación oficial de SUNAT",
        "explicacion": "El canal oficial permite verificar los requisitos aplicables antes de actuar."
      }
    ]
  },
  {
    "slug": "regimen",
    "titulo": "¿Qué régimen me corresponde?",
    "icono": "🧭",
    "orden": 2,
    "descripcion": "Entienda qué revisar antes de elegir un régimen tributario.",
    "fuente_nombre": "SUNAT · Regímenes tributarios",
    "fuente_url": "https://emprender.sunat.gob.pe/ruc/regimenes-tributarios-mype/regimenes-tributarios",
    "ideas_clave": [
      "Un régimen reúne las reglas tributarias del negocio.",
      "Existen NRUS, RER, RMT y Régimen General.",
      "La elección depende de su situación y los requisitos."
    ],
    "que_significa": "Un régimen tributario reúne reglas sobre impuestos y obligaciones. NRUS, RER y RMT son nombres abreviados de tres regímenes; también existe el Régimen General.",
    "que_hago": "Revise su actividad, los ingresos previstos y los comprobantes que necesita emitir. Consulte los requisitos y las exclusiones de cada régimen en SUNAT.",
    "caso_puesto": "Caso del puesto de abarrotes",
    "ejemplo": "José escucha que su vecino eligió un régimen. Antes de imitarlo, revisa las características de su propio negocio y pide orientación oficial.",
    "que_verificar": "Compare los requisitos actuales. Fiscaliza no le asigna un régimen: confirme su caso con SUNAT o con un contador.",
    "preguntas": [
      {
        "tipo": "pre",
        "enunciado": "¿Basta con elegir el mismo régimen que el vecino?",
        "opciones": [
          "Sí, por estar en el mismo mercado",
          "No, deben revisarse las características del negocio"
        ],
        "respuesta_correcta": "No, deben revisarse las características del negocio",
        "explicacion": "La actividad y los requisitos aplicables pueden ser diferentes."
      },
      {
        "tipo": "salida",
        "enunciado": "José necesita elegir un régimen. ¿Cuál es el mejor primer paso?",
        "opciones": [
          "Elegir por el nombre más conocido",
          "Revisar su actividad y requisitos con orientación oficial",
          "Pedir a Fiscaliza que lo asigne"
        ],
        "respuesta_correcta": "Revisar su actividad y requisitos con orientación oficial",
        "explicacion": "SUNAT indica qué características deben evaluarse. Esta web no decide por su negocio."
      },
      {
        "tipo": "post",
        "enunciado": "Dos puestos venden productos distintos. ¿Deben asumir que les corresponde el mismo régimen?",
        "opciones": [
          "No, deben verificar los requisitos de cada negocio",
          "Sí, porque son comerciantes"
        ],
        "respuesta_correcta": "No, deben verificar los requisitos de cada negocio",
        "explicacion": "La ubicación en el mercado no determina por sí sola el régimen."
      }
    ]
  },
  {
    "slug": "comprobantes",
    "titulo": "Comprobantes sin confusión",
    "icono": "🧾",
    "orden": 3,
    "descripcion": "Distinga la boleta y la factura con un ejemplo sencillo.",
    "fuente_nombre": "SUNAT · Boleta de venta electrónica",
    "fuente_url": "https://cpe.sunat.gob.pe/tipos_de_comprobantes/boleta",
    "ideas_clave": [
      "La boleta se usa en ventas a consumidores finales.",
      "Boleta y factura no son intercambiables.",
      "Revise qué comprobantes puede emitir su negocio."
    ],
    "que_significa": "Un comprobante documenta una operación. La boleta se emite a consumidores finales: quienes compran para su uso. La factura tiene otros efectos y requisitos tributarios.",
    "que_hago": "Identifique la operación y consulte qué comprobante corresponde. Verifique también las reglas del régimen de su negocio y del sistema de emisión.",
    "caso_puesto": "Caso de una venta de frutas",
    "ejemplo": "Una persona compra fruta para su casa. El vendedor reconoce una venta a consumidor final y revisa la emisión de la boleta correspondiente.",
    "que_verificar": "Consulte la guía de SUNAT. La boleta normalmente no permite crédito fiscal, es decir, descontar el IGV de una compra; existen excepciones legales. No asuma que sustituye una factura.",
    "preguntas": [
      {
        "tipo": "pre",
        "enunciado": "Un cliente compra para consumir en casa. ¿Es un consumidor final?",
        "opciones": [
          "Sí",
          "No"
        ],
        "respuesta_correcta": "Sí",
        "explicacion": "Compra para su propio uso. SUNAT contempla la boleta para estas operaciones."
      },
      {
        "tipo": "salida",
        "enunciado": "Una clienta compra fruta para su hogar. ¿Qué describe mejor la situación?",
        "opciones": [
          "Una venta a consumidor final, para revisar la emisión de boleta",
          "Una factura y una boleta son siempre iguales",
          "No hace falta revisar ninguna regla"
        ],
        "respuesta_correcta": "Una venta a consumidor final, para revisar la emisión de boleta",
        "explicacion": "La boleta está prevista para operaciones con consumidores finales. Verifique las reglas vigentes de emisión."
      },
      {
        "tipo": "post",
        "enunciado": "Una persona compra abarrotes para su familia. ¿Compra como consumidor final?",
        "opciones": [
          "No",
          "Sí"
        ],
        "respuesta_correcta": "Sí",
        "explicacion": "El destino al consumo familiar permite reconocer al consumidor final en este ejemplo."
      }
    ]
  },
  {
    "slug": "compras",
    "titulo": "Comprar con sustento",
    "icono": "🛒",
    "orden": 4,
    "descripcion": "Pida comprobantes y organice los documentos de sus compras.",
    "fuente_nombre": "SUNAT · Código Tributario, artículo 97",
    "fuente_url": "https://www.sunat.gob.pe/legislacion/codigo/libro2/libro.pdf",
    "ideas_clave": [
      "Pida el comprobante de la compra.",
      "Conserve los documentos y manténgalos ordenados.",
      "No todo papel tiene los efectos de un comprobante."
    ],
    "que_significa": "Comprar con sustento es contar con los documentos que respaldan la operación. El Código Tributario establece obligaciones para quien compra bienes o recibe servicios.",
    "que_hago": "Pida su comprobante y revise que corresponda a lo comprado. Guarde los archivos o documentos para encontrarlos cuando los necesite.",
    "caso_puesto": "Caso de la compra de mercadería",
    "ejemplo": "Elena compra cajas para su puesto. Recibe el comprobante, comprueba la operación y lo guarda en una carpeta de compras.",
    "que_verificar": "Revise qué documentos corresponden a la operación. Pedir comprobante no significa que cualquier compra permita descontar impuestos: consulte las condiciones con SUNAT.",
    "preguntas": [
      {
        "tipo": "pre",
        "enunciado": "Al comprar mercadería, ¿qué práctica ayuda a respaldar la operación?",
        "opciones": [
          "Pedir el comprobante correspondiente",
          "Quedarse solo con un recuerdo verbal"
        ],
        "respuesta_correcta": "Pedir el comprobante correspondiente",
        "explicacion": "El comprobante permite documentar la compra."
      },
      {
        "tipo": "salida",
        "enunciado": "Elena recibe mercadería. ¿Qué conviene hacer con el comprobante?",
        "opciones": [
          "Desecharlo de inmediato",
          "Revisarlo y conservarlo ordenado",
          "Asumir que siempre permite descontar impuestos"
        ],
        "respuesta_correcta": "Revisarlo y conservarlo ordenado",
        "explicacion": "El comprobante respalda la operación. Sus efectos tributarios dependen de las condiciones aplicables."
      },
      {
        "tipo": "post",
        "enunciado": "Un comerciante compra envases. ¿Qué decisión respalda mejor la compra?",
        "opciones": [
          "Aceptar solo una explicación verbal",
          "Solicitar el comprobante y guardarlo"
        ],
        "respuesta_correcta": "Solicitar el comprobante y guardarlo",
        "explicacion": "Solicitar y conservar el documento ayuda a sustentar la operación."
      }
    ]
  },
  {
    "slug": "fechas",
    "titulo": "Fechas y obligaciones",
    "icono": "📅",
    "orden": 5,
    "descripcion": "Aprenda a consultar el cronograma sin memorizar fechas.",
    "fuente_nombre": "SUNAT · Cronograma de obligaciones mensuales 2026",
    "fuente_url": "https://www.sunat.gob.pe/orientacion/cronogramas/2026/cObligacionMensual2026.html",
    "ideas_clave": [
      "Consulte el año y período correctos.",
      "Revise la columna del último dígito del RUC.",
      "Verifique si existe una regla o prórroga aplicable."
    ],
    "que_significa": "El cronograma es un calendario de vencimientos. Para las obligaciones mensuales, SUNAT publica fechas según el período y el último dígito del RUC, con categorías especiales.",
    "que_hago": "Abra el cronograma oficial. Identifique el período de la obligación y la columna que corresponde. Confirme qué obligaciones tiene su negocio.",
    "caso_puesto": "Caso del puesto de abarrotes",
    "ejemplo": "Luis oye una fecha en el mercado. Antes de anotarla, consulta el calendario oficial y verifica que el período y la columna sean los suyos.",
    "que_verificar": "Revise el año, el período y las disposiciones aplicables. No use una captura antigua como única referencia. Fiscaliza no calcula vencimientos personales.",
    "preguntas": [
      {
        "tipo": "pre",
        "enunciado": "¿Es suficiente copiar la fecha que usa otro comerciante?",
        "opciones": [
          "Sí, todos vencen el mismo día",
          "No, hay que consultar el cronograma correspondiente"
        ],
        "respuesta_correcta": "No, hay que consultar el cronograma correspondiente",
        "explicacion": "Las fechas se organizan por período y columnas del cronograma."
      },
      {
        "tipo": "salida",
        "enunciado": "Luis recibe una captura de un calendario antiguo. ¿Qué debe hacer?",
        "opciones": [
          "Usarla sin revisar",
          "Consultar el cronograma oficial del año y período correctos",
          "Preguntar solo a un vecino"
        ],
        "respuesta_correcta": "Consultar el cronograma oficial del año y período correctos",
        "explicacion": "Compruebe año, período, columna y reglas aplicables antes de confiar en una fecha."
      },
      {
        "tipo": "post",
        "enunciado": "Una vendedora conoce el vencimiento de su vecino. ¿Puede asumir que es el suyo?",
        "opciones": [
          "No, debe revisar el cronograma aplicable",
          "Sí, por trabajar cerca"
        ],
        "respuesta_correcta": "No, debe revisar el cronograma aplicable",
        "explicacion": "Cada persona debe identificar la columna y el período que le corresponden."
      }
    ]
  },
  {
    "slug": "mitos",
    "titulo": "Mitos vs. información oficial",
    "icono": "🔎",
    "orden": 6,
    "descripcion": "Verifique los mensajes antes de compartirlos o actuar.",
    "fuente_nombre": "SUNAT · Alerta Sunat",
    "fuente_url": "https://www.gob.pe/114269-alerta-sunat",
    "ideas_clave": [
      "Un mensaje reenviado no prueba una regla.",
      "Compruebe la información en un canal oficial.",
      "Proteja su clave SOL y sus datos personales."
    ],
    "que_significa": "Una apariencia oficial no garantiza que un mensaje sea verdadero. SUNAT advierte de intentos de fraude mediante llamadas y mensajes que buscan información personal o tributaria.",
    "que_hago": "Antes de actuar, consulte directamente un canal oficial. No ingrese datos en enlaces recibidos de origen dudoso ni comparta información confidencial.",
    "caso_puesto": "Caso de un mensaje en el mercado",
    "ejemplo": "Carmen recibe un mensaje que pide datos para un supuesto beneficio. No abre el enlace; consulta directamente la orientación oficial de SUNAT.",
    "que_verificar": "Revise el origen, la fecha y el contexto. Ante una comunicación dudosa, use los canales oficiales. Nunca escriba su clave SOL en Fiscaliza.",
    "preguntas": [
      {
        "tipo": "pre",
        "enunciado": "Un mensaje con un logotipo pide datos personales. ¿Qué conviene hacer?",
        "opciones": [
          "Confiar solo por el logotipo",
          "Verificarlo directamente en un canal oficial"
        ],
        "respuesta_correcta": "Verificarlo directamente en un canal oficial",
        "explicacion": "La apariencia de un mensaje no confirma su autenticidad."
      },
      {
        "tipo": "salida",
        "enunciado": "Carmen recibe un enlace dudoso para un supuesto beneficio. ¿Qué acción es adecuada?",
        "opciones": [
          "Completar los datos enseguida",
          "Reenviarlo a todo el mercado",
          "Verificar directamente con SUNAT sin entregar datos"
        ],
        "respuesta_correcta": "Verificar directamente con SUNAT sin entregar datos",
        "explicacion": "SUNAT recomienda no seguir enlaces que pidan información personal por supuestos beneficios."
      },
      {
        "tipo": "post",
        "enunciado": "Una llamada desconocida dice ser de SUNAT y solicita datos confidenciales. ¿Qué hace?",
        "opciones": [
          "Entrega los datos por la urgencia",
          "Consulta por su cuenta un canal oficial"
        ],
        "respuesta_correcta": "Consulta por su cuenta un canal oficial",
        "explicacion": "Verifique el origen antes de compartir información confidencial."
      }
    ]
  }
]$contenido$::jsonb)
  loop
    insert into public.modulos (slug, titulo, orden, estado)
    values (item->>'slug', item->>'titulo', (item->>'orden')::int, 'revision_pendiente')
    on conflict (slug) do nothing;

    select id into module_id from public.modulos where slug = item->>'slug' for update;
    if exists (select 1 from public.modulos where id = module_id
       and estado in ('revision_pendiente', 'borrador')
       and nullif(trim(que_significa), '') is null
       and nullif(trim(que_hago), '') is null
       and nullif(trim(ejemplo), '') is null
       and nullif(trim(que_verificar), '') is null
       and coalesce(array_length(ideas_clave, 1), 0) = 0)
       and not exists (select 1 from public.preguntas where modulo_id = module_id)
    then
      update public.modulos set
        titulo = item->>'titulo', descripcion = item->>'descripcion',
        icono = item->>'icono', estado = 'revision_pendiente',
        responsable = 'Equipo Fiscaliza · pendiente de validación', fecha_revision = '2026-12-09',
        fuente_nombre = item->>'fuente_nombre', fuente_url = item->>'fuente_url',
        aviso_normativo = 'La normativa puede cambiar. Verifique en la fuente oficial.',
        que_significa = item->>'que_significa', que_hago = item->>'que_hago',
        ejemplo = item->>'ejemplo', que_verificar = item->>'que_verificar',
        ideas_clave = array(select jsonb_array_elements_text(item->'ideas_clave')),
        caso_puesto = item->>'caso_puesto'
      where id = module_id;
      for question in select value from jsonb_array_elements(item->'preguntas') loop
        insert into public.preguntas (modulo_id, tipo, formato, enunciado, opciones, respuesta_correcta, explicacion, orden)
        values (module_id, question->>'tipo', 'opcion', question->>'enunciado', question->'opciones', question->>'respuesta_correcta', question->>'explicacion', 1);
      end loop;
    end if;
  end loop;
end $seed$;
commit;
