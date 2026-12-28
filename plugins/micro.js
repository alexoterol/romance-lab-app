/**
 * Grabarse es opcional: sin esto, Google Play escondería la app a los aparatos
 * sin micrófono en cuanto se pide el permiso.
 */
const { withAndroidManifest } = require("expo/config-plugins");

const MIC = "android.hardware.microphone";

module.exports = (config) =>
  withAndroidManifest(config, (c) => {
    const m = c.modResults.manifest;
    m["uses-feature"] = [...(m["uses-feature"] ?? []).filter((x) => x.$["android:name"] !== MIC), { $: { "android:name": MIC, "android:required": "false" } }];
    return c;
  });
