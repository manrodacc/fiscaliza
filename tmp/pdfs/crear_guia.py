from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle

ROOT = Path.cwd()
OUT = ROOT / 'output/pdf/Guia_de_uso_Fiscaliza.pdf'
pdfmetrics.registerFont(TTFont('Arial', 'C:/Windows/Fonts/arial.ttf'))
pdfmetrics.registerFont(TTFont('ArialBold', 'C:/Windows/Fonts/arialbd.ttf'))
pdfmetrics.registerFontFamily('Arial', normal='Arial', bold='ArialBold', italic='Arial', boldItalic='ArialBold')
W, H = A4
LEFT, RIGHT = 44, W - 44
WIDTH = RIGHT - LEFT
TEAL = colors.HexColor('#115e59')
INK = colors.HexColor('#1c1917')
MUTED = colors.HexColor('#44403c')
BORDER = colors.HexColor('#dcded3')
C = canvas.Canvas(str(OUT), pagesize=A4)
C.setTitle('Fiscaliza - Guía simple para visitantes y administradores')
C.setAuthor('Fiscaliza')
STYLES = {
 'body': ParagraphStyle('body', fontName='Arial', fontSize=11.8, leading=16.5, textColor=INK, spaceAfter=0),
 'small': ParagraphStyle('small', fontName='Arial', fontSize=10.6, leading=14.4, textColor=MUTED),
 'step': ParagraphStyle('step', fontName='ArialBold', fontSize=12.2, leading=16.2, textColor=TEAL),
 'box': ParagraphStyle('box', fontName='Arial', fontSize=11.1, leading=15.2, textColor=INK),
}
y = 0

def para(text, kind='body', x=LEFT, width=WIDTH, after=7):
 global y
 p = Paragraph(text, STYLES[kind])
 _, height = p.wrap(width, 1200)
 p.drawOn(C, x, y - height)
 y -= height + after

def heading(text):
 global y
 y -= 3
 para(text, 'step', after=4)

def step(number, title, text):
 heading(f'{number}. {title}')
 para(text, after=6)

def box(title, text, fill='#edf1e6'):
 global y
 p = Paragraph(f'<b>{title}</b><br/>{text}', STYLES['box'])
 _, ph = p.wrap(WIDTH - 24, 1200)
 height = ph + 22
 C.setFillColor(colors.HexColor(fill))
 C.roundRect(LEFT, y - height, WIDTH, height, 8, fill=1, stroke=0)
 p.drawOn(C, LEFT + 12, y - 11 - ph)
 y -= height + 12

def table(rows, widths):
 global y
 cells = [[Paragraph(str(cell), STYLES['box']) for cell in row] for row in rows]
 t = Table(cells, colWidths=widths)
 t.setStyle(TableStyle([
  ('VALIGN',(0,0),(-1,-1),'TOP'),
  ('LEFTPADDING',(0,0),(-1,-1),10),('RIGHTPADDING',(0,0),(-1,-1),10),
  ('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7),
  ('ROWBACKGROUNDS',(0,0),(-1,-1),[colors.HexColor('#f3f5ef'),colors.white]),
  ('LINEBELOW',(0,0),(-1,-1),.4,BORDER),
 ]))
 _, height = t.wrap(WIDTH, 1200)
 t.drawOn(C, LEFT, y - height)
 y -= height + 10

def page(title, subtitle, number):
 global y
 C.setFillColor(TEAL)
 C.setFont('ArialBold', 18)
 C.drawString(LEFT, H-46, 'fiscaliza.')
 C.setFont('Arial', 10)
 C.setFillColor(MUTED)
 C.drawRightString(RIGHT, H-44, 'Guía simple de uso')
 C.setStrokeColor(BORDER)
 C.line(LEFT, H-58, RIGHT, H-58)
 C.setFillColor(INK)
 C.setFont('ArialBold', 24)
 C.drawString(LEFT, H-93, title)
 y = H-112
 para(subtitle, 'small', after=15)
 C.setStrokeColor(BORDER)
 C.line(LEFT, 38, RIGHT, 38)
 C.setFont('Arial', 9)
 C.setFillColor(MUTED)
 C.drawString(LEFT, 24, 'Fiscaliza | La Hermelinda, Trujillo | Prototipo académico UPAO')
 C.drawRightString(RIGHT, 24, f'{number} / 2')

def end_page():
 if y < 51:
  raise RuntimeError(f'Contenido demasiado bajo: {y:.1f}')
 print(f'Página terminada; último contenido a {y:.1f} puntos del borde inferior.')
 C.showPage()

page('Uso como visitante', 'Para aprender sobre su negocio. No necesita cuenta ni contraseña.', 1)
step(1, 'Entre y elija un tema', 'Abra el enlace o escanee el QR. Pulse <b>Empezar a aprender</b> o <b>Temas</b> y elija una tarjeta, por ejemplo, <b>Mi negocio y el RUC</b>.')
step(2, 'Lea la cápsula', 'Revise las tres ideas clave, la explicación y el ejemplo del mercado. Al terminar, pulse <b>Siguiente: una pregunta</b>.')
step(3, 'Responda y revise la explicación', 'Marque una opción o escriba una respuesta breve. Pulse <b>Ver la respuesta</b>. Si se equivoca, podrá repasar sin penalización. Use <b>Consultar fuente oficial</b> para revisar la información en SUNAT.')
step(4, 'Termine el tema', 'Puede elegir y guardar un compromiso; es opcional. Pulse <b>Terminar y guardar progreso</b> y después <b>Ver mi progreso</b>. También puede repetir el módulo o volver a los temas.')
heading('Cómo leer Mi progreso')
table([
 ['<b>Verde: Lo domina</b>', 'Terminó el tema y acertó la pregunta de salida.'],
 ['<b>Amarillo: Por reforzar</b>', 'Terminó el tema, pero conviene repetirlo.'],
 ['<b>Gris: Sin revisar</b>', 'Todavía no ha terminado ese tema.'],
], [167, WIDTH-167])
para('El semáforo mide comprensión, no cumplimiento tributario. Su progreso queda en ese navegador; no se traslada a otro celular y puede perderse si borra sus datos.', 'small', after=11)
box('Otras opciones útiles', '<b>Claro / Oscuro:</b> el botón superior cambia la apariencia y recuerda su elección.<br/><b>Dar mi opinión:</b> marque del 1 al 5, escriba un comentario si desea y pulse <b>Enviar mi opinión</b>.<br/><b>Modo piloto:</b> si entra con el QR del piloto, verá una pregunta antes y otra después del tema. Termine ambas para completar el recorrido.')
para('<b>Importante:</b> no escriba datos personales, RUC ni clave SOL. Si ve <b>Contenido en preparación</b>, consulte la fuente o elija otro tema. Fiscaliza orienta y no sustituye asesoría individual; la normativa puede cambiar.', 'small', after=0)
end_page()

page('Uso como administrador', 'Para el equipo del proyecto: preparar temas, publicarlos y revisar resultados.', 2)
step(1, 'Ingrese al panel', 'En la parte inferior de la web, pulse <b>Administración</b> (o abra <b>/admin</b>). Ingrese el correo y la contraseña de una cuenta autorizada. Si aparece <b>Sin permiso</b>, solicite al responsable del proyecto que habilite su cuenta.')
step(2, 'Abra o cree un módulo', 'En <b>Módulos</b>, elija un tema para editarlo o pulse <b>Crear módulo</b>. Complete el título, la descripción y el orden de aparición. El <b>slug</b> es el nombre corto del enlace, sin espacios; por ejemplo, <b>ruc</b>.')
step(3, 'Complete la cápsula y su fuente', 'Escriba tres ideas clave y los bloques: qué significa, qué hago, ejemplo y qué verificar. Añada el caso del puesto, la fuente oficial, su enlace, el responsable y la fecha de revisión.')
step(4, 'Prepare las preguntas', 'Pulse <b>Añadir pregunta</b>. Elija opciones o respuesta corta, escriba el enunciado, la respuesta correcta y su explicación. Prepare una pregunta <b>pre</b> (antes), una de <b>salida</b> y una <b>post</b> (después). Pre y post deben ser diferentes, pero de dificultad similar.')
step(5, 'Guarde y elija el estado', 'Revise el contenido, seleccione un estado y pulse <b>Guardar módulo y preguntas</b>. Para publicar, deben estar completos la cápsula, la fuente, el responsable, la fecha y las tres preguntas.')
table([
 ['<b>Borrador</b>', 'Se guarda para seguir trabajando. No lo ve el público.'],
 ['<b>En revisión</b>', 'Se ve con una advertencia. El equipo aún debe revisarlo.'],
 ['<b>Publicado</b>', 'Se muestra al público como contenido validado por el equipo.'],
 ['<b>Suspendido</b>', 'Se oculta al público mientras se corrige.'],
], [118, WIDTH-118])
step(6, 'Revise resultados y cierre sesión', 'Abra <b>Indicadores</b> para ver mejora de comprensión, finalización, aciertos, consultas de fuentes, intención de acción y usabilidad. <b>Exportar eventos CSV</b> descarga los eventos anónimos para abrirlos en Excel. Al terminar, pulse <b>Cerrar sesión</b>.')
box('Antes de darlo por terminado', 'Compruebe el tema desde la web pública. Las metas del piloto no son resultados logrados; <b>Sin datos</b> significa que aún no hay mediciones suficientes. Si falla el guardado, corrija el problema y vuelva a guardar: el tema puede quedar como borrador.')
end_page()
C.save()
print(OUT)
