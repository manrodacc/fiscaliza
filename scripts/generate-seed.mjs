import { readFile, writeFile } from 'node:fs/promises'
const content = JSON.parse(await readFile(new URL('../supabase/contenido_inicial.json', import.meta.url), 'utf8'))
const sql = `-- FISCALIZA · Contenido inicial consultado el 9 de diciembre de 2026.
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
  for item in select value from jsonb_array_elements($contenido$${JSON.stringify(content, null, 2)}$contenido$::jsonb)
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
`
await writeFile(new URL('../supabase/contenido_inicial.sql', import.meta.url), sql, 'utf8')
console.log(`SQL generado: ${content.length} módulos, ${content.reduce((count, item) => count + item.preguntas.length, 0)} preguntas.`)
