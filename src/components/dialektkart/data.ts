/* Innhold og lagdefinisjoner for dialektkartet. */

export interface Kommune {
  nr: string;
  navn: string;
  fylke: string;
  gfylke: string;
  sub: string;
  h: string;
  tl: number;
  pal: number;
  jv: string;
  ap: string;
  inf: string;
  bl: number;
  sk: number;
  tone: string;
}

export interface Clip {
  id: string;
  kommune: string;
  label: string;
  gender: string;
  born: string;
  dur: number;
  file: string;
  text: string;
  hits: string[];
  peaks: number[];
  lat: number;
  lon: number;
  /** Stedet opptaket hører til. Flere stemmer kan dele samme sted. */
  place: string;
  /** Kommunenummer (2024) for stedet. */
  nr: string;
  /** "lia" for eldre opptak fra LIA norsk (UiO). Mangler for NB Tale. */
  src?: "lia";
  /** Lydnær transkripsjon, bare for LIA-opptak. */
  dial?: string;
}

export interface Cat {
  v: string;
  label: string;
  short: string;
  sym: string;
  light?: boolean;
  color?: string;
}

export type LayerField = "h" | "tl" | "pal" | "jv" | "ap" | "inf" | "bl" | "sk" | "tone";

export interface Layer {
  id: LayerField;
  name: string;
  color: string;
  slot: [number, number];
  dashed?: boolean;
  hint: string;
  cats: Cat[];
}

export const LAYERS: Layer[] = [
  {
    id: "h",
    name: "Fire hovedområder",
    color: "#2f5f8f",
    slot: [18, 21],
    hint: "Nordnorsk, trøndersk, vestlandsk og østlandsk, plassert med tjukk l, jamvekt og apokope.",
    cats: [
      { v: "N", label: "Nordnorsk", short: "nordnorsk", sym: "N", color: "#2f6db0" },
      { v: "T", label: "Trøndersk", short: "trøndersk", sym: "T", color: "#a8721a" },
      { v: "V", label: "Vestlandsk", short: "vestlandsk", sym: "V", color: "#2e8a57" },
      { v: "Ø", label: "Østlandsk", short: "østlandsk", sym: "Ø", color: "#b4456c" },
    ],
  },
  {
    id: "tl",
    name: "Tjukk l",
    color: "#1d3f73",
    slot: [6, 9],
    hint: "Den kakuminale l-en (ɽ) i ord som sol, blå, dal og gard.",
    cats: [
      { v: "2", label: "Tjukk l av både l og rd: «kalv» og «hal» (hard)", short: "tjukk l av l og rd", sym: "L" },
      { v: "1", label: "Tjukk l av l, men r av rd: «kalv» og «har» (hard)", short: "tjukk l bare av l", sym: "L", light: true },
    ],
  },
  {
    id: "pal",
    name: "Palatalisering",
    color: "#74398f",
    slot: [6, 21],
    dashed: true,
    hint: "ll, nn, dd og tt får en j-aktig lyd: mannj, ballj, kvellj.",
    cats: [{ v: "1", label: "Palatalisering av ll, nn, dd (mannj, ballj)", short: "palatalisering", sym: "nj" }],
  },
  {
    id: "jv",
    name: "Jamvekt",
    color: "#9a4a1c",
    slot: [18, 9],
    hint: "Jamvektsformer som å væra og ei vukku, etter jamvektsloven.",
    cats: [
      { v: "J", label: "Jamvektsformer, uten apokope (å væra, men å kaste)", short: "jamvekt uten apokope", sym: "J" },
      { v: "Ja", label: "Jamvektsformer og apokope (å vårrå, men å kast)", short: "jamvekt med apokope", sym: "Ja" },
    ],
  },
  {
    id: "ap",
    name: "Apokope",
    color: "#9c2b5e",
    slot: [30, 21],
    hint: "Trykklett endevokal faller bort: å kast, ei vis.",
    cats: [
      { v: "ja", label: "Apokope i jamvektsmål (trøndersk)", short: "apokope (med jamvekt)", sym: "∅" },
      { v: "nn", label: "Apokope er vanlig, uten jamvekt (nordnorsk)", short: "apokope (nordnorsk)", sym: "∅", light: true },
      { v: "u", label: "Uten apokope (å kaste, å kasta)", short: "uten apokope", sym: "e" },
    ],
  },
  {
    id: "inf",
    name: "Infinitiv: a-mål og e-mål",
    color: "#1f7a74",
    slot: [30, 9],
    hint: "Hvordan infinitiven slutter: å kasta eller å kaste.",
    cats: [
      { v: "A", label: "a-mål (å kasta, å vera)", short: "a-mål", sym: "A" },
      { v: "E", label: "e-mål (å kaste, å vere)", short: "e-mål", sym: "E" },
      { v: "K", label: "Kløyvd infinitiv (å væra, men å kaste)", short: "kløyvd infinitiv", sym: "K", light: true },
      { v: "N", label: "e-mål eller apokope (nordnorsk)", short: "e-mål eller apokope", sym: "e", light: true },
    ],
  },
  {
    id: "bl",
    name: "Bløte konsonanter",
    color: "#94600a",
    slot: [6, 33],
    hint: "p, t, k blir b, d, g etter lang vokal: mad, gade, kage.",
    cats: [
      { v: "2", label: "b, d, g for p, t, k (mad, gade, å bage)", short: "bløte konsonanter", sym: "bdg" },
      { v: "1", label: "Mellomting mellom hard og bløt (Dalane)", short: "delvis bløte konsonanter", sym: "bdg", light: true },
    ],
  },
  {
    id: "sk",
    name: "Skarre-r",
    color: "#4b4f9c",
    slot: [18, 33],
    hint: "Bakre r (ʁ) som i Bergen, Stavanger og Kristiansand.",
    cats: [{ v: "1", label: "Skarre-r er vanlig", short: "skarre-r", sym: "ʁ" }],
  },
  {
    id: "tone",
    name: "Tonegang",
    color: "#3f7a2c",
    slot: [30, 33],
    hint: "Hører du sola og boka starte høyt eller lavt?",
    cats: [
      { v: "H", label: "Høytone: starter høyt og faller (vestnorsk)", short: "høytone", sym: "↘" },
      { v: "L", label: "Lavtone: starter lavt og stiger (østnorsk)", short: "lavtone", sym: "↗", light: true },
    ],
  },
];

export const PRESETS: { id: string; name: string; note: string; layers: Partial<Record<LayerField, string[]>> }[] = [
  { id: "konsonanter", name: "Konsonanter og l", note: "Tjukk l, bløte konsonanter og palatalisering", layers: { tl: ["2", "1"], bl: ["2", "1"], pal: ["1"] } },
  { id: "endinger", name: "Endinger", note: "Jamvekt, apokope, a-mål og e-mål", layers: { jv: ["J", "Ja"], inf: ["A", "E"] } },
  { id: "hoved", name: "Fire hovedområder", note: "Nordnorsk, trøndersk, vestlandsk og østlandsk", layers: { h: ["N", "T", "V", "Ø"] } },
  { id: "lyd", name: "Uttale", note: "Skarre-r, tonegang og bløte konsonanter", layers: { sk: ["1"], tone: ["H"], bl: ["2", "1"] } },
];

export const CITIES: { n: string; lat: number; lon: number; r: 1 | 2 | 3 }[] = [
  { n: "Oslo", lat: 59.91, lon: 10.75, r: 1 }, { n: "Bergen", lat: 60.39, lon: 5.32, r: 1 },
  { n: "Trondheim", lat: 63.43, lon: 10.4, r: 1 }, { n: "Stavanger", lat: 58.97, lon: 5.73, r: 1 },
  { n: "Tromsø", lat: 69.65, lon: 18.96, r: 1 }, { n: "Kristiansand", lat: 58.15, lon: 8.0, r: 1 },
  { n: "Bodø", lat: 67.28, lon: 14.4, r: 1 }, { n: "Ålesund", lat: 62.47, lon: 6.15, r: 2 },
  { n: "Drammen", lat: 59.74, lon: 10.2, r: 2 }, { n: "Fredrikstad", lat: 59.22, lon: 10.93, r: 2 },
  { n: "Skien", lat: 59.21, lon: 9.61, r: 2 }, { n: "Hamar", lat: 60.79, lon: 11.07, r: 2 },
  { n: "Lillehammer", lat: 61.12, lon: 10.47, r: 2 }, { n: "Haugesund", lat: 59.41, lon: 5.27, r: 2 },
  { n: "Arendal", lat: 58.46, lon: 8.77, r: 2 }, { n: "Molde", lat: 62.74, lon: 7.16, r: 2 },
  { n: "Kristiansund", lat: 63.11, lon: 7.73, r: 2 }, { n: "Mo i Rana", lat: 66.31, lon: 14.14, r: 2 },
  { n: "Narvik", lat: 68.44, lon: 17.43, r: 2 }, { n: "Harstad", lat: 68.8, lon: 16.54, r: 2 },
  { n: "Alta", lat: 69.97, lon: 23.27, r: 2 }, { n: "Kirkenes", lat: 69.73, lon: 30.05, r: 2 },
  { n: "Tønsberg", lat: 59.27, lon: 10.41, r: 3 }, { n: "Larvik", lat: 59.05, lon: 10.03, r: 3 },
  { n: "Sarpsborg", lat: 59.28, lon: 11.11, r: 3 }, { n: "Halden", lat: 59.12, lon: 11.39, r: 3 },
  { n: "Moss", lat: 59.43, lon: 10.66, r: 3 }, { n: "Gjøvik", lat: 60.8, lon: 10.69, r: 3 },
  { n: "Kongsvinger", lat: 60.19, lon: 12.0, r: 3 }, { n: "Elverum", lat: 60.88, lon: 11.56, r: 3 },
  { n: "Røros", lat: 62.57, lon: 11.38, r: 3 }, { n: "Otta", lat: 61.77, lon: 9.54, r: 3 },
  { n: "Fagernes", lat: 60.99, lon: 9.23, r: 3 }, { n: "Kongsberg", lat: 59.67, lon: 9.65, r: 3 },
  { n: "Notodden", lat: 59.56, lon: 9.26, r: 3 }, { n: "Rauland", lat: 59.7, lon: 8.05, r: 3 },
  { n: "Mandal", lat: 58.03, lon: 7.46, r: 3 }, { n: "Flekkefjord", lat: 58.3, lon: 6.66, r: 3 },
  { n: "Egersund", lat: 58.45, lon: 6.0, r: 3 }, { n: "Førde", lat: 61.45, lon: 5.85, r: 3 },
  { n: "Florø", lat: 61.6, lon: 5.03, r: 3 }, { n: "Sogndal", lat: 61.23, lon: 7.1, r: 3 },
  { n: "Voss", lat: 60.63, lon: 6.42, r: 3 }, { n: "Odda", lat: 60.07, lon: 6.55, r: 3 },
  { n: "Orkanger", lat: 63.3, lon: 9.85, r: 3 }, { n: "Steinkjer", lat: 64.01, lon: 11.5, r: 3 },
  { n: "Namsos", lat: 64.47, lon: 11.5, r: 3 }, { n: "Levanger", lat: 63.75, lon: 11.3, r: 3 },
  { n: "Mosjøen", lat: 65.84, lon: 13.19, r: 3 }, { n: "Brønnøysund", lat: 65.47, lon: 12.21, r: 3 },
  { n: "Svolvær", lat: 68.23, lon: 14.57, r: 3 }, { n: "Sortland", lat: 68.7, lon: 15.41, r: 3 },
  { n: "Setermoen (Bardu)", lat: 68.86, lon: 18.35, r: 3 }, { n: "Bardufoss (Målselv)", lat: 69.06, lon: 18.52, r: 3 },
  { n: "Finnsnes", lat: 69.23, lon: 17.98, r: 3 }, { n: "Hammerfest", lat: 70.66, lon: 23.68, r: 3 },
  { n: "Vadsø", lat: 70.07, lon: 29.75, r: 3 }, { n: "Vardø", lat: 70.37, lon: 31.11, r: 3 },
];

export const AREA_NAMES: Record<string, string> = { N: "Nordnorsk", T: "Trøndersk", V: "Vestlandsk", Ø: "Østlandsk" };

export interface Explainer {
  id: LayerField;
  title: string;
  what: string;
  where: string;
  examples: string[];
}

export const EXPLAINERS: Explainer[] = [
  {
    id: "tl",
    title: "Tjukk l",
    what: "En kakuminal flapp, skrevet ɽ i lydskrift. Tungespissen bøyes bakover og slås fram mot ganen. Den kommer av gammelnorsk l og av rð.",
    where: "Østlandet og Trøndelag, Nordmøre og sør i Nordland. I Romsdal, Salten, Vang i Valdres og deler av Telemark og Aust-Agder har bare l blitt tjukk, mens rd er blitt r.",
    examples: ["soɽ (sol)", "bɽå (blå)", "daɽ (dal)", "gaɽ (gard)", "haɽ (hard)"],
  },
  {
    id: "pal",
    title: "Palatalisering",
    what: "Dentale konsonanter som ll, nn, dd og tt uttales med tungeryggen opp mot ganen, så de får en j-aktig lyd.",
    where: "Nord for en linje fra svenskegrensa nord for Kongsvinger, over Toten til Jotunheimen og ut langs Sognefjorden. Altså Nord-Norge, Trøndelag, Møre, Nordfjord og Sunnfjord og indre Østlandet nær Trøndelag.",
    examples: ["mannj (mann)", "ballj (ball)", "kvellj (kveld)", "alljæ (alle)"],
  },
  {
    id: "jv",
    title: "Jamvekt",
    what: "Jamvektsloven gjør at ord som hadde kort rotstavelse i gammelnorsk, får lik vekt på begge stavelser, mens ord med lang rotstavelse svekker endingen. Resultatet er kløyvd infinitiv.",
    where: "Østlandet og Trøndelag. I trøndersk og på Nordmøre kommer apokope i tillegg (Ja på kartet).",
    examples: ["å væra, men å kaste", "å vårrå, men å kast", "ei vukku (uke)", "å læsa (lese)"],
  },
  {
    id: "ap",
    title: "Apokope",
    what: "Den trykklette vokalen på slutten av ordet faller bort.",
    where: "Trøndelag, Nordmøre, Nord-Rana og Bardu og Målselv (sammen med jamvekt), og ganske utbredt i nordnorsk. Østlandet og Vestlandet beholder endevokalen.",
    examples: ["å kast (kaste)", "å skriv (skrive)", "ei vis (vise)", "å værr (være)"],
  },
  {
    id: "inf",
    title: "a-mål og e-mål",
    what: "Hvilken vokal infinitiven slutter på der det ikke er jamvekt.",
    where: "a-mål på Vestlandet sør for Sognefjorden og vest på Agder. Nordlige e-mål på Sunnmøre, i Romsdal, Nordfjord og Sunnfjord; sørlige e-mål på Sørlandet fra Mandal til Brevik. Bergen bymål har e-mål.",
    examples: ["å kasta, å vera (a-mål)", "å kaste, å vere (e-mål)"],
  },
  {
    id: "bl",
    title: "Bløte konsonanter",
    what: "p, t, k etter lang vokal er blitt til b, d, g. Gjelder opprinnelig korte konsonanter.",
    where: "Den bløte kyststripa fra Arendal i øst til Karmøy og Midt-Ryfylke. Vest på Agder og i Rogaland går den langt inn i landet, til Øvre Sirdal. I Dalane er overgangen bare halvveis.",
    examples: ["mad (mat)", "gade (gate)", "kage (kake)", "å bide (bite)", "ei bog (bok)"],
  },
  {
    id: "sk",
    title: "Skarre-r",
    what: "R-en lages bak i munnen (uvular, ʁ) i stedet for med tungespissen (rulle-r).",
    where: "Vanlig i et sørvestlig belte fra Risør til områdene rundt Bergen, og i Agder inn til Valle i Setesdal. Den brer seg fortsatt, men møter motstand i dialekter med retroflekser.",
    examples: ["ʁaʁ (rar)", "bʁusen", "gåʁd"],
  },
  {
    id: "tone",
    title: "Tonegang",
    what: "Melodien i tonem 1-ord som sola, boka og døra. Det er ofte tonegangen vi kjenner igjen først.",
    where: "Høytone på Vestlandet og i Nord-Norge: ordet starter høyt og faller. Lavtone på Østlandet og i Trøndelag: starter lavt og stiger. Grensa går ved Lillesand.",
    examples: ["sola", "boka", "døra", "senga"],
  },
];
export const THEME_COLOR = "#0d2233";

/** Manuelle etikettplasseringer [bredde, lengde]; null skjuler etiketten. */
export const LABEL_AT: Record<string, [number, number] | null> = {
  Oslo: null,
  Akershus: [60.3, 11.45],
  Østfold: [59.45, 11.45],
  Vestfold: [59.42, 9.95],
  Troms: [68.95, 19.9],
  Trøndelag: [64.15, 12.1],
  Rogaland: [59.15, 6.45],
  Finnmark: [69.75, 25.6],
  Buskerud: [60.35, 9.0],
  Telemark: [59.5, 8.6],
  "Møre og Romsdal": [62.55, 8.2],
  "Aust-Agder": [58.95, 8.1],
  "Vest-Agder": [58.45, 7.25],
  "Sør-Trøndelag": [63.0, 10.3],
  "Nord-Trøndelag": [64.4, 12.4],
};

/** Små fylker som bare merkes når kartet er zoomet inn. */
export const SMALL_LABELS = new Set(["Vestfold", "Østfold", "Akershus", "Oslo", "Buskerud", "Telemark"]);
