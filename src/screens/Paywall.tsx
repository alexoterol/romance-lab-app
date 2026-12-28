import React, { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { wordsById, bridgesById } from "../content";
import { Button, Icon, Notice, s, Screen, Txt, WordWall } from "../ui/kit";
import { useShop } from "../ui/shop";
import { useApp } from "../ui/store";

/** Las cifras las comprueba tests/level.test.ts contra el contenido real. */
export default function Paywall({ onBack }: { onBack: () => void }) {
  const { L } = useApp();
  const { full, price, busy, trouble, buy, restore, retry } = useShop();
  const [lost, setLost] = useState(false);
  useEffect(() => { if (!full && !price) retry(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const wall = <View style={{ marginBottom: 20 }}><WordWall word={wordsById.get("noche")!} bridge={bridgesById.get("ct")} size={30} slim /></View>;

  if (full)
    return (
      <Screen title={L("Todo abierto. Gracias.", "It's all yours. Thank you.")} onBack={onBack} hero={wall} footer={<Button label={L("Seguir", "Continue")} onPress={onBack} />}>
        <Txt>{L("Tienes los cuatro niveles en las cuatro lenguas. Si cambias de teléfono, la compra se recupera sola con tu cuenta de la tienda; tu progreso viaja con la copia de seguridad de Ajustes.", "You have all four levels in all four languages. If you switch phones, the purchase comes back with your store account; your progress travels in the backup from Settings.")}</Txt>
      </Screen>
    );

  const noStore = Platform.OS === "web";
  return (
    <Screen
      title={L("Ya sabes más de lo que crees. Sigue hasta B2.", "You know more than you think. Go on to B2.")}
      onBack={onBack}
      hero={wall}
      footer={
        <View style={{ gap: 8 }}>
          <Button disabled={busy || !price} label={busy ? L("Un momento…", "One moment…") : price ? L(`Desbloquear todo por ${price}`, `Unlock everything for ${price}`) : L("Desbloquear todo", "Unlock everything")} onPress={buy} />
          {noStore ? null : <Button quiet disabled={busy} label={L("Ya la compré", "I already bought it")} onPress={() => { setLost(false); void restore().then((ok) => setLost(ok === false)); }} />}
        </View>
      }
    >
      <View style={{ gap: 12 }}>
        {[
          L("26 unidades más, de A2 a B2, en portugués, italiano, francés y español", "26 more units, A2 to B2, in Portuguese, Italian, French and Spanish"),
          L("Unas 2.500 tarjetas más por lengua, con sus frases", "About 2,500 more cards per language, with sentences"),
          L("Los 78 verbos, las 126 expresiones y todos los mazos de frases y temas", "All 78 verbs, all 126 expressions and every phrase and topic deck"),
          L("18 lecturas y 18 diálogos más, para oír, escribir al dictado e interpretar", "18 more readings and 18 more dialogues to hear, write down and act out"),
          L("Las pruebas de A2, B1 y B2", "The A2, B1 and B2 tests"),
          L("Tus mazos de Anki, con sus audios y sus imágenes", "Your Anki decks, with their audio and images"),
        ].map((x) => (
          <View key={x} style={{ flexDirection: "row", gap: 12 }}>
            <Icon name="check" size={22} />
            <Txt style={{ flex: 1 }}>{x}</Txt>
          </View>
        ))}
      </View>
      <Txt k="sub">{L("Un solo pago. Sin suscripción, sin anuncios y sin cuenta.", "One payment. No subscription, no ads, no account.")}</Txt>
      {noStore ? <Notice quiet text={L("La compra se hace desde la app para teléfono.", "You can buy it from the phone app.")} />
        : !price && !busy ? (
          <View style={[s.wrap, { alignItems: "center" }]}>
            <Txt soft style={{ flexShrink: 1 }}>{L("La tienda no contesta. Comprueba la conexión.", "The store isn't answering. Check your connection.")}</Txt>
            <Button quiet label={L("Reintentar", "Try again")} onPress={retry} />
          </View>
        ) : null}
      {trouble === "pending" ? <Notice quiet text={L("El pago está en camino. Se abrirá todo en cuanto la tienda lo confirme.", "Your payment is on its way. Everything opens as soon as the store confirms it.")} />
        : trouble ? <Notice text={L("No se completó la compra. Prueba otra vez en un momento. Si la tienda te mandó un recibo, toca «Ya la compré».", "The purchase didn't go through. Try again in a moment. If the store sent you a receipt, tap “I already bought it”.")} /> : null}
      {lost ? <Notice quiet text={L("Esta cuenta de la tienda no tiene la compra. Si la hiciste con otra cuenta, cámbiala en la tienda y vuelve a probar.", "This store account doesn't have the purchase. If you used another account, switch to it in the store and try again.")} /> : null}
      <Txt k="small" soft>{L("Si no compras, todo el A1 sigue abierto y tus repasos no se cierran nunca. La voz que oyes es la de tu teléfono.", "If you don't buy, all of A1 stays open and your reviews never lock. The voice you hear is your phone's.")}</Txt>
    </Screen>
  );
}
