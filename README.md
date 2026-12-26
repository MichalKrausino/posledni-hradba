# Poslední hradba

Strategie s hrdinou pro iPhone i počítač. Ve dne stavíš pevnost, vyrážíš za kořistí a vybíráš, kterou noc přilákáš. V noci bráníš.

**Hrát:** https://michalkrausino.github.io/posledni-hradba/

Na iPhonu otevři adresu v Safari, klepni na Sdílet a vyber Přidat na plochu. Hra se pak spustí bez lišt a funguje i bez internetu.

## Jak se hraje

- **Den:** levým palcem běháš, tlačítkem Stavět otevřeš stavby. Vyber kartu, táhni po zemi a pusť. Hradby se staví tažením.
- **Volba noci:** každá noc nabízí jiné nepřátele, jinou kořist a jinou úpravu pravidel. Podle ní rosteš ve stromu: kámen, runy, oheň, nebo lid.
- **Noc:** hrdina útočí sám. Schopnost spustíš klepnutím, tažením zamíříš. Oddíly pošleš na místo tažením karty, rohem je zavoláš k sobě.
- **Konec:** padne tvrz, padáš i ty. Hra se ukládá každý úsvit a den můžeš zkusit znovu.

Na počítači: W A S D pohyb, 1 až 4 schopnosti, B stavění, T strom, N noc, H roh, Esc pauza.

## Z čeho je hra složená

| Složka | Co v ní je |
| --- | --- |
| `src/sim` | pravidla: 20 kroků za vteřinu, bez grafiky, se stejným semínkem vždy stejný průběh |
| `src/render` | vlastní WebGL 2 engine: stíny, světla ohňů, tráva, voda, animace, částice |
| `src/ui`, `src/app` | ovládání, obrazovky, průvodce, ukládání |
| `src/audio`, `music` | hudba podle bitvy; noty a skript, který je zahraje |
| `art` | sochaření modelů v C++: tvar, UV, malba, zapečení do jednoho atlasu |
| `test` | robot, který hraje celé bitvy, snímky obrazovek a kontroly |

Sestavení: `sh tools/build.sh`, celá stránka: `python3 tools/site.py`, vydání: `sh tools/deploy.sh "co je nového"`.
Vyvážení bez grafiky: `node test/play.mjs all novice 0 8` (typ hráče, obtížnost, počet bitev).

## Zdroje

- Ikony: [game-icons.net](https://game-icons.net) (Lorc, Delapouite, Skoll a další), licence CC BY 3.0.
- Písma: Grenze Gotisch a Alegreya Sans, licence OFL.
- Zvuky nástrojů: VSCO 2 Community Edition a VCSL (Versilian Studios), CC0.
- Modely, malby, hudba, příběh i pravidla jsou původní.
