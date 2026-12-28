# De aquí a Play Store

Comprobado el 28 de diciembre de 2026 en las páginas de ayuda enlazadas. Google cambia estas reglas: míralas otra vez el día que publiques.

## Antes de pagar nada

1. **Decide el nombre.** Ya hubo una app llamada Romanica sobre lo mismo: un [juego gratuito del Ministerio de Cultura francés](https://www.culture.gouv.fr/actualites/Romanica-un-jeu-video-au-service-de-l-intercomprehension) sobre ocho lenguas romances, lanzado en 2019. [Su página](https://www.culture.gouv.fr/thematiques/langue-francaise-et-langues-de-france/ressources/Ressources-pedagogiques-et-sensibilisation2/romanica) habla de él en pasado, pero dos apps de lenguas romances con el mismo nombre se confunden, y no sé si la marca está registrada. Búscala en Play y en los registros de marcas de los países donde vayas a vender. Cambiar el nombre es fácil ahora: `name`, `slug`, `scheme` y `package` en `app.json`, y buscar «Romanica» en `src/` y `store/`.
2. **Decide el paquete.** Ahora es `com.romanica.app` y después de la primera subida no se puede cambiar.
3. **Decide cómo se cobra.** Está programado así: el A1 es gratis y un solo pago abre de A2 a B2. Si prefieres que se pague al descargarla, pon `EXPO_PUBLIC_FULL` a `"1"` también en el perfil `production` de `eas.json` y no aparecerá ninguna pantalla de compra. Ojo: una app que se ofrece gratis [no puede pasar a ser de pago después](https://support.google.com/googleplay/android-developer/answer/6334373).
4. **Que la lean cuatro personas nativas**, una por lengua. En la 0.7 la leyó otro modelo de lenguaje y salieron 202 observaciones; un modelo no sustituye a quien habla la lengua. Empieza por el A1, que es lo que todo el mundo verá gratis, y por `content/frases.psv` y `content/propias.psv`.
5. **Pon tu correo** en `CONTACT`, en `src/config.ts`. Ahí llegarán los avisos de «¿Suena raro?». Sin correo, la app abre el menú de compartir y tú no te enteras.

## Cuenta

6. Crea la cuenta en [Play Console](https://play.google.com/console). Se paga una vez, 25 dólares, y hay que verificar la identidad. Ten el documento a mano y con el mismo nombre: [el pago no se devuelve](https://support.google.com/googleplay/thread/440172763/paid-25-google-play-console-fee-unable-to-complete-verification-request-refund?hl=en) si la verificación falla. A las cuentas personales nuevas también se les pide [comprobar que tienen un Android real](https://support.google.com/googleplay/android-developer/answer/14316361) con la app de Play Console.
7. Crea el perfil de pagos, que hace falta para vender también dentro de la app. Ecuador [admite registro de desarrolladores y de comerciantes](https://support.google.com/googleplay/android-developer/answer/9306917), en dólares.
8. Lo que se queda Google [depende del país y está cambiando](https://support.google.com/googleplay/android-developer/answer/16954621). Donde ya rige lo nuevo (Europa, Reino Unido y Estados Unidos, y otros países después), es un 10 % del primer millón anual más un 5 % por el cobro. En América Latina entra el 30 de septiembre de 2027. Cuenta con que de cada venta de 4,99 te queden alrededor de 4,20 antes de impuestos.

## Compilar

9. `npm install`, `npm test` y `npx expo-doctor`.
10. `npx eas-cli build -p android --profile preview` da un APK para tu teléfono, **con todo abierto** y sin tienda. Prueba esto a mano, porque aquí no se ha podido:
    - la voz en las cuatro lenguas, también con el teléfono puesto en inglés y sin conexión, el aviso de Hoy si falta una y el cambio de voz en Ajustes;
    - una lección entera, con el teclado abierto en los pasos de escribir;
    - grabarte y compararte, y qué pasa si niegas el micrófono;
    - «En voz alta» en las cuatro lenguas, con el modo avión puesto: qué palabras marca, si ofrece bajar la lengua que falta y si vuelve sola al terminar. En un Android anterior al 13 debe quedarse en comparar de oído;
    - el recordatorio diario: ponlo dentro de unos minutos cambiando la hora del teléfono;
    - traer un `.apkg` con audios, estudiarlo sin conexión, borrarlo y volver a traerlo;
    - guardar una copia, borrar la app, instalarla y recuperarla;
    - actualizar encima de la versión anterior sin perder el progreso;
    - una tanda de mazos con letra grande y en modo oscuro.
11. `npx eas-cli build -p android --profile production` da el AAB que pide Play, ya con la compra. El número de versión sube solo.
    El proyecto apunta a Android 16 (API 36), que es [lo que se exige](https://support.google.com/googleplay/android-developer/answer/11926878) desde el 31 de agosto de 2026.

## La compra

12. Sube el AAB a la prueba interna. Hasta que la app no está en Play, la tienda no contesta.
13. En Play Console, Monetizar, Productos, crea un [producto de pago único](https://support.google.com/googleplay/android-developer/answer/1153481) con el identificador `romanica_full`, ponle precio y **actívalo**. El identificador no se puede cambiar ni reutilizar después. Si usas otro, cámbialo también en `src/config.ts`.
14. El precio lo pones tú, y puede ser distinto en cada país. La app enseña siempre el de la tienda. La revisión de la 0.6 proponía 4,99 dólares para empezar.
15. Añade tu cuenta y las de quienes prueban en [Pruebas de licencia](https://support.google.com/googleplay/android-developer/answer/6062777): así compran sin que se les cobre. Comprueba:
    - comprar, y que se abra todo sin reiniciar;
    - cerrar la app, quitar la conexión y volver a abrirla: sigue abierta;
    - borrar la app, instalarla otra vez y ver que la compra vuelve sola, o con «Ya la compré»;
    - la tarjeta de prueba que siempre se rechaza, y la que tarda en aprobarse;
    - mirar en Play Console, a los tres días, que la compra no se ha devuelto. Google la devuelve si la app no confirma que la recibió.
16. No hay servidor que verifique las compras. Alguien con conocimientos puede abrir la app sin pagar. Para una app de este precio no compensa evitarlo.

## Ficha

17. Textos: `store/ficha.md`, en español y en inglés. Dicen qué es gratis y qué se paga, como exige Play.
18. Imágenes: `store/imagenes`. El icono de 512, el gráfico de 1024 × 500 y ocho capturas de 1080 × 1920 en cada idioma. Orden que mejor cuenta la app: 1, 4, 7, 8, 3, 6, 5 y 2.
19. Política de privacidad: rellena los corchetes de `store/privacidad.html`, súbela a una dirección tuya y pega el enlace. Con permiso de micrófono es imprescindible.
20. Formularios:
    - **Seguridad de los datos**: no recoge ni comparte datos. Las grabaciones se quedan en el teléfono, donde también se reconocen, y se borran al salir de la pantalla, los avisos los pone el propio teléfono y el pago lo gestiona Play. La librería de avisos trae dentro la mensajería de Firebase, que sin configurar no se conecta.
    - **Permisos**: micrófono (leer en voz alta, compararse y saber qué se entendió), avisos (el recordatorio) y compras.
    - **Anuncios**: no tiene.
    - **Acceso a la app**: sin cuenta. Explica a quien la revise que de A2 a B2 se abre con la compra.
    - **Clasificación de contenido**: categoría de referencia o educación. En las frases y el vocabulario hay palabras como guerra, robo, asesino o alcohol, sin imágenes. Contéstalo tal cual, y marca que hay compras.
    - **Público**: 13 años o más. Si marcas edades menores, entran las normas de familias.
    - **Categoría**: Educación.

## Prueba cerrada

21. Si tu cuenta es personal y creada después del 13 de noviembre de 2023, necesitas [12 personas apuntadas a una prueba cerrada durante 14 días seguidos](https://support.google.com/googleplay/android-developer/answer/14151465) antes de poder pedir la publicación. Busca 15, por si alguna se baja.
22. Pídeles que la usen de verdad y apunta lo que te digan. Google pregunta qué cambiaste a raíz de la prueba. Lo que más te sirve saber es en qué paso de la primera lección dudan y si llegan a la pantalla de compra.

## Después

23. El lanzamiento por porcentajes solo sirve para actualizaciones. Para la primera versión, publica en uno o dos países, mira los fallos en Play Console y después abre el resto.
