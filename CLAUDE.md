# Norges dialekter – arbeidsform

Interaktivt kart over norske dialekttrekk med ekte lydopptak. Live på https://norgesdialekter.no
(GitHub Pages; hver push til `main` bygges og publiseres av `.github/workflows/deploy.yml`).

**Fullført (John, 09.12.2026).** Ingen videre arbeid er planlagt. Hold endringer små: rett feil,
oppdater kilder og avhengigheter ved behov, men ikke bygg nytt uten at John ber om det. Siden er
et av de første prosjektene på KI-startsiden.

## Filstruktur

```
index.html                 metadata, deling og skrifter
src/App.tsx, main.tsx      appen (React og Vite)
src/components/dialektkart/   kartet (d3-geo, d3-zoom), trekkene og lyddataene (data.ts)
src/components/scroll-scrub/  scrollstyrte filmscener (src/scroll-scrub-scenes.ts)
public/data/               kommuner.topo.json, clips.json, clips-lang.json
public/assets/             lyd/ og lyd-lang/ (mp3), world/ (filmer og plakater), og.jpg
public/CNAME               domenet norgesdialekter.no
site.config.json           adresse og Cloudflare Web Analytics-token (offentlig, ikke hemmelig)
```

## Kommandoer

- Installer: `npm ci`. Utvikling: `npm run dev`.
- Bygg (med typesjekk): `npm run build` → `dist/`. Forhåndsvis: `npm run preview`.
- Det finnes ingen tester; `npm run build` er sjekken og skal passere før commit.

## Kilder og lisenser (står på siden i `site-sections.tsx` og i README)

- Lyd: NB Tale, Språkbanken ved Nasjonalbiblioteket (CC0).
- Dialektområder: Språkbanken, kobling mellom kommuner og dialektregioner (Phoebe Parsons,
  NTNU; etter Skjekkeland 1997), CC BY 4.0. Krever kreditering.
- Kartgrunnlag: Kartverket via robhop/fylker-og-kommuner, CC BY 4.0. Krever kreditering.
- Språktrekk og grenser: Store norske leksikon m.fl.
- Nye lydopptak eller data tas bare inn med kjent lisens, og føres opp her og i README.

## Regler

- Norsk bokmål, kort og konkret, også i commit-meldinger.
- Be aldri John lime inn nøkler eller passord i chatten. Hemmeligheter ligger i GitHub
  (secrets og variabler, f.eks. `CF_BEACON_TOKEN`) og committes aldri.
- Foreslå en plan før endringer, og jobb i små steg.
- UI-endringer sjekkes med skjermbilder på 390 og 1280 px.
- Publisering skjer ved fletting til `main`, og den gjør John.
- Jobb på en gren, aldri rett på `main`. Gi John compare-lenken og et gjøremål i `GJOREMAL.md`
  (lag filen med `## Nå` og `## Gjort` hvis den mangler).

## Ferdig betyr

Kjør skillen `ferdig-sjekk` før du sier at noe er ferdig: bygg, konfliktmerker, skjermbilder,
hemmeligheter, commit, push og gjøremål.
