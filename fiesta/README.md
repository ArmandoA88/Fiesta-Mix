# Fiesta Mix para Google TV

La versión 1.1 incluye 1,905 retos en nueve categorías. México dice tiene 200 tableros, ¿Cuánto cuesta? tiene 342 productos, Completa el refrán tiene 280 dichos y Cine con emojis tiene 260 películas. Los precios son referencias de juego en pesos mexicanos.

Para actualizar la versión 1.0 instala el nuevo APK sobre la app que ya tienes y elige Actualizar. Los índices de las preguntas anteriores se conservan. Las preguntas nuevas se añaden a las pendientes de cada categoría. Desinstalar la app borra los datos locales.

Juego local en español de México para Android TV y Google TV. El paquete `mx.fiesta.sala` requiere Android 8.0 o posterior, Google TV o Android TV con interfaz Leanback y, para la versión completa, un WebView actualizado. El APK no incluye publicidad ni pide acceso a internet. El reconocimiento de voz se delega al proveedor de Android, que puede enviar audio a sus servidores.

## Jugar

- Desde la pantalla principal se puede elegir un juego o combinar los nueve con Modo mixto.
- Las flechas mueven la selección. OK activa el botón seleccionado. Atrás cierra cuadros y, durante el juego, abre la pausa.
- En Ajustes se pueden probar o desactivar la voz, los sonidos y las animaciones.
- En Jugadores se pueden editar nombres, personajes, colores y accesorios. Por defecto hay tres equipos. También hay partidas individuales de dos a seis jugadores y partidas cooperativas de un solo equipo.
- Cada participante recibe un turno por ronda. Un acierto suma 10 puntos. Si falla, la persona o el equipo siguiente tiene una oportunidad de robar por 5. El turno de robo no consume su turno regular. La última ronda vale el doble para todos. Se permite empatar y cada líder con puntos obtiene una victoria.
- En cooperativo se juega sin robos. La meta es el 60 % del máximo posible, redondeada a la decena superior. La última pregunta vale 20 puntos.
- En México dice hay que dar una de las cuatro respuestas de un tablero creado para el juego. Se puede dictar, escribir o elegir una opción. Los tableros no proceden de sondeos reales.
- En ¿Cuánto cuesta? la respuesta es un número de pesos mexicanos, con una tolerancia de ±10 % sobre el valor del juego. Los valores son ejemplos y no se actualizan en línea.
- En los otros juegos se puede seleccionar un botón, decir la letra de la opción o responder con palabras. Se revisa la transcripción antes de evaluar la respuesta.
- El ranking acumula puntos por nombre y modalidad. La partida en curso, la configuración y las preguntas utilizadas persisten en el almacenamiento local. Se inicia otro ciclo al agotar una categoría y se evita repetir en la misma partida. Borrar los datos de la app elimina el historial.
- En computadora se puede abrir el archivo autónomo `FiestaMix.html`. Se controla con flechas, Enter y Escape. La voz en esta versión depende de las funciones y permisos del navegador. Su almacenamiento es independiente del de la TV.

## Modo ligero para la TV

Si la carga se detiene en el logo, se puede pulsar OK en esa pantalla para iniciar el modo ligero. La app también lo activa si el proceso de WebView se cierra o si Android interrumpió el arranque anterior. La selección se conserva al abrir la app. Desde Ajustes se puede volver a intentar con Abrir versión completa.

Este modo usa una interfaz nativa con las nueve categorías, la mezcla, el banco completo, las tres modalidades, los avatares y el reconocimiento de voz. Usa efectos simplificados. La pantalla de ranking muestra los seis primeros lugares por puntos acumulados en cada modalidad. Sus preferencias, preguntas utilizadas, avatares y ranking se guardan de forma independiente de la versión completa. Permite pausar, pero salir de la partida descarta el avance de ese encuentro.

## Contenido de la entrega

El archivo APK ya está firmado y se puede instalar manualmente en un dispositivo compatible. La guía PDF explica cómo transferirlo y probar el micrófono del control. Para una TV de desarrollo ya conectada por ADB basta con `adb install -r FiestaMix-TV.apk`.

Los recursos y bancos de preguntas están en `web/` y `data/`. La pantalla de Android está en `android/src/mx/fiesta/sala/Fiesta.java`. La capa nativa sirve recursos empaquetados mediante un origen HTTPS local, impide navegación a páginas externas, gestiona el mando y expone el dictado de Android con configuración es-MX. Se intenta primero el diálogo del sistema. Si no está disponible se usa la API de reconocimiento con permiso de micrófono. Se puede recurrir al teclado de la TV si el sistema ofrece dictado en él. No se conserva una grabación de voz.

## Recompilar

En Linux se necesitan JDK 17 o 21, Node.js 20+, zip, OpenSSL y el SDK oficial con Platform 35 y Build Tools 35.0.0. Ajusta `ANDROID_HOME` al directorio del SDK. Ejecuta los siguientes comandos desde la carpeta del proyecto.

```sh
node tools/bank.cjs
node tests/game.cjs
node tools/portable.cjs
bash tools/build.sh
```

El script de compilación escribe el APK y su SHA-256 en `../entrega/`. El primer uso crea una clave local en `../.firma-fiesta/`, que debe mantenerse privada y respaldarse por separado. Se pueden definir `OUTPUT_DIR` y `FIESTA_KEYS`. El ZIP de código fuente excluye la clave de firma. Una compilación con otra clave no puede actualizar en sitio la app ya instalada. Desinstalarla borra los datos locales.

Para editar los retos, modifica los archivos UTF-8 en `data/`. Cada línea usa barras verticales para separar campos. Las variantes aceptadas se separan con diagonales. Las filas de `opciones.txt` corresponden en el mismo orden a las de `mexico.txt`. El generador crea alternativas para las preguntas abiertas, añade banderas y capitales a partir de los países y comprueba duplicados. Los SVG utilizados ya están incluidos. Para añadir símbolos nuevos se puede pasar a `node tools/bank.cjs` la ruta a la carpeta de `@twemoji/svg` 15.0.0. Si cambias los pictogramas, ejecuta también `node tools/tiles.cjs` con `sharp` para generar las copias de Android en `android/assets/tiles/`. El APK usa el mismo archivo `web/bank.js` en ambas interfaces.

## Pruebas de interfaz

Instala Playwright para Node y configura `CHROMIUM` si Chromium no está en `/usr/bin/chromium`. Las pruebas simulan un origen local sin depender de un servidor. Desde el directorio que contiene la carpeta `fiesta` ejecuta lo siguiente.

```sh
mkdir -p scratch
node fiesta/tests/layout.cjs
node fiesta/tests/cards.cjs
node fiesta/tests/flows.cjs
node fiesta/tests/portable.cjs
```

Las comprobaciones cubren navegación, mediciones del contenido, decodificación de gráficos, aciertos, robos, rondas dobles, partidas completas, avatares, persistencia y resultados simulados del dictado. La prueba nativa `tests/LightTest.java` comprueba el reconocimiento de cantidades y texto con un JDK. Se compila y ejecuta incluyendo el directorio `classes` de la compilación y `android.jar` en el classpath, con la clase principal `mx.fiesta.sala.LightTest`. Para verificar el micrófono Bluetooth hay que probar el control físico.

## Créditos

- Gráficos del selector y de los avatares creados para Fiesta Mix.
- Pictogramas Twemoji de Twitter y colaboradores, licencia CC BY 4.0. Iconos de Lucide. Fuentes de Fontsource con licencia SIL OFL. Los avisos se incluyen en `web/licenses/`.
- Los nombres propios y títulos se usan como referencias en las preguntas. El juego es independiente de las producciones mencionadas.

