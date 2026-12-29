/**
 * Sin esto, la app se cierra al abrirla.
 *
 * Expo 58 recorta el código de Android con R8. La librería de anuncios usa
 * WorkManager, que crea piezas suyas por su nombre: R8 no ve que se usen, las
 * quita, y el arranque falla antes de llegar a JavaScript. Se apaga el recorte;
 * la app ocupa algo más. https://github.com/expo/expo/issues/52173
 */
const { withGradleProperties } = require("expo/config-plugins");

const OFF = ["android.enableMinifyInReleaseBuilds", "android.enableShrinkResourcesInReleaseBuilds"].map((key) => ({ type: "property", key, value: "false" }));

module.exports = (config) =>
  withGradleProperties(config, (c) => {
    c.modResults = [...c.modResults.filter((x) => !OFF.some((y) => y.key === x.key)), ...OFF];
    return c;
  });
