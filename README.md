# Svensson.design

Personligt CV och portfolio för [www.svensson.design](https://www.svensson.design/). Sidan publiceras med GitHub Pages.

Sidan är statisk och har inga externa bygg- eller UI-beroenden. Datumintervall, mobilnavigation, kontaktformulär och valfri analys-samtyckeshantering ligger i lokal JavaScript.

## Lokal kontroll

    npm run build
    npm test
    npm run serve

Öppna sedan http://127.0.0.1:8000/.

## Publicering

GitHub Pages publicerar från roten på master. Kontrollera alltid desktop, mobil, formulärvalidering och att statistik inte laddas före samtycke innan en ändring pushas.

## Gemensam huvudmeny

Ändra struktur och mål i `scripts/navigation.mjs`, etiketter i `data/navigation.json` och utseende i `css/navigation.css`. De svenska sidorna länkar till de svenska katalogerna. Övriga språk använder de engelska katalogerna. CV, appar, öppen källkod och kontakt har gemensamma svenska mål. Språkval och sidans egna länkar ligger utanför huvudmenyn.

App-, guide- och produktmallarna använder komponenten direkt. `scripts/build-navigation.mjs` fyller markerade platser på startsidan, Tintwards fyra stöd- och integritetssidor samt demovyerna. Den isolerade redigeraren bäddar in samma CSS och överlåter menyn till föräldersidan när den visas i en ram. Ingen ändring av säkerhetspolicyn behövs. Mobilmenyn använder webbläsarens popover-funktion. Äldre webbläsare visar länkarna direkt.

Kör hela `npm run build` och `npm test` efter ändringar. `tests/navigation.test.mjs` kontrollerar alla lokala HTML-sidor även utanför webbplatskartan. Verifiera även tangenterna Tab, Enter och Escape samt minst ett höger-till-vänster-språk.

## Verktyg och produktsidor

Svenska sidor finns under `/verktyg/` och engelska under `/tools/`. `data/tools.json` är den gemensamma katalogen. Den får bara innehålla offentligt publicerade produkter. Kundfiler och utkast hör aldrig hemma i repot.

1. Jämför butikskort och produktsida på Gumroad. Kontrollera stabilt offentligt Gumroad-ID, slug, namn, status, grundpris i USD, köp-URL, filer, testmiljö och eventuella återbetalningsvillkor. Ange när kontrollen gjordes i `verifiedAt` (UTC). Skriv båda språkversionerna utifrån paketet. Den 27 december 2026 bekräftades 36 verktyg och två filmpaket. Ange `interfaceLanguage` och `license` när gränssnitt, guider och villkor har verifierats mot produkttexten. Bara de sex i Mac-kategorin visade en 30-dagarsgaranti.
2. Spara egna kvadratiska miniatyrer som `tools/assets/thumbnails/<slug>-360.webp` och `-720.webp`. Omslaget är en separat `tools/assets/<slug>-cover.png` med verklig bredd och höjd. För filmpaketen används ett JPG-omslag samt en 1200 px bred WebP-version i `screenCover`. Ange `kind: "video"` för dessa paket. De får Product och Offer i stället för SoftwareApplication. Kontrollera uppspelning, privat licens och eventuella överlapp med andra utgåvor. Registrera nya kategorier och eventuella nya filformat med sina faktiska krav i `scripts/tool-data.mjs` och `scripts/build-tools.mjs`.
3. Uppdatera den oberoende listan över kontrollerade erbjudanden i `tests/tools.test.mjs`. Kör `npm run build` och `npm test`. Bygget validerar posterna och genererar startsidans markerade delar, kataloger, produktsidor, guider, tillåtna produktlänkar för mätning samt webbplatskartan. Kontrollera diffen så att borttagna eller omdöpta produkter inte lämnar gamla sidor eller brutna länkar.
4. Prova navigering och språkbyte i båda teman. Granska pris, bilder samt båda köpknapparnas destination för varje produkt. Köp sker hos Svensson.design på Gumroad. Priset kan räknas om till kundens valuta. UTM-parametrarna skiljer sida, språk och placering. Gumroads särskilda länkanalys kräver även skapade länkar i Analytics → Links.

ShotLattices offentliga demo är den befintliga begränsade utvärderingsversionen: en bild, ett språk och ett porträttformat. Den är märkt noindex och dess CSP blockerar nätverksanrop. Fullproduktens START.html, källprojekt och kund-ZIP publiceras inte här. Exempelpaketet innehåller bara tre faktiska PNG-exporter från ett fiktivt projekt och en kort README. Genomgången är en 40 sekunder lång stegvis video med verkliga demobilder och svenska/engelska undertexter.

Sidorna har självrefererande canonical, ömsesidiga hreflang, HTML-länkar och SoftwareApplication-data med rätt pris. Inga recensioner eller betyg hittas på. Teknisk indexerbarhet är separat från faktisk indexering, som behöver följas i Google Search Console.

## Guider och fria resurser

[Guidebiblioteket](https://www.svensson.design/guides/) innehåller praktiska arbetsflöden och nedladdningar som kan användas fristående:

- [App Store-skärmbilder på Mac](https://www.svensson.design/guides/app-store-screenshots-mac/)
- [Språkversioner av skärmbilder med CSV](https://www.svensson.design/guides/localize-app-store-screenshots-csv/)
- [Checklista för kundöverlämning](https://www.svensson.design/guides/website-handover-checklist/)
- [Ifyllt exempel på webbplatsöverlämning](https://www.svensson.design/guides/website-handover-example/)

De fyra guiderna är på engelska och har inga påhittade svenska språkvarianter. Innehållet finns i `data/guides-*.json`; HTML byggs av `scripts/build-guides.mjs`. Publicerings- och uppdateringsdatum ska motsvara faktiska innehållsändringar. Nedladdningar under `guides/assets/` innehåller bara fria mallar och tydligt fiktiva exempel, aldrig den betalda applikationen eller kunddata.

## Rails in Your Wake

Den indexerbara engelska presentationen under `/rails-in-your-wake/` byggs av `scripts/build-rails.mjs`, med metadata från `scripts/rails-data.mjs`. Den länkar till den oförändrade speladressen och officiella Astra Games-bidraget. Bilden `img/rails-in-your-wake-gameplay.jpg` är en faktisk bildruta från gameplayinspelningen av 1.0.6, vid 12,5 sekunder, nedskalad från 1280 × 720 till 1200 × 675. Den innehåller inga nya genererade spelbilder.

Själva tävlingsbygget och dess befintliga credits, prompt history och licens under `/games/rails-in-your-wake/` lämnas orörda. Dess demo-regression testar exakt SHA-256. Endast presentationssidan är indexerbar i sitemapen; spelet behåller sin befintliga URL och är inte en del av den delade analysintegrationen.

## Sitemap och separata projekt

`scripts/build-sitemap.mjs` äger hela sitemapen. `data/external-pages.json` listar de åtta PkgLift-adresser som publiceras av det separata PkgLift-projektet på samma domän. Samtliga svarade med HTTP 200 och hade egen canonical utan noindex den 24 december 2026. Kontrollera dem igen när projektets sidstruktur ändras. Ändra PkgLifts innehåll i rätt projekt, inte i denna webbplats.

Sitemapen omfattar indexerbara sidor, inklusive stöd och integritet för Tintward. Demovyer, resursfiler och lokala QA-sidor är undantagna. Det valfria `lastmod` utelämnas för att ett nytt bygge inte ska påstå att oförändrat innehåll har uppdaterats.


## CV, appar och upptäckt

Startsidan behåller CV och IT-ledarskap som central presentation. Hero-knappen leder till erfarenheten, och korta produktingångar gör det möjligt att nå apparna direkt. Erfarenhet, kompetens och bakgrund ligger samlat före de längre verktygs- och guidesektionerna.

`node scripts/build-apps.mjs` genererar `/apps/`, lokaliserade appsidor och `/guider/` med två svenska guider. Innehåll och verifierade App Store-bildadresser finns i `data/apps.json`; guider och mallar finns i byggaren. App Store-fakta kontrollerades 9 september 2026. Vid pris-, funktions- eller bildändring kontrolleras listningarna på nytt. Publiceringsdatum läggs inte till innan publicering faktiskt har skett.

## Samtycke och mätning

Mätningen på huvudsajten använder `js/analytics.js`. Tintwards fristående support- och integritetssidor saknar mätning. Google Analytics laddas bara efter ett aktivt godkännande på den skarpa HTTPS-domänen. Samtycke delas mellan sidorna och kan återkallas via sidfoten. Lokala förhandsvisningar skickar ingen statistik. Query-parametrar och fragment tas bort från de sid- och referensadresser som den egna integrationen skickar. Annonssignaler är avstängda.

- `page_view`: sidvisning efter godkännande.
- `product_click`: klick till en enskild produktsida eller PkgLifts projektsida.
- `outbound_click`: klick till en verifierad Gumroad-produkt eller en av de två App Store-apparna; parametrarna `product`, `destination` och `placement` skiljer mål och placering.
- `demo_open`: klick för att öppna demon.
- `demo_start`: första redigering eller klick på Load example i demon efter att statistiken godkänts. Att bara öppna eller fokusera ett fält räknas inte. Händelser före godkännande spelas inte upp i efterhand.

`/prova/shotlattice/` är en noindex-sida runt den befintliga isolerade demon. Redigeraren behåller CSP-reglerna `connect-src 'none'` och `form-action 'none'`. Endast en fast startsignal skickas till föräldersidan; den innehåller inga filer, texter eller projektvärden. Föräldersidan kontrollerar både avsändarfönster och origin. Köpvägen lämnar redigerarens ram.

Klick är inte köp eller installationer. Faktiska resultat följs separat i Gumroad respektive App Store Connect. Behåll befintliga Gumroad-UTM-länkar. I GA4 behöver `product`, `destination` och `placement` registreras som händelsebaserade anpassade dimensioner om de ska användas i egna rapporter. Kontots inställningar för utökad mätning och faktisk mottagning av nya händelser kontrolleras efter publicering; den lokala verifieringen gör inga ändringar i Analytics-kontot och skickar inga testbesök dit. Search Console visar senare om de nya sidorna indexeras och får sökklick; en sitemap är inte bevis på indexering.

## AI search / generative discovery

The site remains ordinary crawlable HTML. The problem-focused guide source lives in `scripts/discovery-data.mjs`; `npm run build` renders the pages and static navigation, includes their real language alternatives, and regenerates the canonical sitemap. Do not invent ratings, reviews, test results, prices or availability. Mark unreleased products honestly and link to their current product information. Update guides only when their substantive content changes.

The existing opt-in visitor analytics now classifies a small set of known AI referral hosts on the landing page as `ai_referral_source`. It does not save additional cookies or transmit query strings. The classification is a referral signal, not proof of recommendation or citation. For Google Analytics reporting, register an event-scoped custom dimension with event parameter `ai_referral_source` after review; no property setting is changed by the code.

### IndexNow (manual, after an approved deployment)

- Use [Bing Webmaster Tools](https://www.bing.com/webmasters/) to verify ownership of the exact canonical host and submit `https://www.svensson.design/sitemap.xml`. Check the [AI Performance report](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/) when data becomes available.
- Prepare the ownership file using [IndexNow's documentation](https://www.indexnow.org/documentation). Generate a site-specific value and host its matching plain-text key file at the root on the canonical host. It is an ownership proof, not an account credential. Do not use any existing API credential. The release includes a dedicated plain-text root ownership proof; keep the local key separate from other account credentials.
- Run `node scripts/indexnow.mjs <previous-live-commit> <new-commit>` for a **network-free dry-run** of added, edited or removed canonical routes. PkgLift documentation is maintained in its own repository and is excluded here. Do not repeatedly submit unchanged URLs.
- Only after the new commit and key file are deployed, inspect the dry-run, then set `INDEXNOW_KEY` locally and run the same command with `--submit`. The script first verifies the live key, sitemap and changed HTML (or removed route status); it will not submit an unverified deployment. HTTP 200 or 202 is a submission receipt, not proof of indexing. No automatic external submission is configured.

References: [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [OpenAI crawlers](https://developers.openai.com/api/docs/bots), [Bing Webmaster Guidelines](https://www2.bing.com/webmasters/help/Webmaster-Guidelines-30fba23a). Search bot access and AI model training are independent decisions. The existing robots policy is unchanged.
