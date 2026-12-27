# Romanica

App para aprender portugués, italiano, francés y español como un solo sistema. Lo que ya hablas es el punto de partida: *noche, noite, notte, nuit* no son cuatro palabras, son una regla.

Expo SDK 58, React Native, TypeScript. Funciona sin conexión y sin cuenta.

## Arrancar

```bash
npm install
npx expo start      # escanea el código con Expo Go
```

| Comando | Qué hace |
|---|---|
| `npm test` | Pruebas del motor y del contenido |
| `npm run typecheck` | Tipos de toda la app |
| `npm run content` | Recompila `content/*.psv` a `src/content/generated.ts` |
| `npm run check` | Lista las excepciones de cada puente |
| `npx eas build -p android --profile preview` | APK para instalar (pide cuenta de Expo) |

Al subirlo a GitHub, `.github/workflows/app.yml` pasa las pruebas y deja un APK de prueba en la pestaña Actions. Ese flujo todavía no se ha ejecutado nunca.

## Qué hay

- **Ruta:** 14 unidades de A1 a B1, con cuatro lenguas comparadas en cada patrón y 142 huecos con explicación.
- **Puentes:** 12 cambios de sonido y 21 terminaciones, con un probador que predice una palabra en las otras lenguas.
- **Repaso:** FSRS, una tarjeta por palabra y lengua.
- **Diccionario:** 415 palabras con género, étimo y frases de ejemplo; 31 verbos en seis tiempos.
- **Diálogos, falsos amigos y juegos.** Fichas de nueve exámenes oficiales con su fuente.
- Interfaz en español e inglés, modo oscuro, voz del propio teléfono, portugués de Brasil o de Portugal, copia de seguridad.

## Tres decisiones que conviene conocer

**Una tarjeta por lengua.** La versión 0.1 ponía las cuatro formas en una sola tarjeta. Era un error: fallar una obligaba a repasar las cuatro, y la curva de memoria no describía ninguna.

**Lenguas escalonadas.** Cada lengua va dos unidades por detrás de la anterior. En un estudio del Instituto Max Planck, aprender palabras en español empeoró el acceso a las mismas palabras en inglés que los participantes ya sabían. Otro, con una lengua artificial parecida al inglés y al español, encontró que el parecido estorba al principio y ayuda después. No conozco un estudio que compare este escalonado concreto con aprenderlas a la vez, así que es una apuesta razonada y se puede desactivar en Ajustes. El README anterior decía que la investigación demostraba que aprenderlas juntas es más rápido; no lo demuestra.

**La app reconoce a las hermanas.** Si preguntas por *noite* y escribes *notte*, no lo trata como errata: te dice que es italiano y lleva la cuenta de qué lengua se te cuela en cuál.

## Cómo se comprobó el contenido

El contenido es original. Se contrastó con herramientas independientes:

- **Ortografía:** todas las palabras y frases, contra los diccionarios Hunspell de cada lengua.
- **Conjugación:** 4.428 formas contra `verbecc`. Salió un error propio (*faca* por *faça*), corregido. Las demás diferencias son variantes antiguas o fallos de la herramienta.
- **Género:** 1.040 sustantivos contra los modelos de spaCy. Las ocho discrepancias eran errores del modelo.

Eso no sustituye a un hablante nativo. Antes de cobrar por la app, alguien debería leer las explicaciones y las frases en cada lengua.

El español de las lecciones tiene un hueco por unidad: la ruta está pensada para quien ya lo habla.

## Estructura

```
content/        léxico, cognados y frases en texto plano
scripts/        compilan y revisan el contenido
src/core/       motor sin dependencias de React Native: corrección, repaso, plan, conjugador, predicción
src/content/    unidades, puentes, verbos, diálogos, exámenes
src/ui/         tema, componentes, almacenamiento, voz
src/screens/    pantallas
tests/
```

Para añadir una palabra, escribe una línea en `content/lexicon.psv` y ejecuta `npm run content`. Si falta una traducción o el género no queda claro, el comando falla y dice dónde.

## Lo que falta

- Probarla en teléfonos reales: hasta ahora se ha ejecutado en navegador, y los paquetes de Android e iOS compilan.
- Revisión por hablantes nativos.
- Unidades de B1 en adelante y más huecos de español.
- Cuentas y sincronización, si se quieren; hoy el progreso vive en el teléfono.

## Fuentes

- [New in, old out: Does learning a new language make you forget previously learned foreign languages?](https://forms.mpi.nl/node/55663)
- [Bartolotti y Marian, 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC7451201)
- [FSRS](https://github.com/open-spaced-repetition/awesome-fsrs)
- Exámenes: la fuente de cada uno está en `src/content/exams.ts`.
