import type { CSSProperties } from "react";

import { EXPLAINERS, LAYERS } from "./data";

export function SiteNav() {
  return (
    <header className="dk-nav">
      <a className="dk-brand" href="#top">
        <svg aria-hidden="true" className="dk-brand__mark" viewBox="0 0 32 32">
          <rect fill="currentColor" height="32" opacity="0.14" rx="8" width="32" />
          <path d="M6.5 24V8.5L16.5 24V8.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.2" />
          <circle className="dk-brand__d" cx="22.4" cy="20.6" fill="none" r="3.3" strokeWidth="2.4" />
          <path className="dk-brand__d" d="M25.7 13.5V24" fill="none" strokeLinecap="round" strokeWidth="2.4" />
        </svg>
        <span>Norges dialekter</span>
      </a>
      <nav aria-label="Hovedmeny" className="dk-nav__links">
        <a className="dk-navlink" href="#slik">
          Språktrekkene
        </a>
        <a className="dk-navlink" href="#kilder">
          Kilder
        </a>
        <a className="dk-navcta" href="#kart">
          <span>Til kartet</span>
          <svg aria-hidden="true" viewBox="0 0 60 8">
            <path d="M1 4c6-4 10 4 16 0s10 4 16 0 10 4 16 0 6 2 10 0" fill="none" strokeLinecap="round" strokeWidth="1.6" />
          </svg>
        </a>
      </nav>
    </header>
  );
}

export function Explainer() {
  return (
    <section aria-labelledby="slik-tittel" className="dk-explain" id="slik">
      <div className="dk-explain__intro">
        <h2 id="slik-tittel">Slik leser du kartet</h2>
        <p>
          Det er vanlig å dele norske dialekter i fire store områder. For å plassere en dialekt bruker vi særlig tre kjennetegn: tjukk l, jamvekt og apokope.
          Linjene på kartet kalles isoglosser. De viser hvor et språktrekk slutter og et annet tar over.
        </p>
        <div className="dk-areas">
          <p style={{ "--ac": "var(--area-N)" } as CSSProperties}>
            <b>Nordnorsk</b> Ikke tjukk l (unntatt lengst sør), lite jamvekt, mye apokope, høytone.
          </p>
          <p style={{ "--ac": "var(--area-T)" } as CSSProperties}>
            <b>Trøndersk</b> Tjukk l, jamvektsformer og apokope. Står østlandsk nær.
          </p>
          <p style={{ "--ac": "var(--area-V)" } as CSSProperties}>
            <b>Vestlandsk</b> Ikke tjukk l (unntatt Romsdal), ikke jamvekt, lite apokope, høytone.
          </p>
          <p style={{ "--ac": "var(--area-Ø)" } as CSSProperties}>
            <b>Østlandsk</b> Tjukk l og jamvektsformer uten apokope, lavtone.
          </p>
        </div>
      </div>
      <dl className="dk-features">
        {EXPLAINERS.map((x) => {
          const layer = LAYERS.find((l) => l.id === x.id);
          return (
            <div className="dk-feature" key={x.id} style={{ "--lc": layer?.color ?? "currentColor" } as CSSProperties}>
              <dt>
                <span aria-hidden="true" className="dk-glyph dk-glyph--lg">
                  {layer?.cats[0].sym}
                </span>
                {x.title}
              </dt>
              <dd>
                <p>{x.what}</p>
                <p className="dk-feature__where">{x.where}</p>
                <ul className="dk-examples" aria-label="Eksempler">
                  {x.examples.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

const SOURCES = [
  {
    t: "Store norske leksikon: dialekter i Noreg, dialektgrenser, den blaude kyststriba, opplandsmål, dialekter i Oppland og i Buskerud",
    d: "Grenser for skarre-r, tonegang, bløte konsonanter, palatalisering og tjukk l bare av l.",
    u: "https://snl.no/dialekter_i_Noreg",
  },
  {
    t: "Språkbanken: Kobling mellom norske kommuner og dialektregioner (Phoebe Parsons, NTNU, etter Skjekkeland 1997). CC BY 4.0",
    d: "Grunnlaget for dialektområdene og kommuneinndelingen.",
    u: "https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-92/",
  },
  {
    t: "Språkbanken: NB Tale, taledatabase for norsk (Lingit AS for Nasjonalbiblioteket). CC0",
    d: "Alle lydopptakene er utdrag av fri tale fra modul 3, fra informantene med norsk som morsmål i modul 1 og 2. Utvalget er i hovedsak de som vokste opp i kommunen de oppga, og som selv regnet seg som representative for dialekten der.",
    u: "https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-31/",
  },
  {
    t: "LIA norsk – korpus av eldre dialektopptak. Tekstlaboratoriet, ILN, Universitetet i Oslo. CC BY-NC-SA 4.0",
    d: "De lilla prikkene (eldre opptak, 1939–1996) er utdrag av de fritt nedlastbare opptakene og transkripsjonene fra LIA, valgt for steder der NB Tale mangler stemmer. Utdragene er klippet og lydnivået justert, og de deles videre under samme lisens: CC BY-NC-SA 4.0.",
    u: "https://tekstlab.uio.no/LIA/norsk/index.html",
  },
  {
    t: "Kartverket: kommune- og fylkesgrenser 2024, via robhop/fylker-og-kommuner. CC BY 4.0",
    d: "Kartgrunnlaget. Grensene er forenklet for nettet.",
    u: "https://github.com/robhop/fylker-og-kommuner",
  },
];

export function Sources() {
  return (
    <section aria-labelledby="kilder-tittel" className="dk-sources" id="kilder">
      <h2 id="kilder-tittel">Kilder og forbehold</h2>
      <p className="dk-sources__caveat">
        Kartet viser tradisjonelle dialekter og er forenklet til hele kommuner. Virkelige isoglosser følger bygder og dalfører og går ofte tvers gjennom en
        kommune. Mange yngre snakker mer utjevnet enn kartet viser, og trekk som skarre-r flytter seg fortsatt.
      </p>
      <ol className="dk-sources__list">
        {SOURCES.map((s) => (
          <li key={s.t}>
            {s.u ? (
              <a href={s.u} rel="noreferrer" target="_blank">
                {s.t}
              </a>
            ) : (
              <span>{s.t}</span>
            )}
            <p>{s.d}</p>
          </li>
        ))}
      </ol>
      <p className="dk-footer">
        Norges dialekter er et åpent kart for alle som er nysgjerrige på hvordan Norge snakker. Fritt å bruke og dele. Lydklippene følger
        lisensen til kilden de kommer fra: NB Tale er CC0, og de eldre opptakene fra LIA er CC BY-NC-SA 4.0 (ikke-kommersiell bruk, med kreditering).
        {typeof __CF_ANALYTICS__ !== "undefined" && __CF_ANALYTICS__
          ? " Vi teller besøk med Cloudflare Web Analytics, som ikke bruker informasjonskapsler og ikke lagrer personopplysninger om deg."
          : null}
      </p>
    </section>
  );
}
