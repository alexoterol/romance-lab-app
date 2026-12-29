# RomanicaLang

App para aprender portugués, italiano, francés y español como un solo sistema. Lo que ya hablas es el punto de partida: *noche, noite, notte, nuit* no son cuatro palabras, son una regla.

Expo SDK 58, React Native, TypeScript. Funciona sin conexión y sin cuenta. El A1 es gratis y sin anuncios; de A2 a B2 se elige entre un solo pago o seguir gratis con anuncios.

## Arrancar

```bash
npm install
npx expo start      # escanea el código con Expo Go
```

En Expo Go no hay tienda ni anuncios, los avisos pueden no funcionar y al grabarse solo se puede comparar de oído. Para probar eso hace falta compilar.

| Comando | Qué hace |
|---|---|
| `npm test` | Pruebas del motor y del contenido |
| `npm run typecheck` | Tipos de toda la app |
| `npm run content` | Recompila `content/*.psv` a `src/content/generated.ts` |
| `npm run check` | Lista las excepciones de cada puente |
| `npm run store` | Comprueba la ficha de Play y dice qué falta por rellenar antes de publicar |
| `npm run apk` | APK para instalar en un teléfono, con todo abierto (pide cuenta de Expo). Sale como «RomanicaLang prueba», una app aparte de la de la tienda (`app.config.js`) |
| `npx eas-cli build -p android --profile anuncios` | APK como el de la tienda, con anuncios de prueba |

Al subirlo a GitHub, `.github/workflows/app.yml` pasa las pruebas y deja un APK de prueba en la pestaña Actions.

## Qué hay

- **Plan de hoy:** repasar, media lección de unos seis minutos y algo que leer u oír, encadenados con un botón. Una prueba de dos minutos dice por qué unidad empezar en cada lengua.
- **Lecciones:** palabras antes que teoría, y seis maneras de practicar: elegir, reconocer de oído, completar, montar la frase con una ficha de otra lengua de sobra, escribir al dictado y decirlo en voz alta. Salir a medias no obliga a empezar otra vez ese día.
- **Descifra:** una frase al día en una lengua hermana, a poder ser una que no se estudia. Se comparte el resultado, no la frase. Hay 322 frases.
- **En voz alta:** cada día, seis frases de las que ya se han estudiado en lecciones y mazos, para leerlas en voz alta. El teléfono dice qué palabras entendió, sin conexión, y la app explica el sonido que falló. También se puede hacer en lecciones, diálogos, lecturas y tarjetas. No es una nota de acento.
- **Pruebas de nivel:** veinte preguntas de gramática, palabras y oído, de A1 a B2. Se aprueban con 16. Cada unidad dice qué se sabe hacer al terminarla, y Progreso lo va juntando.
- **Ruta:** 37 unidades de A1 a B2 y 147 patrones, cada uno comparado en las cuatro lenguas. Cada patrón tiene una explicación larga con su porqué, una tabla, frases de ejemplo y un truco para recordarlo en la lengua que se estudia. Hay 450 huecos con explicación, al menos tres por lengua y unidad, también en español.
- **Mazos:** tarjetas de dos caras con voz. Unas 3.130 por lengua, repartidas por nivel, por tema (34), por situación (25), por expresiones (9) y por lectura (24), más los que quien estudia cree o traiga de Anki.
- **Lecturas:** 24 textos originales de A1 a B2, seis por nivel, alineados frase a frase en las cuatro lenguas: cuentos, cartas, noticias, reseñas, una entrevista, artículos de opinión. Se leen o se oyen a ciegas; al tocar una frase salen su traducción y sus hermanas. Cada una acaba con preguntas, notas, un mazo con sus palabras y algo que escribir, que después se compara con un ejemplo.
- **Expresiones:** 126 modismos y refranes con la imagen que usa cada lengua: *hay gato encerrado, nesse mato tem coelho, gatta ci cova, il y a anguille sous roche*.
- **Acertijos y retos:** cada lección abre con algo que se resuelve deduciendo, sin nota, y cierra con algo que hacer fuera de la app.
- **Puentes:** 12 cambios de sonido y 21 terminaciones, con su historia y un probador que predice una palabra en las otras lenguas. Están en Explorar.
- **Ganchos:** 151 parentescos o imágenes para las palabras a las que no llega ningún puente (*maison* es *mansión*). Quien estudia puede escribir los suyos.
- **Racha que perdona e hitos:** cada siete días seguidos se gana uno libre, que se gasta solo si un día se falta. En Progreso hay nueve metas grandes, plegadas, sin puntos ni avisos.
- **Guías:** 17 técnicas de memoria con sus fuentes, la pronunciación de cada lengua con palabras para oír, y de dónde vienen las cuatro.
- **Diccionario:** 2.528 palabras en las cuatro lenguas, 2.452 de ellas con frase de ejemplo. Aparte, 197 palabras muy usadas que solo tiene una lengua (*jeito*, *magari*, *truc*).
- **338 frases, 78 verbos en seis tiempos, 24 diálogos, 113 falsos amigos,** también para quien aprende español. Fichas de nueve exámenes oficiales con su fuente.
- La app se puede usar en español, inglés, portugués, italiano o francés (se elige al empezar o en Ajustes), modo oscuro, voz del propio teléfono (se puede elegir cuál lee cada lengua), portugués de Brasil o de Portugal, copias de seguridad.

## Qué está abierto y qué se elige

Todo se decide en `src/core/access.ts`. El producto, los bloques de anuncios y el correo están en `src/config.ts`.

- **Abierto y sin anuncios:** las 9 unidades de A1 en las cuatro lenguas, su prueba, el mazo de A1 y otros cuyas tarjetas son todas de A1, las lecturas y los diálogos de ese nivel, las expresiones con animales, los 12 primeros verbos, los puentes, Descifra, el diccionario, los juegos y las guías. Quien empieza más arriba tiene de muestra la unidad en la que lo sitúa la prueba.
- **De A2 a B2, y traer mazos de Anki:** un solo pago, o gratis con anuncios.
- **No se cierra nunca** lo que es de quien estudia: los repasos de lo ya visto, los mazos propios, las copias y los ajustes.

**La compra** va por la tienda del teléfono con `expo-iap`, sin servidor propio.

**Los anuncios** (`src/ui/ads.ts`, `adBreak.tsx`) son de AdMob, a pantalla completa y sin personalizar. Salen justo antes de los resultados de una lección, un mazo, un dictado o una prueba de A2 a B2, con tres minutos de descanso como mínimo. Nunca a mitad de un ejercicio, en el A1 ni en los repasos. Si no hay conexión o no hay anuncio, se sigue sin esperar. La librería no se carga hasta que se elige esa opción, y donde la ley lo exige pide antes el consentimiento.

Las dos cosas se guardan aparte del progreso, así que una copia de seguridad no las lleva. Con `EXPO_PUBLIC_FULL=1` la app sale con todo abierto, sin compra ni anuncios: así compila el perfil `preview`.

## Cómo se guarda el progreso

No hay servidor ni cuentas: todo vive en el teléfono, en la base de datos de AsyncStorage (`src/ui/store.tsx`, `src/core/storage.ts`).

- **Al momento:** cada respuesta se escribe a las 150 milésimas, y lo pendiente se escribe al salir de la app. Si falla, la app avisa y lo vuelve a intentar.
- **En 32 cajones compactos,** porque Android no lee filas de más de 2 MB. Cada respuesta reescribe solo el suyo, y un cajón estropeado no tira los demás.
- **Una copia automática al día** (`src/ui/copies.ts`), en un archivo aparte. Quedan las tres últimas. Antes de borrar o sustituir el progreso se hace otra.
- **Si no se puede leer,** no se escribe nada encima: se ofrece reintentar o seguir desde una copia.
- **La copia del sistema:** Android guarda la app en la cuenta de Google de cada cual, y iOS, en iCloud, si están activadas. `plugins/datos.js` deja fuera los audios de Anki y las copias automáticas, porque Android cancela la copia entera si pasa de 25 MB.
- **Una copia en archivo,** desde Ajustes, para llevarla a otro teléfono. Se abre desde ahí o desde la bienvenida. Con una semana de estudio, Progreso recuerda hacerla, y después una vez al mes.

Una copia guarda las tarjetas y el progreso, pero no los audios ni las imágenes traídos de Anki. Se recuperan volviendo a traer el mazo.

No se puede cambiar la clave `romanica:v2` ni el paquete de la app: quien actualizara se quedaría sin progreso.

## Cómo funcionan los mazos

Siguen el método de Anki. No llevan contenido de mazos compartidos de Anki: esos tienen dueño, y esta app se vende.

- **Calendario:** FSRS, el mismo algoritmo que ofrece Anki. En Ajustes se elige cuánto se quiere recordar: 85, 90 o 95 %.
- **Lo nuevo** se acierta dos veces en la sesión, con otras tarjetas en medio, y entonces pasa al calendario. Lo fallado vuelve a las tres tarjetas.
- **Cuatro botones** en los repasos, y debajo de cada uno, cuándo volverá la tarjeta. Lo que se estrena solo pregunta si ya sale. Hay deshacer.
- **El día cambia a las cuatro de la mañana:** lo que vence esta tarde ya se puede repasar al desayunar.
- **Dos sentidos:** entender y decir. Con «Las dos», decir se estrena cuando entender ya aguanta unos días, y las dos caras nunca salen el mismo día.
- **Solo oír** esconde el texto y deja la voz.
- **Las rebeldes:** a los cuatro olvidos, la tarjeta pide un gancho en vez de más repeticiones.
- **Con cincuenta atrasadas** no se estrena nada.
- La palabra que se dice en un mazo es la misma tarjeta que la de la lección, así que el progreso no se duplica.

### Mazos de Anki

En Mazos, Míos, «Traer un mazo de Anki» abre `.apkg` y `.colpkg`, además de `.txt` y `.csv`.

- **Los tres formatos que circulan:** el actual (zstd), el de Anki 2.1 y el antiguo, que es el que usan los programas que generan mazos.
- **Audios e imágenes** del propio mazo. Una grabación suena en lugar de la voz del teléfono, también despacio.
- **Progreso:** cada tarjeta vuelve el día que le tocaba. Si en Anki estaba activado FSRS, la memoria se copia; si no, se estima con el intervalo y la facilidad, y se corrige sola al repasar.
- **Campos:** la app mira en qué lengua está cada uno y qué enseñan las plantillas, y propone cuál es la palabra, el significado, el ejemplo y el audio. Se puede cambiar antes de traerlo.
- **Submazos, huecos (cloze) y varios tipos de nota** en el mismo paquete.
- **Volver a traer el mismo mazo** lo pone al día y conserva lo estudiado aquí. Otro distinto que se llame igual entra aparte.
- **No se traen** el diseño de las tarjetas (CSS y JavaScript), LaTeX, las imágenes SVG, los videos ni las tarjetas de ocultar partes de una imagen.

«Llevar a Anki» hace el camino contrario con un archivo de texto, sin audios.

El lector de zip, de SQLite y de los paquetes es TypeScript sin código nativo (`src/core/zip.ts`, `sqlite.ts`, `apkg.ts`) y lee el archivo por partes, así que un mazo de cientos de megas no se carga entero en memoria. Los paquetes de prueba de `tests/anki` salieron de la librería oficial de Anki, y uno (`generado.apkg`) de `genanki`. `plugins/datos.js` amplía en Android la base de datos. En Expo Go no se aplica: ahí un mazo de muchos miles de notas puede no caber, y la app avisa.

## Cómo funciona «En voz alta»

- **Solo frases ya estudiadas:** las de los patrones vistos, las de las tarjetas contestadas alguna vez, los ejemplos de sus palabras y las de los mazos propios. Entre 2 y 12 palabras.
- **Calendario propio:** 1, 3, 7, 16, 35 y 70 días si sale clara a la primera. Lo que no se entendió vuelve antes, y ocupa como mucho la mitad de la sesión. Nunca mueve los repasos de FSRS: leer una frase no demuestra que se recuerde.
- **Se compara el sonido, no la ortografía** (`src/core/sounds.ts`): *chante* y *chantent* son lo mismo dicho en voz alta, y «a las 7» es «a las siete».
- **Quien habla tiene la última palabra:** «La dije bien: oyó mal». Los reconocedores fallan con frases cortas, también con nativos.
- **Los consejos** salen de las guías de pronunciación. `src/content/soundTips.ts` solo dice en qué palabras aparece cada sonido.

**La voz no sale del teléfono**, y hay que conservarlo así al tocar `src/ui/listen.ts`:

- En iOS la app solo pide el micrófono, nunca el permiso de reconocimiento de voz. Sin él, Apple no puede reconocer en sus servidores. No hay que añadirlo.
- En Android se usa el reconocedor propio del teléfono, que existe desde Android 13. Antes de esa versión, se compara de oído. Si falta una lengua, se ofrece bajarla, y solo si se acepta.
- La grabación es un archivo temporal: se borra al hacer otra, al seguir, al salir y, si la app se cerró de golpe, al volver a abrirla.

Con voces sintéticas y un reconocedor pequeño sin conexión, las nativas sacaron de media 0,93 en francés, 0,85 en español, 0,77 en italiano y 0,75 en portugués de Brasil; las mismas frases con voz de otra lengua, 0,40, 0,68, 0,69 y 0,65. Es decir: en francés distingue bien, y en las otras tres solo por encima. No se ha medido en teléfonos, y no dice nada del ritmo ni de la entonación.

Un metaanálisis de 15 estudios encontró un efecto medio al practicar la pronunciación con reconocimiento de voz (g = 0,69), mayor en los sonidos sueltos que en la entonación, y mayor cuando se corrige que cuando solo se transcribe. Eran estudiantes de inglés.

## Tres decisiones que conviene conocer

**Una tarjeta por lengua.** Con las cuatro formas en una sola tarjeta, fallar una obligaría a repasar las cuatro, y la curva de memoria no describiría ninguna.

**Lenguas escalonadas.** Cada lengua espera a que la anterior haya hecho dos lecciones más. En un estudio del Instituto Max Planck, aprender palabras en español empeoró el acceso a las mismas palabras en inglés que los participantes ya sabían. Otro, con una lengua artificial parecida al inglés y al español, encontró que el parecido estorba al principio y ayuda después. No conozco un estudio que compare este escalonado concreto con aprenderlas a la vez, así que es una apuesta razonada y se puede desactivar en Ajustes.

**La app reconoce a las hermanas.** Si preguntas por *noite* y escribes *notte*, no lo trata como errata: te dice que es italiano y lleva la cuenta de qué lengua se te cuela en cuál.

## Cómo se comprobó el contenido

El contenido es original y lo escribió un modelo de lenguaje. Se contrastó con herramientas independientes:

- **Ortografía:** todo, contra los diccionarios Hunspell de cada lengua.
- **Conjugación:** 9.795 formas contra `verbecc`. Las 63 diferencias son fallos de la herramienta o variantes admitidas.
- **Género y concordancia:** los sustantivos, contra los diccionarios de Apertium y los modelos de spaCy. Los avisos se leyeron uno por uno.
- **Traducción:** 2.338 palabras, contra Apertium y Open Multilingual WordNet. Las 425 con alguna forma sin confirmar se leyeron a mano. Las lecturas, las expresiones y las últimas 190 palabras no pasaron por esto.
- **Ejemplos:** que cada palabra aparezca de verdad en su frase, y que horas, edades y cantidades sean las mismas en las cinco columnas.
- **Hechos:** los estudios que citan las guías y lo que cuentan las lecturas de historia se buscaron en fuentes externas. De las etimologías de los ganchos solo se contrastaron cuatro de las más dudosas.
- **Naturalidad:** otro modelo de lenguaje leyó el portugués, el italiano y el francés, e hizo 202 observaciones, casi todas corregidas. El español y las dos unidades de A2 sobre reflexivos y adverbios no pasaron por esa lectura.
- **Lo que cubre:** contando las formas de cada palabra, alrededor del 91 % de lo que se dice en subtítulos en español y portugués, el 86 % en italiano y el 90 % en francés. Es una medida aproximada.

Nada de eso sustituye a un hablante nativo: una frase puede ser correcta y sonar rara. Antes de publicar, alguien debería leerlas en cada lengua.

## Estructura

```
content/        léxico, frases, ejemplos, lecturas, diálogos y expresiones, en texto plano
scripts/        compilan y revisan el contenido
src/core/       motor sin dependencias de React Native: corrección, repaso, plan, conjugador, predicción
src/content/    unidades, puentes, ganchos, verbos, diálogos, exámenes
  depth/        la explicación larga de cada unidad, por niveles, y los trucos por lengua
  late/         más unidades de A2, B1 y B2, cada una con su explicación
  guides/       memoria, pronunciación e historia
src/ui/         tema, componentes, almacenamiento, copias, voz, grabación, avisos, compra y anuncios
src/screens/    pantallas
plugins/        ajustes de Android: tamaño y copia de los datos, y micrófono opcional
store/          textos, imágenes, privacidad y pasos para Play Store
tests/
```

Para añadir una palabra, escribe una línea en un archivo de `content/vocab` y ejecuta `npm run content`. Los ejemplos van en `content/ejemplos` y las frases de los mazos en `content/frases.psv`. Si falta una traducción o el género no queda claro, el comando falla y dice dónde.

### Escribir una lectura

Va en `content/lecturas`, y los diálogos nuevos, en `content/dialogos.txt`. Una frase por línea, en el orden `es | pt | it | fr | en`:

```
=== panadero | A1
T: El panadero de las cinco | The five o'clock baker
L: entradilla | lead
Son las cuatro de la mañana. | São quatro horas… | Sono le quattro… | Il est quatre heures… | It's four…
¶
?: pregunta | question | *la buena = the right one | otra = another | otra más = one more
N: nota con {it formas citadas} || note
W: tarea || task
M: frase del ejemplo, en las cinco columnas
K: palabra para el mazo, en las cinco columnas
```

`¶` abre párrafo. En los diálogos, cada línea empieza por `A:` o `B:`. Las expresiones van en `content/expresiones.psv`. Después, `npm run content`.

### Escribir explicaciones

Los textos largos marcan las formas que citan, y la app las pinta con el color de su lengua y las hace sonar al tocarlas:

```
"La noche es {pt a noite}, del latín {la noctem}. {no a notte} sería mezclarla con el italiano."
```

`es`, `pt`, `it`, `fr` son las lenguas; `la`, latín; `en`, inglés; `no`, una forma incorrecta, que sale tachada. Las pruebas fallan si una marca queda abierta, si falta el inglés o si el truco de una lección habla de otra lengua.

### Las lenguas de la app

La app se usa en español, inglés, portugués, italiano o francés. El español y el inglés van juntos en el código o en `content/`; las otras tres, en `content/traducciones/`, una línea por texto:

```
texto en español¦portugués¦italiano¦francés
```

El texto en español tiene que ser idéntico al original: si lo cambias, cambia también su línea. Lo que no tenga traducción sale en español. Los textos con valores dentro (`${n} días`) llevan las tres versiones en el propio código. Después, `npm run content`.

## Lo que falta

- Rellenar los datos de quien publica: `npm run store` dice cuáles.
- Probarla en teléfonos reales: hasta ahora se ha ejecutado en navegador y se ha empaquetado el código para Android e iOS. La compra, los anuncios, los avisos, la grabación y el reconocimiento de voz no se han probado nunca en un teléfono.
- Revisión por hablantes nativos, también de las traducciones de la app.
- Voces grabadas: hoy la voz es la del teléfono, y su calidad depende del aparato. Al tocar `src/core/voices.ts`: a Android se le pide la lengua sin región («es», no «es-MX»). Con ella, `expo-speech` 58 falla por dentro y pone el idioma del teléfono, y el español suena a inglés.
- Probar el importador con mazos reales de AnkiWeb: hasta ahora solo ha leído paquetes creados para las pruebas.
- Sincronizar entre teléfonos, si se quiere.

El camino hasta la tienda está en `store/LANZAMIENTO.md`.

## Fuentes

- [New in, old out: Does learning a new language make you forget previously learned foreign languages?](https://forms.mpi.nl/node/55663)
- [Bartolotti y Marian, 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC7451201)
- Memoria: cada guía enlaza sus estudios. Los principales son [Dunlosky et al., 2013](https://doi.org/10.1177/1529100612453266), [Cepeda et al., 2008](https://pubmed.ncbi.nlm.nih.gov/19076480/), [Kornell et al., 2009](https://pubmed.ncbi.nlm.nih.gov/19586265/) y [Pan et al., 2024](https://sc-pan.github.io/pdf/PRKL_2024.pdf), este con verbos de español y francés.
- Mazos: [Nakata y Suzuki, 2019](https://www.cambridge.org/core/product/F58BA8D70385603B9C42E408BFCB8A10), [Webb, 2005](https://www.cambridge.org/core/product/DDF362AE7B13D1949B1CD591DA2F3414), [Vaughn et al., 2016](https://link.springer.com/10.3758/s13421-016-0606-y) y [Schmitt et al., 2015](https://www.cambridge.org/core/product/1D217A56A2E0056E67802A6A8360FDDE).
- Pronunciación: [Ngo, Chen y Lai, 2024](https://www.cambridge.org/core/journals/recall/article/effectiveness-of-automatic-speech-recognition-in-eslefl-pronunciation-a-metaanalysis/A915444CF252B61D14961D2FE733822D).
- [FSRS](https://github.com/open-spaced-repetition/awesome-fsrs) y los formatos de Anki: [texto](https://docs.ankiweb.net/importing/text-files.html) y [SQLite](https://www.sqlite.org/fileformat2.html), que es lo que hay dentro de un `.apkg`.
- [FrequencyWords](https://github.com/hermitdave/FrequencyWords), solo para medir.
- Exámenes: la fuente de cada uno está en `src/content/exams.ts`.
