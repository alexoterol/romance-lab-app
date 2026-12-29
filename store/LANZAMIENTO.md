# De aquí a Play Store

Comprobado el 28 de diciembre de 2026 en las páginas de ayuda enlazadas. Google cambia estas reglas: míralas otra vez el día que publiques. `npm run store` dice qué falta por rellenar.

## Fechas para salir en enero

Con una cuenta personal nueva hay dos esperas que no se pueden acortar: 14 días de prueba cerrada y la revisión del acceso a producción, que [suele tardar siete días o menos](https://support.google.com/googleplay/android-developer/answer/14151465).

| Qué | Como tarde |
|---|---|
| Abrir la cuenta y mandar los documentos | 2 de enero |
| Subir la app a la prueba cerrada | 6 de enero |
| Las 12 personas apuntadas | 10 de enero |
| Pedir el acceso a producción | 24 de enero |
| Publicar | 31 de enero |

Las fechas suponen que nada se tuerce. El contenido se puede seguir corrigiendo durante la prueba, con versiones nuevas.

## Cuenta

1. Crea la cuenta en [Play Console](https://play.google.com/console). Se paga una vez, 25 dólares, y hay que verificar la identidad. Ten el documento a mano y con el mismo nombre: [el pago no se devuelve](https://support.google.com/googleplay/thread/440172763/paid-25-google-play-console-fee-unable-to-complete-verification-request-refund?hl=en) si la verificación falla. A las cuentas personales nuevas también se les pide [comprobar que tienen un Android real](https://support.google.com/googleplay/android-developer/answer/14316361) con la app de Play Console.
2. Crea el perfil de pagos, que hace falta para vender dentro de la app. Ecuador [admite registro de desarrolladores y de comerciantes](https://support.google.com/googleplay/android-developer/answer/9306917), en dólares.
3. Lo que se queda Google [depende del país y está cambiando](https://support.google.com/googleplay/android-developer/answer/16954621). Donde ya rige lo nuevo (Europa, Reino Unido y Estados Unidos, y otros países después), es un 10 % del primer millón anual más un 5 % por el cobro. En América Latina entra el 30 de septiembre de 2027. Cuenta con que de cada venta de 4,99 te queden alrededor de 4,20 antes de impuestos.

## Lo que no se puede cambiar después

4. El paquete es `com.romanicalang.app`. Después de la primera subida es para siempre.
5. La app se ofrece gratis, y una app gratis [no puede pasar a ser de pago](https://support.google.com/googleplay/android-developer/answer/6334373). La compra va dentro, así que no hace falta.
6. Antes de encariñarte con el nombre, busca RomanicaLang en Play y en los registros de marcas de los países donde vayas a vender. Hubo un [juego del Ministerio de Cultura francés](https://www.culture.gouv.fr/actualites/Romanica-un-jeu-video-au-service-de-l-intercomprehension) llamado Romanica, también sobre lenguas romances. El sufijo ayuda a distinguirlos, pero no sé si «Romanica» está registrada.

## Rellenar

7. `CONTACT`, en `src/config.ts`: tu correo. Ahí llegan los avisos de «¿Suena raro?». Sin él, la app abre el menú de compartir y tú no te enteras.
8. Los tres textos entre corchetes de `store/privacidad.html`. Después, súbela a una dirección tuya. Hace falta por el micrófono y por los anuncios.
9. Que la lean cuatro personas nativas, una por lengua. Empieza por el A1, que es lo que todo el mundo verá, y por `content/frases.psv` y `content/propias.psv`.

## Anuncios

Quien termina el A1 elige: un solo pago, o seguir gratis con anuncios. Hay un anuncio a pantalla completa justo antes de los resultados de una lección, un mazo, un dictado o una prueba de A2 a B2, y pasan al menos tres minutos entre uno y otro. Es el sitio que [recomienda AdMob](https://support.google.com/admob/answer/6201350). No hay banners.

10. Crea la cuenta de [AdMob](https://admob.google.com) y añade tus datos de pago: [sin ellos no salen anuncios](https://support.google.com/admob/answer/15948559).
11. Añade la app como no publicada y copia su identificador, el que lleva `~`, en `androidAppId`, dentro de `app.json`. Crea un bloque **intersticial** y copia el suyo, el que lleva `/`, en `AD_UNIT.android`, en `src/config.ts`. Hasta entonces salen los de prueba de Google, que no pagan.
12. En AdMob, Privacidad y mensajes, crea el mensaje para el Espacio Económico Europeo, el Reino Unido y Suiza. La app lo enseña sola donde toca. Allí [es obligatorio](https://support.google.com/admob/answer/13554116) para anuncios personalizados; la app los pide sin personalizar.
13. **Nunca toques tus propios anuncios** con los identificadores de verdad: AdMob cierra cuentas por eso. Para probar está el perfil `anuncios`, antes de cambiarlos.
14. Con la app ya publicada, enlázala en AdMob y sube un archivo [app-ads.txt](https://support.google.com/admob/answer/14538460) a la web que pongas en la ficha. Hasta que la verifiquen y la revisen, salen pocos anuncios.

## Compilar

15. `npm install`, `npm test` y `npx expo-doctor`.
16. `npm run apk` da un APK para tu teléfono («RomanicaLang prueba», una app aparte de la de la tienda), **con todo abierto**, sin compra ni anuncios. Prueba esto a mano, porque aquí no se ha podido:
    - la voz en las cuatro lenguas, también con el teléfono puesto en inglés y sin conexión, el aviso de Hoy si falta una y el cambio de voz en Ajustes;
    - **que el progreso aguanta**: estudia, cierra la app a la fuerza, reinicia el teléfono y ábrela; actualiza encima de la versión anterior; guarda una copia, borra la app, instálala y recupérala desde la primera pantalla;
    - una lección entera, con el teclado abierto en los pasos de escribir;
    - grabarte y compararte, y qué pasa si niegas el micrófono;
    - «En voz alta» en las cuatro lenguas, con el modo avión puesto: qué palabras marca, si ofrece bajar la lengua que falta y si vuelve sola al terminar. En un Android anterior al 13 debe quedarse en comparar de oído;
    - el recordatorio diario: ponlo dentro de unos minutos cambiando la hora del teléfono;
    - traer un `.apkg` con audios, estudiarlo sin conexión, borrarlo y volver a traerlo;
    - una tanda de mazos con letra grande y en modo oscuro.
17. `npx eas-cli build -p android --profile anuncios` da otro APK como el de la tienda, con anuncios de prueba. Elige «Seguir gratis, con anuncios», termina una lección de A2 y comprueba que sale antes de los resultados, que al cerrarlo sigues donde estabas y que sin conexión no estorba.
18. `npx eas-cli build -p android --profile production` da el AAB que pide Play. El número de versión sube solo. El proyecto apunta a Android 16 (API 36), que es [lo que se exige](https://support.google.com/googleplay/android-developer/answer/11926878) desde el 31 de agosto de 2026.

## La compra

19. Sube el AAB a la prueba interna. Hasta que la app no está en Play, la tienda no contesta.
20. En Play Console, Monetizar, Productos, crea un [producto de pago único](https://support.google.com/googleplay/android-developer/answer/1153481) con el identificador `romanicalang_full`, ponle precio y **actívalo**. El identificador no se puede cambiar ni reutilizar. Si usas otro, cámbialo también en `src/config.ts`.
21. El precio lo pones tú, y puede ser distinto en cada país. La app enseña siempre el de la tienda. Una propuesta para empezar: 4,99 dólares.
22. Añade tu cuenta y las de quienes prueban en [Pruebas de licencia](https://support.google.com/googleplay/android-developer/answer/6062777): así compran sin que se les cobre. Comprueba:
    - comprar, y que se abra todo sin reiniciar y dejen de salir anuncios;
    - cerrar la app, quitar la conexión y volver a abrirla: sigue abierta;
    - borrar la app, instalarla otra vez y ver que la compra vuelve sola, o con «Ya la compré»;
    - la tarjeta de prueba que siempre se rechaza, y la que tarda en aprobarse;
    - mirar en Play Console, a los tres días, que la compra no se ha devuelto. Google la devuelve si la app no confirma que la recibió.
23. No hay servidor que verifique las compras. Alguien con conocimientos puede abrir la app sin pagar. Para una app de este precio no compensa evitarlo.

## Ficha

24. Textos: `store/ficha.md`, en español y en inglés. Dicen qué es gratis, qué se paga y dónde hay anuncios.
25. Imágenes: `store/imagenes`. El icono de 512, el gráfico de 1024 × 500 y ocho capturas de 1080 × 1920 en cada idioma. Orden que mejor cuenta la app: 1, 4, 7, 8, 3, 6, 5 y 2.
26. Formularios:
    - **Anuncios**: sí, contiene anuncios.
    - **Identificador de publicidad**: sí, para publicidad.
    - **Seguridad de los datos**: por los anuncios hay que declarar ubicación aproximada, interacciones con la app, diagnósticos e identificadores del dispositivo, como [recogidos y compartidos](https://developers.google.com/admob/android/privacy/play-data-disclosure) para publicidad, análisis y prevención del fraude, y cifrados en tránsito. Lo que se estudia, las grabaciones y las copias se quedan en el teléfono: no se declaran.
    - **Permisos**: micrófono (leer en voz alta, compararse y saber qué se entendió), avisos (el recordatorio) y compras.
    - **Acceso a la app**: sin cuenta. Explica a quien la revise que de A2 a B2 se abre con «Seguir gratis, con anuncios» o con la compra.
    - **Clasificación de contenido**: categoría de referencia o educación. En las frases y el vocabulario hay palabras como guerra, robo, asesino o alcohol, sin imágenes. Contéstalo tal cual, y marca que hay compras y anuncios.
    - **Público**: 13 años o más. Si marcas edades menores, entran las normas de familias, que limitan los anuncios.
    - **Categoría**: Educación.

## Prueba cerrada

27. Si tu cuenta es personal y creada después del 13 de noviembre de 2023, necesitas [12 personas apuntadas a una prueba cerrada durante 14 días seguidos](https://support.google.com/googleplay/android-developer/answer/14151465) antes de poder pedir la publicación. Busca 15: quien se baja antes de los 14 días no cuenta.
28. Pídeles que la usen de verdad y apunta lo que te digan. Google pregunta qué cambiaste a raíz de la prueba. Lo que más te sirve saber es en qué paso de la primera lección dudan y qué eligen al acabar el A1.

## Después

29. El lanzamiento por porcentajes solo sirve para actualizaciones. Para la primera versión, publica en uno o dos países, mira los fallos en Play Console y después abre el resto.
