// Carnival, Alien Mothership & SpongeBob Ocean Biomes with Pixel Art Environments

class CarnivalWorld {
  constructor(width = 3800, height = 540) {
    this.width = width;
    this.height = height;
    this.groundY = 475;

    this.currentBiome = 'carnival'; // 'carnival', 'spaceship', 'ocean'
    this.cutsceneActive = false;
    this.cutsceneTimer = 0;
    this.cutscenePhase = 'idle';

    // Platform collection
    this.platforms = [];
    this.stalls = [];

    // Ambient elements & particles
    this.stars = [];
    this.clouds = [];
    this.confetti = [];
    this.vortexParticles = [];
    this.spaceStars = [];
    this.oceanBubbles = [];
    this.oceanJellyfish = [];
    this.chimneySmoke = [];
    this.coasterCar = { x: -100, speed: 4.5 };
    this.animTimer = 0;

    // Day/Night Cycle (600s = 24 in-game hours, starts at 11:00 AM bright sunny day)
    this.cycleDurationFrames = 600 * 60;
    this.dayOffsetFrames = (11 / 24) * this.cycleDurationFrames;

    this.initWorld();
  }

  initWorld() {
    this.platforms = [];
    this.stalls = [];

    if (this.currentBiome === 'carnival') {
      this.width = 3800;
      this.platforms.push({ x: 0, y: this.groundY, w: this.width, h: 65, type: 'solid' });

      // Elevated Boardwalk Balconies
      this.platforms.push({ x: 140, y: 390, w: 160, h: 14, type: 'semisolid' });
      this.platforms.push({ x: 580, y: 380, w: 180, h: 14, type: 'semisolid' });
      this.platforms.push({ x: 960, y: 370, w: 160, h: 14, type: 'semisolid' });
      this.platforms.push({ x: 1380, y: 440, w: 160, h: 14, type: 'semisolid' });
      this.platforms.push({ x: 1810, y: 380, w: 160, h: 14, type: 'semisolid' });
      this.platforms.push({ x: 2210, y: 380, w: 160, h: 14, type: 'semisolid' });

      this.stalls = [
        {
          id: 'archaeologist_quest',
          title: 'Elder Khonsu (Ancient Tablet)',
          x: 120,
          y: this.groundY,
          promptX: 120,
          promptY: this.groundY - 15,
          type: 'quest',
          desc: 'Receive the Golden Egyptian Tablet! Fill all 6 tokens.'
        },
        {
          id: 'prize_shop',
          title: 'Prize Booth',
          x: 240,
          y: this.groundY,
          promptX: 240,
          promptY: this.groundY - 15,
          type: 'shop',
          desc: 'Trade Star Tokens for Hats, Plushies & Sparklers!'
        },
        {
          id: 'balloon_darts',
          title: 'Balloon Darts (Game 1)',
          x: 640,
          y: this.groundY,
          promptX: 640,
          promptY: this.groundY - 15,
          type: 'game',
          desc: 'Test reaction time & motor coordination! [Table 1]'
        },
        {
          id: 'switch_game',
          title: 'Shape & Color Switch (Game 2)',
          x: 1040,
          y: this.groundY,
          promptX: 1040,
          promptY: this.groundY - 15,
          type: 'game',
          desc: 'Test cognitive flexibility & task switching! [Table 2]'
        },
        {
          id: 'ferris_wheel_ride',
          title: 'Ride Ferris Wheel',
          x: 1460,
          y: this.groundY,
          promptX: 1460,
          promptY: this.groundY - 15,
          type: 'ride',
          desc: 'Take a scenic ride on the grand Ferris Wheel!'
        },
        {
          id: 'simon_game',
          title: 'Simon Says Manor (Game 4)',
          x: 1880,
          y: this.groundY,
          promptX: 1880,
          promptY: this.groundY - 15,
          type: 'game',
          desc: 'Mirror Madame Simon! Win Token 1 (Eye of Horus)! [Table 4]'
        },
        {
          id: 'hanoi_game',
          title: 'Tower of Hanoi (Game 3)',
          x: 2280,
          y: this.groundY,
          promptX: 2280,
          promptY: this.groundY - 15,
          type: 'game',
          desc: 'Test executive planning & problem solving! [Table 3]'
        }
      ];
    } else if (this.currentBiome === 'spaceship') {
      // Spaceship Biome (Pixelated Titanium White Mothership Deck)
      this.width = 1800;
      this.platforms.push({ x: 0, y: this.groundY, w: this.width, h: 65, type: 'solid' });

      // Holographic Gangways
      this.platforms.push({ x: 260, y: 390, w: 240, h: 14, type: 'semisolid' });
      this.platforms.push({ x: 740, y: 390, w: 240, h: 14, type: 'semisolid' });
      this.platforms.push({ x: 1220, y: 390, w: 240, h: 14, type: 'semisolid' });

      this.stalls = [
        {
          id: 'alien_captain_npc',
          title: 'Captain Zylar (Mothership Commander)',
          x: 550,
          y: this.groundY,
          promptX: 550,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'Speak with Captain Zylar about the hyperdrive minerals.'
        },
        {
          id: 'alien_organizer',
          title: 'Alien Artifact Sorter (Game 5)',
          x: 600,
          y: this.groundY,
          promptX: 600,
          promptY: this.groundY - 15,
          type: 'game',
          desc: 'Calibrate the hyperdrive minerals! Win Token 2 (Solar Ankh)! [Table 5]'
        },
        {
          id: 'alien_engineer_npc',
          title: 'Engineer Gleep (Warp Diagnostics)',
          x: 960,
          y: this.groundY,
          promptX: 960,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'Speak with Chief Plasma Engineer Gleep.'
        },
        {
          id: 'alien_scientist_npc',
          title: 'Scientist Xylar (Neural Telemetry)',
          x: 1320,
          y: this.groundY,
          promptX: 1320,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'Inspect alien neuro-cognitive telemetry.'
        },
        {
          id: 'space_capsule_launch',
          title: 'Launch Escape Drop Pod (Ocean Floor)',
          x: 1550,
          y: this.groundY,
          promptX: 1550,
          promptY: this.groundY - 15,
          type: 'escape',
          desc: 'Board the escape pod to plunge down to the Bikini Bottom Ocean!'
        },
        {
          id: 'earth_teleport',
          title: 'Beam Down to Earth (Carnival)',
          x: 1720,
          y: this.groundY,
          promptX: 1720,
          promptY: this.groundY - 15,
          type: 'teleport',
          desc: 'Teleport back down to the Stardew Fairground.'
        }
      ];
    } else if (this.currentBiome === 'ocean') {
      // SpongeBob Bikini Bottom Ocean Biome
      this.width = 2400;
      this.platforms.push({ x: 0, y: this.groundY, w: this.width, h: 65, type: 'solid' });

      // Coral Reef Elevated Platforms
      this.platforms.push({ x: 260, y: 390, w: 160, h: 14, type: 'semisolid' });
      this.platforms.push({ x: 640, y: 380, w: 180, h: 14, type: 'semisolid' });
      this.platforms.push({ x: 1000, y: 390, w: 160, h: 14, type: 'semisolid' });
      this.platforms.push({ x: 1420, y: 360, w: 200, h: 14, type: 'semisolid' });

      this.stalls = [
        {
          id: 'ocean_return_capsule',
          title: 'Ascend in Space Capsule (Return to Mothership)',
          x: 140,
          y: this.groundY,
          promptX: 140,
          promptY: this.groundY - 15,
          type: 'teleport',
          desc: 'Board the capsule thrusters to blast back up into outer space!'
        },
        {
          id: 'spongebob_npc',
          title: 'SpongeBob SquarePants 🧽',
          x: 480,
          y: this.groundY,
          promptX: 480,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'Speak with SpongeBob outside his Pineapple House!'
        },
        {
          id: 'squidward_npc',
          title: 'Squidward Tentacles 🦑',
          x: 840,
          y: this.groundY,
          promptX: 840,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'Listen to Squidward practicing clarinet outside his Tiki House.'
        },
        {
          id: 'monster_game',
          title: 'Monster Hunter: Fish School (Game 6)',
          x: 1040,
          y: this.groundY,
          promptX: 1040,
          promptY: this.groundY - 15,
          type: 'game',
          desc: 'Unmask the disguised monster fish! Win Token 3 (Sacred Scarab)!'
        },
        {
          id: 'patrick_npc',
          title: 'Patrick Star ⭐',
          x: 1360,
          y: this.groundY,
          promptX: 1360,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'Speak with Patrick outside his red rock.'
        },
        {
          id: 'mrkrabs_npc',
          title: 'Mr. Eugene H. Krabs 🦀',
          x: 1830,
          y: this.groundY,
          promptX: 1830,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'Speak with Mr. Krabs outside the Krusty Krab restaurant!'
        },
        {
          id: 'ocean_bubble_ascend',
          title: 'Ascend in Volcanic Bubble Geyser (To Nether Volcano)',
          x: 2150,
          y: this.groundY,
          promptX: 2150,
          promptY: this.groundY - 15,
          type: 'escape',
          desc: 'Ride the giant thermal bubble up to the Nether Volcano Biome!'
        }
      ];
    } else if (this.currentBiome === 'nether') {
      // Minecraft Nether Volcano Biome
      this.width = 2000;
      this.platforms.push({ x: 0, y: this.groundY, w: this.width, h: 65, type: 'solid' });

      // Basalt & Magma Elevated Platforms
      this.platforms.push({ x: 280, y: 380, w: 180, h: 16, type: 'semisolid' });
      this.platforms.push({ x: 700, y: 370, w: 200, h: 16, type: 'semisolid' });
      this.platforms.push({ x: 1180, y: 380, w: 180, h: 16, type: 'semisolid' });

      this.stalls = [
        {
          id: 'nether_spawn_portal',
          title: 'Nether Arrival Gate 🌌',
          x: 120,
          y: this.groundY,
          promptX: 120,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'The swirling obsidian Nether Portal you emerged from!'
        },
        {
          id: 'piglin_npc',
          title: 'Piglin Trader 🐷',
          x: 520,
          y: this.groundY,
          promptX: 520,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'Trade golden trinkets with the Nether Piglin!'
        },
        {
          id: 'strider_npc',
          title: 'Lava Strider 🦎',
          x: 760,
          y: this.groundY,
          promptX: 760,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'A shivering strider swimming happily in the hot magma lake.'
        },
        {
          id: 'volcano_game',
          title: 'Volcano Magma Pattern Recall (Game 7)',
          x: 1000,
          y: this.groundY,
          promptX: 1000,
          promptY: this.groundY - 15,
          type: 'game',
          desc: 'Memorize the glowing magma grid to stop the volcanic eruption! [Win Token 4]'
        },
        {
          id: 'blaze_npc',
          title: 'Blaze Sentry 🔥',
          x: 1360,
          y: this.groundY,
          promptX: 1360,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'A floating fiery fortress guardian rotating its blaze rods.'
        },
        {
          id: 'nether_jungle_portal',
          title: 'Nether Obsidian Portal (To Jungle Biome)',
          x: 1650,
          y: this.groundY,
          promptX: 1650,
          promptY: this.groundY - 15,
          type: 'teleport',
          desc: 'Step into the swirling purple vortex to travel to the Jungle Biome! [Requires Token 4]'
        }
      ];
    } else if (this.currentBiome === 'jungle') {
      // Minecraft Jungle Biome (16-Bit Pixel Art)
      this.width = 2000;
      this.platforms.push({ x: 0, y: this.groundY, w: this.width, h: 65, type: 'solid' });

      // Jungle Wood & Mossy Elevated Platforms
      this.platforms.push({ x: 300, y: 380, w: 180, h: 16, type: 'semisolid' });
      this.platforms.push({ x: 740, y: 360, w: 200, h: 16, type: 'semisolid' });
      this.platforms.push({ x: 1200, y: 380, w: 180, h: 16, type: 'semisolid' });

      this.stalls = [
        {
          id: 'jungle_spawn_portal',
          title: 'Nether Arrival Gate 🌌',
          x: 120,
          y: this.groundY,
          promptX: 120,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'The swirling obsidian Nether Portal you emerged from!'
        },
        {
          id: 'parrot_npc',
          title: 'Tropical Parrot 🦜',
          x: 420,
          y: this.groundY,
          promptX: 420,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'A colorful pixel parrot whistling tropical jungle melodies!'
        },
        {
          id: 'ocelot_npc',
          title: 'Jungle Ocelot 🐆',
          x: 720,
          y: this.groundY,
          promptX: 720,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'A stealthy jungle cat prowling quietly between the bamboo stalks.'
        },
        {
          id: 'canopy_game',
          title: 'Pixel Canopy Jump (Game 8)',
          x: 1000,
          y: this.groundY,
          promptX: 1000,
          promptY: this.groundY - 15,
          type: 'game',
          desc: 'Leap across swaying vines with precision timing! [Win Token 5 & Unseal Jeep]'
        },
        {
          id: 'panda_npc',
          title: 'Playful Panda 🐼',
          x: 1380,
          y: this.groundY,
          promptX: 1380,
          promptY: this.groundY - 15,
          type: 'dialogue',
          desc: 'A chunky pixel panda peacefully munching on fresh bamboo stalks.'
        },
        {
          id: 'jungle_jeep',
          title: 'Expedition Safari Jeep (Return to Carnival)',
          x: 1650,
          y: this.groundY,
          promptX: 1650,
          promptY: this.groundY - 15,
          type: 'escape',
          desc: 'Board the rugged expedition jeep to drive back to the Stardew Carnival!'
        }
      ];
    }

    // 3. Ambient Elements
    this.initAmbient();
  }

  initAmbient() {
    this.stars = [];
    for (let i = 0; i < 90; i++) {
      this.stars.push({
        x: Math.random() * 960,
        y: Math.random() * 260,
        size: Math.random() < 0.3 ? 2 : 1,
        twinkleSpeed: 0.03 + Math.random() * 0.05,
        offset: Math.random() * Math.PI * 2
      });
    }

    this.spaceStars = [];
    for (let i = 0; i < 140; i++) {
      this.spaceStars.push({
        x: Math.random() * 960,
        y: Math.random() * 540,
        size: Math.random() < 0.2 ? 3 : (Math.random() < 0.5 ? 2 : 1),
        color: ['#00f0ff', '#ffd700', '#ff00ea', '#ffffff', '#a855f7'][Math.floor(Math.random() * 5)],
        speed: 0.2 + Math.random() * 0.4
      });
    }

    this.oceanBubbles = [];
    for (let i = 0; i < 45; i++) {
      this.oceanBubbles.push({
        x: Math.random() * 960,
        y: Math.random() * 540,
        vy: -0.6 - Math.random() * 0.8,
        vx: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 3.5 + 1.5,
        alpha: Math.random() * 0.5 + 0.3
      });
    }

    this.oceanJellyfish = [];
    for (let i = 0; i < 8; i++) {
      this.oceanJellyfish.push({
        x: 100 + i * 260 + Math.random() * 80,
        y: 120 + Math.random() * 200,
        speed: 0.2 + Math.random() * 0.3
      });
    }

    this.clouds = [];
    for (let i = 0; i < 6; i++) {
      this.clouds.push({
        x: Math.random() * 960,
        y: 40 + Math.random() * 120,
        speed: 0.15 + Math.random() * 0.25,
        scale: 0.8 + Math.random() * 0.5
      });
    }

    this.confetti = [];
    for (let i = 0; i < 35; i++) {
      this.confetti.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: 0.4 + Math.random() * 0.6,
        size: Math.random() < 0.5 ? 3 : 2,
        color: ['#ef4444', '#22c55e', '#3b82f6', '#f59e0b', '#ec4899', '#fbbf24'][Math.floor(Math.random() * 6)],
        rot: Math.random() * Math.PI * 2
      });
    }

    this.vortexParticles = [];
    for (let i = 0; i < 50; i++) {
      this.vortexParticles.push({
        x: 2660 + Math.random() * 200,
        y: this.groundY - Math.random() * 300,
        vy: -0.8 - Math.random() * 1.5,
        vx: (Math.random() - 0.5) * 0.8,
        size: Math.random() * 3 + 1,
        color: ['#00f0ff', '#ffd700', '#a855f7', '#38bdf8'][Math.floor(Math.random() * 4)],
        alpha: Math.random()
      });
    }
  }

  getInGameTime() {
    const totalFrames = (this.animTimer + this.dayOffsetFrames) % this.cycleDurationFrames;
    const progress = totalFrames / this.cycleDurationFrames;
    const totalMinutes = Math.floor(progress * 1440);
    const hour24 = Math.floor(totalMinutes / 60);
    const minute = Math.floor(totalMinutes % 60);

    const period = hour24 >= 12 ? 'PM' : 'AM';
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    const minuteStr = minute < 10 ? '0' + minute : minute;

    return {
      hour24,
      minute,
      timeString: `${hour12}:${minuteStr} ${period}`,
      isNight: (hour24 < 6 || hour24 >= 20),
      isSunset: (hour24 >= 17 && hour24 < 20),
      isDay: (hour24 >= 8 && hour24 < 17),
      isDawn: (hour24 >= 6 && hour24 < 8)
    };
  }

  update() {
    this.animTimer++;

    // Update Clouds
    for (const cl of this.clouds) {
      cl.x += cl.speed;
      if (cl.x > 960 + 100) cl.x = -100;
    }

    // Update Space Stars
    for (const ss of this.spaceStars) {
      ss.x -= ss.speed;
      if (ss.x < -10) ss.x = 970;
    }

    // Update Ocean Bubbles
    for (const ob of this.oceanBubbles) {
      ob.y += ob.vy;
      ob.x += ob.vx + Math.sin(this.animTimer * 0.05 + ob.size) * 0.3;
      if (ob.y < 0) {
        ob.y = 540;
        ob.x = Math.random() * 960;
      }
    }

    // Update Roller Coaster
    this.coasterCar.x += this.coasterCar.speed;
    if (this.coasterCar.x > this.width + 200) {
      this.coasterCar.x = -200;
    }

    // Chimney Smoke
    if (this.animTimer % 14 === 0 && this.currentBiome === 'carnival') {
      this.chimneySmoke.push({
        x: 80 + 220 - 45,
        y: this.groundY - 150 - 25,
        vx: (Math.random() - 0.2) * 0.5,
        vy: -0.6 - Math.random() * 0.4,
        size: 4,
        life: 40,
        maxLife: 40
      });
    }
    for (let i = this.chimneySmoke.length - 1; i >= 0; i--) {
      const s = this.chimneySmoke[i];
      s.x += s.vx;
      s.y += s.vy;
      s.size += 0.08;
      s.life--;
      if (s.life <= 0) this.chimneySmoke.splice(i, 1);
    }

    // Confetti
    for (const c of this.confetti) {
      c.y += c.vy;
      c.x += c.vx + Math.sin(this.animTimer * 0.04 + c.rot) * 0.4;
      if (c.y > this.groundY + 20) {
        c.y = -10;
        c.x = Math.random() * this.width;
      }
    }

    // Anti-Gravity Vortex Particles
    for (const vp of this.vortexParticles) {
      vp.y += vp.vy;
      vp.x += vp.vx;
      if (vp.y < 50) {
        vp.y = this.groundY - 5;
        vp.x = 2660 + Math.random() * 200;
      }
    }
  }

  getNearbyStall(playerX, playerY) {
    for (const s of this.stalls) {
      const dx = Math.abs(playerX - s.promptX);
      const dy = Math.abs(playerY - s.promptY);
      if (dx < 75 && dy < 90) {
        return s;
      }
    }
    return null;
  }

  switchBiome(biomeName) {
    this.currentBiome = biomeName;
    this.initWorld();
  }

  // --- BACKGROUND SKY & ENVIRONMENT RENDERING ---
  drawBackground(ctx, cameraX, viewWidth = 960, viewHeight = 540) {
    if (this.currentBiome === 'ocean') {
      // 1. Tropical Turquoise Underwater Lagoon Gradient
      const oceanGrad = ctx.createLinearGradient(0, 0, 0, viewHeight);
      oceanGrad.addColorStop(0, '#06b6d4'); // Bright surface water
      oceanGrad.addColorStop(0.4, '#0891b2');
      oceanGrad.addColorStop(0.8, '#0e7490');
      oceanGrad.addColorStop(1, '#155e75'); // Deep sea floor
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, 0, viewWidth, viewHeight);

      // Sunbeam Caustic Light Shafts
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const rayX = (150 + i * 180 + Math.sin(this.animTimer * 0.02 + i) * 30 - cameraX * 0.1) % (viewWidth + 100);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
        ctx.beginPath();
        ctx.moveTo(rayX, 0);
        ctx.lineTo(rayX + 60, 0);
        ctx.lineTo(rayX + 140, viewHeight);
        ctx.lineTo(rayX + 30, viewHeight);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // SpongeBob Hawaiian Sky Flower Clouds (Pixel Art)
      this.drawTikiFlower(ctx, 160 - cameraX * 0.05, 70, '#f472b6', '#a855f7');
      this.drawTikiFlower(ctx, 520 - cameraX * 0.05, 55, '#38bdf8', '#0284c7');
      this.drawTikiFlower(ctx, 840 - cameraX * 0.05, 80, '#4ade80', '#16a34a');

      // Ambient Rising Sea Bubbles
      for (const ob of this.oceanBubbles) {
        ctx.fillStyle = `rgba(224, 242, 254, ${ob.alpha})`;
        ctx.beginPath();
        ctx.arc(Math.round(ob.x), Math.round(ob.y), ob.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Distant Coral Hills Silhouettes
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.moveTo(0, this.groundY);
      for (let x = 0; x <= viewWidth + 40; x += 40) {
        const worldX = x + cameraX * 0.12;
        const my = 330 + Math.sin(worldX * 0.01) * 30 + Math.cos(worldX * 0.02) * 15;
        ctx.lineTo(x, my);
      }
      ctx.lineTo(viewWidth, this.groundY);
      ctx.closePath();
      ctx.fill();
      return;
    }

    if (this.currentBiome === 'spaceship' || this.cutscenePhase === 'space') {
      // Cosmic Space Sky Viewport
      const spaceGrad = ctx.createLinearGradient(0, 0, 0, viewHeight);
      spaceGrad.addColorStop(0, '#030008');
      spaceGrad.addColorStop(0.4, '#0a031a');
      spaceGrad.addColorStop(0.8, '#14062e');
      spaceGrad.addColorStop(1, '#020008');
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, 0, viewWidth, viewHeight);

      // Swirling Purple & Cyan Nebula Clouds
      ctx.fillStyle = 'rgba(168, 85, 247, 0.14)';
      ctx.beginPath();
      ctx.ellipse(300, 180, 240, 90, 0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(0, 240, 255, 0.12)';
      ctx.beginPath();
      ctx.ellipse(750, 160, 280, 110, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Distant Planet Earth in Viewport
      const earthX = 680 - cameraX * 0.08;
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(earthX, 150, 45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(earthX - 10, 140, 20, 0, Math.PI * 2);
      ctx.arc(earthX + 15, 160, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(earthX, 150, 46, 0, Math.PI * 2);
      ctx.stroke();

      // Space Stars
      for (const ss of this.spaceStars) {
        ctx.fillStyle = ss.color;
        ctx.fillRect(Math.round(ss.x), Math.round(ss.y), ss.size, ss.size);
      }
      return;
    }

    if (this.currentBiome === 'nether') {
      // Nether Fiery Sky & Volcano Mountains
      const netherGrad = ctx.createLinearGradient(0, 0, 0, viewHeight);
      netherGrad.addColorStop(0, '#0d0705');
      netherGrad.addColorStop(0.3, '#261109');
      netherGrad.addColorStop(0.7, '#450a0a');
      netherGrad.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = netherGrad;
      ctx.fillRect(0, 0, viewWidth, viewHeight);

      // Distant Background Volcano Mountains with Magma Glow
      const volcanoPulse = (Math.sin(this.animTimer * 0.1) + 1) / 2;
      for (const vx of [120, 480, 840]) {
        const sx = vx - cameraX * 0.1;
        ctx.fillStyle = '#1e120c';
        ctx.beginPath();
        ctx.moveTo(sx - 160, this.groundY);
        ctx.lineTo(sx - 30, this.groundY - 180);
        ctx.lineTo(sx + 30, this.groundY - 180);
        ctx.lineTo(sx + 160, this.groundY);
        ctx.closePath();
        ctx.fill();

        // Glowing Crater & Lava Cascade
        ctx.fillStyle = `rgba(255, 204, 0, ${0.8 + volcanoPulse * 0.2})`;
        ctx.fillRect(sx - 28, this.groundY - 184, 56, 8);
        ctx.fillStyle = '#ff2a00';
        ctx.fillRect(sx - 6, this.groundY - 180, 12, 60);

        // Rising Smoke Plumes
        for (let s = 0; s < 4; s++) {
          const smokeY = this.groundY - 190 - ((this.animTimer * 2 + s * 30) % 120);
          const smokeX = sx + Math.sin(this.animTimer * 0.05 + s) * 16;
          ctx.fillStyle = `rgba(40, 20, 15, ${0.7 - ((this.groundY - 190 - smokeY) / 120) * 0.6})`;
          ctx.beginPath();
          ctx.arc(smokeX, smokeY, 12 + s * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Nether Basalt Bridges & Fortresses
      ctx.fillStyle = '#110c1c';
      ctx.fillRect(0, 260, viewWidth, 18);
      for (let bx = 60; bx < viewWidth + 200; bx += 180) {
        const pbx = bx - cameraX * 0.2;
        ctx.fillRect(pbx, 260, 24, this.groundY - 260);
      }
      return;
    }

    if (this.currentBiome === 'jungle') {
      // Minecraft Jungle Emerald Sky & Canopy Gradient
      const jungleGrad = ctx.createLinearGradient(0, 0, 0, viewHeight);
      jungleGrad.addColorStop(0, '#031013');
      jungleGrad.addColorStop(0.35, '#071f24');
      jungleGrad.addColorStop(0.7, '#0d3136');
      jungleGrad.addColorStop(1, '#064e3b');
      ctx.fillStyle = jungleGrad;
      ctx.fillRect(0, 0, viewWidth, viewHeight);

      // Vertical Light Shafts (God Rays through Canopy)
      for (let i = 0; i < 4; i++) {
        const rayX = (160 + i * 220 + Math.sin(this.animTimer * 0.03 + i) * 20 - cameraX * 0.1) % (viewWidth + 120);
        ctx.fillStyle = 'rgba(167, 243, 208, 0.08)';
        ctx.beginPath();
        ctx.moveTo(rayX, 0);
        ctx.lineTo(rayX + 80, 0);
        ctx.lineTo(rayX + 160, viewHeight);
        ctx.lineTo(rayX + 40, viewHeight);
        ctx.closePath();
        ctx.fill();
      }

      // Distant Giant Jungle Canopy Mountain Silhouettes
      ctx.fillStyle = '#06191c';
      ctx.beginPath();
      ctx.moveTo(0, this.groundY);
      for (let x = 0; x <= viewWidth + 40; x += 30) {
        const worldX = x + cameraX * 0.15;
        const my = 260 + Math.sin(worldX * 0.012) * 35 + Math.cos(worldX * 0.025) * 15;
        ctx.lineTo(x, my);
      }
      ctx.lineTo(viewWidth, this.groundY);
      ctx.closePath();
      ctx.fill();

      // Top Dark Canopy Leaves Silhouette
      ctx.fillStyle = '#020b0d';
      ctx.fillRect(0, 0, viewWidth, 40);
      for (let lx = 0; lx < viewWidth; lx += 20) {
        const h = 35 + Math.sin(lx * 0.05) * 15;
        ctx.fillRect(lx, 0, 16, h);
      }
      return;
    }

    // Stardew Carnival Earth Sky (Crisp, Vibrant, Bright Sunny Fairground Sky)
    const timeInfo = this.getInGameTime();
    const h = timeInfo.hour24 + timeInfo.minute / 60;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, viewHeight);
    if (timeInfo.isNight) {
      skyGrad.addColorStop(0, '#1e1b4b');
      skyGrad.addColorStop(0.4, '#312e81');
      skyGrad.addColorStop(0.7, '#4338ca');
      skyGrad.addColorStop(1, '#6366f1');
    } else if (timeInfo.isSunset) {
      skyGrad.addColorStop(0, '#1e1b4b');
      skyGrad.addColorStop(0.35, '#6b21a8');
      skyGrad.addColorStop(0.65, '#be185d');
      skyGrad.addColorStop(0.85, '#ea580c');
      skyGrad.addColorStop(1, '#fde047');
    } else {
      // Crisp Bright Sunny Daytime Stardew Sky (Never Pitch Black!)
      skyGrad.addColorStop(0, '#0284c7');
      skyGrad.addColorStop(0.45, '#38bdf8');
      skyGrad.addColorStop(0.8, '#7dd3fc');
      skyGrad.addColorStop(1, '#bae6fd');
    }

    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, viewWidth, viewHeight);

    // Warm Sunny Corona & Golden Sun
    if (!timeInfo.isNight) {
      const sunX = 180;
      const sunY = 90;

      const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 60);
      sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
      sunGlow.addColorStop(0.5, 'rgba(253, 224, 71, 0.4)');
      sunGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 60, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Bright Moon with Starfield
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(380, 70, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#312e81';
      ctx.beginPath();
      ctx.arc(370, 66, 20, 0, Math.PI * 2);
      ctx.fill();

      for (const s of this.stars) {
        const twinkle = Math.sin(this.animTimer * s.twinkleSpeed + s.offset);
        if (twinkle > -0.2) {
          ctx.fillStyle = twinkle > 0.6 ? '#ffffff' : '#fde047';
          ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
        }
      }
    }

    // Drifting Fluffy White Clouds
    ctx.fillStyle = timeInfo.isNight ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.85)';
    for (const cl of this.clouds) {
      ctx.beginPath();
      ctx.arc(cl.x, cl.y, 20 * cl.scale, 0, Math.PI * 2);
      ctx.arc(cl.x + 16 * cl.scale, cl.y - 7 * cl.scale, 25 * cl.scale, 0, Math.PI * 2);
      ctx.arc(cl.x + 36 * cl.scale, cl.y, 18 * cl.scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lush Rolling Green Mountains / Blue Ridge in Background
    ctx.save();
    ctx.fillStyle = timeInfo.isNight ? '#1e1b4b' : '#15803d';
    ctx.beginPath();
    ctx.moveTo(0, this.groundY);
    for (let x = 0; x <= viewWidth + 40; x += 40) {
      const worldX = x + cameraX * 0.15;
      const my = 290 + Math.sin(worldX * 0.008) * 35 + Math.cos(worldX * 0.018) * 20;
      ctx.lineTo(x, my);
    }
    ctx.lineTo(viewWidth, this.groundY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Hawaiian Sky Flower Cloud Helper
  drawTikiFlower(ctx, x, y, colorInner, colorOuter) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    for (let i = 0; i < 5; i++) {
      const angle = (i * Math.PI * 2) / 5;
      const px = Math.cos(angle) * 16;
      const py = Math.sin(angle) * 16;
      ctx.fillStyle = colorOuter;
      ctx.beginPath();
      ctx.arc(px, py, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = colorInner;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- DRAW WORLD OBJECTS ---
  drawWorld(ctx) {
    if (this.currentBiome === 'nether') {
      this.drawNetherBiome(ctx);
      return;
    }

    if (this.currentBiome === 'jungle') {
      this.drawJungleBiome(ctx);
      return;
    }

    if (this.currentBiome === 'ocean') {
      this.drawOceanBiome(ctx);
      return;
    }

    if (this.currentBiome === 'spaceship') {
      this.drawSpaceshipBiome(ctx);
      return;
    }

    // 1. Stardew Pine Trees
    const treePositions = [40, 420, 540, 840, 1260, 1720, 2180, 2500];
    for (const tx of treePositions) {
      Sprites.drawPineTree(ctx, tx, this.groundY, 150);
    }

    // 2. Elder Khonsu NPC
    Sprites.drawArchaeologistNPC(ctx, 120, this.groundY - 2, this.animTimer);

    // 3. Stardew Log Cabin
    Sprites.drawLogCabin(ctx, 80, this.groundY, 220, 150);

    for (const sm of this.chimneySmoke) {
      const alpha = sm.life / sm.maxLife;
      ctx.fillStyle = `rgba(203, 213, 225, ${alpha * 0.7})`;
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, sm.size, 0, Math.PI * 2);
      ctx.fill();
    }

    Sprites.drawScarecrow(ctx, 330, this.groundY, this.animTimer);

    // 4. Stalls & Assessment Booths
    Sprites.drawStall(ctx, 180, this.groundY - 110, 120, 110, 'PRIZES', '#ef4444', '#fbbf24');
    Sprites.drawNPC(ctx, 240, this.groundY - 2, 'shopkeeper', this.animTimer);

    Sprites.drawStall(ctx, 600, this.groundY - 110, 140, 110, 'DARTS', '#3b82f6', '#ffffff');
    Sprites.drawBalloonBoard(ctx, 605, this.groundY - 105, this.animTimer);
    Sprites.drawNPC(ctx, 580, this.groundY - 2, 'barker', this.animTimer);

    Sprites.drawStall(ctx, 980, this.groundY - 110, 140, 110, 'SWITCH', '#a855f7', '#fbbf24');
    Sprites.drawNPC(ctx, 1040, this.groundY - 2, 'fortune', this.animTimer);

    Sprites.drawSimonManorBooth(ctx, 1810, this.groundY - 110, this.animTimer);
    Sprites.drawMadameSimonNPC(ctx, 1880, this.groundY - 2, this.animTimer);

    Sprites.drawStall(ctx, 2210, this.groundY - 110, 140, 110, 'HANOI', '#22c55e', '#fef08a');
    Sprites.drawNPC(ctx, 2280, this.groundY - 2, 'shopkeeper', this.animTimer);

    // Duck Pond
    Sprites.drawDuckPond(ctx, 2520, this.groundY - 36, 120, this.animTimer);
    Sprites.drawPillsburySign(ctx, 2640, this.groundY);

    const hasToken1 = window.Telemetry && window.Telemetry.hasToken('eye_of_horus');
    if (!hasToken1) {
      ctx.save();
      const barrierPulse = (Math.sin(this.animTimer * 0.1) + 1) / 2;
      ctx.fillStyle = `rgba(239, 68, 68, ${0.25 + barrierPulse * 0.35})`;
      ctx.fillRect(2648, this.groundY - 180, 8, 180);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(2648, this.groundY - 180, 8, 180);

      ctx.fillStyle = '#fca5a5';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('🔒 SEALED', 2652, this.groundY - 190);
      ctx.restore();
    } else {
      ctx.save();
      const vortexGrad = ctx.createRadialGradient(2720, this.groundY - 60, 20, 2720, this.groundY - 60, 150);
      vortexGrad.addColorStop(0, 'rgba(0, 240, 255, 0.55)');
      vortexGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.3)');
      vortexGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = vortexGrad;
      ctx.fillRect(2650, this.groundY - 260, 300, 260);

      for (const vp of this.vortexParticles) {
        ctx.fillStyle = vp.color;
        ctx.fillRect(Math.round(vp.x), Math.round(vp.y), vp.size, vp.size);
      }
      ctx.restore();
    }

    // 6. Ground Walkways
    ctx.fillStyle = '#2d6a4f';
    ctx.fillRect(0, this.groundY, this.width, 65);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, this.groundY, this.width, 12);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, this.groundY + 2, this.width, 5);

    // Boardwalk platforms
    for (const plat of this.platforms) {
      if (plat.type === 'semisolid') {
        ctx.fillStyle = '#451a03';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(plat.x + 2, plat.y + 2, plat.w - 4, plat.h - 4);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(plat.x + 2, plat.y + 2, plat.w - 4, 3);

        ctx.fillStyle = '#451a03';
        ctx.fillRect(plat.x + 8, plat.y + plat.h, 6, this.groundY - (plat.y + plat.h));
        ctx.fillRect(plat.x + plat.w - 14, plat.y + plat.h, 6, this.groundY - (plat.y + plat.h));
      }
    }

    // 7. Street Lanterns & Arch
    const lampPositions = [70, 480, 840, 1260, 1720, 2180, 2500];
    for (const lx of lampPositions) {
      Sprites.drawLampPost(ctx, lx, this.groundY, this.animTimer);
    }

    Sprites.drawBunting(ctx, 80, 390, 200, 370, this.animTimer);
    Sprites.drawBunting(ctx, 200, 370, 480, 400, this.animTimer);
    Sprites.drawBunting(ctx, 480, 400, 600, 370, this.animTimer);
    Sprites.drawBunting(ctx, 740, 370, 980, 360, this.animTimer);
    Sprites.drawBunting(ctx, 1120, 360, 1380, 400, this.animTimer);
    Sprites.drawBunting(ctx, 1540, 400, 1810, 370, this.animTimer);
    Sprites.drawBunting(ctx, 1950, 370, 2210, 380, this.animTimer);
    Sprites.drawBunting(ctx, 2350, 380, 2500, 390, this.animTimer);

    this.drawWelcomeArch(ctx, 40, this.groundY);

    for (const c of this.confetti) {
      ctx.fillStyle = c.color;
      ctx.fillRect(Math.round(c.x), Math.round(c.y), c.size, c.size);
    }
  }

  // --- DRAW CLOSED METAL-WHITE SPACESHIP INTERIOR WITH CAPSULES ---
  drawSpaceshipBiome(ctx) {
    // 1. Metal-White Modular Wall Plates with Pixel Art Bevels
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, this.width, this.groundY);

    // Pixelated Seam Lines & Rivet Grid
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    for (let px = 0; px <= this.width; px += 70) {
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, this.groundY);
      ctx.stroke();

      // Pixel Rivet Squares
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px - 3, 100, 6, 6);
      ctx.fillRect(px - 3, 240, 6, 6);
      ctx.fillRect(px - 3, 380, 6, 6);
    }

    // 2. Panoramic Space Observation Windows
    Sprites.drawObservationWindow(ctx, 160, 140, 200, 135, this.animTimer, 0);
    Sprites.drawObservationWindow(ctx, 720, 130, 220, 145, this.animTimer, 0);
    Sprites.drawObservationWindow(ctx, 1160, 140, 200, 135, this.animTimer, 0);

    // 3. Arched Pixel Ceiling Trusses
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, this.width, 55);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 55, this.width, 10);

    const lightGlow = (Math.sin(this.animTimer * 0.08) + 1) / 2;
    ctx.fillStyle = `rgba(0, 240, 255, ${0.7 + lightGlow * 0.3})`;
    ctx.fillRect(0, 62, this.width, 3);

    for (let tx = 0; tx <= this.width; tx += 140) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(tx, 0, 16, 75);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(tx + 2, 0, 12, 70);
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(tx + 4, 72, 8, 4);
    }

    // 4. White Titanium Deck Floor
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, this.groundY, this.width, 65);
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(0, this.groundY, this.width, 4);

    for (let gx = 0; gx <= this.width; gx += 45) {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(gx + 4, this.groundY + 8, 38, 48);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.strokeRect(gx + 4, this.groundY + 8, 38, 48);
    }

    // 5. Gangway Catwalks
    for (const plat of this.platforms) {
      if (plat.type === 'semisolid') {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(plat.x, plat.y, plat.w, 3);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(plat.x, plat.y + plat.h - 2, plat.w, 2);

        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(plat.x + 8, plat.y + plat.h, 8, this.groundY - (plat.y + plat.h));
        ctx.fillRect(plat.x + plat.w - 16, plat.y + plat.h, 8, this.groundY - (plat.y + plat.h));
      }
    }

    // 6. Alien NPCs
    Sprites.drawAlienCaptain(ctx, 550, this.groundY - 2, this.animTimer);
    Sprites.drawAlienEngineer(ctx, 960, this.groundY - 2, this.animTimer);
    Sprites.drawAlienScientist(ctx, 1320, this.groundY - 2, this.animTimer);
    Sprites.drawAlienCrewmate(ctx, 380, 340, this.animTimer);

    // 7. Stations
    this.drawSorterConsole(ctx, 600, this.groundY - 120);
    this.drawWarpCore(ctx, 900, this.groundY - 140);
    this.drawTeleportPad(ctx, 1720, this.groundY);

    // 8. Escape Drop Pod Capsule Bay (Towards end of Space Biome)
    const hasToken2 = window.Telemetry && window.Telemetry.hasToken('cosmic_ankh');
    Sprites.drawDropPodCapsule(ctx, 1550, this.groundY, this.animTimer, !hasToken2);
  }

  // --- DRAW FULL PIXELATED SPONGEBOB OCEAN BIOME ---
  drawOceanBiome(ctx) {
    // 1. Sandy Seabed Ground (Pixel Sand)
    ctx.fillStyle = '#fde68a'; // Golden sand
    ctx.fillRect(0, this.groundY, this.width, 65);
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(0, this.groundY, this.width, 10);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, this.groundY + 2, this.width, 4);

    // Coral Reef Platforms
    for (const plat of this.platforms) {
      if (plat.type === 'semisolid') {
        ctx.fillStyle = '#0f766e';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = '#14b8a6';
        ctx.fillRect(plat.x + 2, plat.y + 2, plat.w - 4, plat.h - 4);
        ctx.fillStyle = '#5eead4';
        ctx.fillRect(plat.x + 2, plat.y + 2, plat.w - 4, 3);

        ctx.fillStyle = '#0d9488';
        ctx.fillRect(plat.x + 8, plat.y + plat.h, 6, this.groundY - (plat.y + plat.h));
        ctx.fillRect(plat.x + plat.w - 14, plat.y + plat.h, 6, this.groundY - (plat.y + plat.h));
      }
    }

    // 2. Ocean Drop Pod (Landed on Ocean Floor)
    Sprites.drawDropPodCapsule(ctx, 140, this.groundY, this.animTimer, false);

    // 3. SpongeBob's Pineapple House & SpongeBob NPC
    Sprites.drawPineappleHouse(ctx, 360, this.groundY, this.animTimer);
    Sprites.drawSpongeBob(ctx, 480, this.groundY - 2, this.animTimer);

    // 4. Squidward's Tiki Moai House & Squidward NPC
    Sprites.drawTikiMoaiHouse(ctx, 740, this.groundY);
    Sprites.drawSquidward(ctx, 840, this.groundY - 2, this.animTimer);

    // 5. Monster Hunter: Fish School Game Booth (Game 6)
    Sprites.drawMonsterHunterBooth(ctx, 1040, this.groundY, this.animTimer);

    // 6. Patrick's Rock & Patrick Star NPC
    Sprites.drawPatrickRock(ctx, 1260, this.groundY);
    Sprites.drawPatrickStar(ctx, 1360, this.groundY - 2, this.animTimer);

    // 7. The Krusty Krab Restaurant & Mr. Krabs NPC
    Sprites.drawKrustyKrab(ctx, 1700, this.groundY);
    Sprites.drawMrKrabs(ctx, 1830, this.groundY - 2, this.animTimer);

    // 8. Floating Jellyfish in the Lagoon
    for (let i = 0; i < 7; i++) {
      const jx = 240 + i * 280;
      const jy = 180 + Math.sin(this.animTimer * 0.06 + i) * 60;
      Sprites.drawJellyfish(ctx, jx, jy, this.animTimer + i * 30);
    }

    // 9. Giant Ascension Bubble Geyser (To Nether Volcano)
    const hasToken3 = window.Telemetry && window.Telemetry.hasToken('sacred_scarab');
    Sprites.drawOceanAscensionBubble(ctx, 2150, this.groundY, this.animTimer, !hasToken3);
  }

  // --- MINECRAFT NETHER VOLCANO BIOME RENDERER ---
  drawNetherBiome(ctx) {
    // 0. Nether Ground Magma & Textured Netherrack Layer
    // Deep Crimson Rock Layer
    ctx.fillStyle = '#3b0a0f';
    ctx.fillRect(0, this.groundY, this.width, 65);
    ctx.fillStyle = '#5c131a';
    ctx.fillRect(0, this.groundY, this.width, 18);
    ctx.fillStyle = '#801c24';
    ctx.fillRect(0, this.groundY, this.width, 10);
    ctx.fillStyle = '#be123c';
    ctx.fillRect(0, this.groundY, this.width, 4);

    // Stepped Nether Wart Sprout Tufts along ground
    for (let gx = 0; gx < this.width; gx += 16) {
      if ((gx % 32) === 0) {
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(gx + 2, this.groundY - 4, 4, 4);
        ctx.fillRect(gx + 6, this.groundY - 6, 4, 6);
        ctx.fillRect(gx + 10, this.groundY - 4, 4, 4);
      }
    }

    // Glowing Liquid Lava Lake Underneath
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, this.groundY + 22, this.width, 43);
    ctx.fillStyle = '#ff2a00';
    ctx.fillRect(0, this.groundY + 24, this.width, 41);
    ctx.fillStyle = '#ff7700';
    ctx.fillRect(0, this.groundY + 24, this.width, 6);
    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(0, this.groundY + 24, this.width, 2);

    // Magma Blocks with animated pulsing cracks
    const magmaPulse = (Math.sin(this.animTimer * 0.12) + 1) / 2;
    for (let mx = 80; mx < this.width; mx += 160) {
      ctx.fillStyle = '#1e120c';
      ctx.fillRect(mx, this.groundY, 32, 14);
      ctx.fillStyle = `rgba(255, 204, 0, ${0.7 + magmaPulse * 0.3})`;
      ctx.fillRect(mx + 6, this.groundY + 3, 20, 4);
      ctx.fillRect(mx + 10, this.groundY + 7, 12, 3);
    }

    // 1. Cascading Vertical Lava Waterfalls (as seen in image)
    Sprites.drawLavaWaterfall(ctx, 380, 0, this.groundY + 24, this.animTimer);
    Sprites.drawLavaWaterfall(ctx, 1220, 0, this.groundY + 24, this.animTimer + 20);

    // 2. Pixelated Ground Fire Flames
    Sprites.drawPixelFire(ctx, 310, this.groundY, this.animTimer);
    Sprites.drawPixelFire(ctx, 640, this.groundY, this.animTimer + 10);
    Sprites.drawPixelFire(ctx, 890, this.groundY, this.animTimer + 15);
    Sprites.drawPixelFire(ctx, 1140, this.groundY, this.animTimer + 20);
    Sprites.drawPixelFire(ctx, 1510, this.groundY, this.animTimer + 30);

    // 3. Elevated Magma Platforms (with stepped basalt supports)
    for (const plat of this.platforms) {
      if (plat.type === 'semisolid') {
        ctx.fillStyle = '#080405';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = '#3b0a0f';
        ctx.fillRect(plat.x + 2, plat.y + 2, plat.w - 4, plat.h - 4);
        ctx.fillStyle = '#801c24';
        ctx.fillRect(plat.x + 2, plat.y + 2, plat.w - 4, 4);
        ctx.fillStyle = '#ff7700';
        ctx.fillRect(plat.x + 2, plat.y + 2, plat.w - 4, 2);

        // Basalt pillar supports
        ctx.fillStyle = '#080405';
        ctx.fillRect(plat.x + 8, plat.y + plat.h, 12, this.groundY - (plat.y + plat.h));
        ctx.fillRect(plat.x + plat.w - 20, plat.y + plat.h, 12, this.groundY - (plat.y + plat.h));
        ctx.fillStyle = '#1c1017';
        ctx.fillRect(plat.x + 10, plat.y + plat.h, 8, this.groundY - (plat.y + plat.h));
        ctx.fillRect(plat.x + plat.w - 18, plat.y + plat.h, 8, this.groundY - (plat.y + plat.h));
      }
    }

    // 4. Cosmetic Nether Arrival Portal (at the start of Nether: x = 120)
    Sprites.drawNetherPortal(ctx, 120, this.groundY, this.animTimer, false, 'NETHER GATE 🌌');

    // 5. Piglin Trader NPC
    Sprites.drawPiglin(ctx, 520, this.groundY - 2, this.animTimer);

    // 6. Lava Strider NPC
    Sprites.drawStrider(ctx, 760, this.groundY - 2, this.animTimer);

    // 7. Volcano Magma Pattern Recall Booth (Game 7)
    Sprites.drawVolcanoAltarBooth(ctx, 1000, this.groundY, this.animTimer);

    // 8. Blaze Sentry NPC
    Sprites.drawBlaze(ctx, 1360, this.groundY - 2, this.animTimer);

    // 9. Nether Obsidian Portal (To Jungle Biome) - Unsealed with 4 tokens!
    const hasToken4 = window.Telemetry && window.Telemetry.hasToken('celestial_ibis');
    Sprites.drawNetherPortal(ctx, 1650, this.groundY, this.animTimer, !hasToken4, 'TO JUNGLE 🌴');
  }

  // --- MINECRAFT JUNGLE BIOME RENDERER ---
  drawJungleBiome(ctx) {
    // 0. Jungle Soil & Grass Ground Layer (16-Bit Pixel Blocks)
    // Dark Earth Sub-layer
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, this.groundY, this.width, 65);
    ctx.fillStyle = '#26140a';
    ctx.fillRect(0, this.groundY, this.width, 30);
    ctx.fillStyle = '#3f2212';
    ctx.fillRect(0, this.groundY, this.width, 14);

    // Top Vivid Jungle Grass Layer
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, this.groundY, this.width, 8);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, this.groundY, this.width, 4);

    // Stepped Grass Tufts & Flowers along ground
    for (let gx = 0; gx < this.width; gx += 16) {
      if ((gx % 32) === 0) {
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(gx + 2, this.groundY - 4, 4, 4);
        ctx.fillRect(gx + 6, this.groundY - 6, 4, 6);
        ctx.fillRect(gx + 10, this.groundY - 4, 4, 4);
      }
    }

    // Bamboo Thickets along Ground
    for (const bx of [180, 360, 520, 680, 860, 1140, 1300, 1480, 1820]) {
      ctx.fillStyle = '#14532d';
      ctx.fillRect(bx, this.groundY - 60, 4, 60);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(bx + 1, this.groundY - 58, 2, 58);
      // Leaves
      ctx.fillRect(bx + 4, this.groundY - 50, 6, 3);
      ctx.fillRect(bx - 6, this.groundY - 35, 6, 3);
    }

    // 1. Giant Jungle Trees (with vines and cocoa pods)
    Sprites.drawJungleTree(ctx, 240, this.groundY, this.animTimer);
    Sprites.drawJungleTree(ctx, 580, this.groundY, this.animTimer + 10);
    Sprites.drawJungleTree(ctx, 1160, this.groundY, this.animTimer + 20);
    Sprites.drawJungleTree(ctx, 1520, this.groundY, this.animTimer + 30);

    // 2. Elevated Jungle Wood Platforms
    for (const plat of this.platforms) {
      if (plat.type === 'semisolid') {
        ctx.fillStyle = '#26140a';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = '#5c3317';
        ctx.fillRect(plat.x + 2, plat.y + 2, plat.w - 4, plat.h - 4);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(plat.x + 2, plat.y + 2, plat.w - 4, 4);

        // Wooden log supports
        ctx.fillStyle = '#3f2212';
        ctx.fillRect(plat.x + 10, plat.y + plat.h, 12, this.groundY - (plat.y + plat.h));
        ctx.fillRect(plat.x + plat.w - 22, plat.y + plat.h, 12, this.groundY - (plat.y + plat.h));
      }
    }

    // 3. Cosmetic Arrival Nether Portal (at x = 120)
    Sprites.drawNetherPortal(ctx, 120, this.groundY, this.animTimer, false, 'NETHER GATE 🌌');

    // 4. Tropical Parrot NPC (at x = 420)
    Sprites.drawJungleParrot(ctx, 420, this.groundY - 20, this.animTimer);

    // 5. Jungle Ocelot NPC (at x = 720)
    Sprites.drawJungleOcelot(ctx, 720, this.groundY, this.animTimer);

    // 6. Pixel Canopy Jump Booth (Game 8 at x = 1000)
    Sprites.drawCanopyJumpBooth(ctx, 1000, this.groundY, this.animTimer);

    // 7. Playful Panda NPC (at x = 1380)
    Sprites.drawJunglePanda(ctx, 1380, this.groundY, this.animTimer);

    // 8. Expedition Safari Jeep (at x = 1650, unsealed with 5 tokens!)
    const hasToken5 = window.Telemetry && window.Telemetry.hasToken('golden_lotus');
    Sprites.drawExpeditionJeep(ctx, 1650, this.groundY, this.animTimer, !hasToken5);
  }

  drawSorterConsole(ctx, x, y) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-60, 20, 120, 100);
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 3;
    ctx.strokeRect(-60, 20, 120, 100);

    ctx.fillStyle = '#ff00ea';
    ctx.fillRect(-45, 35, 20, 20);
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(-10, 35, 20, 20);
    ctx.fillStyle = '#ffaa00';
    ctx.fillRect(25, 35, 20, 20);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-52, -16, 104, 22);
    ctx.strokeStyle = '#ffd700';
    ctx.strokeRect(-52, -16, 104, 22);
    ctx.fillStyle = '#00f0ff';
    ctx.font = 'bold 7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ARTIFACT SORTER', 0, -2);

    ctx.restore();
  }

  drawWarpCore(ctx, x, y) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-40, 0, 80, 140);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.strokeRect(-40, 0, 80, 140);

    const glow = (Math.sin(this.animTimer * 0.1) + 1) / 2;
    ctx.fillStyle = `rgba(0, 240, 255, ${0.45 + glow * 0.45})`;
    ctx.fillRect(-24, 20, 48, 100);

    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2;
    for (let py = 30; py <= 110; py += 20) {
      ctx.beginPath();
      ctx.moveTo(-24, py);
      ctx.lineTo(24, py);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawTeleportPad(ctx, x, groundY) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-40, -8, 80, 12);
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.strokeRect(-40, -8, 80, 12);

    const beamPulse = (Math.sin(this.animTimer * 0.12) + 1) / 2;
    ctx.fillStyle = `rgba(34, 197, 94, ${0.2 + beamPulse * 0.35})`;
    ctx.fillRect(-28, -140, 56, 132);

    ctx.fillStyle = '#22c55e';
    ctx.font = 'bold 7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('EARTH BEAM', 0, -146);

    ctx.restore();
  }

  drawWelcomeArch(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = '#78350f';
    ctx.fillRect(-20, -140, 18, 140);
    ctx.fillRect(170, -140, 18, 140);

    ctx.fillStyle = '#92400e';
    ctx.fillRect(-30, -150, 230, 26);

    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(-20, -144, 210, 18);
    ctx.fillStyle = '#451a03';
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('★ STARDEW FAIR ★', 85, -131);

    ctx.restore();
  }
}

window.CarnivalWorld = CarnivalWorld;
