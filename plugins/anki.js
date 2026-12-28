/**
 * Dos ajustes de Android para los mazos traídos de Anki.
 *
 * - La base de datos donde se guardan los textos admite 6 MB de fábrica: se amplía.
 * - La copia de seguridad de Android se cancela entera si pasa de 25 MB, así que
 *   la carpeta de audios e imágenes queda fuera. El progreso y los textos entran.
 */
const { AndroidConfig, withAndroidManifest, withDangerousMod, withGradleProperties } = require("expo/config-plugins");
const { mkdirSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const SIZE = { type: "property", key: "AsyncStorage_db_size_in_MB", value: "100" };
const OUT = '<exclude domain="file" path="anki/" />';
const FILES = {
  // Android 12 y posteriores.
  "romanica_extraction.xml": `<?xml version="1.0" encoding="utf-8"?>\n<data-extraction-rules>\n  <cloud-backup>\n    ${OUT}\n  </cloud-backup>\n</data-extraction-rules>\n`,
  // Android 11 y anteriores.
  "romanica_backup.xml": `<?xml version="1.0" encoding="utf-8"?>\n<full-backup-content>\n  ${OUT}\n</full-backup-content>\n`,
};

module.exports = (config) => {
  config = withGradleProperties(config, (c) => {
    c.modResults = [...c.modResults.filter((x) => x.key !== SIZE.key), SIZE];
    return c;
  });
  config = withDangerousMod(config, ["android", (c) => {
    const dir = join(c.modRequest.platformProjectRoot, "app/src/main/res/xml");
    mkdirSync(dir, { recursive: true });
    for (const [name, text] of Object.entries(FILES)) writeFileSync(join(dir, name), text);
    return c;
  }]);
  return withAndroidManifest(config, (c) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(c.modResults);
    app.$["android:dataExtractionRules"] = "@xml/romanica_extraction";
    app.$["android:fullBackupContent"] = "@xml/romanica_backup";
    return c;
  });
};
