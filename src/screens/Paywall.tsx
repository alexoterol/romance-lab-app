import React, { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { wordsById, bridgesById } from "../content";
import { Button, Icon, Notice, s, Screen, Txt, WordWall } from "../ui/kit";
import { useShop } from "../ui/shop";
import { useApp } from "../ui/store";

/** Las cifras las comprueba tests/level.test.ts contra el contenido real. */
export default function Paywall({ onBack, onChosen }: { onBack: () => void; onChosen?: () => void }) {
  const { L } = useApp();
  const { mode, setAds, price, busy, trouble, buy, restore, retry } = useShop();
  const [lost, setLost] = useState(false);
  useEffect(() => { if (mode !== "paid" && !price) retry(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const wall = <View style={{ marginBottom: 20 }}><WordWall word={wordsById.get("noche")!} bridge={bridgesById.get("ct")} size={30} slim /></View>;

  if (mode === "paid")
    return (
      <Screen title={L("Todo abierto. Gracias.", "It's all yours. Thank you.")} onBack={onBack} hero={wall} footer={<Button label={L("Seguir", "Continue")} onPress={onBack} />}>
        <Txt>{L("Tienes los cuatro niveles en las cuatro lenguas. Si cambias de teléfono, la compra se recupera sola con tu cuenta de la tienda; tu progreso viaja con la copia de seguridad.", "You have all four levels in all four languages. If you switch phones, the purchase comes back with your store account; your progress travels in the backup.")}</Txt>
      </Screen>
    );

  const noStore = Platform.OS === "web";
  const withAds = mode === "ads";
  return (
    <Screen
      title={withAds ? L("Quita los anuncios", "Remove the ads") : L("Ya sabes más de lo que crees. Sigue hasta B2.", "You know more than you think. Go on to B2.")}
      onBack={onBack}
      hero={wall}
      footer={
        <View style={{ gap: 8 }}>
          <Button disabled={busy || !price} label={busy ? L("Un momento…", "One moment…") : price ? L(`Sin anuncios por ${price}`, `No ads for ${price}`, { pt: `Sem anúncios por ${price}`, it: `Senza pubblicità per ${price}`, fr: `Sans publicité pour ${price}` }) : L("Comprar sin anuncios", "Buy without ads")} onPress={buy} />
          {withAds ? <Button quiet label={L("Volver al A1, sin anuncios", "Go back to A1, without ads")} onPress={() => { setAds(false); onChosen?.(); }} />
            : <Button quiet disabled={busy} label={L("Seguir gratis, con anuncios", "Go on for free, with ads")} onPress={() => { setAds(true); onChosen?.(); }} />}
        </View>
      }
    >
      <View style={{ gap: 12 }}>
        {[
          L("28 unidades más, de A2 a B2, en portugués, italiano, francés y español", "28 more units, A2 to B2, in Portuguese, Italian, French and Spanish"),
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
      <View style={{ gap: 4 }}>
        <Txt k="sub">{L("Un solo pago, para siempre", "One payment, for good")}</Txt>
        <Txt soft>{L("Sin anuncios, sin suscripción y sin cuenta.", "No ads, no subscription, no account.")}</Txt>
      </View>
      <View style={{ gap: 4 }}>
        <Txt k="sub">{withAds ? L("Ahora sigues gratis, con anuncios", "Right now it's free, with ads") : L("O gratis, con anuncios", "Or free, with ads")}</Txt>
        <Txt soft>{L("Se abre lo mismo. Sale un anuncio a veces, al terminar algo de A2 a B2. Nunca a mitad de un ejercicio, ni en el A1, ni en los repasos.", "It opens the same things. An ad shows up now and then, after you finish something from A2 to B2. Never in the middle of an exercise, in A1 or in reviews.")}</Txt>
      </View>
      {noStore ? <Notice quiet text={L("La compra se hace desde la app para teléfono.", "You can buy it from the phone app.")} />
        : !price && !busy ? (
          <View style={[s.wrap, { alignItems: "center" }]}>
            <Txt soft style={{ flexShrink: 1 }}>{L("La tienda no contesta. Comprueba la conexión.", "The store isn't answering. Check your connection.")}</Txt>
            <Button quiet label={L("Reintentar", "Try again")} onPress={retry} />
          </View>
        ) : null}
      {trouble === "pending" ? <Notice quiet text={L("El pago está en camino. Se abrirá todo en cuanto la tienda lo confirme.", "Your payment is on its way. Everything opens as soon as the store confirms it.")} />
        : trouble ? <Notice text={L("No se completó la compra. Prueba otra vez en un momento. Si la tienda te mandó un recibo, toca «Ya la compré».", "The purchase didn't go through. Try again in a moment. If the store sent you a receipt, tap “I already bought it”.")} /> : null}
      <Txt k="small" soft>{L("Los anuncios los pone Google, que recibe datos del teléfono como la dirección IP y un identificador. Lo que estudias no se envía. La voz que oyes es la de tu teléfono.", "The ads come from Google, which receives phone data such as the IP address and an identifier. What you study isn't sent. The voice you hear is your phone's.")}</Txt>
      {noStore ? null : <Button quiet disabled={busy} label={L("Ya la compré", "I already bought it")} onPress={() => { setLost(false); void restore().then((ok) => setLost(ok === false)); }} />}
      {lost ? <Notice quiet text={L("Esta cuenta de la tienda no tiene la compra. Si la hiciste con otra cuenta, cámbiala en la tienda y vuelve a probar.", "This store account doesn't have the purchase. If you used another account, switch to it in the store and try again.")} /> : null}
    </Screen>
  );
}
