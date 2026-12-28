/** Lo que decide quien publica la app. Nada de esto cambia una vez subida, salvo el correo. */

/** Producto de pago único, con el mismo identificador en Play Console y en App Store Connect. */
export const PRODUCT = "romanica_full";

/** Correo al que llegan los avisos de «esta frase suena mal». Vacío: se comparten como texto. */
export const CONTACT = "";

/**
 * Compilación con todo abierto, sin compra dentro. Sirve para probar el APK y
 * también si se prefiere vender la app de pago desde el principio: se decide en
 * eas.json, con EXPO_PUBLIC_FULL.
 */
export const FULL_BUILD = process.env.EXPO_PUBLIC_FULL === "1";
