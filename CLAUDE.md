# DRIE KRONEN — Het Gebroken Hemelrijk

Dit bestand beschrijft het spel dat we bouwen. Lees het aan het begin van elke sessie.
Punten gemarkeerd met **[OPEN]** zijn nog niet beslist: stel daar een voorstel voor en vraag de ontwikkelaar om een keuze, in plaats van zelf iets vast te leggen.

---

## 1. Wat voor spel is dit?

Een afgerond single-player spel voor de browser (later mobiel) dat strategie, het verzamelen van personages en een stad bouwen combineert.
Inspiratie voor mechanics en sfeer: mobiele "collect & build"-RPG's zoals *Sengoku Asuka ZERO*. Setting, personages, namen en art zijn volledig origineel. Kopieer nooit assets, namen of teksten uit bestaande games.

**Kernlus:**
1. Vecht in verhaal-missies → verdien grondstoffen en Banierzegels
2. Gebruik Banierzegels om generaals te trekken (gacha, **alleen met in-game valuta, nooit echt geld**)
3. Bouw en upgrade Hartstad → meer productie, nieuwe functies
4. Bouw banden op met generaals → stats, verhaalscènes, eedbroederschappen
5. Terug naar 1 met een sterker team

**Gevoel:** kleurrijk maar met een duister randje. Snel en levendig: korte gevechten, snappy UI, veel visuele feedback (schadegetallen, flitsen, schudden). Nooit traag of administratief.

---

## 2. Setting

De Hemelkeizer is dood; het rijk is in drie koninkrijken uiteengevallen. De speler is de jonge gouverneur van **Hartstad**, de verwoeste hoofdstad op de grens van alle drie. Hartstad is neutraal, dus generaals uit elk rijk kunnen zich aansluiten. Alleen hier kunnen generaals uit verschillende rijken een eed met elkaar sluiten.

| Rijk | Richting | Thema | Kleur |
|---|---|---|---|
| Jaderijk | noorden | orde, wet, groot leger | jadegroen |
| Rivierrijk | zuiden | handel, vloot, ambitie | diepblauw |
| Bergrijk | westen | deugd, trouw, underdogs | roestrood/brons |

**Tegenspeler:** de **Asgrauwen**, een sekte van boeren in opstand onder **Moeder As**. Haar woede over hoe de rijken het volk behandelen is deels terecht.

Alle generaals zijn vrouw. Zorg voor variatie in leeftijd, bouw, persoonlijkheid en toon.

---

## 3. Art direction

Alle art wordt **in code gegenereerd** met SVG (personages, iconen, achtergronden) en canvas/CSS (effecten). Er worden geen afbeeldingsbestanden getekend of gedownload.

**Stijl:** anime-geïnspireerd, kleurrijk, met twee lagen, zoals gebruikelijk in het genre:
- **Chibi-figuren** (super-deformed, groot hoofd, klein lijf): in de stad en in gevechten. Ze lopen rond in de stad en hebben eenvoudige animaties (lopen, aanvallen, geraakt worden, juichen).
- **Portretten**: grotere, gedetailleerdere buste in dezelfde stijl, voor kaarten, gacha-onthulling en verhaalscènes. Een paar gezichtsuitdrukkingen (neutraal, blij, boos, verdrietig) voor de verhaalscènes.

**Hoe:**
- **Paper-doll-systeem**: een personage bestaat uit lagen (lichaam, hoofd, ogen, haar achter/voor, kleding, accessoires, wapen) uit een gedeelde set SVG-onderdelen. Elke generaal heeft een config met haar onderdelen en kleuren. Zo blijven alle personages in dezelfde stijl en is een nieuwe generaal vooral een nieuwe config.
- **Achtergronden**: gelaagde SVG-silhouetten (bergen, daken, mist, lantaarns) met gradients, per rijk een eigen kleurstelling.
- **Effecten**: particles en flitsen in de Fase-kleur voor aanvallen, Krijgslisten en de gacha-onthulling.
- Alle beelden van een personage lopen via **één component** (bijvoorbeeld `<GeneralArt id variant="chibi|portrait|card" expression="..."/>`), zodat het later mogelijk blijft echte illustraties in te voegen.
- Bouw eerst het paper-doll-systeem met 1–2 generaals en laat dat beoordelen voordat de rest wordt gemaakt.

**Palet (bijgesteld na referentie-screenshots):** buitenscènes (stad, slagvelden, kaarten) zijn **licht, zonnig en kleurrijk**, als geschilderde landschappen. Menu's spelen zich af in **warme houten interieurs** (schuifdeuren, tatami) met een **rode, gelakte titelbalk**, goudranden en perkamenten panelen. Verzadigde accentkleuren; motieven van rollen en zegels.

**Referentie voor opbouw en gevoel:** Sengoku Asuka ZERO (zie sectie 1). Overnemen: de opbouw van schermen en systemen. Nooit overnemen: art, personages, namen, teksten of exacte schermontwerpen.
- **Stad = hoofdscherm**: isometrische stad (kavels, zandwegen, rivier met bruggen, bosrand, paleisruïne als middelpunt), rondlopende chibi's, **ronde knoppen langs de randen** voor de andere schermen, met "!"-badges. Geen menubalk onderin.
- Andere schermen openen met een **titelbalk met Back / Town**.
- **Gevecht**: licht slagveld, grote chibi's, ronde knoppen linksonder, hoge kaarten met HP en meter rechtsonder, golf/ronde linksboven.
- **Kaarten** zijn hoog (3:4) met sierlijke lijst, Fase-icoon, verticale naam, sterren en rijksembleem.
- **Onthulling**: gedecoreerde achtergrond, bloesem, chibi naast de kaart, zeldzaamheidsbalk en een introductiezin. ×10: kaarten op standaards met "New!"/Breakthrough.
- **Verhaalscènes**: geschilderde locatie, twee grote portretten, tekstvak met naamlabel.
- **Missies**: hoofdstukkaart met pad van missies, 1–3 sterren, beloning per hoofdstuk, vertrekpaneel met aanbevolen Fase en teamkracht.

| Fase | Kleur |
|---|---|
| Hout | jadegroen |
| Vuur | karmijnrood |
| Aarde | oker/amber |
| Metaal | zilverwit/ijsblauw |
| Water | indigo/cyaan |

---

## 4. Gevechtssysteem

### Opstelling
- Team van **5 generaals**: voorste rij (3 plekken) en achterste rij (2 plekken)
- Vijanden net zo
- Vijanden raken normaal eerst de voorste rij; de achterste rij is pas te raken als de voorste leeg is (behalve met speciale aanvallen)

### Beurten
- Volgorde op **Snelheid** (hoogste eerst), elke ronde opnieuw bepaald
- Normale aanvallen gaan **automatisch**
- **Krijgslist** (EX skill): elke generaal heeft een meter (0–100) die vult door aan te vallen en geraakt te worden. Als die vol is kan de speler hem **handmatig** activeren (tik op het portret). Met auto-modus aan activeert hij zelf.
- Snelheidsknoppen: **1×, 2×, 3×** plus **auto**. Een gevecht duurt bij 1× ongeveer 30–90 seconden.
- **Tempo (na playtest stap 3):** het tempo van één golf is goed zoals het nu is (ca. 1 minuut bij 1×, ca. 10 rondes). Bij missies met **meerdere golven** moet elke golf korter zijn, zodat de hele missie niet te lang duurt: geef vijanden in die golven **minder HP** (een vermenigvuldiger per aantal golven in de config, bijv. 2 golven ×0,7 en 3 golven ×0,55; bijstellen na playtests).

### Stats
`HP`, `Aanval`, `Verdediging`, `Snelheid`, `Krijgslist-laadsnelheid`

### Schade (startwaarden, bijstellen na playtests)
```
schade = Aanval × skillMultiplier × (100 / (100 + Verdediging)) × faseMultiplier × variatie(0.95–1.05)
```
Kritieke treffers: 10% kans, ×1.5.

### De Vijf Fasen
**Overwinnen** (aanvaller heeft voordeel): Hout → Aarde → Water → Vuur → Metaal → Hout
- Voordeel: ×1.5 schade · Nadeel (omgekeerd): ×0.75 · Anders: ×1.0

**Voeden** (synergie in je opstelling): Hout → Vuur → Aarde → Metaal → Water → Hout
- Als een generaal **direct naast** een generaal staat die haar Fase voedt (in dezelfde rij), krijgt ze +10% Aanval.
- Een opstelling die een kringloop vormt is dus sterk. Toon dit duidelijk in het opstellingsscherm (lijntjes tussen generaals).

### Wapentypes (rollen)
| Type | Rol | Plek |
|---|---|---|
| Hellebaard | schade op meerdere vijanden in de voorste rij | voor |
| Ruiterij | snel, sommige skills raken de achterste rij | voor |
| Schild | tank, trekt aanvallen naar zich toe | voor |
| Kruisboog | hoge schade op één doel | achter |
| Strateeg | buffs/debuffs, Krijgslist laadt sneller | achter |

### Statuseffecten (v1)
Brandend, Verdoofd (beurt overslaan), Verzwakt (−Aanval), Gebroken Pantser (−Verdediging), Schild (absorbeert schade), Uitgedaagd (moet een bepaald doel aanvallen).

---

## 5. Generaals (v1)

Generaals staan als data in `src/data/generals.ts`. Velden: id, naam, titel, rijk, sterren (3–5), Fase, wapentype, basisstats, Krijgslist, korte bio, stadsvoorstel, manier van overtuigen (voor later).

| Naam | Titel | Rijk | ★ | Fase | Type | Krijgslist |
|---|---|---|---|---|---|---|
| Xu Lan | De Laatste Wacht | Hartstad | 3 | Aarde | Schild | *Muur van Klei*: team krijgt een schild; eerste vijandelijke aanval naar haar |
| Qian Morong | De IJzeren Kanselier | Jade | 5 | Metaal | Strateeg | *Decreet van Duizend Zegels*: vijanden 1 beurt geen Krijgslist |
| Tie Wuya | Zwarte Kraai van de Noordmuur | Jade | 4 | Water | Ruiterij | *Kraaienvlucht*: raakt de achterste vijand |
| Bai Lingzhu | Het Pijlenmeisje | Jade | 3 | Hout | Kruisboog | *Vijfhonderd Pijlen*: meer schade per Hout-bondgenoot |
| Ning Yanbo | Admiraal der Duizend Zeilen | Rivier | 5 | Water | Hellebaard | *Vloedgolf*: raakt de voorste rij; door Water geraakte vijanden worden verdoofd |
| Fei Xiaolan | De Vuurwaaier | Rivier | 5 | Vuur | Strateeg | *Oostenwind*: zware vuuraanval op alle vijanden, kans op Brandend |
| Meng Qiao | Koopvrouw van de Duizend Bruggen | Rivier | 4 | Metaal | Kruisboog | *Gouden Bout*: schade schaalt met goud in de schatkist (met plafond) |
| Rong Anyi | De Koningin zonder Kroon | Berg | 5 | Hout | Schild | *Het Volk Staat Op*: geneest het team, extra per eedbroeder |
| Shen Tiehua | De Rode Storm | Berg | 4 | Vuur | Hellebaard | *Eén Tegen Duizend*: meer schade naarmate haar HP lager is |
| Wen Qingyu | De Slapende Kraanvogel | Berg | 5 | Aarde | Strateeg | *Lege Stad*: team 1 beurt onaantastbaar; aanvallers raken zichzelf |

**Wen Qingyu** zit niet in de gacha: je krijgt haar via een verhaalquest (drie bezoeken, elk met een raadsel). Niet in v1.

**Eedbroederschap in v1:** *"Onder de Pruimenbloesem"*: Rong Anyi + Shen Tiehua + Tie Wuya. Staan ze alle drie in het team:
- Alle drie krijgen +15% Aanval
- Er verschijnt een **gezamenlijke meter** die vult telkens als een van de drie iets doet. Is die vol, dan kan de speler de gezamenlijke Krijgslist **"Drie Zwaarden onder de Bloesem"** activeren: korte gezamenlijke animatie, Tie Wuya raakt de achterste vijandelijke rij, Shen Tiehua de hele voorste rij, en Rong Anyi geneest het team voor 20% en geeft iedereen een schild. Dit kost niets van hun eigen meters.

---

## 6. Progressie van generaals
- **Level** (1–max) via ervaring uit gevechten en door te **trainen met Rijst**
- **Doorbraak**: een dubbele generaal uit de gacha verhoogt haar max level en stats (max 5 keer). Een dubbele boven de 5 geeft een **blauwdruk** (zie sectie 8)
- **Wapen** versterken in de Smederij met **IJzer** (5 trappen, elk +Aanval)
- **Krijgslist-niveau** verhogen met **Goud** (sterkere Krijgslist)
- **Band** (1–10): zie sectie 8

### Wat de grondstoffen doen (besloten na stap 8)
| Grondstof | Rol |
|---|---|
| Rijst | generaals trainen (level omhoog) |
| Hout | gebouwen bouwen en upgraden |
| IJzer | Smederij: wapens van generaals versterken |
| Goud | hogere gebouw-upgrades en Krijgslist-niveaus |

---

## 7. Gacha — "De Banier hijsen"
- Valuta: **Banierzegels**, alleen te verdienen in het spel (missies, dagelijkse taken, stadsgebouwen). **Nooit echt geld.**
- Kosten: 1 zegel per trek, 10 zegels voor 10 trekken (met minstens één ★4)
- Kansen (startwaarden): ★3 79% · ★4 18% · ★5 3%
- **Pity:** gegarandeerd ★5 bij de 60e trek zonder ★5. Toon de teller in beeld.
- Toon de kansen altijd duidelijk in het gacha-scherm
- Onthulling: kort en spectaculair (lichtflits in de Fase-kleur, extra effect bij ★5), overslaan met één tik

---

## 8. Hartstad — de stad

### Grondstoffen
Rijst, Hout, IJzer, Goud (plus Banierzegels als zeldzame beloning)

### Gebouwen in v1
| Gebouw | Functie |
|---|---|
| Wachttoren | het eerste gebouw; ontgrendelt het gevechtsmenu |
| Rijstvelden | produceert Rijst |
| Houtzagerij | produceert Hout |
| Smederij | produceert IJzer; generaals versterken |
| Marktplaats | produceert Goud; ontgrendeld via Meng Qiao |
| Theehuis | maakt langzaam **cadeaus** |
| Blauwdrukgebouwen | versterken een wapentype of Fase; alleen via blauwdrukken (zie Band) |

- Productie loopt **in echte tijd**, ook als het spel dicht is (offline-plafond: 8 uur). Ophalen met één tik op het gebouw (met een zichtbaar "plop"-effect).
- Gebouwen upgraden kost grondstoffen en tijd (startwaarde: een paar minuten in het begin, oplopend)
- De stad is een **raster** waarop je gebouwen plaatst
- Generaals lopen als chibi-figuurtjes door de stad. **Tik je erop**, dan krijg je een kort gesprekje en soms een **voorstel** voor een nieuw gebouw. Dat is hoe je bepaalde gebouwen ontgrendelt.

### Band (besloten na stap 8)
- Stijgt door gesprekjes in de stad, door samen te vechten en door cadeaus. **Tempo: snel** (één gesprekje per generaal per uur; Band 10 in ongeveer een week normaal spelen).
- **Cadeaus** zijn een eigen soort item (niet te kopen met Goud). Ze komen uit het **Theehuis** (eigen gebouw) en later uit missies. Elke generaal heeft 2 favoriete cadeaus die dubbele band opleveren.
- Elk bandniveau geeft kleine stat-bonussen (+1% HP/Aanval/Verdediging per niveau); niveaus 3, 6 en 10 ontgrendelen een korte verhaalscène.
- **Tekst per generaal: compact**: ca. 8 korte stadspraatjes en 3 scènes van 6–10 regels.

### Blauwdrukken en blauwdrukgebouwen
- Op Band 2, 4, 6, 8 en 10 stelt een generaal **haar gebouw** voor en geeft ze een **blauwdruk**. Een dubbele generaal boven maximale Doorbraak geeft ook een blauwdruk.
- De **eerste** blauwdruk bouwt het gebouw (als het er nog niet staat). Elke volgende geeft het gebouw **EXP**: ★3 = 33%, ★4 = 50%, ★5 = 75% van een niveau. Max niveau 10.
- Elk niveau van zo'n gebouw geeft +2% Aanval en +2% HP aan alle generaals met dat wapen of die Fase.
- Het persoonlijke wapen uit het oorspronkelijke ontwerp vervalt voorlopig (kan later terugkomen).

| Gebouw | Versterkt | Blauwdruk van |
|---|---|---|
| Training Ground | Hellebaard | Shen Tiehua |
| Stables | Ruiterij | Tie Wuya |
| Archery Range | Kruisboog | Bai Lingzhu |
| Wind Pavilion | Strateeg | Fei Xiaolan |
| Bulwark Hall | Schild | Xu Lan |
| River Harbour | Water | Ning Yanbo |
| Hall of Records | Metaal | Qian Morong |
| Granary Shrine | Hout | Rong Anyi |
| Marketplace | Metaal (+ produceert Goud) | Meng Qiao |
| Thatched Cottage | Aarde | Wen Qingyu (niet in v1) |

---

## 9. Verhaal — Hoofdstuk 1 (v1)
Hartstad ligt in puin. Xu Lan vindt de speler en wordt de eerste adviseur. Plunderaars van de Asgrauwen vallen het stadje aan. De speler verdedigt het, bouwt de Wachttoren en hijst voor het eerst de Banier. Gezanten van alle drie de rijken komen kijken wie deze nieuwe gouverneur is. Het hoofdstuk eindigt met het eerste teken dat Moeder As meer is dan een gewone rebellenleider.

- 8–10 missies; elke missie is 1–3 gevechtsgolven
- Korte verhaalscènes tussen missies (tekstvakjes met portretten, visual-novel-stijl)
- Toon: kleurrijk en levendig met duistere momenten; personages mogen grappig zijn
- **Lineair verhaal: geen keuzes** die het verloop beïnvloeden

---

### Stamina (besloten na stap 8)
- Missies kosten **stamina**: max 60, +1 per 5 minuten (ook als het spel dicht is), een missie kost 5–10 bij vertrek. Startwaarden in de config.
- Stamina kun je **nooit** kopen met echt geld. Wordt gebouwd in stap 10.

## 10. Buiten scope van v1 (later, als updates)
- Evenementen met een tijdslimiet (na de basis)
- Generaals overtuigen om over te lopen (dialoogpuzzel)
- De seizoensoorlog als campagne tegen AI met drie rijken op een kaart
- Zware bossgevechten tegen Asgrauwe profeten ("raids" voor één speler)
- Belegeringen (bergpassen en forten)
- Wen Qingyu's verhaalquest
- Meer hoofdstukken, generaals, eedbroederschappen
- Mobiele versie via Capacitor

**Nooit:** online PvP, co-op, servers, accounts, betalingen.

---

## 11. Techniek
- **TypeScript**, **Vite**, **React**, **Vitest**
- Opslaan in **localStorage/IndexedDB**, met versienummer in het opslagbestand zodat oude saves kunnen worden omgezet
- Later naar mobiel met **Capacitor**: geen browser-only API's gebruiken zonder alternatief, en de UI moet werken met aanraking (geen hover-only functies)
- **Liggend formaat (landscape)**: het spel is ontworpen voor een liggend scherm (zoals de meeste mobiele games in dit genre). Alle schermen gebruiken de volle breedte; ontwerp voor ongeveer 16:9 (bijvoorbeeld 1280×720 als referentie) en schaal mee naar kleinere en bredere schermen. Houd op telefoons in staande stand een melding "draai je toestel" aan. Op mobiel (Capacitor) wordt de oriëntatie op landscape vastgezet.
- Hosting: itch.io of GitHub Pages (statische build)

### Mappenstructuur
```
src/
  data/      generaals, gebouwen, Krijgslisten, missies (pure data)
  engine/    spellogica: gevecht, Fasen, gacha, economie, band (geen React, geen DOM)
  ui/        React-schermen en componenten
  save/      opslaan, laden, migraties
  assets/    afbeeldingen en geluid (eerst placeholders)
tests/       tests voor alles in engine/
```

### Werkafspraken voor Claude Code
- **Engine en UI gescheiden.** Alle regels staan in `engine/` en zijn te testen zonder scherm.
- **Willekeur via een seedbare random-functie**, zodat gevechten en gacha te testen en reproduceerbaar zijn.
- **Schrijf tests** voor schade, Fasen, beurtvolgorde, gacha-kansen en pity, productie en offline-tijd.
- **Getallen staan in data/config**, niet verspreid door de code, zodat balanceren makkelijk is.
- **Het hele spel is in het Engels**: code, namen en alle spelteksten. Er komt geen Nederlandse versie. Gebruik de Engelse namen uit sectie 13. Zet zichtbare tekst toch bij elkaar (bijvoorbeeld `src/data/strings.ts`) zodat teksten makkelijk te vinden en aan te passen zijn.
- **Werk in kleine stappen** en laat na elke stap iets speelbaars of testbaars achter. Commit na elke stap.
- **Direct naar `main` pushen mag** (toestemming van de ontwikkelaar): geen pull requests nodig. Push pas als `npm test` en `npm run build` lokaal slagen; elke push naar `main` wordt automatisch gepubliceerd op GitHub Pages.
- Bij twijfel over ontwerp: stel 2–3 opties voor en vraag, en verzin geen grote systemen zelf.

---

## 12. Stappenplan
1. **Project opzetten**: Vite + React + TypeScript + Vitest, mappenstructuur, lege schermen met navigatie
2. **Gevechtsengine** (zonder UI): stats, beurtvolgorde, schade, Fasen, rijen, Krijgslist-meter, statuseffecten + tests
3. **Gevechtsscherm**: placeholders, animaties voor aanvallen en schadegetallen, auto en snelheidsknoppen, Krijgslist activeren
4. **Generaalsdata** voor alle 10 generaals, met hun Krijgslisten
5. **Opstellingsscherm**: 5 generaals kiezen, rijen, voedings-lijntjes zichtbaar
6. **Gacha**: trekken, kansen, pity, onthullingsanimatie, doorbraak bij duplicaten
7. **Opslaan/laden**
8. **Hartstad**: raster, gebouwen, productie in echte tijd, ophalen, upgraden
8b. **Stijl-update** naar de referentie: stad als hoofdscherm (isometrisch, ronde knoppen), nieuw gevechtsscherm, hoge kaarten, detailscherm, Banier-scherm, onthulling
9. **Generaals in de stad**: rondlopen, tikken, gesprekjes, voorstellen, band, cadeaus/Theehuis, blauwdrukgebouwen
9b. **Progressie**: levels (Rijst), wapens in de Smederij (IJzer), Krijgslist-niveaus (Goud)
10. **Hoofdstuk 1**: missies, verhaalscènes, beloningen, de eedbroederschap
11. **Polish**: geluid, effecten, tutorial, balans, build voor itch.io

De art (sectie 3) groeit mee: eerst simpele vormen in stap 3, het paper-doll-systeem rond stap 4–5.

Na stap 3 moet het spel voor het eerst "voelen". Speel het en stel daarna gevoel en tempo bij, voordat je verdergaat.

---

## 13. Engelse namen in het spel

Dit document is in het Nederlands geschreven; in het spel worden deze Engelse namen gebruikt.

| Nederlands (dit document) | In het spel |
|---|---|
| Drie Kronen — Het Gebroken Hemelrijk | **Three Crowns — The Broken Heavens** |
| Hartstad | Heartstead |
| Jaderijk / Rivierrijk / Bergrijk | Jade Kingdom / River Kingdom / Mountain Kingdom |
| Hemelkeizer | Heavenly Emperor |
| Asgrauwen / Moeder As | The Ashen / Mother Ash |
| Vijf Fasen: Hout, Vuur, Aarde, Metaal, Water | Five Phases: Wood, Fire, Earth, Metal, Water |
| overwinnen / voeden | overcomes / feeds |
| Hellebaard, Ruiterij, Schild, Kruisboog, Strateeg | Halberd, Cavalry, Shield, Crossbow, Strategist |
| Krijgslist | Stratagem |
| Eedbroederschap | Sworn Oath |
| Band | Bond |
| Doorbraak | Breakthrough |
| De Banier hijsen / Banierzegels | Raise the Banner / Banner Seals |
| Rijst, Hout, IJzer, Goud | Rice, Timber, Iron, Gold |
| Wachttoren, Rijstvelden, Houtzagerij, Smederij, Marktplaats | Watchtower, Rice Paddies, Lumber Mill, Forge, Marketplace |
| Cadeaus / blauwdruk / Theehuis | Gifts / Blueprint / Teahouse |
| Brandend, Verdoofd, Verzwakt, Gebroken Pantser, Schild, Uitgedaagd | Burning, Stunned, Weakened, Armor Break, Shielded, Taunted |

### Generaals
| Naam | Title | Stratagem |
|---|---|---|
| Xu Lan | The Last Guard | Wall of Clay |
| Qian Morong | The Iron Chancellor | Decree of a Thousand Seals |
| Tie Wuya | Black Crow of the North Wall | Crow's Flight |
| Bai Lingzhu | The Arrow Girl | Five Hundred Arrows |
| Ning Yanbo | Admiral of a Thousand Sails | Tidal Surge |
| Fei Xiaolan | The Fire Fan | East Wind |
| Meng Qiao | Merchant of a Thousand Bridges | Golden Bolt |
| Rong Anyi | The Uncrowned Queen | The People Rise |
| Shen Tiehua | The Red Storm | One Against a Thousand |
| Wen Qingyu | The Sleeping Crane | Empty Fort |

Sworn Oath: **Beneath the Plum Blossom** · gezamenlijke Stratagem: **Three Blades Beneath the Blossom**
