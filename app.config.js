/**
 * El APK de prueba (perfil `preview`) es una app aparte de la de la tienda.
 *
 * Con el mismo identificador, Android no deja instalar una encima de otra si no
 * llevan la misma firma, y la de Play nunca es la del APK. Así conviven las dos.
 * También deja fuera los procesadores de los emuladores: pesa más o menos la mitad.
 */
const { withGradleProperties } = require("expo/config-plugins");

const KEY = "reactNativeArchitectures";

module.exports = ({ config }) => {
  if (process.env.EXPO_PUBLIC_FULL !== "1") return config;
  const test = { ...config, name: `${config.name} prueba`, android: { ...config.android, package: `${config.android.package}.prueba` } };
  return withGradleProperties(test, (c) => {
    c.modResults = [...c.modResults.filter((x) => x.key !== KEY), { type: "property", key: KEY, value: "armeabi-v7a,arm64-v8a" }];
    return c;
  });
};
