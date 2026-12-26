# POSLEDNÍ HRADBA — RTS + tower defense + hrdina, iPhone na šířku

Target phone: iPhone in landscape, 874x402 CSS px, Safari and home-screen app. Plays on a desktop too. All words in the game are Czech.
ORIGINAL epic-fantasy world. No names, characters, props, places or looks from any existing book, film or game.

## Decisions
Two hands in landscape · joystick + ability buttons · day and night with expeditions, the player starts the night · 20-30 min per battle, autosave at dawn
Heroes: dwarf smith first, then rune mage, front-line warrior, shadow hunter · squads hold a place AND the horn makes them follow the hero
Free building placement · campaign on a map + endless survival · siege of a big fortress, depths under the mountain, dragons and giants
Units are never picked by finger one by one. The default difficulty is gentle.
Goal: 60 fps (min 50). Single player; the simulation stays deterministic so that co-op can come later.

## Research conclusions
- Thronefall: attack only at night, income at dawn, forgiving losses, every mechanic needs a purpose, few colours + readable silhouettes.
- AI workflow: rules separated from graphics, headless bots play hundreds of battles, screenshots, real play in WebKit, checks in one command.
- iPhone GPU: overdraw and pixels cost most; cap pixel ratio ~2, opaque geometry instead of alpha test, few passes. WebGPU still buggy on iOS -> WebGL2.

## World (original)
Závětří = sheltered valley land under the ridge Hřbet. Autumns get longer, things from the north come south. Ramparts hold the passes.
Heroes: KOVRAD trpasličí kovář · VELEDA runová mágyně · RATIBOR válečník · TIŠA stínová lovkyně
Horda (Kmeny Sutě) -> ŽELEZO: Suťák, Štítoun, Prakovník, Hromotluk, Kančí jezdec, Beranidlo, Metač, boss Drnohryz
Hlubina -> KRYSTAL: Bledník, Rypák (podkope hradbu), Plivač, Drúzák, Roj (netopýři), boss Žernov (obří červ)
Obři a draci -> ŽÁR: Mechoun (trol, regeneruje, bojí se ohně), Horský obr (hází balvany), Saň (létá), Žhavý mlok, boss drak Sopouch
Allies: Kopiníci, Lučištníci, Sekerníci, Medvědí jízda, Kamenný strážce
Regions: 1 Brod u Tří vrb (průvodce) 2 Medvědí sedlo 3 Stříbrná štola 4 Ledové schody 5 Síně pod Hřbetem (podzemí) 6 Spálená rovina 7 Sopouchovo hnízdo 8 Poslední hradba

## Loop
Day (no timer): build, hero goes out for loot, spend rare materials in the tree, CHOOSE THE NIGHT (3 cards: who comes, from where, what they carry).
Night: defend. Dawn: buildings pay, loot, dead soldiers return, buildings can be repaired. Boss nights fixed.
Resources: dřevo, kámen, zlato (from buildings at dawn, expeditions) + železo, krystal, žár (from nights).
Tree: 4 branches x 8 nodes (1-2-choice of 2-2-1). Hero levels in battle: pick 1 of 3. Between battles: talents 3x3 per hero.

## Tech rules
World unit = 1 build cell (~1.5 m). X right, Y up, Z towards the viewer; sim uses x,y for ground (y -> Z). Model forward = +Z.
src/sim + src/core: deterministic, 20 ticks/s, no DOM. Render interpolates. UI = DOM over canvas, Czech, correct typography.
Art: art/*.cpp = SDF sculpting -> surface nets -> simplify (meshoptimizer) -> UV (xatlas) -> procedural hand painting -> atlas. Animations baked in TS to a bone texture.
Frame: shadow map -> light field (torches splatted into a small ground texture) -> main pass RGBA8 MSAA, alpha = bloom mask -> bloom -> composite.
