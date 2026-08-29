# 🛠️ Code Understanding & Architecture Guide

---

### 1. Multi-Biome Engine Architecture

- **`js/world.js` (`CarnivalWorld`)**:
  - Manages world dimensions, platforms, interactive stall triggers, and ambient rendering across 5 distinct biomes:
    1. `'carnival'`: Stardew fairgrounds, pine trees, farm cabin, 4 mini-game booths, Ferris wheel, and Pillsbury sign with anti-gravity vortex.
    2. `'spaceship'`: Pixelated titanium-white hull panels, panoramic observation windows, 4 alien crew NPCs, Artifact Sorter console, and Escape Drop Pod launch bay.
    3. `'ocean'`: Sandy seabed, SpongeBob houses, Monster Hunter Fish School Game Booth (Game 6), and Ascension Bubble Geyser (`x: 2150`).
    4. `'nether'`: Cosmetic Nether Portal (`x: 120`), Lava Waterfalls, Piglin Merchant (`x: 520`), Lava Strider (`x: 760`), Volcano Altar (`x: 1000`), Blaze (`x: 1360`), and **Nether-to-Jungle Departure Portal (`x: 1650`)**.
    5. `'jungle'`:
       - Cosmetic arrival Nether Portal (`x: 120`).
       - Giant Jungle Trees with hanging vines & cocoa pods.
       - **Pixel Parrot 🦜 (`x: 420`)**, **Jungle Ocelot 🐆 (`x: 720`)**, **Pixel Canopy Jump Booth 🐒🌴 (`x: 1000`)**, **Playful Panda 🐼 (`x: 1380`)**, and **Expedition Jeep 🚙 (`x: 1650`)**.

---

### 2. Game 8: Pixel Canopy Jump (`js/minigames.js`)

- **Timing Gauge & Harmonic Oscillator**:
  - Oscillates needle with `needlePos = 0.5 + 0.5 * Math.sin(needlePhase)`.
  - Dynamically calculates sweet spot width and position based on stage difficulty.
  - Projectile flight physics computes parabolic arc landing predicting target vine tip sway at landing time.
  - Telemetry recorded to Table 8 `jungle_canopy_metrics`.
  - Awards **Token 5 (Golden Lotus 𓆸)** and unseals the **Expedition Jeep 🚙**.

---

### 3. Grand Finale Sequence (`triggerGrandFinale`)

- Triggered upon entering the Carnival with 5 tokens.
- Tablet vibrates, develops glowing cracks, and explodes into golden particles and fireworks.
- Reveals the **GAME OVER / CONGRATULATIONS** end credits rolling the developer names:
  - `Karthikeyan Manikandan`
  - `Prathyush P`
  - `Amrit Sainath`
  - `Prajith`
