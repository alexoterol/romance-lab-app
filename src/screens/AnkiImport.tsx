import React, { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { convert, keepApart, deckIdOf, guessLang, guessRoles, openPackage, readMedia, type ImportOptions, type Imported, type NoteType, type Package, type Roles } from "../core/apkg";
import { guessTongue } from "../content/detect";
import { LANGS, type Lang } from "../core/types";
import type { Props } from "../Navigation";
import { Disclosure } from "../ui/deep";
import { pickFile, type Picked } from "../ui/files";
import { Bar, Button, Chip, Icon, Notice, s, Screen, Txt, Unsaved } from "../ui/kit";
import { dropMedia, putMedia } from "../ui/media";
import { useApp } from "../ui/store";
import { LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";

interface Loaded { file: Picked; pack: Package; roots: { name: string; notes: number; lang: Lang | null }[] }
type Step = { at: "choose" } | { at: "reading" } | { at: "ready" } | { at: "copying"; done: number; total: number } | { at: "done"; result: Imported; missing: number };
/** Deja pintar la pantalla antes de un trabajo que la bloquea. */
const breathe = () => new Promise<void>((ok) => setTimeout(ok, 16));

const AUDIO = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|3gp|mp4|webm)$/i;
const PICTURE = /\.(png|jpe?g|gif|webp|bmp)$/i;
function weigh(p: Package, kind: RegExp) {
  let n = 0;
  let bytes = 0;
  for (const [name, m] of p.media) if (kind.test(name)) { n++; bytes += m.entry.packed; }
  return { n, size: bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${Math.round(bytes / 1e6)} MB` };
}

export default function AnkiImport({ route, navigation }: Props<"AnkiImport">) {
  const { state, st, dispatch, L, ui } = useApp();
  const p = usePalette();
  const [step, setStep] = useState<Step>({ at: "choose" });
  const [error, setError] = useState("");
  const [got, setGot] = useState<Loaded | null>(null);
  const [lang, setLang] = useState<Lang>(route.params.lang);
  const [picked, setPicked] = useState<string[]>([]);
  const [split, setSplit] = useState(true);
  const [fixed, setFixed] = useState<Record<number, Roles>>({});
  const [take, setTake] = useState({ audio: true, images: true, progress: true });
  const [shown, setShown] = useState<number | null>(null);
  const alive = useRef(true);
  const file = useRef<Picked | null>(null);
  useEffect(() => () => { alive.current = false; file.current?.close(); }, []);

  const fail = (e: unknown) => {
    const why = e instanceof Error ? e.message : "";
    setError(
      why === "anki" ? L("Ese archivo no es un mazo de Anki.", "That file isn't an Anki deck.")
        : why === "copia" ? L("Eso es una copia de tu progreso. Se recupera en Progreso, Ajustes.", "That's a backup of your progress. Restore it from Progress, Settings.")
        : why === "vacio" ? L("El paquete no trae ninguna nota.", "The package has no notes in it.")
        : why === "zip" || why === "sqlite" ? L("El archivo está incompleto o dañado. Vuelve a descargarlo o a exportarlo.", "The file is incomplete or damaged. Download it or export it again.")
        : L("No se pudo leer ese archivo.", "Couldn't read that file."),
    );
    setStep({ at: "choose" });
  };

  async function choose() {
    setError("");
    try {
      const f = await pickFile();
      if (!f || !alive.current) return;
      file.current?.close();
      file.current = f;
      setStep({ at: "reading" });
      await breathe();
      const head = await f.source.read(0, 2);
      if (head[0] !== 0x50 || head[1] !== 0x4b) {
        // Lo que no es un zip se trata como texto: la exportación de notas o un CSV.
        if (/\.(apkg|colpkg)$/i.test(f.name)) throw new Error("zip");
        if (f.size > 8e6) throw new Error("");
        const text = await f.text();
        if (text.includes("\0")) throw new Error("anki");
        if (text.startsWith('{"v":')) throw new Error("copia");
        navigation.replace("DeckEdit", { lang, text, name: /^#deck:(.+)$/m.exec(text)?.[1]?.trim() ?? f.name.replace(/\.\w+$/, "") });
        return;
      }
      const pack = await openPackage(f.source);
      if (!alive.current) return;
      const by = new Map<string, Package["notes"]>();
      for (const x of pack.notes) { const root = rootOf(pack, x); const list = by.get(root); if (list) list.push(x); else by.set(root, [x]); }
      const roots = [...by].map(([name, notes]) => ({ name, notes: notes.length, lang: guessLang({ ...pack, notes }, guessTongue, st.learning, st.knows) }));
      const main = guessLang(pack, guessTongue, st.learning, st.knows) ?? route.params.lang;
      const mine = roots.filter((r) => r.lang === main);
      setGot({ file: f, pack, roots });
      setLang(main);
      setPicked((mine.length ? mine : roots).map((r) => r.name));
      setFixed({});
      setShown(null);
      setStep({ at: "ready" });
    } catch (e) {
      if (alive.current) fail(e);
    }
  }

  const work = useMemo(() => {
    if (!got) return null;
    const notes = got.pack.notes.filter((x) => picked.includes(rootOf(got.pack, x)));
    const pack: Package = { ...got.pack, notes };
    const types = [...pack.types.values()].map((type) => ({ type, notes: notes.filter((x) => x.type === type.id) })).filter((t) => t.notes.length).sort((a, b) => b.notes.length - a.notes.length);
    return { pack, types, decks: new Set(notes.map((x) => x.cards[0]!.deck)), guess: new Map(types.map((t) => [t.type.id, guessRoles(t.type, t.notes, lang, guessTongue)])) };
  }, [got, picked, lang]);

  const roles = new Map(work ? [...work.guess].map(([id, r]) => [id, fixed[id] ?? r]) : []);
  const single = picked.length === 1 ? picked[0]! : got?.file.name.replace(/\.\w+$/, "") ?? "Anki";
  const options: ImportOptions = { lang, roles, split: split && (work?.decks.size ?? 0) > 1, name: single, ...take };
  const current = work?.types.find((t) => t.type.id === shown) ?? work?.types[0];
  const sample = work && current ? convert({ ...work.pack, notes: current.notes.slice(0, 40) }, { ...options, progress: false }).decks.flatMap((d) => d.cards).slice(0, 3) : [];
  const known = work ? [...work.decks].some((d) => state.mine.some((m) => m.id === deckIdOf(options, d))) : false;
  const audio = work ? weigh(work.pack, AUDIO) : null;
  const images = work ? weigh(work.pack, PICTURE) : null;

  async function bring() {
    if (!work || !got) return;
    setStep({ at: "copying", done: 0, total: 0 });
    await breathe();
    try {
      const result = keepApart(convert(work.pack, options), state.mine, Date.now().toString(36));
      if (!result.decks.length) { setError(L("Con estos campos no sale ninguna tarjeta. Revisa qué va en cada cara.", "No cards come out with these fields. Check what goes on each side.")); setStep({ at: "ready" }); return; }
      let missing = 0;
      const files = result.files;
      for (let i = 0; i < files.length; i += 8) {
        if (i % 40 === 0) { setStep({ at: "copying", done: i, total: files.length }); await breathe(); }
        if (!alive.current) {
          // Se fue a medias: lo copiado para mazos que no existían sobra.
          for (const d of result.decks) if (!state.mine.some((m) => m.id === d.id)) await dropMedia(d.id).catch(() => undefined);
          return;
        }
        await Promise.all(files.slice(i, i + 8).map(async (f) => {
          try { await putMedia(f.deck, f.file, await readMedia(got.file.source, work.pack.media.get(f.name)!)); } catch { missing++; }
        }));
      }
      if (!alive.current) return;
      if (!st.learning.includes(lang)) dispatch({ type: "settings", patch: { learning: [...st.learning, lang] } });
      dispatch({ type: "import", decks: result.decks, cards: result.cards });
      file.current?.close();
      setStep({ at: "done", result, missing });
    } catch (e) {
      fail(e);
    }
  }

  const title = L("Traer un mazo de Anki", "Bring a deck from Anki");
  const num = (n: number) => n.toLocaleString({ es: "es-EC", en: "en-US", pt: "pt-BR", it: "it-IT", fr: "fr-FR" }[ui]);

  if (step.at === "done") {
    const r = step.result;
    const n = r.decks.reduce((a, d) => a + d.cards.length, 0);
    return (
      <Screen title={L("Ya está", "All set")} footer={<Button label={r.decks.length === 1 ? L("Abrir el mazo", "Open the deck") : L("Ver mis mazos", "See my decks")} onPress={() => (r.decks.length === 1 ? navigation.replace("Deck", { id: r.decks[0]!.id, lang }) : navigation.popTo("Tabs", { screen: "Decks", params: { mine: lang } }))} />}>
        <Txt>
          {r.decks.length === 1 ? L(`${num(n)} tarjetas en «${r.decks[0]!.name}».`, `${num(n)} cards in “${r.decks[0]!.name}”.`, { pt: `${num(n)} cartões em «${r.decks[0]!.name}».`, it: `${num(n)} schede in «${r.decks[0]!.name}».`, fr: `${num(n)} cartes dans « ${r.decks[0]!.name} ».` }) : L(`${num(n)} tarjetas en ${r.decks.length} mazos.`, `${num(n)} cards in ${r.decks.length} decks.`, { pt: `${num(n)} cartões em ${r.decks.length} baralhos.`, it: `${num(n)} schede in ${r.decks.length} mazzi.`, fr: `${num(n)} cartes dans ${r.decks.length} paquets.` })}
          {r.cards.length ? L(` ${num(r.cards.length)} siguen por donde ibas en Anki.`, ` ${num(r.cards.length)} carry on from where you were in Anki.`, { pt: ` ${num(r.cards.length)} continuam de onde você estava no Anki.`, it: ` ${num(r.cards.length)} riprendono da dove eri in Anki.`, fr: ` ${num(r.cards.length)} reprennent là où tu en étais dans Anki.` }) : ""}
        </Txt>
        <Unsaved />
        {r.skipped ? <Txt soft>{L(`Se quedan fuera ${num(r.skipped)} por no tener texto en una de las caras.`, `${num(r.skipped)} left out for having no text on one side.`, { pt: `Ficam de fora ${num(r.skipped)} por não terem texto em um dos lados.`, it: `Ne restano fuori ${num(r.skipped)} perché non hanno testo su uno dei lati.`, fr: `${num(r.skipped)} laissées de côté, faute de texte sur l'une des faces.` })}</Txt> : null}
        {r.suspended ? <Txt soft>{L(`Suspendidas en Anki que no se han traído: ${num(r.suspended)}.`, `Suspended in Anki and not brought over: ${num(r.suspended)}.`, { pt: `Suspensos no Anki que não vieram: ${num(r.suspended)}.`, it: `Sospese in Anki e non importate: ${num(r.suspended)}.`, fr: `Suspendues dans Anki et non importées : ${num(r.suspended)}.` })}</Txt> : null}
        {step.missing ? <Txt soft>{L(`No se pudieron copiar ${num(step.missing)} archivos. Donde falte un audio, leerá la voz del teléfono.`, `${num(step.missing)} files couldn't be copied. Where audio is missing, your phone's voice will read instead.`, { pt: `Não deu para copiar ${num(step.missing)} arquivos. Onde faltar áudio, a voz do celular lê.`, it: `Non è stato possibile copiare ${num(step.missing)} file. Dove manca un audio, leggerà la voce del telefono.`, fr: `${num(step.missing)} fichiers n'ont pas pu être copiés. Là où il manque un audio, la voix du téléphone lira.` })}</Txt> : null}
      </Screen>
    );
  }

  if (step.at === "copying" || step.at === "reading")
    return (
      <Screen title={title} onBack={navigation.goBack}>
        <View style={{ gap: 14 }}>
          <Txt accessibilityLiveRegion="polite">
            {step.at === "reading" ? L("Leyendo el mazo…", "Reading the deck…") : step.total ? L(`Copiando audios e imágenes: ${num(step.done)} de ${num(step.total)}`, `Copying audio and images: ${num(step.done)} of ${num(step.total)}`, { pt: `Copiando áudios e imagens: ${num(step.done)} de ${num(step.total)}`, it: `Copia di audio e immagini: ${num(step.done)} su ${num(step.total)}`, fr: `Copie des audios et des images : ${num(step.done)} sur ${num(step.total)}` }) : L("Preparando las tarjetas…", "Preparing the cards…")}
          </Txt>
          {step.at === "copying" && step.total ? <View style={{ flexDirection: "row" }}><Bar value={step.done / step.total} color={LANG_COLOR[lang].bg} /></View> : <ActivityIndicator color={p.ink} style={{ alignSelf: "flex-start" }} />}
        </View>
      </Screen>
    );

  if (step.at === "choose" || !got || !work)
    return (
      <Screen title={title} onBack={navigation.goBack} footer={<Button label={L("Elegir archivo", "Choose a file")} onPress={() => void choose()} />}>
        <Txt>{L("Elige un archivo .apkg o .colpkg. Vienen las tarjetas, los audios, las imágenes y, si quieres, tu progreso.", "Choose an .apkg or .colpkg file. You get the cards, the audio, the images and, if you like, your progress.")}</Txt>
        {error ? <Notice text={error} /> : null}
        <View style={{ gap: 8 }}>
          <Txt k="sub">{L("De dónde sacarlo", "Where to get it")}</Txt>
          <Txt soft>{L("Los mazos compartidos de AnkiWeb se descargan ya en este formato.", "Shared decks from AnkiWeb already download in this format.")}</Txt>
          <Txt soft>{L("En Anki, menú Archivo, Exportar. Marca «Incluir multimedia» y, para seguir por donde ibas, «Incluir información de programación».", "In Anki, File menu, Export. Tick “Include media” and, to carry on where you were, “Include scheduling information”.")}</Txt>
          <Txt soft>{L("En AnkiDroid, mantén pulsado el mazo y toca Exportar.", "In AnkiDroid, long-press the deck and tap Export.")}</Txt>
          <Txt soft>{L("También se abren las notas en texto (.txt) y los .csv.", "Plain-text notes (.txt) and .csv files work too.")}</Txt>
        </View>
      </Screen>
    );

  const toggle = (k: keyof typeof take) => setTake({ ...take, [k]: !take[k] });
  return (
    <Screen title={title} onBack={navigation.goBack} footer={<Button label={L(`Traer ${num(work.pack.notes.length)} ${work.pack.notes.length === 1 ? "nota" : "notas"}`, `Bring ${num(work.pack.notes.length)} ${work.pack.notes.length === 1 ? "note" : "notes"}`, { pt: `Trazer ${num(work.pack.notes.length)} ${work.pack.notes.length === 1 ? "nota" : "notas"}`, it: `Importa ${num(work.pack.notes.length)} ${work.pack.notes.length === 1 ? "nota" : "note"}`, fr: `Importer ${num(work.pack.notes.length)} ${work.pack.notes.length === 1 ? "note" : "notes"}` })} disabled={!work.pack.notes.length || !sample.length} onPress={() => void bring()} />}>
      <Txt soft>{got.file.name}</Txt>
      {error ? <Notice text={error} /> : null}
      {known ? <Notice quiet text={L("Ya tienes un mazo con este nombre. Si es el mismo, se pone al día y conservas lo estudiado. Si es otro, entra aparte.", "You already have a deck with this name. If it's the same one, it's brought up to date and you keep what you've studied. If it isn't, it goes in separately.")} /> : null}

      <View style={{ gap: 10 }}>
        <Txt k="sub">{L("Qué lengua enseña", "Which language it teaches")}</Txt>
        <View style={s.wrap}>{LANGS.map((l) => <Chip key={l} lang={l} label={LANG_NAME[l].own} on={l === lang} onPress={() => { setLang(l); setFixed({}); }} />)}</View>
        {!st.learning.includes(lang) ? <Txt k="small" soft>{L(`Se añadirá ${LANG_NAME[lang].es} a las lenguas que estudias.`, `${LANG_NAME[lang].en} will be added to the languages you study.`, { pt: `${LANG_NAME[lang].own} entra nas línguas que você estuda.`, it: `${LANG_NAME[lang].own} si aggiungerà alle lingue che studi.`, fr: `${LANG_NAME[lang].own} s'ajoutera aux langues que tu étudies.` })}</Txt> : null}
      </View>

      {got.roots.length > 1 ? (
        <View style={{ gap: 10 }}>
          <Txt k="sub">{L("Qué mazos traer", "Which decks to bring")}</Txt>
          <View style={s.wrap}>
            {got.roots.map((r) => <Chip key={r.name} label={`${r.name} (${num(r.notes)})`} on={picked.includes(r.name)} onPress={() => setPicked(picked.includes(r.name) ? picked.filter((x) => x !== r.name) : [...picked, r.name])} />)}
          </View>
        </View>
      ) : null}

      {sample.length ? (
        <View style={{ gap: 8 }}>
          <Txt k="sub">{L("Así quedan", "How they look")}</Txt>
          {sample.map((c) => (
            <View key={c.id} style={{ backgroundColor: p.sunk, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10, gap: 2 }}>
              <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                <Txt k="sub" color={p.text[lang]} style={{ flex: 1 }} numberOfLines={3}>{c.front}</Txt>
                {c.audio || c.exampleAudio ? <Icon name="sound" size={18} color={p.soft} /> : null}
              </View>
              <Txt numberOfLines={3}>{c.back || L("(una imagen)", "(an image)")}</Txt>
              {c.example ? <Txt k="small" soft numberOfLines={2}>{c.example}</Txt> : null}
              {c.exampleBack ? <Txt k="small" soft numberOfLines={2}>{c.exampleBack}</Txt> : null}
            </View>
          ))}
        </View>
      ) : <Notice text={L("Con estos campos no sale ninguna tarjeta. Elige abajo qué va en cada cara.", "No cards come out with these fields. Choose below what goes on each side.")} />}

      {current ? (
        <Disclosure label={L("Cambiar qué va en cada cara", "Change what goes on each side")}>
          {work.types.length > 1 ? (
            <View style={{ gap: 10 }}>
              <Txt k="small" soft>{L("El paquete trae varios tipos de nota. Cada uno se ajusta por su lado.", "The package has several note types. Each is set up on its own.")}</Txt>
              <View style={s.wrap}>{work.types.map((t) => <Chip key={t.type.id} label={`${t.type.name} (${num(t.notes.length)})`} on={t === current} onPress={() => setShown(t.type.id)} />)}</View>
            </View>
          ) : null}
          <Fields type={current.type} roles={roles.get(current.type.id) ?? {}} onChange={(r) => setFixed({ ...fixed, [current.type.id]: r })} />
        </Disclosure>
      ) : null}

      <View style={{ gap: 10 }}>
        <Txt k="sub">{L("Qué más traer", "What else to bring")}</Txt>
        <View style={s.wrap}>
          {audio?.n ? <Chip label={L(`Audios (${num(audio.n)}, ${audio.size})`, `Audio (${num(audio.n)}, ${audio.size})`, { pt: `Áudios (${num(audio.n)}, ${audio.size})`, it: `Audio (${num(audio.n)}, ${audio.size})`, fr: `Audios (${num(audio.n)}, ${audio.size})` })} on={take.audio} onPress={() => toggle("audio")} /> : null}
          {images?.n ? <Chip label={L(`Imágenes (${num(images.n)}, ${images.size})`, `Images (${num(images.n)}, ${images.size})`, { pt: `Imagens (${num(images.n)}, ${images.size})`, it: `Immagini (${num(images.n)}, ${images.size})`, fr: `Images (${num(images.n)}, ${images.size})` })} on={take.images} onPress={() => toggle("images")} /> : null}
          {got.pack.studied ? <Chip label={L("Mi progreso", "My progress")} on={take.progress} onPress={() => toggle("progress")} /> : null}
        </View>
        {!audio?.n && !images?.n && !got.pack.studied ? <Txt soft>{L("Solo trae texto. Los audios los pondrá la voz de tu teléfono.", "It's text only. Your phone's voice will do the audio.")}</Txt> : null}
        {got.pack.studied && take.progress ? <Txt k="small" soft>{L("Cada tarjeta vuelve el día que le tocaba en Anki. Las suspendidas no se traen.", "Each card comes back on the day it was due in Anki. Suspended ones aren't brought over.")}</Txt> : null}
      </View>

      {work.decks.size > 1 ? (
        <View style={{ gap: 10 }}>
          <Txt k="sub">{L("Submazos", "Subdecks")}</Txt>
          <View style={s.wrap}>
            <Chip label={L(`Uno por cada submazo (${work.decks.size})`, `One per subdeck (${work.decks.size})`, { pt: `Um para cada sub-baralho (${work.decks.size})`, it: `Uno per ogni sottomazzo (${work.decks.size})`, fr: `Un par sous-paquet (${work.decks.size})` })} on={split} onPress={() => setSplit(true)} />
            <Chip label={L("Todo en un mazo", "All in one deck")} on={!split} onPress={() => setSplit(false)} />
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const rootOf = (p: Package, x: Package["notes"][number]) => p.decks.get(x.cards[0]!.deck)?.[0] ?? "Anki";

function Fields({ type, roles, onChange }: { type: NoteType; roles: Roles; onChange: (r: Roles) => void }) {
  const { L } = useApp();
  const rows: [keyof Roles, string, boolean][] = type.cloze
    ? [["front", L("La frase con huecos", "The sentence with gaps"), true], ["back", L("Nota al dorso", "Note on the back"), false]]
    : [
        ["front", L("En la lengua que aprendes", "In the language you're learning"), true],
        ["back", L("Lo que significa", "What it means"), true],
        ["example", L("Frase de ejemplo", "Example sentence"), false],
        ["exampleBack", L("Traducción del ejemplo", "Example translation"), false],
        ["audio", L("Audio de la palabra", "Audio of the word"), false],
        ["exampleAudio", L("Audio del ejemplo", "Audio of the example"), false],
        ["image", L("Imagen", "Image"), false],
      ];
  return (
    <>
      {rows.map(([role, label, must]) => (
        <View key={role} style={{ gap: 8 }}>
          <Txt k="small">{label}</Txt>
          <View style={s.wrap}>
            {type.fields.map((f, i) => <Chip key={f} label={f} on={roles[role] === i} onPress={() => onChange({ ...roles, [role]: i })} />)}
            {!must ? <Chip label={L("Nada", "None")} on={roles[role] === undefined} onPress={() => { const { [role]: _, ...rest } = roles; onChange(rest); }} /> : null}
          </View>
        </View>
      ))}
    </>
  );
}
