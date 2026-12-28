/** Lo que decide quien publica la app. */

/** Producto de pago único, con el mismo identificador en Play Console y en App Store Connect. No se puede cambiar una vez creado. */
export const PRODUCT = "romanicalang_full";

/**
 * Los bloques de anuncios intersticiales de AdMob, uno por sistema. Vacíos, salen
 * los de prueba de Google, que no pagan. Los identificadores de la app, los que
 * llevan ~, van en app.json.
 */
export const AD_UNIT = { android: "", ios: "" };

/** Correo al que llegan los avisos de «esta frase suena mal». Vacío: se comparten como texto. */
export const CONTACT = "";

/**
 * Compilación con todo abierto, sin compra ni anuncios. Sirve para probar el APK:
 * se decide en eas.json, con EXPO_PUBLIC_FULL.
 */
export const FULL_BUILD = process.env.EXPO_PUBLIC_FULL === "1";
