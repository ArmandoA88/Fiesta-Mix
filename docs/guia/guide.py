from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parents[2])
for name,file in [('Lilita','fiesta/android/assets/lilita-one400.ttf'),('Nunito','fiesta/android/assets/nunito900.ttf'),('Text','/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf'),('Bold','/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf')]:
 pdfmetrics.registerFont(TTFont(name,file))
pdfmetrics.registerFontFamily('Text',normal='Text',bold='Bold')
w,h=612,864
c=Canvas('entrega/Guia-FiestaMix.pdf',pagesize=(w,h),pageCompression=1)
c.setTitle('Fiesta Mix · Guía para Google TV Streamer'); c.setAuthor('Fiesta Mix')
ink='#21104B';purple='#5832B8';lav='#F3F0FF';dark='#322858';gold='#FFE14A';mint='#70F2D9';white='#FFFFFF'
def color(x):c.setFillColor(HexColor(x))
def txt(x,y,s,f='Text',z=12,k=ink,align='left'):
 color(k); c.setFont(f,z); (c.drawString if align=='left' else c.drawRightString)(x,h-y,s)
def box(x,y,width,height,k,r=0):
 color(k);c.roundRect(x,h-y-height,width,height,r,stroke=0,fill=1)
def para(s,x,y,width=525,size=12.7,leading=18,k=dark):
 obj=Paragraph(s,ParagraphStyle('t',fontName='Text',fontSize=size,leading=leading,textColor=HexColor(k),spaceAfter=0))
 _,height=obj.wrap(width,1000);obj.drawOn(c,x,h-y-height);return y+height
def img(id,x,y,width):
 height=width*9/16
 c.saveState();p=c.beginPath();p.roundRect(x,h-y-height,width,height,10);c.clipPath(p,stroke=0)
 c.drawImage('docs/capturas/'+id+'.png',x,h-y-height,width,height,mask='auto')
 c.restoreState()
def header(n,title,tag,art):
 box(0,0,w,132,ink);box(0,129,w,4,gold)
 txt(37,35,'Fiesta', 'Lilita',24,white);txt(99,35,'Mix','Lilita',24,gold)
 txt(158,33,'GOOGLE TV STREAMER','Nunito',11,mint)
 txt(37,83,title,'Lilita',38,white);txt(38,110,tag,'Nunito',13.3,white)
 c.drawImage(ImageReader('fiesta/web/art/'+art+'.webp'),477,h-123,104,112,preserveAspectRatio=True,mask='auto')
 box(36,818,540,1,'#DDD6F5')
 txt(36,840,'FIESTA MIX    /    GOOGLE TV    /    1.0','Nunito',10,purple)
 txt(576,840,str(n)+'  /  2','Nunito',11,purple,'right')
def step(n,y,title,s):
 color(purple);c.circle(55,h-y-13,17,fill=1,stroke=0)
 txt(50,y+19,str(n),'Lilita',18,white)
 txt(85,y+19,title,'Lilita',22)
 return para(s,85,y+28,491)
def links(label,url,x,y):
 txt(x,y,label,'Nunito',10.3,purple)
 c.linkURL(url,(x,h-y-3,x+pdfmetrics.stringWidth(label,'Nunito',10.3),h-y+10),relative=0)
header(1,'Instala el juego','Solo necesitas transferir el archivo una vez.','g0')
img('menu',36,156,258)
txt(314,181,'Antes de empezar','Lilita',23)
para('Descarga <b>FiestaMix-TV.apk</b> desde el chat. Es una aplicación para instalar manualmente. Conecta tu celular Android o computadora a la misma red del Streamer.',315,195,260,12.3,17.5)
y=step(1,317,'Envía el APK al Streamer','Instala <b>Send Files to TV</b> en el Streamer y en tu celular Android. Abre la aplicación en ambos. En la TV elige <b>Receive</b> y en el celular, <b>Send</b>. Selecciona el APK y después el nombre de tu TV.')
y=step(2,y+17,'Abre el archivo en la televisión','Abre el APK recibido. Si la app de transferencia solo lo guarda, usa un administrador de archivos de la TV y búscalo en <b>Descargas</b>. Selecciona el archivo con el botón central del control.')
y=step(3,y+17,'Autoriza la instalación y abre Fiesta Mix','Si aparece un aviso, entra en <b>Configuración</b> desde el aviso y permite instalar apps de esa fuente solo para la aplicación que abrió el APK. Vuelve al archivo y elige <b>Instalar</b> y <b>Abrir</b>. Después puedes retirar ese permiso.')
print('page1',y)
box(36,606,540,174,lav,17)
txt(52,632,'Si el permiso aparece desactivado','Lilita',19,purple)
para('En <b>Configuración  ›  Sistema  ›  Acerca de</b>, presiona siete veces sobre la compilación de Android TV. Revisa <b>Apps  ›  Seguridad y restricciones  ›  Fuentes desconocidas</b>. Los nombres varían según la versión. Mantén Play Protect activo.',53,641,506,11.7,16)
txt(52,716,'Si la pantalla se queda en el logo','Lilita',19,purple)
para('Presiona <b>OK</b> durante la carga o vuelve a abrir el juego. El <b>modo ligero</b> incluye los nueve juegos y guarda su propio ranking. Para volver, entra en <b>Ajustes  ›  Abrir versión completa</b>.',53,725,506,11.5,15.5)
links('Send Files to TV para Android','https://play.google.com/store/apps/details?id=com.yablio.sendfilestotv',36,795)
links('Versión de escritorio','https://sendfilestotv.app/',206,795)
links('Android TV','https://developer.android.com/training/tv/get-started/create?hl=es-419',343,795)
links('Ayuda de ADB','https://developer.android.com/tools/adb?hl=es-419',435,795)
c.showPage()
header(2,'A jugar en familia','Un control para todos. Pasen el control al cambiar de turno.','g2')
img('settings',36,154,262);img('cine',314,154,262)
txt(36,328,'Prueba el micrófono','Lilita',22)
txt(314,328,'Responde con OK','Lilita',22)
para('En <b>Ajustes</b>, elige <b>Probar voz</b> y pulsa OK. Si Android te da a elegir, usa un servicio de voz de Google. Permite el micrófono durante el uso. Espera la señal y di “México” cerca del control.',36,340,262,12.2,17)
para('Selecciona <b>Responder por voz</b>. Di la letra, la respuesta o el precio en pesos. Revisa lo que escuchó y elige <b>Confirmar</b> o vuelve a intentarlo. El botón físico de voz abre el asistente de Google.',314,340,262,12.2,17)
box(36,461,540,93,lav,16)
txt(52,486,'Si no se escucha tu voz','Lilita',19,purple)
para('La voz depende del Streamer y puede requerir internet. Revisa el permiso y prueba <b>Teclado de la TV</b> si el sistema ofrece dictado. También puedes desactivar <b>Respuestas por voz</b> y jugar con las flechas y OK.',52,494,506,11.8,16.5)
txt(36,588,'Preparen su primera partida','Lilita',25)
y=para('<b>1. Jugadores.</b> Personalicen nombres y avatares. Para seis personas, elijan tres equipos de dos o seis jugadores individuales. En cooperativo se comparte un marcador y una meta.',36,601,540,12.2,17)
y=para('<b>2. Juegos.</b> Elijan una categoría o el modo mixto. Cada acierto da 10 puntos. Si fallan, el siguiente participante puede robar por 5. La última ronda vale el doble. En cooperativo no hay robos.',36,y+9,540,12.2,17)
y=para('<b>3. Pausa y ranking.</b> Atrás abre la pausa. La versión completa permite guardar una partida en curso. Al terminar, se acumulan puntos por nombre y modalidad en esta TV.',36,y+9,540,12.2,17)
print('page2',y)
para('México dice usa respuestas creadas para jugar. ¿Cuánto cuesta? admite un margen del 10 % sobre precios de referencia en MXN. No se consultan precios de tiendas en vivo.',36,762,540,10.6,14)
links('Guía oficial del control','https://support.google.com/googletv/answer/15323195?hl=es',36,808)
links('Reconocimiento de voz de Android','https://developer.android.com/reference/android/speech/SpeechRecognizer',194,808)
c.showPage();c.save()
