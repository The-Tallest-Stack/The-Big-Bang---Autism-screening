// Main Game Engine Loop, Camera Controller, Cinematic Cutscenes, Biomes & Interactions

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.viewWidth = 960;
    this.viewHeight = 540;

    this.world = new CarnivalWorld();
    this.player = new Player(180, 475);
    this.ferrisWheel = new FerrisWheel(1460, 310, 140);

    this.keys = {};
    this.cameraX = 0;
    this.targetCameraX = 0;

    this.isCutscene = false;
    this.cutscenePhase = 'idle'; // 'FLOAT_UP', 'SPACE_CONVERSATION', 'TRACTOR_DRAG', 'DROP_POD_PLUNGE'
    this.cutsceneTimer = 0;
    this.teleportCooldown = 0;

    // Cinematic Entities & Dialogue
    this.cinematicPlayer = { x: 260, y: 280, floatOffset: 0 };
    this.cinematicAlien = { x: 780, targetX: 460, y: 280, floatOffset: 0 };
    this.cinematicPod = { x: 480, y: -80, vy: 0 };
    this.dialogueStep = 0;
    this.dialogueTimer = 0;
    this.dialogueSpeaker = '';
    this.dialogueFullText = '';
    this.dialogueText = '';

    this.initInput();
  }

  initInput() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;

      // Advance Cinematic Dialogue on Space / Enter / E
      if (this.isCutscene && this.cutscenePhase === 'SPACE_CONVERSATION') {
        if (['e', ' ', 'enter'].includes(e.key.toLowerCase())) {
          this.advanceCinematicDialogue();
          return;
        }
      }

      // Handle Interaction (E key)
      if (e.key.toLowerCase() === 'e') {
        this.handleInteraction();
      }

      // Launch Sparkler Firework (F key)
      if (e.key.toLowerCase() === 'f') {
        this.player.launchSparkler();
      }

      // Shortcut 1-4 for Simon Says Assist
      if (['1', '2', '3', '4'].includes(e.key) && window.MiniGames.activeGame === 'simon_game') {
        const poseMap = { '1': 'left', '2': 'right', '3': 'both', '4': 'none' };
        window.MiniGames.handleSimonAction(poseMap[e.key]);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    this.canvas.addEventListener('click', () => {
      if (this.isCutscene && this.cutscenePhase === 'SPACE_CONVERSATION') {
        this.advanceCinematicDialogue();
      }
    });

    window.addEventListener('resize', () => {
      this.resizeCanvas();
    });
    this.resizeCanvas();
  }

  resizeCanvas() {
    this.canvas.width = this.viewWidth;
    this.canvas.height = this.viewHeight;
  }

  handleInteraction() {
    if (window.MiniGames.activeGame || this.isCutscene) return;

    const nearbyStall = this.world.getNearbyStall(this.player.x, this.player.y);
    if (!nearbyStall) return;

    window.sound.playClick();

    switch (nearbyStall.id) {
      case 'archaeologist_quest':
        this.openArchaeologistDialogue();
        break;
      case 'prize_shop':
        window.MiniGames.openPrizeShop(this.player);
        break;
      case 'balloon_darts':
        window.MiniGames.openBalloonDarts(this.player);
        break;
      case 'switch_game':
        window.MiniGames.openSwitchGame(this.player);
        break;
      case 'simon_game':
        window.MiniGames.openSimonGame(this.player);
        break;
      case 'hanoi_game':
        window.MiniGames.openHanoiGame(this.player);
        break;
      case 'ferris_wheel_ride':
        if (!this.player.isRiding) {
          const lowestGondola = this.ferrisWheel.getLowestGondola();
          this.player.boardFerrisWheel(lowestGondola);
          window.UI.showToast("🎡 Enjoy the scenic Ferris Wheel ride! Press JUMP to disembark.");
        }
        break;
      case 'pillsbury_vortex':
        this.checkVortexLaunch();
        break;
      case 'alien_captain_npc':
      case 'alien_organizer':
        window.MiniGames.openAlienArtifactGame(this.player);
        break;
      case 'alien_engineer_npc':
        window.sound.playBell();
        window.UI.showToast("🔧 Engineer Gleep: Gleep-glop! Plasma pressure at 94%. We need those mineral matrices calibrated!");
        break;
      case 'alien_scientist_npc':
        window.sound.playCoin();
        window.UI.showToast("🔬 Scientist Xylar: Fascinating! Earthling executive flexibility metrics are remarkably adaptable!");
        break;
      case 'space_capsule_launch':
        this.checkDropPodLaunch();
        break;
      case 'earth_teleport':
        this.beamDownToEarth();
        break;

      // SpongeBob Bikini Bottom Dialogue & Games
      case 'monster_game':
        window.MiniGames.openMonsterGame(this.player);
        break;
      case 'spongebob_npc':
        window.sound.playBell();
        window.UI.showToast("🧽 SpongeBob: I'm ready, I'm ready! Welcome to Bikini Bottom! Look at your shiny scuba suit!");
        break;
      case 'squidward_npc':
        window.sound.playSpookyChime();
        window.UI.showToast("🦑 Squidward: Could you please keep it down? I'm trying to practice my clarinet solos!");
        break;
      case 'patrick_npc':
        window.sound.playCoin();
        window.UI.showToast("⭐ Patrick: Is mayonnaise an ancient Egyptian tablet token? No? Okay...");
        break;
      case 'mrkrabs_npc':
        window.sound.playCoin();
        window.UI.showToast("🦀 Mr. Krabs: Ahoy, landlubber! Welcome to the Krusty Krab! Have ye got any shiny Star Tokens to spend?");
        break;
      case 'ocean_return_capsule':
        this.teleportToBiome('spaceship', 1550, 475);
        window.UI.showToast("🚀 Capsule thrusters engaged! Blasting back up into outer space!");
        break;

      // Nether Volcano Biome Interactivity
      case 'nether_spawn_portal':
        window.sound.playSpookyChime();
        window.UI.showToast("🌌 Nether Arrival Gate: The mystical obsidian portal shimmering with ancient purple energy!");
        break;
      case 'ocean_bubble_ascend':
        this.checkBubbleAscend();
        break;
      case 'volcano_game':
        window.MiniGames.openVolcanoGame(this.player);
        break;
      case 'piglin_npc':
        window.sound.playCoin();
        window.UI.showToast("🐷 Piglin: Oink! Have you got any shiny gold ingots to trade for Netherite?");
        break;
      case 'strider_npc':
        window.sound.playBell();
        window.UI.showToast("🦎 Strider: *shivers happily* The warm magma lake feels so comforting!");
        break;
      case 'blaze_npc':
        window.sound.playSpookyChime();
        window.UI.showToast("🔥 Blaze: Whoosh! Guarding the Nether Fortress against intruders!");
        break;
      case 'nether_jungle_portal':
      case 'nether_carnival_portal':
        this.checkNetherPortal();
        break;

      // Jungle Biome Interactivity
      case 'jungle_spawn_portal':
        window.sound.playSpookyChime();
        window.UI.showToast("🌌 Nether Arrival Gate: The mystical obsidian portal connecting the Nether to the Jungle!");
        break;
      case 'parrot_npc':
        window.sound.playBell();
        window.UI.showToast("🦜 Parrot: Squawk! Watch your timing on the canopy vines! Squawk!");
        break;
      case 'ocelot_npc':
        window.sound.playCoin();
        window.UI.showToast("🐆 Ocelot: *purrs* The ancient jungle ruins are filled with swinging vines!");
        break;
      case 'canopy_game':
        window.MiniGames.openCanopyGame(this.player);
        break;
      case 'panda_npc':
        window.sound.playCure();
        window.UI.showToast("🐼 Panda: *munch munch* Bamboo is delicious! Good luck on the canopy jump!");
        break;
      case 'jungle_jeep':
        this.checkJeepDrive();
        break;
    }
  }

  openArchaeologistDialogue() {
    const modal = document.getElementById('questModal');
    if (modal) {
      modal.style.display = 'flex';
      window.sound.playCure();
    }
  }

  checkVortexLaunch() {
    if (window.Telemetry && window.Telemetry.hasToken('eye_of_horus')) {
      this.startSpaceLaunchCutscene();
    } else {
      window.sound.playHit();
      window.UI.showToast("🔒 Anti-Gravity Vortex is sealed! Win Madame Simon's Manor to unlock Token 1 (Eye of Horus) first!");
    }
  }

  checkDropPodLaunch() {
    if (window.Telemetry && window.Telemetry.hasToken('cosmic_ankh')) {
      this.startDropPodCutscene();
    } else {
      window.sound.playHit();
      window.UI.showToast("🔒 Drop Pod Bay is sealed! Complete Game 5 (Alien Artifact Organizer) to unlock Token 2 (Cosmic Solar Ankh) first!");
    }
  }

  checkBubbleAscend() {
    if (window.Telemetry && window.Telemetry.hasToken('sacred_scarab')) {
      this.startBubbleAscendCutscene();
    } else {
      window.sound.playHit();
      window.UI.showToast("🔒 Thermal Geyser is sealed! Win Game 6 (Fish School Monster Hunter) to unlock Token 3 (Sacred Scarab) first!");
    }
  }

  startBubbleAscendCutscene() {
    if (this.isCutscene) return;
    this.isCutscene = true;
    this.cutscenePhase = 'BUBBLE_ASCEND';
    this.cutsceneTimer = 0;
    this.cinematicBubble = { x: 480, y: 450, vy: -1.2 };
    window.sound.playCure();
    window.UI.showToast("🫧 THERMAL BUBBLE GEYSER ENGAGED! ASCENDING TO THE NETHER VOLCANO...");
  }

  checkNetherPortal() {
    if (window.Telemetry && window.Telemetry.hasToken('celestial_ibis')) {
      this.teleportToBiome('jungle', 160, 475);
      window.sound.playFanfare();
      window.UI.showToast("🌴 Stepping through the obsidian portal... Emerging in the lush Minecraft Jungle!");
    } else {
      window.sound.playHit();
      window.UI.showToast("🔒 Nether Portal is sealed! Pacify the volcano in Game 7 to unlock Token 4 (Celestial Ibis) first!");
    }
  }

  checkJeepDrive() {
    if (window.Telemetry && window.Telemetry.hasToken('golden_lotus')) {
      this.startJeepDriveCutscene();
    } else {
      window.sound.playHit();
      window.UI.showToast("🔒 Expedition Jeep is locked! Complete Game 8 (Pixel Canopy Jump) to win Token 5 (Golden Lotus) first!");
    }
  }

  startJeepDriveCutscene() {
    if (this.isCutscene) return;
    this.isCutscene = true;
    this.cutscenePhase = 'JEEP_DRIVE';
    this.cutsceneTimer = 0;
    this.cinematicJeep = { x: 1650, y: 475, vx: 5.0 };
    window.sound.playFirework();
    window.UI.showToast("🚙 EXPEDITION JEEP ROARING TO LIFE! SPEEDING BACK TO THE CARNIVAL...");
  }

  // --- SPACE LAUNCH CUTSCENE ---
  startSpaceLaunchCutscene() {
    if (this.isCutscene || this.teleportCooldown > 0) return;
    this.isCutscene = true;
    this.cutscenePhase = 'FLOAT_UP';
    this.cutsceneTimer = 0;
    this.cinematicPlayer = { x: 260, y: 280, floatOffset: 0 };
    this.cinematicAlien = { x: 780, targetX: 460, y: 280, floatOffset: 0 };
    this.dialogueStep = 0;
    this.dialogueTimer = 0;
    window.sound.playSpookyChime();
    window.UI.showToast("🌌 GRAVITATIONAL ANOMALY! ASCENDING TO ORBIT...");
  }

  advanceCinematicDialogue() {
    this.dialogueStep++;
    this.dialogueTimer = 0;
    window.sound.playClick();

    if (this.dialogueStep > 2) {
      this.cutscenePhase = 'TRACTOR_DRAG';
      this.cutsceneTimer = 0;
      window.sound.playThunder();
    }
  }

  // --- DROP POD RE-ENTRY CUTSCENE (SPACE -> OCEAN) ---
  startDropPodCutscene() {
    if (this.isCutscene) return;
    this.isCutscene = true;
    this.cutscenePhase = 'DROP_POD_PLUNGE';
    this.cutsceneTimer = 0;
    this.cinematicPod = { x: 480, y: 50, vy: 1.5 };
    window.sound.playFirework();
    window.UI.showToast("🚀 ESCAPE POD LAUNCHED! PLUNGING THROUGH ATMOSPHERE...");
  }

  // --- FAST TRAVEL / TELEPORTATION FROM TABLET ---
  teleportToBiome(biomeName, targetX, targetY) {
    if (window.MiniGames) window.MiniGames.closeAllModals();

    window.sound.playFanfare();
    this.world.switchBiome(biomeName);
    this.player.x = targetX;
    this.player.y = targetY;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facing = 1;
    this.teleportCooldown = 180;

    const biomeLabels = {
      carnival: '🎡 Stardew Carnival',
      spaceship: '🛸 Alien Mothership Deck',
      ocean: '🌊 Bikini Bottom Lagoon',
      nether: '🌋 Nether Volcano Biome'
    };

    window.UI.showToast(`✨ Fast-Traveled to ${biomeLabels[biomeName] || biomeName}!`);
    window.UI.updateHUD();
  }

  beamDownToEarth() {
    window.sound.playFirework();
    window.UI.showToast("🌍 Beaming safely down to Stardew Fairground...");
    this.world.switchBiome('carnival');
    this.player.x = 2450;
    this.player.y = 475;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facing = 'left';
    this.teleportCooldown = 180;
    window.UI.updateHUD();
  }

  update() {
    if (window.MiniGames.activeGame) return;

    if (this.teleportCooldown > 0) {
      this.teleportCooldown--;
    }

    // --- CINEMATIC CUTSCENE STATE MACHINE ---
    if (this.isCutscene) {
      this.cutsceneTimer++;

      // 1. Slow, Graceful Space Launch Ascent
      if (this.cutscenePhase === 'FLOAT_UP') {
        this.player.vx = 0;
        this.player.vy = -0.65; // Slower, relaxed float speed
        this.player.y += this.player.vy;
        this.player.facing = 'right';

        if (this.cutsceneTimer % 24 === 0) {
          window.UI.launchFirework(this.player.x + (Math.random() * 20 - 10), this.player.y + 25);
        }

        if (this.cutsceneTimer === 100) {
          this.world.cutscenePhase = 'space';
        }

        if (this.cutsceneTimer >= 180) {
          this.cutscenePhase = 'SPACE_CONVERSATION';
          this.cutsceneTimer = 0;
          this.dialogueStep = 0;
          this.dialogueTimer = 0;
          window.sound.playBell();
        }
        return;
      }

      // 2. Space Encounter Dialogue
      if (this.cutscenePhase === 'SPACE_CONVERSATION') {
        this.dialogueTimer++;

        // Smooth leisurely glide
        this.cinematicAlien.x += (this.cinematicAlien.targetX - this.cinematicAlien.x) * 0.04;

        this.cinematicPlayer.floatOffset = Math.sin(this.cutsceneTimer * 0.04) * 6;
        this.cinematicAlien.floatOffset = Math.cos(this.cutsceneTimer * 0.04) * 6;

        const playerName = (window.Telemetry && window.Telemetry.currentUser) ? window.Telemetry.currentUser.name : 'Aarav';
        if (this.dialogueStep === 0) {
          this.dialogueSpeaker = '👽 CAPTAIN ZYLAR';
          this.dialogueFullText = `Greetings, Earth traveler! I am Captain Zylar of the Galactic Fleet. Our hyperdrive mineral coils are scrambled and our vessel is disabled!`;
        } else if (this.dialogueStep === 1) {
          this.dialogueSpeaker = `🧑 ${playerName.toUpperCase()} (PLAYER)`;
          this.dialogueFullText = `Whoa... I'm floating in outer space! How can I help you calibrate the spaceship?`;
        } else if (this.dialogueStep === 2) {
          this.dialogueSpeaker = '👽 CAPTAIN ZYLAR';
          this.dialogueFullText = `Hold tight! I am engaging the Mothership tractor beam to bring you aboard right now!`;
        }

        // Slower, comfortable typewriter progression
        const charLen = Math.min(this.dialogueFullText.length, Math.floor(this.dialogueTimer * 0.65));
        this.dialogueText = this.dialogueFullText.substring(0, charLen);

        if (this.dialogueTimer >= 380) {
          this.advanceCinematicDialogue();
        }
        return;
      }

      // 3. Tractor Beam Drag
      if (this.cutscenePhase === 'TRACTOR_DRAG') {
        this.cinematicPlayer.x += (800 - this.cinematicPlayer.x) * 0.025;
        this.cinematicPlayer.y += (260 - this.cinematicPlayer.y) * 0.025;
        this.cinematicAlien.x += (830 - this.cinematicAlien.x) * 0.022;
        this.cinematicAlien.y += (250 - this.cinematicAlien.y) * 0.022;

        if (this.cutsceneTimer % 14 === 0) {
          window.UI.launchFirework(this.cinematicPlayer.x, this.cinematicPlayer.y);
        }

        if (this.cutsceneTimer >= 180) {
          this.isCutscene = false;
          this.world.cutscenePhase = 'idle';
          this.world.switchBiome('spaceship');
          this.player.x = 180;
          this.player.y = 475;
          this.player.vx = 0;
          this.player.vy = 0;
          this.player.facing = 'right';
          this.teleportCooldown = 180;
          window.sound.playFanfare();
          window.UI.showToast("🛸 Welcome to the Alien Mothership! Controls enabled.");
        }
        return;
      }

      // 4. Drop Pod Plunge into Ocean (Slow Atmospheric Re-entry)
      if (this.cutscenePhase === 'DROP_POD_PLUNGE') {
        this.cinematicPod.vy += 0.05;
        this.cinematicPod.y += this.cinematicPod.vy;

        if (this.cutsceneTimer % 12 === 0) {
          window.UI.launchFirework(this.cinematicPod.x + (Math.random() * 20 - 10), this.cinematicPod.y + 40);
        }

        if (this.cutsceneTimer >= 180 || this.cinematicPod.y >= 540) {
          this.isCutscene = false;
          this.cutscenePhase = 'idle';
          this.world.switchBiome('ocean');
          this.player.x = 240;
          this.player.y = 475;
          this.player.vx = 0;
          this.player.vy = 0;
          this.player.facing = 1;
          this.teleportCooldown = 180;
          if (window.sound && typeof window.sound.playSplash === 'function') {
            window.sound.playSplash();
          } else if (window.sound) {
            window.sound.playFanfare();
          }
          window.UI.showToast("🌊 Welcome to Bikini Bottom! Scuba Suit equipped & buoyancy physics active!");
          window.UI.updateHUD();
        }
        return;
      }

      // 5. Bubble Ascension into Nether Volcano (Thermal Geyser)
      if (this.cutscenePhase === 'BUBBLE_ASCEND') {
        this.cinematicBubble.vy = -1.2;
        this.cinematicBubble.y += this.cinematicBubble.vy;

        if (this.cutsceneTimer % 10 === 0) {
          window.UI.launchFirework(this.cinematicBubble.x + (Math.random() * 24 - 12), this.cinematicBubble.y + 20);
        }

        if (this.cutsceneTimer >= 180 || this.cinematicBubble.y <= -50) {
          this.isCutscene = false;
          this.cutscenePhase = 'idle';
          this.world.switchBiome('nether');
          this.player.x = 240;
          this.player.y = 475;
          this.player.vx = 0;
          this.player.vy = 0;
          this.player.facing = 1;
          this.teleportCooldown = 180;
          window.sound.playFanfare();
          window.UI.showToast("🌋 Welcome to the Nether Volcano! The magma heat is scorching!");
          window.UI.updateHUD();
        }
        return;
      }

      // 6. Expedition Safari Jeep Drive (Jungle -> Carnival)
      if (this.cutscenePhase === 'JEEP_DRIVE') {
        this.cinematicJeep.x += this.cinematicJeep.vx;

        if (this.cutsceneTimer % 8 === 0) {
          window.UI.launchFirework(this.cinematicJeep.x + (Math.random() * 20 - 10), this.cinematicJeep.y);
        }

        if (this.cutsceneTimer >= 150 || this.cinematicJeep.x >= 2100) {
          this.isCutscene = false;
          this.cutscenePhase = 'idle';
          this.teleportToBiome('carnival', 180, 475);
          window.sound.playFanfare();
          window.UI.showToast("🚙 Arrived back at the Stardew Carnival with all 5 Ancient Tokens!");
          window.UI.updateHUD();

          // Grand Finale: Tablet overload and developer credits roll upon returning to Carnival!
          setTimeout(() => {
            if (window.MiniGames) window.MiniGames.triggerGrandFinale();
          }, 1000);
        }
        return;
      }
    }

    // Normal Gameplay Updates
    this.world.update();
    if (this.world.currentBiome === 'carnival') {
      this.ferrisWheel.update();
    }
    this.player.update(this.keys, this.world.platforms, this.world.currentBiome === 'carnival' ? this.ferrisWheel : null);
    window.UI.updateFireworks();

    // Auto-Trigger Space Vortex if walking past Pillsbury Town sign with Token 1
    if (this.world.currentBiome === 'carnival' && this.player.x >= 2680 && this.teleportCooldown <= 0) {
      if (window.Telemetry && window.Telemetry.hasToken('eye_of_horus')) {
        this.startSpaceLaunchCutscene();
      }
    }

    // Camera Lerp
    this.targetCameraX = this.player.x - this.viewWidth / 2;
    this.targetCameraX = Math.max(0, Math.min(this.world.width - this.viewWidth, this.targetCameraX));
    this.cameraX += (this.targetCameraX - this.cameraX) * 0.1;

    // Update Stardew Clock / Biome Indicator
    const timeInfo = this.world.getInGameTime();
    const clockEl = document.getElementById('stardewClockDisplay');
    if (clockEl) {
      if (this.world.currentBiome === 'spaceship') {
        clockEl.innerHTML = `<span>🚀 MOTHERSHIP DECK</span> <span>🌌 ZERO-G</span>`;
      } else if (this.world.currentBiome === 'ocean') {
        clockEl.innerHTML = `<span>🌊 BIKINI BOTTOM</span> <span>🤿 40 FATHOMS</span>`;
      } else if (this.world.currentBiome === 'nether') {
        clockEl.innerHTML = `<span>🌋 NETHER VOLCANO</span> <span>🔥 SCORCHING</span>`;
      } else if (this.world.currentBiome === 'jungle') {
        clockEl.innerHTML = `<span>🌴 JUNGLE CANOPY</span> <span>🐒 TROPICAL</span>`;
      } else {
        const icon = timeInfo.isNight ? '🌙' : (timeInfo.isSunset ? '🌇' : '☀️');
        clockEl.innerHTML = `<span>📅 Fall, Mon. 16</span> <span>${icon} ${timeInfo.timeString}</span>`;
      }
    }

    // Update Tablet HUD counter
    const tabletBtnText = document.getElementById('hudTabletCount');
    if (tabletBtnText && window.Telemetry) {
      tabletBtnText.textContent = `${window.Telemetry.getTokenCount()}/5`;
    }

    // Nearby Interaction Prompt
    const nearbyStall = this.world.getNearbyStall(this.player.x, this.player.y);
    if (nearbyStall) {
      const screenX = (nearbyStall.promptX - this.cameraX) * (this.canvas.clientWidth / this.viewWidth);
      const screenY = (nearbyStall.promptY - 35) * (this.canvas.clientHeight / this.viewHeight);
      window.UI.showPrompt(`<b>[E]</b> ${nearbyStall.title}`, screenX, screenY);
    } else {
      window.UI.hidePrompt();
    }
  }

  render() {
    this.ctx.clearRect(0, 0, this.viewWidth, this.viewHeight);

    // --- RENDER IN-GAME CINEMATIC CUTSCENE ---
    if (this.isCutscene && this.cutscenePhase !== 'FLOAT_UP') {
      if (this.cutscenePhase === 'JEEP_DRIVE') {
        // Jungle Safari Drive Cutscene
        this.world.drawBackground(this.ctx, this.cutsceneTimer * 8, this.viewWidth, this.viewHeight);
        Sprites.drawJungleTree(this.ctx, 160 - (this.cutsceneTimer * 8) % 960, 475, this.cutsceneTimer);
        Sprites.drawJungleTree(this.ctx, 480 - (this.cutsceneTimer * 8) % 960, 475, this.cutsceneTimer + 10);
        Sprites.drawJungleTree(this.ctx, 800 - (this.cutsceneTimer * 8) % 960, 475, this.cutsceneTimer + 20);

        // Zooming Jeep with Player Inside
        const jeepX = 480;
        Sprites.drawExpeditionJeep(this.ctx, jeepX, 475, this.cutsceneTimer, false);
        Sprites.drawPlayer(this.ctx, jeepX - 2, 435, {
          hat: this.player.hat,
          holdingSparkler: false,
          sparklerBurnTimer: 0,
          isGrounded: true,
          isRiding: false,
          facing: 1,
          vx: 2,
          vy: 0,
          animTimer: this.cutsceneTimer,
          biome: 'jungle'
        });

        window.UI.drawFireworks(this.ctx);
        return;
      }
      if (this.cutscenePhase === 'BUBBLE_ASCEND') {
        // Draw Nether/Ocean Ascent background
        this.world.drawBackground(this.ctx, 0, this.viewWidth, this.viewHeight);

        // Giant Ascension Bubble
        this.ctx.save();
        const pulse = (Math.sin(this.cutsceneTimer * 0.1) + 1) / 2;
        const bubbleGrad = this.ctx.createRadialGradient(this.cinematicBubble.x, this.cinematicBubble.y, 5, this.cinematicBubble.x, this.cinematicBubble.y, 42);
        bubbleGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        bubbleGrad.addColorStop(0.4, 'rgba(111, 227, 200, 0.7)');
        bubbleGrad.addColorStop(0.8, 'rgba(255, 119, 0, 0.5)');
        bubbleGrad.addColorStop(1, 'rgba(111, 227, 200, 0.15)');

        this.ctx.fillStyle = bubbleGrad;
        this.ctx.beginPath();
        this.ctx.arc(this.cinematicBubble.x, this.cinematicBubble.y, 40 + pulse * 4, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.strokeStyle = '#6fe3c8';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();

        // Player inside bubble
        Sprites.drawPlayer(this.ctx, this.cinematicBubble.x, this.cinematicBubble.y + 15, {
          hat: this.player.hat,
          holdingSparkler: false,
          sparklerBurnTimer: 0,
          isGrounded: false,
          isRiding: false,
          facing: 1,
          vx: 0,
          vy: -1,
          animTimer: this.cutsceneTimer,
          biome: 'nether'
        });

        this.ctx.restore();
        window.UI.drawFireworks(this.ctx);
        return;
      }

      if (this.cutscenePhase === 'DROP_POD_PLUNGE') {
        // Drop Pod Plunging through atmosphere into water
        const skyGrad = this.ctx.createLinearGradient(0, 0, 0, this.viewHeight);
        skyGrad.addColorStop(0, '#0a031a');
        skyGrad.addColorStop(0.4, '#0284c7');
        skyGrad.addColorStop(1, '#06b6d4');
        this.ctx.fillStyle = skyGrad;
        this.ctx.fillRect(0, 0, this.viewWidth, this.viewHeight);

        // Falling Drop Pod Sprite with Fiery Jet Re-entry
        Sprites.drawDropPodCapsule(this.ctx, this.cinematicPod.x, this.cinematicPod.y, this.cutsceneTimer, false);

        this.ctx.fillStyle = '#f59e0b';
        this.ctx.beginPath();
        this.ctx.arc(this.cinematicPod.x, this.cinematicPod.y - 100, 16, 0, Math.PI * 2);
        this.ctx.fill();

        window.UI.drawFireworks(this.ctx);
        return;
      }

      // Space Encounter & Tractor Drag
      this.world.drawBackground(this.ctx, 0, this.viewWidth, this.viewHeight);

      // Mothership Hull
      this.ctx.save();
      const hullGrad = this.ctx.createLinearGradient(650, 0, 960, 540);
      hullGrad.addColorStop(0, '#f8fafc');
      hullGrad.addColorStop(0.5, '#cbd5e1');
      hullGrad.addColorStop(1, '#64748b');
      this.ctx.fillStyle = hullGrad;

      this.ctx.beginPath();
      this.ctx.ellipse(880, 260, 240, 180, 0, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.strokeStyle = '#00f0ff';
      this.ctx.lineWidth = 4;
      this.ctx.stroke();

      this.ctx.fillStyle = '#0f172a';
      this.ctx.beginPath();
      this.ctx.ellipse(780, 260, 45, 65, 0, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.strokeStyle = '#00f0ff';
      this.ctx.lineWidth = 3;
      this.ctx.stroke();

      const airPulse = (Math.sin(this.cutsceneTimer * 0.15) + 1) / 2;
      this.ctx.fillStyle = `rgba(0, 240, 255, ${0.4 + airPulse * 0.4})`;
      this.ctx.beginPath();
      this.ctx.ellipse(780, 260, 38, 56, 0, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();

      // Tractor Beam Stream
      if (this.cutscenePhase === 'TRACTOR_DRAG') {
        this.ctx.save();
        const beamGrad = this.ctx.createRadialGradient(780, 260, 10, this.cinematicPlayer.x, this.cinematicPlayer.y, 280);
        beamGrad.addColorStop(0, 'rgba(0, 240, 255, 0.85)');
        beamGrad.addColorStop(0.5, 'rgba(255, 0, 234, 0.45)');
        beamGrad.addColorStop(1, 'rgba(0, 240, 255, 0.05)');
        this.ctx.fillStyle = beamGrad;

        this.ctx.beginPath();
        this.ctx.moveTo(780, 210);
        this.ctx.lineTo(this.cinematicPlayer.x - 30, this.cinematicPlayer.y - 45);
        this.ctx.lineTo(this.cinematicPlayer.x - 30, this.cinematicPlayer.y + 45);
        this.ctx.lineTo(780, 310);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.restore();
      }

      // Player Sprite
      this.ctx.save();
      this.ctx.translate(Math.round(this.cinematicPlayer.x), Math.round(this.cinematicPlayer.y + this.cinematicPlayer.floatOffset));
      if (this.cutscenePhase === 'TRACTOR_DRAG') {
        this.ctx.rotate(this.cutsceneTimer * 0.08);
      }
      Sprites.drawPlayer(this.ctx, 0, 0, {
        hat: this.player.hat,
        holdingSparkler: this.player.holdingSparkler,
        sparklerBurnTimer: 0,
        isGrounded: false,
        isRiding: false,
        facing: 1,
        vx: 0,
        vy: -0.5,
        animTimer: this.cutsceneTimer
      });
      this.ctx.restore();

      // Alien Captain Sprite
      Sprites.drawAlienCaptain(this.ctx, this.cinematicAlien.x, this.cinematicAlien.y + this.cinematicAlien.floatOffset, this.cutsceneTimer);

      // RPG Dialogue Card
      if (this.cutscenePhase === 'SPACE_CONVERSATION') {
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        this.ctx.strokeStyle = '#00f0ff';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.roundRect(60, 380, 840, 130, 10);
        this.ctx.fill();
        this.ctx.stroke();

        const isAlien = this.dialogueSpeaker.includes('CAPTAIN');
        this.ctx.fillStyle = isAlien ? '#0284c7' : '#d97706';
        this.ctx.beginPath();
        this.ctx.roundRect(85, 365, isAlien ? 220 : 250, 26, 6);
        this.ctx.fill();
        this.ctx.strokeStyle = isAlien ? '#00f0ff' : '#fef08a';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 10px "Press Start 2P", monospace';
        this.ctx.fillText(this.dialogueSpeaker, 95, 382);

        // Multi-Line Word Wrapping (Never Goes Out Of Bounds!)
        this.ctx.fillStyle = isAlien ? '#e0f2fe' : '#fef08a';
        this.ctx.font = '24px "VT323", monospace';
        
        const words = this.dialogueText.split(' ');
        let currentLine = '';
        let lineY = 412;
        const maxTextWidth = 720;
        const lineHeight = 26;

        for (let n = 0; n < words.length; n++) {
          const testLine = currentLine + words[n] + ' ';
          const metrics = this.ctx.measureText(testLine);
          if (metrics.width > maxTextWidth && n > 0) {
            this.ctx.fillText(currentLine, 85, lineY);
            currentLine = words[n] + ' ';
            lineY += lineHeight;
          } else {
            currentLine = testLine;
          }
        }
        this.ctx.fillText(currentLine, 85, lineY);

        const blink = (Math.floor(this.cutsceneTimer / 20) % 2 === 0);
        if (blink) {
          this.ctx.fillStyle = '#00f0ff';
          this.ctx.font = 'bold 8px "Press Start 2P", monospace';
          this.ctx.textAlign = 'right';
          this.ctx.fillText('▼ Click / [E] / [Space] to Continue', 875, 495);
        }
        this.ctx.restore();
      }

      window.UI.drawFireworks(this.ctx);
      return;
    }

    // --- NORMAL GAMEPLAY RENDERING ---
    this.world.drawBackground(this.ctx, this.cameraX, this.viewWidth, this.viewHeight);

    this.ctx.save();
    this.ctx.translate(-Math.round(this.cameraX), 0);

    this.world.drawWorld(this.ctx);
    if (this.world.currentBiome === 'carnival') {
      this.ferrisWheel.draw(this.ctx, this.world.animTimer);
    }
    this.player.draw(this.ctx);
    window.UI.drawFireworks(this.ctx);

    this.ctx.restore();
  }

  loop() {
    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  }

  start() {
    window.UI.init();
    window.UI.updateHUD();
    this.loop();
  }
}

window.addEventListener('load', () => {
  window.game = new Game();
  window.game.start();
});
