# Fiesta Mix para Google TV

Catorce juegos familiares con 3,057 retos en español e inglés y un solo control. Jueguen por equipos, en individual o en cooperativo. También pueden combinar todas las categorías en el modo mixto.

[APK para Google TV](entrega/1.6/FiestaMix-TV.apk) · [Versión para computadora](entrega/1.6/FiestaMix.html) · [Guía de instalación](entrega/Guia-FiestaMix.pdf) · [Código y compilación](fiesta/README.md)

![Menú de Fiesta Mix con los catorce juegos](entrega/Menu-FiestaMix.png)

## Cómo jugar

Abre **Downloader** en la TV, escribe **[3432059](https://aftv.news/3432059)** y pulsa **Go** para descargar **Fiesta Mix 1.6**. Si ya tienes la versión 1.2, 1.3, 1.4 o 1.5, elige **Actualizar** sin desinstalar para conservar los datos. [Verifica el destino del código](https://aftv.news/3432059+). Las versiones 1.0 y 1.1 se mantienen por separado.

- En una instalación nueva, **Individual** abre con diez perfiles editables y dos lugares disponibles. Al actualizar se conservan los nombres personalizados y los idiomas. Se rellenan los lugares libres sin duplicar los nombres de la familia.
- En **Jugadores → Individual**, elige de 2 a 12 personas. En **Personalizar → Idioma / Language** elige **Español** o **English** para cada una. En Equipos se guarda un idioma por equipo. Las preguntas, pistas y opciones cambian con cada turno y cada robo. Los menús generales siguen en español.
- Cada pregunta con respuesta correcta empieza sin opciones y vale **20 puntos**. Al activar **Ver opciones**, pasa a valer **10** aunque las vuelvas a ocultar. El robo vale 10 o 5 según se hayan visto, salvo en **México dice**, donde se roba el valor completo del tablero. La última ronda duplica estos valores.
- En **México dice** descubre las cuatro respuestas antes de acumular tres strikes. Tras el tercero, cada rival tiene un intento en orden. El primero que acierte una respuesta pendiente se lleva todos los puntos. Si nadie lo logra en una vuelta, quien empezó conserva los puntos y pasan al siguiente tablero. En cooperativo, completen el tablero entre todos para sumar.
- **Cine con emojis** empieza solo con emojis. Di o escribe el título. Si fallas dos veces verás el género para un tercer intento. Las 260 películas recaudaron al menos 250 millones de dólares en todo el mundo. Cada una recibió al menos un premio por la película, el elenco o el trabajo de su equipo. Al final se muestran el año, un premio y la taquilla mundial aproximada.
- **¿Cuánto cuesta?** acepta hasta un 15 % por encima o por debajo del precio. Para un producto de $100 MXN se acepta de $85 a $115.
- **Adivina al famoso** permite elegir entre cuatro personas de la misma especialidad o jugar sin opciones. El interruptor también está disponible en las preguntas del modo mixto.

Con las flechas eliges una opción y con **OK** la confirmas. Pulsa **Atrás** para pausar. En **Ajustes → Probar voz** puedes revisar el dictado, que depende del dispositivo y del proveedor de voz de Android.

En computadora descarga el HTML, ábrelo en el navegador y usa las flechas, Enter y Escape.

## Juegos de frases y de grupo

- **Ruleta de frases** sustituye a los acertijos de detectives. Hay 100 frases cortas y 100 largas en diez temas. Cada giro permite elegir entre una y tres letras. Tienes dos giros y puedes resolver la frase en cualquier momento.
- **Completa la canción** incluye 222 fragmentos de 31 canciones. En **Canciones** elige Todas, Populares (106), Navideñas (116) o Coros (60 de los retos anteriores). Canta las 5 a 10 palabras que faltan y pulsa **Ya canté**. La familia decide si acepta la versión cantada. Al mostrar la letra se cierra el robo. También puedes escribir, dictar o revelar opciones. Con el teclado y el dictado se acepta un **80 % de coincidencia** o más. Se admiten equivalencias frecuentes y errores pequeños de escritura. Por ejemplo, con 4 de 5 palabras o con 8 de 10 en orden basta.
- **¿Quién es más probable?** tiene 200 situaciones nuevas de citas, secretos y metidas de pata. Inicien la cuenta, señalen a alguien al mismo tiempo y marquen a quienes hayan recibido más votos.
- **Excusas ridículas** propone 200 apuros nuevos, desde una cita fallida hasta un regalo reciclado. Cada persona improvisa una excusa en voz alta. Voten por la más divertida y marquen a quienes ganen, incluidos los empates.
- **¿Qué prefieres?** presenta 200 dilemas. Pasen el control para que cada perfil vote en su idioma. Los resultados aparecen al final. La mayoría suma puntos y, si hay empate, todos ganan.
- **Confesiones familiares** propone 200 anécdotas nuevas sobre celos, mentiras y momentos de pena. El jugador en turno elige a alguien o a **Nadie** antes de que se levanten las manos. Marquen solo a quienes quieran contarlo. Adivinar suma puntos. Se puede pasar y las selecciones de esta ronda no se guardan en el historial.

En los cuatro juegos de grupo se puede pasar. Cada ganador recibe 20 puntos, o 40 en la última ronda. Las votaciones y los nombres forman parte del reto, así que no reducen el valor de la ronda. Para contar votos por persona, elijan **Individual**. En Equipos hay un voto por equipo y en Cooperativo se decide entre todos.

## Archivos

- [Versión 1.6](entrega/1.6), [versión 1.5](entrega/1.5), [versión 1.4](entrega/1.4), [versión 1.3](entrega/1.3), [versión 1.2](entrega/1.2), [versión 1.1](entrega/1.1) y [versión 1.0](entrega/1.0) con APK firmado, suma SHA-256, HTML sin conexión y ZIP de código.
- [Código fuente](fiesta) de la aplicación, los dos modos de interfaz, bancos de preguntas, herramientas y pruebas.
- [Capturas](docs/capturas), [fuente de la guía](docs/guia) e [ilustraciones originales](generated_images).
- [Créditos y licencias de recursos](fiesta/web/licenses).

## Verificar el proyecto

Desde la raíz del repositorio, con Node.js 20 o posterior, ejecuta lo siguiente.

```sh
node fiesta/tools/bank.cjs
node fiesta/tests/game.cjs
(cd entrega/1.6 && sha256sum -c FiestaMix-TV.sha256)
```

Para generar una copia local con los scripts de compilación, usa `OUTPUT_DIR` con una ruta absoluta a una carpeta de trabajo. La clave de firma original se mantiene fuera del repositorio.
