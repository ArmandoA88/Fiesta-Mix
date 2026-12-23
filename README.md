# Fiesta Mix para Google TV

Nueve juegos familiares en español de México, 1,905 retos y un solo control. Jueguen por equipos, en individual o en cooperativo. También pueden combinar todas las categorías en el modo mixto.

[APK para Google TV](entrega/1.1/FiestaMix-TV.apk) · [Versión para computadora](entrega/1.1/FiestaMix.html) · [Guía de instalación](entrega/Guia-FiestaMix.pdf) · [Código y compilación](fiesta/README.md)

![Menú de Fiesta Mix con los nueve juegos](entrega/Menu-FiestaMix.png)

## Cómo jugar

Descarga el APK de la versión 1.1 y sigue la guía para instalarlo en la TV. Si ya tienes la versión 1.0, elige **Actualizar** para conservar tus datos.

Con las flechas eliges una opción y con **OK** la confirmas. Pulsa **Atrás** para pausar. En **Ajustes → Probar voz** puedes revisar el dictado, que depende del dispositivo y del proveedor de voz de Android.

En computadora descarga el HTML, ábrelo en el navegador y usa las flechas, Enter y Escape.

## Archivos

- [Versión 1.1](entrega/1.1) y [versión 1.0](entrega/1.0) con APK firmado, suma SHA-256, HTML sin conexión y ZIP de código.
- [Código fuente](fiesta) de la aplicación, los dos modos de interfaz, bancos de preguntas, herramientas y pruebas.
- [Capturas](docs/capturas), [fuente de la guía](docs/guia) e [ilustraciones originales](generated_images).
- [Créditos y licencias de recursos](fiesta/web/licenses).

## Verificar el proyecto

Desde la raíz del repositorio, con Node.js 20 o posterior, ejecuta lo siguiente.

```sh
node fiesta/tools/bank.cjs
node fiesta/tests/game.cjs
(cd entrega/1.1 && sha256sum -c FiestaMix-TV.sha256)
```

Para generar una copia local con los scripts de compilación, usa `OUTPUT_DIR` con una ruta absoluta a una carpeta de trabajo. La clave de firma original se mantiene fuera del repositorio.
