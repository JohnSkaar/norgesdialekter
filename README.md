# Norges dialekter

Interaktivt kart over norske dialekttrekk med ekte lydopptak. Live på https://norgesdialekter.no

- `npm ci && npm run dev` for lokal utvikling, `npm run build` bygger til `dist/`.
- Hver push til `main` bygges og publiseres automatisk til GitHub Pages (`.github/workflows/deploy.yml`).
- Cloudflare Web Analytics: legg tokenen i `site.config.json` (`cloudflareBeaconToken`) eller som Actions-variabel `CF_BEACON_TOKEN`.

## Kilder og lisenser
- Lyd: NB Tale, Språkbanken ved Nasjonalbiblioteket (CC0).
- Dialektområder: Språkbanken, kobling mellom kommuner og dialektregioner (Phoebe Parsons, NTNU; etter Skjekkeland 1997), CC BY 4.0.
- Kartgrunnlag: Kartverket via robhop/fylker-og-kommuner, CC BY 4.0.
- Språktrekk og grenser: Store norske leksikon m.fl.
