---
name: ferdig-sjekk
description: Sjekkliste før du sier at arbeid er ferdig, før du pusher, og når du klargjør en fletting for John. Kjører npm run build (typesjekk og Vite), ser etter konfliktmerker, tar skjermbilder på 390 og 1280 px, ser etter hemmeligheter i diffen, sjekker kildene, committer, pusher grenen og skriver gjøremål. Bruk den hver gang du er i ferd med å si «ferdig», «klart» eller «pushet».
---

# Ferdig-sjekk for Norges dialekter

Siden er fullført. Gå gjennom stegene i rekkefølge, og hold endringen så liten som mulig.
Feiler noe: fiks det og begynn på nytt. Si aldri at noe er ferdig før alle stegene er grønne,
og si fra hvis et steg ble hoppet over.

## 1. Bygg

```bash
npm ci          # bare hvis node_modules mangler
npm run build
```

Bygget kjører `tsc --noEmit` og `vite build`. Det finnes ingen tester, så bygget er sjekken.

## 2. Konfliktmerker

```bash
git grep -nIE --untracked '^(<{7} |>{7} |={7}[[:space:]]*$)' && echo "KONFLIKTMERKER!" || echo "ok"
```

Skal skrive `ok`. En rest av `=======` i en CSS-fil ødela en publisert side i desember 2026.

## 3. Se på resultatet

Ved UI-endringer: ta skjermbilder på 390 og 1280 px av det bygde nettstedet (file:// virker
ikke, fordi kartet og lyden hentes med fetch).

```bash
npm run preview -- --port 4173 &
sleep 3
mkdir -p /tmp/skjerm
cat > /tmp/skjerm.cjs <<'EOF'
const { chromium } = require("playwright");
const [base, ...sider] = process.argv.slice(2);
(async () => {
  const nett = await chromium.launch().catch(() =>
    chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }));
  for (const bredde of [390, 1280]) {
    const side = await nett.newPage({ viewport: { width: bredde, height: bredde === 390 ? 844 : 800 } });
    side.on("pageerror", (e) => console.log(`FEIL ${bredde}px: ${e.message}`));
    for (const s of sider.length ? sider : ["/"]) {
      await side.goto(base + s, { waitUntil: "networkidle" });
      const fil = `/tmp/skjerm/${bredde}${s.replace(/[^a-z0-9]+/gi, "-")}.png`;
      await side.screenshot({ path: fil, fullPage: true });
      const bred = await side.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      console.log(fil + (bred ? "  (vannrett rulling!)" : ""));
    }
    await side.close();
  }
  await nett.close();
})();
EOF
NODE_PATH=$(npm root -g) node /tmp/skjerm.cjs http://localhost:4173 /
kill %1
```

Åpne bildene (Read-verktøyet) og se at kartet tegnes, at trekkene og lydknappene vises, at
kildene står nederst og at det ikke er vannrett rulling på 390 px. `FEIL`-linjer skal ikke
finnes. Skrifter fra Google og analysen fra Cloudflare kan mangle i et lukket nett.
Mangler Playwright: `npm i -g playwright`.

## 4. Ingen hemmeligheter, riktige kilder

```bash
git status --short
git diff origin/main | grep -nE '^\+.*(api[_-]?key|secret|passord|password|PRIVATE KEY|sk-ant-|ghp_|AKIA)'
```

Ingen `.env`, `*.pem` eller `*.key` skal være med. Tokenen i `site.config.json` er offentlig
(Cloudflare Web Analytics) og er greit. Nye lydopptak eller data: lisensen er kjent, og kilden
står i `README.md`, `CLAUDE.md` og på siden (`site-sections.tsx`).

## 5. Commit

Norsk melding: kort første linje om hva, deretter hvorfor. Avslutt meldingen med
attribusjonslinjene økten har gitt deg (`Co-Authored-By: …` og `Claude-Session: …`).
Aldri commit rett på `main`; den publiseres automatisk til GitHub Pages.

## 6. Push grenen

```bash
git push -u origin <gren>
```

Feiler det på nettverk: prøv igjen opptil 4 ganger med 2, 4, 8 og 16 sekunders pause. Aldri
`--force`. Sjekk at arbeidsflyten «Test» blir grønn på pull requesten.

## 7. Gjøremål for John

Legg et gjøremål under `## Nå` i `GJOREMAL.md` (lag filen med `## Nå` og `## Gjort` hvis den
mangler), og gi det samme i svaret sammen med compare-lenken. Tavla leser `GJOREMAL.md` fra
`main`, så et flette-gjøremål på grenen vises der først etter flettingen. Format: `[pc]` eller
`[mobil]`, tid, fast `{norgesdialekter-…}`-id og nummererte klikk-for-klikk-steg.

Et godt gjøremål:

```
- [ ] [pc] Flett fiks-lyd-alesund: opptaket fra Ålesund spilles av igjen (5 min) {norgesdialekter-flett-lyd}
  1. Åpne https://github.com/JohnSkaar/norgesdialekter/compare/main...fiks-lyd-alesund
  2. Trykk **Create pull request**, og **Create pull request** igjen.
  3. Vent til sjekken **Test** er grønn, og trykk **Merge pull request** → **Confirm merge**.
  4. Etter et par minutter: åpne https://norgesdialekter.no på telefonen, trykk på Ålesund i
     kartet og se at lyden spilles av.
```
