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
regular,bold=('/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf','/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf')
if os.name=='nt':
 fonts=Path(os.environ['WINDIR'])/'Fonts'
 regular,bold=str(fonts/'segoeui.ttf'),str(fonts/'segoeuib.ttf')
for name,file in [('Lilita','fiesta/android/assets/lilita-one400.ttf'),('Nunito','fiesta/android/assets/nunito900.ttf'),('Text',regular),('Bold',bold)]:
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
 txt(36,840,'FIESTA MIX    /    GOOGLE TV    /    1.6','Nunito',10,purple)
 txt(576,840,str(n)+'  /  4','Nunito',11,purple,'right')
def step(n,y,title,s):
 color(purple);c.circle(55,h-y-13,17,fill=1,stroke=0)
 txt(50,y+19,str(n),'Lilita',18,white)
 txt(85,y+19,title,'Lilita',22)
 return para(s,85,y+28,491)
def links(label,url,x,y):
 txt(x,y,label,'Nunito',10.3,purple)
 c.linkURL(url,(x,h-y-3,x+pdfmetrics.stringWidth(label,'Nunito',10.3),h-y+10),relative=0)
header(1,'Instala Fiesta Mix 1.6','Descarga el juego directamente en la televisión.','g0')
img('menu',36,156,258)
box(313,156,263,145,lav,16)
txt(332,183,'CÓDIGO DE DOWNLOADER','Nunito',12,purple)
txt(331,238,'3432059','Lilita',56,ink)
links('aftv.news/3432059','https://aftv.news/3432059',333,267)
txt(333,286,'Fiesta Mix 1.6   /   Google TV','Nunito',10.5,purple)
y=step(1,322,'Abre Downloader en tu TV','Busca <b>Downloader by AFTVnews</b> en la tienda de aplicaciones de la TV. Ábrela, escribe <b>3432059</b> en el campo de dirección y pulsa <b>Go</b>.')
y=step(2,y+19,'Descarga FiestaMix-TV.apk','Espera a que termine la cuenta regresiva. Comprueba que el archivo sea <b>FiestaMix-TV.apk</b>. Si Android pide permiso, permite a Downloader instalar la aplicación y vuelve al archivo.')
y=step(3,y+19,'Instala o actualiza','Si tienes la versión 1.2, 1.3, 1.4 o 1.5, elige <b>Actualizar</b> sin desinstalar para conservar los datos. Si es tu primera vez, elige <b>Instalar</b>. Pulsa <b>Abrir</b>. Después puedes retirar el permiso de instalación.')
assert y<600
print('page1',y)
box(36,606,540,174,lav,17)
txt(52,632,'Si el permiso aparece desactivado','Lilita',19,purple)
para('En <b>Configuración  ›  Sistema  ›  Acerca de</b>, presiona siete veces sobre la compilación de Android TV. Revisa <b>Apps  ›  Seguridad y restricciones  ›  Fuentes desconocidas</b>. Los nombres varían según la versión. Mantén Play Protect activo.',53,641,506,11.7,16)
txt(52,716,'Si la pantalla se queda en el logo','Lilita',19,purple)
para('Presiona <b>OK</b> durante la carga o vuelve a abrir el juego. El <b>modo ligero</b> incluye los 14 juegos y guarda su propio ranking. Para volver, entra en <b>Ajustes  ›  Abrir versión completa</b>.',53,725,506,11.5,15.5)
links('Downloader para TV','https://www.aftvnews.com/downloader',36,798)
links('Verificar el código','https://aftv.news/3432059+',180,798)
links('Descargar el APK 1.6','https://raw.githubusercontent.com/ArmandoA88/Fiesta-Mix/main/entrega/1.6/FiestaMix-TV.apk',313,798)
links('Ver suma SHA-256','https://raw.githubusercontent.com/ArmandoA88/Fiesta-Mix/main/entrega/1.6/FiestaMix-TV.sha256',470,798)
c.showPage()
header(2,'A jugar en familia','Un control para todos. Pasen el control al cambiar de turno.','g2')
img('settings',36,154,262);img('cine',314,154,262)
txt(36,328,'Prueba el micrófono','Lilita',22)
txt(314,328,'Di o escribe el título','Lilita',22)
para('En <b>Ajustes</b>, elige <b>Probar voz</b> y pulsa OK. Si Android te da a elegir, usa un servicio de voz de Google. Permite el micrófono durante el uso. Espera la señal y di “México” cerca del control.',36,340,262,12.2,17)
para('Las <b>260 películas</b> ganaron premios y recaudaron al menos 250 millones de dólares. Empiezas solo con emojis. Tras dos fallos verás el género para tu último intento.',314,340,262,12.2,17)
box(36,461,540,93,lav,16)
txt(52,486,'Si no se escucha tu voz','Lilita',19,purple)
para('La voz depende del Streamer y puede requerir internet. Revisa el permiso y prueba <b>Teclado de la TV</b> si el sistema ofrece dictado. También puedes desactivar <b>Respuestas por voz</b> y jugar con las flechas y OK.',52,494,506,11.8,16.5)
txt(36,588,'Preparen su primera partida','Lilita',25)
y=para('<b>1. Jugadores.</b> Individual trae diez nombres editables y admite hasta 12. Elige español o inglés en <b>Personalizar › Idioma</b>. El juego cambia de idioma con cada turno y robo.',36,601,540,12.2,17)
y=para('<b>2. Opciones.</b> Cada pregunta con solución empieza sin opciones y vale <b>20 puntos</b>. Si pulsas <b>Ver opciones</b>, vale <b>10</b> aunque las ocultes. El robo vale la mitad, salvo en <b>México dice</b>. La última ronda vale el doble.',36,y+9,540,12.2,17)
y=para('<b>3. Pausa y ranking.</b> Pulsa Atrás para pausar. En la versión completa puedes guardar la partida. Al terminar, se suman los puntos por nombre y modalidad.',36,y+9,540,12.2,17)
print('page2',y)
para('<b>¿Cuánto cuesta?</b> admite un margen del 15 %. Para $100 MXN se acepta de $85 a $115. En <b>Adivina al famoso</b> verás opciones de la misma especialidad. En cooperativo se comparte una meta y no hay robos.',36,747,540,11,15)
links('Guía oficial del control','https://support.google.com/googletv/answer/15323195?hl=es',36,808)
links('Reconocimiento de voz de Android','https://developer.android.com/reference/android/speech/SpeechRecognizer',194,808)
c.showPage()
header(3,'Seis juegos en familia','Elijan un juego o combinen los catorce en Modo mixto.','g7')
img('ruleta',36,154,262);img('cancion',314,154,262)
txt(36,329,'Ruleta de frases','Lilita',22)
txt(314,329,'Completa la canción','Lilita',22)
para('Descubre una de las <b>200 frases</b> cortas y largas. Tienes dos giros. Cada giro te deja elegir de una a tres letras. Se descubren todas las veces que aparece cada letra. Puedes resolver la frase cuando quieras.',36,340,262,11.6,15.7)
para('Elige populares, navideñas o coros. Canta de 5 a 10 palabras y pulsa <b>Ya canté</b> para que decida la familia. Al escribir o dictar basta un <b>80 %</b> de coincidencia. Se aceptan palabras parecidas.',314,340,262,11.6,15.7)
box(36,459,540,77,lav,16)
txt(52,484,'Cuatro juegos para toda la mesa','Lilita',19,purple)
para('Hay 200 situaciones por juego. Cada ganador suma 20 puntos y en la última ronda, 40. En <b>Individual</b> hay un voto por persona. En <b>Equipos</b>, uno por equipo.',52,493,506,11.5,15.5)
def game_row(i,y,title,rule):
 c.drawImage(ImageReader('fiesta/web/art/g'+str(i)+'.webp'),38,h-y-50,51,49,preserveAspectRatio=True,mask='auto')
 txt(104,y+15,title,'Lilita',17.5,purple)
 end=para(rule,104,y+20,470,11.3,14.7)
 assert end < y+61, (i,end)
game_row(10,551,'¿Quién es más probable?','Cuando termine la cuenta, señalen a alguien al mismo tiempo. Marquen a quienes reciban más votos y pulsen <b>Confirmar</b>. Se permiten empates.')
game_row(11,614,'Excusas ridículas','Lean el apuro en voz alta. Cada persona improvisa su mejor excusa. Voten por la más divertida sin elegir la propia y marquen a quienes ganaron.')
game_row(12,677,'¿Qué prefieres?','Pasen el control. Elijan A o B en su turno. Al final verán los totales y sumará puntos la mayoría. Si empatan, todos reciben puntos.')
game_row(13,740,'Confesiones familiares','Elige un nombre o <b>Nadie</b>. Después, quienes quieran contarlo levantan la mano. Marquen a quienes lo admitan. Si alguien prefiere no responder, pulsen <b>Pasar</b>.')
c.showPage()
header(4,'México dice','Cuatro respuestas, tres strikes y un intento por rival.','g0')
img('mexico-tablero',36,154,262);img('mexico-robo',314,154,262)
txt(36,327,'Encuentra las cuatro','Lilita',22)
txt(314,327,'Pasa el control','Lilita',22)
y=para('María ya encontró dos respuestas y lleva dos strikes. Si descubre las otras dos antes de su tercer strike, gana el tablero. Repetir una respuesta en su turno inicial no cuenta como fallo.',36,339,262,11.7,16)
z=para('Al tercer strike de María, le toca a Robert. El tablero mantiene los aciertos y cambia al idioma de Robert. Tiene <b>un intento</b> para acertar cualquiera de las respuestas ocultas.',314,339,262,11.7,16)
assert max(y,z)<449
img('mexico-puntos',36,451,262);img('mexico-vuelta',314,451,262)
txt(36,624,'Un acierto se lleva todo','Lilita',22)
txt(314,624,'Si nadie acierta','Lilita',22)
y=para('Robert repite una respuesta y pierde su intento. Claudia dice “pastor”, descubre <b>Carne</b> y se lleva los <b>20 puntos</b>. No necesita descubrir la respuesta que falta.',36,636,262,11.7,16)
z=para('En el siguiente tablero empieza Robert y activa las opciones. Todos los rivales pasan. Robert recibe los <b>10 puntos</b> y la partida sigue con un tablero nuevo.',314,636,262,11.7,16)
assert max(y,z)<731
box(36,735,540,69,lav,14)
y=para('<b>Pasar</b> cede el turno al siguiente rival. En cooperativo, la familia debe completar el tablero para sumar. El premio es de <b>20 puntos</b> sin opciones o <b>10</b> si alguien las vio. En la última ronda vale el doble.',52,743,505,11.6,16)
assert y<802
print('page4',y)
c.showPage();c.save()
