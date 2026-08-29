// Stardew Valley & Space Biome Procedural Pixel Art Sprite Engine

const Sprites = {
  // Stardew Valley Character Sprite (Detailed Pixel Art Farmer with Walk Cycle, Hats & Sparkler)
  drawPlayer(ctx, x, y, state) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(state.facing || 1, 1);

    const isMoving = Math.abs(state.vx) > 0.2;
    const isJumping = !state.isGrounded;
    const t = state.animTimer || 0;

    // Walk Cycle Leg Offsets
    let leftLegY = 0;
    let rightLegY = 0;
    let bobY = 0;

    if (isJumping) {
      leftLegY = -4;
      rightLegY = 2;
      bobY = -2;
    } else if (isMoving) {
      leftLegY = Math.sin(t * 0.25) * 4;
      rightLegY = -Math.sin(t * 0.25) * 4;
      bobY = Math.abs(Math.sin(t * 0.25)) * 2;
    }

    // --- OCEAN BIOME SCUBA DIVING SUIT MODE ---
    if (state.biome === 'ocean' || state.inOcean) {
      // 1. Flipper Fins
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(-10, -6 + leftLegY, 10, 6);
      ctx.fillRect(0, -6 + rightLegY, 10, 6);
      ctx.fillStyle = '#0891b2';
      ctx.fillRect(-12, -4 + leftLegY, 4, 4);
      ctx.fillRect(8, -4 + rightLegY, 4, 4);

      // 2. Cyan & Navy Wetsuit Body
      ctx.fillStyle = '#0e7490';
      ctx.fillRect(-8, -26 - bobY, 16, 20);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(-6, -24 - bobY, 12, 16);
      // Yellow Utility Weight Belt
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-8, -14 - bobY, 16, 3);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(-2, -15 - bobY, 4, 5);

      // 3. Wetsuit Arms
      const armSwing = isMoving ? Math.sin(t * 0.2) * 3 : 0;
      ctx.fillStyle = '#0891b2';
      ctx.fillRect(-10, -25 - bobY - armSwing, 3, 8);
      ctx.fillRect(7, -25 - bobY + armSwing, 3, 8);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-10, -18 - bobY - armSwing, 3, 3);
      ctx.fillRect(7, -18 - bobY + armSwing, 3, 3);

      // 4. Oxygen Scuba Tank on Back
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-12, -28 - bobY, 4, 16);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-11, -26 - bobY, 2, 12);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-12, -30 - bobY, 4, 3); // Tank Valve
      // Air Hose looping to helmet
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-10, -29 - bobY);
      ctx.quadraticCurveTo(-4, -36 - bobY, 2, -34 - bobY);
      ctx.stroke();

      // 5. Scuba Diving Helmet (Glass Visor Dome)
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(0, -36 - bobY, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Glass Viewport Visor
      ctx.fillStyle = 'rgba(103, 232, 249, 0.65)';
      ctx.beginPath();
      ctx.arc(2, -36 - bobY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Face visible inside visor
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(0, -38 - bobY, 6, 6);
      ctx.fillStyle = '#1e1005';
      ctx.fillRect(3, -37 - bobY, 2, 2); // Eye
      // Smile
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(3, -34 - bobY, 3, 1);

      // Rising Exhalation Bubbles from Helmet Valve
      if (t % 18 < 6) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.75)';
        ctx.beginPath();
        ctx.arc(-4, -48 - bobY - (t % 18) * 3, 3, 0, Math.PI * 2);
        ctx.arc(-1, -54 - bobY - (t % 18) * 4, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      return;
    }

    // --- STANDARD CARNIVAL & SPACESHIP FARMER CLOTHES ---
    // 1. BOOTS & LEGS
    // Left Boot
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-7, -8 + leftLegY, 6, 8);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-7, -8 + leftLegY, 6, 3);

    // Right Boot
    ctx.fillStyle = '#451a03';
    ctx.fillRect(1, -8 + rightLegY, 6, 8);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(1, -8 + rightLegY, 6, 3);

    // 2. DENIM OVERALL PANTS
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(-8, -20 - bobY, 16, 13);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-6, -18 - bobY, 12, 10);
    // Overalls Brass Buckles
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-5, -20 - bobY, 2, 3);
    ctx.fillRect(3, -20 - bobY, 2, 3);

    // 3. PLAID FLANNEL SHIRT & TORSO
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-8, -28 - bobY, 16, 9);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-6, -26 - bobY, 12, 7);
    // Flannel Yellow Grid Lines
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-8, -24 - bobY, 16, 1);
    ctx.fillRect(0, -28 - bobY, 1, 9);

    // 4. ARMS & HANDS
    const armSwing = isMoving ? Math.sin(t * 0.25) * 3 : 0;
    // Back Arm
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-10, -27 - bobY - armSwing, 3, 7);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(-10, -20 - bobY - armSwing, 3, 3);

    // Front Arm
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(7, -27 - bobY + armSwing, 3, 7);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(7, -20 - bobY + armSwing, 3, 3);

    // Holding Sparkler Item
    if (state.holdingSparkler) {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(9, -32 - bobY, 2, 14); // Metal Sparkler Wire
      // Glowing Tip
      const sparkColor = (Math.floor(t / 4) % 2 === 0) ? '#fef08a' : '#f43f5e';
      ctx.fillStyle = sparkColor;
      ctx.fillRect(8, -35 - bobY, 4, 4);
    }

    // 5. HEAD & FACE
    // Hair (Back)
    ctx.fillStyle = '#5c2f0a';
    ctx.fillRect(-8, -38 - bobY, 16, 12);

    // Face Skin
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(-6, -37 - bobY, 12, 10);

    // Rosy Cheeks
    ctx.fillStyle = '#fca5a5';
    ctx.fillRect(2, -31 - bobY, 3, 2);

    // Eyes
    ctx.fillStyle = '#1e1005';
    ctx.fillRect(1, -34 - bobY, 2, 3);

    // Front Hair Fringe
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-7, -39 - bobY, 14, 4);
    ctx.fillRect(3, -37 - bobY, 3, 3);

    // 6. HATS
    if (state.hat === 'straw') {
      // Stardew Straw Hat
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.ellipse(0, -39 - bobY, 15, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-7, -47 - bobY, 14, 9);
      // Red Ribbon
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-7, -41 - bobY, 14, 3);
    } else if (state.hat === 'cowboy') {
      // Leather Cowboy Hat
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.ellipse(0, -39 - bobY, 16, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-7, -48 - bobY, 14, 10);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-7, -41 - bobY, 14, 2);
    } else if (state.hat === 'tophat') {
      // Barker Top Hat
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-12, -39 - bobY, 24, 3);
      ctx.fillRect(-7, -54 - bobY, 14, 15);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-7, -42 - bobY, 14, 3);
    } else if (state.hat === 'fedora') {
      // Cool Fedora
      ctx.fillStyle = '#334155';
      ctx.fillRect(-13, -39 - bobY, 26, 3);
      ctx.fillRect(-8, -48 - bobY, 16, 9);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-8, -42 - bobY, 16, 3);
    }

    ctx.restore();
  },

  // Stardew Pine Tree
  drawPineTree(ctx, x, groundY, height = 140) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Trunk
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-8, -height * 0.25, 16, height * 0.25);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-5, -height * 0.25, 10, height * 0.25);

    // Pine Foliage Tiers (3 Layers)
    const tiers = [
      { y: -height * 0.25, w: 70, h: height * 0.35, colorDark: '#14532d', colorLight: '#16a34a' },
      { y: -height * 0.50, w: 55, h: height * 0.32, colorDark: '#166534', colorLight: '#22c55e' },
      { y: -height * 0.75, w: 40, h: height * 0.30, colorDark: '#15803d', colorLight: '#4ade80' }
    ];

    for (const t of tiers) {
      // Dark Base
      ctx.fillStyle = t.colorDark;
      ctx.beginPath();
      ctx.moveTo(-t.w / 2, t.y);
      ctx.lineTo(0, t.y - t.h);
      ctx.lineTo(t.w / 2, t.y);
      ctx.closePath();
      ctx.fill();

      // Highlight Edge
      ctx.fillStyle = t.colorLight;
      ctx.beginPath();
      ctx.moveTo(-t.w / 2 + 4, t.y);
      ctx.lineTo(0, t.y - t.h + 6);
      ctx.lineTo(-2, t.y);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  },

  // Stardew Log Cabin Farmhouse
  drawLogCabin(ctx, x, groundY, w = 220, h = 150) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Stone Chimney (Left)
    ctx.fillStyle = '#334155';
    ctx.fillRect(w - 50, -h - 25, 26, h + 25);
    ctx.fillStyle = '#64748b';
    for (let cy = -h - 20; cy < 0; cy += 12) {
      ctx.fillRect(w - 48, cy, 10, 8);
      ctx.fillRect(w - 36, cy + 5, 10, 7);
    }
    // Chimney Rim
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w - 54, -h - 30, 34, 8);

    // Wall Planks (Horizontal Log Cladding)
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, -h, w, h);
    ctx.fillStyle = '#92400e';
    for (let py = -h; py < 0; py += 14) {
      ctx.fillRect(0, py, w, 12);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, py + 12, w, 2);
      ctx.fillStyle = '#92400e';
    }

    // Wooden Corner Posts
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, -h, 12, h);
    ctx.fillRect(w - 12, -h, 12, h);

    // Shingled Pitched Roof
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath();
    ctx.moveTo(-18, -h);
    ctx.lineTo(w / 2, -h - 55);
    ctx.lineTo(w + 18, -h);
    ctx.closePath();
    ctx.fill();

    // Roof Trim
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-20, -h + 2);
    ctx.lineTo(w / 2, -h - 57);
    ctx.lineTo(w + 20, -h + 2);
    ctx.stroke();

    // Attic Window (Circular)
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(w / 2, -h - 24, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Front Door
    ctx.fillStyle = '#451a03';
    ctx.fillRect(w / 2 - 20, -65, 40, 65);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(w / 2 - 17, -62, 34, 62);
    // Gold Door Handle
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(w / 2 + 10, -32, 3, 0, Math.PI * 2);
    ctx.fill();

    // Windows with Planter Flowerboxes
    const winX = [30, w - 70];
    for (const wx of winX) {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(wx, -80, 36, 40);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.7)';
      ctx.fillRect(wx + 2, -78, 14, 16);
      ctx.fillRect(wx + 18, -78, 14, 16);
      ctx.fillRect(wx + 2, -58, 14, 16);
      ctx.fillRect(wx + 18, -58, 14, 16);

      // Window Frame
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, -80, 36, 40);

      // Planter Box
      ctx.fillStyle = '#78350f';
      ctx.fillRect(wx - 4, -38, 44, 10);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(wx, -42, 6, 6);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(wx + 12, -42, 6, 6);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(wx + 24, -42, 6, 6);
    }

    ctx.restore();
  },

  // Straw Scarecrow
  drawScarecrow(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Wooden Post
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-3, -70, 6, 70);
    ctx.fillRect(-28, -50, 56, 5);

    // Plaid Coat
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-14, -55, 28, 30);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-12, -45, 24, 4);

    // Straw Hat
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.ellipse(0, -68, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-8, -80, 16, 12);

    // Turnip Head
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -60, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.fillRect(-4, -62, 2, 2);
    ctx.fillRect(2, -62, 2, 2);

    ctx.restore();
  },

  // Carnival Booth
  drawStall(ctx, x, y, w, h, title, stripeColor = '#ef4444', stripeAlt = '#ffffff') {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    // Back Counter
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 40, w, h - 40);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(4, 44, w - 8, h - 48);

    // Front Counter Table
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, h - 25, w, 25);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, h - 25, w, 4);

    // Striped Awning Roof
    const stripeCount = 7;
    const stripeW = w / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = (i % 2 === 0) ? stripeColor : stripeAlt;
      ctx.beginPath();
      ctx.moveTo(i * stripeW, 0);
      ctx.lineTo((i + 1) * stripeW, 0);
      ctx.lineTo((i + 1) * stripeW + 2, 38);
      ctx.lineTo(i * stripeW - 2, 38);
      ctx.closePath();
      ctx.fill();

      // Scalloped Awning Drops
      ctx.beginPath();
      ctx.arc(i * stripeW + stripeW / 2, 38, stripeW / 2, 0, Math.PI);
      ctx.fill();
    }

    // Wooden Signboard with Gold Trim
    ctx.fillStyle = '#2a1405';
    ctx.fillRect(w * 0.1, -16, w * 0.8, 18);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.strokeRect(w * 0.1, -16, w * 0.8, 18);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, -4);

    ctx.restore();
  },

  // Balloon Board for Darts Stall
  drawBalloonBoard(ctx, x, y, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    const cols = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#ec4899', '#a855f7'];
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const bx = 22 + col * 26;
        const by = 58 + row * 22 + Math.sin(animTimer * 0.05 + col) * 2;
        ctx.fillStyle = cols[(row * 4 + col) % cols.length];
        ctx.beginPath();
        ctx.ellipse(bx, by, 7, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  },

  // Duck Pond with Swimming Ducks and Lily Pads
  drawDuckPond(ctx, x, groundY, w = 180, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Water Surface
    const waterGrad = ctx.createLinearGradient(0, 0, 0, 45);
    waterGrad.addColorStop(0, '#0284c7');
    waterGrad.addColorStop(0.6, '#0369a1');
    waterGrad.addColorStop(1, '#075985');
    ctx.fillStyle = waterGrad;

    ctx.beginPath();
    ctx.ellipse(w / 2, 20, w / 2, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden Pier / Dock
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-15, 2, 45, 14);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-15, 2, 45, 3);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(20, 10, 6, 25);

    // Lily Pads
    const pads = [{ x: 50, y: 16 }, { x: 120, y: 24 }, { x: 150, y: 14 }];
    for (const p of pads) {
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 8, 0.3, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }

    // Swimming Ducks (Bobbing)
    const ducks = [
      { x: 75 + Math.sin(animTimer * 0.02) * 15, y: 14 + Math.sin(animTimer * 0.08) * 2 },
      { x: 130 - Math.cos(animTimer * 0.02) * 12, y: 22 + Math.cos(animTimer * 0.08) * 2 }
    ];
    for (const d of ducks) {
      // Duck Body
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, 9, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Duck Head
      ctx.beginPath();
      ctx.arc(d.x + 6, d.y - 5, 5, 0, Math.PI * 2);
      ctx.fill();
      // Orange Beak
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(d.x + 9, d.y - 5, 4, 3);
      // Eye
      ctx.fillStyle = '#000';
      ctx.fillRect(d.x + 6, d.y - 6, 1, 1);
    }

    ctx.restore();
  },

  // Pillsbury Town Signpost
  drawPillsburySign(ctx, x, groundY) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Wooden Post
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-5, -80, 10, 80);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-3, -80, 6, 80);

    // Weathered Wooden Arrow Signboard
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.moveTo(-60, -85);
    ctx.lineTo(45, -85);
    ctx.lineTo(65, -67);
    ctx.lineTo(45, -50);
    ctx.lineTo(-60, -50);
    ctx.closePath();
    ctx.fill();

    // Wood Grain & Border
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText("PILLSBURY TOWN ->", -2, -72);

    ctx.fillStyle = '#fca5a5';
    ctx.font = '6px monospace';
    ctx.fillText("⚠️ Anti-Gravity Vortex Ahead!", -2, -56);

    ctx.restore();
  },

  // Old Archaeologist NPC (Elder Khonsu / Professor Ra)
  drawArchaeologistNPC(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Explorer Safari Vest & Boots
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-6, -10, 5, 10);
    ctx.fillRect(1, -10, 5, 10);

    // Khaki Pants & Vest
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-8, -26, 16, 16);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(-4, -26, 8, 12);

    // Head with Glasses & White Beard
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(-6, -38, 12, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -30, 12, 6); // Beard

    // Glasses
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-5, -34, 3, 2);
    ctx.fillRect(2, -34, 3, 2);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-2, -34, 4, 1);

    // Safari Pith Helmet
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(-10, -42, 20, 4);
    ctx.fillRect(-7, -48, 14, 6);

    // Golden Scroll / Tablet in Hand
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(7, -24, 6, 10);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(8, -22, 4, 6);

    ctx.restore();
  },

  // Alien NPC (Captain Zylar 👽)
  drawAlienCaptain(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    const bob = Math.sin(animTimer * 0.08) * 2;

    // Cyber Spacesuit Boots
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-6, -10, 5, 10);
    ctx.fillRect(1, -10, 5, 10);

    // Neon Cybernetic Spacesuit
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-8, -28 + bob, 16, 18);
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(-4, -24 + bob, 8, 8); // Core Reactor Chest Glow

    // Big Green Alien Head
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(0, -36 + bob, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Large Glossy Alien Eyes
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(-4, -36 + bob, 3.5, 5, -0.2, 0, Math.PI * 2);
    ctx.ellipse(4, -36 + bob, 3.5, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -38 + bob, 1, 2);
    ctx.fillRect(4, -38 + bob, 1, 2);

    // Antenna with Glowing Orb
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -47 + bob);
    ctx.lineTo(0, -56 + bob);
    ctx.stroke();

    const orbColor = (Math.floor(animTimer / 10) % 2 === 0) ? '#00f0ff' : '#ffd700';
    ctx.fillStyle = orbColor;
    ctx.beginPath();
    ctx.arc(0, -57 + bob, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  // Simon Says Manor Booth
  drawSimonManorBooth(ctx, x, y, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    // Spooky Purple Manor Facade
    ctx.fillStyle = '#3b0764';
    ctx.fillRect(0, 10, 140, 100);
    ctx.fillStyle = '#581c87';
    ctx.fillRect(4, 14, 132, 92);

    // Gothic Roof
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.moveTo(-10, 10);
    ctx.lineTo(70, -25);
    ctx.lineTo(150, 10);
    ctx.closePath();
    ctx.fill();

    // Glowing Magic Mirror
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.strokeRect(45, 25, 50, 55);
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(48, 28, 44, 49);

    // Signboard
    ctx.fillStyle = '#180902';
    ctx.fillRect(15, -16, 110, 18);
    ctx.strokeStyle = '#fbbf24';
    ctx.strokeRect(15, -16, 110, 18);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SIMON SAYS', 70, -4);

    ctx.restore();
  },

  // Madame Simon NPC
  drawMadameSimonNPC(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Purple Dress
    ctx.fillStyle = '#6b21a8';
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(10, 0);
    ctx.lineTo(6, -26);
    ctx.lineTo(-6, -26);
    ctx.closePath();
    ctx.fill();

    // Head & Hair
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(-5, -36, 10, 10);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(-7, -40, 14, 6);
    ctx.fillRect(-8, -36, 3, 10);
    ctx.fillRect(5, -36, 3, 10);

    // Fortune Turban & Feather
    ctx.fillStyle = '#9333ea';
    ctx.fillRect(-6, -42, 12, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(2, -48, 3, 6);

    ctx.restore();
  },

  // Standard Carnival NPCs
  drawNPC(ctx, x, groundY, type = 'shopkeeper', animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    if (type === 'shopkeeper') {
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(-6, -10, 4, 10);
      ctx.fillRect(2, -10, 4, 10);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-8, -26, 16, 16);
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(-5, -36, 10, 10);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-6, -38, 12, 4);
    } else if (type === 'barker') {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-6, -10, 4, 10);
      ctx.fillRect(2, -10, 4, 10);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-8, -26, 16, 16);
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(-5, -36, 10, 10);
      ctx.fillStyle = '#000';
      ctx.fillRect(-7, -46, 14, 10);
      ctx.fillRect(-9, -38, 18, 3);
    } else if (type === 'fortune') {
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(-8, -26, 16, 26);
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(-5, -36, 10, 10);
      ctx.fillStyle = '#7e22ce';
      ctx.fillRect(-7, -42, 14, 6);
    }

    ctx.restore();
  },

  // Street Lamp Post
  drawLampPost(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-2, -90, 4, 90);
    ctx.fillRect(-6, -92, 12, 4);
    ctx.fillRect(-5, -4, 10, 4);

    // Glass Lantern
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-4, -104, 8, 12);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-4, -104, 8, 12);

    ctx.restore();
  },

  // Bunting / Garland Strings
  drawBunting(ctx, x1, y1, x2, y2, animTimer = 0) {
    ctx.save();
    const colors = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#ec4899', '#fbbf24'];
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2 + 16;

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(midX, midY, x2, y2);
    ctx.stroke();

    const pennants = 5;
    for (let i = 1; i <= pennants; i++) {
      const t = i / (pennants + 1);
      const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
      const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2;

      ctx.fillStyle = colors[(i + Math.floor(animTimer / 30)) % colors.length];
      ctx.beginPath();
      ctx.moveTo(px - 4, py);
      ctx.lineTo(px + 4, py);
      ctx.lineTo(px, py + 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  },

  // 1. Captain Zylar 👽 (Alien Captain in Cyber Spacesuit)
  drawAlienCaptain(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Cyber Boots & Suit
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-6, -10, 4, 10);
    ctx.fillRect(2, -10, 4, 10);

    // White/Cyan Metal Suit Body
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-9, -28, 18, 18);
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(-4, -24, 8, 8); // Glowing Chest Energy Core

    // Alien Green Head
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(0, -36, 9, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Large Cosmic Eyes
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(-4, -36, 3, 5, -0.2, 0, Math.PI * 2);
    ctx.ellipse(4, -36, 3, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-4, -38, 2, 2);
    ctx.fillRect(4, -38, 2, 2);

    // Glowing Antennae
    const antPulse = Math.sin(animTimer * 0.1) * 2;
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-3, -45);
    ctx.lineTo(-6, -52 + antPulse);
    ctx.moveTo(3, -45);
    ctx.lineTo(6, -52 - antPulse);
    ctx.stroke();

    ctx.fillStyle = '#00f0ff';
    ctx.beginPath();
    ctx.arc(-6, -53 + antPulse, 2.5, 0, Math.PI * 2);
    ctx.arc(6, -53 - antPulse, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  // 2. Alien Engineer Gleep 🔧 (Holding Plasma Wrench with Sparks)
  drawAlienEngineer(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Heavy Industrial Suit
    ctx.fillStyle = '#eab308';
    ctx.fillRect(-7, -10, 5, 10);
    ctx.fillRect(2, -10, 5, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-9, -28, 18, 18);
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(-9, -20, 18, 5);

    // Purple Alien Head
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.ellipse(0, -36, 8, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3 Cute Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(-5, -38, 2, 3);
    ctx.fillRect(-1, -39, 2, 3);
    ctx.fillRect(3, -38, 2, 3);

    // Plasma Hydro-Spanner Tool
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(8, -26, 4, 14);
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(7, -30, 6, 4);

    if (animTimer % 15 < 6) {
      ctx.fillStyle = '#ffea00';
      ctx.fillRect(9 + (Math.random() * 6 - 3), -32 + (Math.random() * 6 - 3), 2, 2);
    }

    ctx.restore();
  },

  // 3. Alien Scientist Xylar 🔬 (Holding Holo-Datapad)
  drawAlienScientist(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Lab Coat Suit
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(-8, -28, 16, 28);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-4, -18, 8, 4);

    // Cyan Alien Head
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.ellipse(0, -36, 9, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Big Cosmic Eyes
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.ellipse(-4, -36, 3, 5, -0.2, 0, Math.PI * 2);
    ctx.ellipse(4, -36, 3, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Holo-Datapad
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(7, -22, 10, 14);
    const holoGlow = (Math.sin(animTimer * 0.15) + 1) / 2;
    ctx.fillStyle = `rgba(0, 240, 255, ${0.4 + holoGlow * 0.4})`;
    ctx.fillRect(8, -32, 12, 10);
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 1;
    ctx.strokeRect(8, -32, 12, 10);

    ctx.restore();
  },

  // 4. Alien Crewmate Blip 🛸 (Floating in Mini Hover-Pod)
  drawAlienCrewmate(ctx, x, y, animTimer = 0) {
    ctx.save();
    const hoverY = y + Math.sin(animTimer * 0.08) * 6;
    ctx.translate(Math.round(x), Math.round(hoverY));

    // Glass Bubble Dome
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.arc(0, -14, 16, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Cute Orange Alien Inside
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(0, -12, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.fillRect(-3, -13, 2, 3);
    ctx.fillRect(2, -13, 2, 3);

    // Metal-White Saucer Base
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, -4, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Jet Glow
    ctx.fillStyle = '#00f0ff';
    ctx.beginPath();
    ctx.ellipse(0, 4, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  // 5. Panoramic Space Observation Window
  drawObservationWindow(ctx, x, y, w = 180, h = 130, animTimer = 0, cameraX = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    // Outer Aerospace Titanium Bezel Frame
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 20);
    ctx.fill();

    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner Deep Space Glass Viewport
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(8, 8, w - 16, h - 16, 14);
    ctx.clip();

    // Deep Space Gradient
    const spaceGrad = ctx.createLinearGradient(0, 0, 0, h);
    spaceGrad.addColorStop(0, '#030008');
    spaceGrad.addColorStop(0.5, '#0a031a');
    spaceGrad.addColorStop(1, '#020008');
    ctx.fillStyle = spaceGrad;
    ctx.fillRect(0, 0, w, h);

    // Swirling Nebula Cloud Inside Window
    ctx.fillStyle = 'rgba(168, 85, 247, 0.18)';
    ctx.beginPath();
    ctx.ellipse(w * 0.4, h * 0.5, 60, 30, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling Outside Space Stars
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(20, 25, 2, 2);
    ctx.fillRect(w - 30, 40, 1.5, 1.5);
    ctx.fillRect(w * 0.6, h - 30, 2, 2);
    ctx.fillRect(w * 0.2, h - 20, 1.5, 1.5);

    // Distant Earth in Observation View
    const earthOffset = ((x - cameraX * 0.05) % (w - 30));
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(w * 0.7, h * 0.45, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(w * 0.7 - 4, h * 0.45 - 3, 8, 0, Math.PI * 2);
    ctx.arc(w * 0.7 + 5, h * 0.45 + 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glass Glare / Sheen Reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.lineTo(w * 0.45, 10);
    ctx.lineTo(10, h * 0.65);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    ctx.restore();
  },

  // 6. Space Escape Drop Pod Capsule (Launches to Ocean)
  drawDropPodCapsule(ctx, x, groundY, animTimer = 0, isSealed = false) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Launch Platform Pad
    ctx.fillStyle = '#334155';
    ctx.fillRect(-35, -4, 70, 8);
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(-30, -3, 60, 2);

    // Rocket Thruster Base
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-22, -18, 44, 14);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-18, -12, 10, 8);
    ctx.fillRect(8, -12, 10, 8);

    // Capsule Titanium White Body
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-25, -18);
    ctx.lineTo(-20, -75);
    ctx.lineTo(0, -95); // Nosecone
    ctx.lineTo(20, -75);
    ctx.lineTo(25, -18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Hazard Stripes & Decals
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-22, -32, 44, 6);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-18, -32, 6, 6);
    ctx.fillRect(-6, -32, 6, 6);
    ctx.fillRect(6, -32, 6, 6);
    ctx.fillRect(18, -32, 4, 6);

    // Hatch Glass Porthole Window
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -56, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.7)';
    ctx.beginPath();
    ctx.arc(0, -56, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Beacon Light on Nosecone
    const beacon = (Math.floor(animTimer / 12) % 2 === 0) ? '#22c55e' : '#00f0ff';
    ctx.fillStyle = beacon;
    ctx.beginPath();
    ctx.arc(0, -96, 4, 0, Math.PI * 2);
    ctx.fill();

    // Sealed Red Laser Barrier (If < 2 tokens)
    if (isSealed) {
      const pulse = (Math.sin(animTimer * 0.12) + 1) / 2;
      ctx.fillStyle = `rgba(239, 68, 68, ${0.35 + pulse * 0.35})`;
      ctx.fillRect(-30, -110, 60, 110);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(-30, -110, 60, 110);

      ctx.fillStyle = '#fca5a5';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('🔒 2 TOKENS', 0, -115);
    } else {
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('🚀 READY', 0, -105);
    }

    ctx.restore();
  },

  // ==========================================
  // OCEAN BIOME: SPONGEBOB THEMED PIXEL ART SPRITES
  // ==========================================

  // 1. SpongeBob SquarePants 🧽
  drawSpongeBob(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    const bob = Math.sin(animTimer * 0.15) * 3;
    ctx.translate(Math.round(x), Math.round(groundY + bob));

    // Shoes & Socks
    ctx.fillStyle = '#000000';
    ctx.fillRect(-10, -5, 8, 5);
    ctx.fillRect(2, -5, 8, 5);
    // White socks with red/blue stripes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-8, -12, 5, 7);
    ctx.fillRect(3, -12, 5, 7);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(-8, -9, 5, 1);
    ctx.fillRect(3, -9, 5, 1);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-8, -7, 5, 1);
    ctx.fillRect(3, -7, 5, 1);

    // Brown Square Pants & Belt
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-14, -20, 28, 8);
    // Black belt segments
    ctx.fillStyle = '#000000';
    ctx.fillRect(-12, -20, 4, 2);
    ctx.fillRect(-4, -20, 4, 2);
    ctx.fillRect(4, -20, 4, 2);

    // White Shirt & Red Tie
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-14, -26, 28, 6);
    // Red necktie
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(-3, -20);
    ctx.lineTo(0, -17);
    ctx.lineTo(3, -20);
    ctx.closePath();
    ctx.fill();

    // Yellow Sponge Body
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-16, -56, 32, 30);
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-16, -56, 32, 30);

    // Greenish-Olive Sponge Pores
    ctx.fillStyle = '#a16207';
    ctx.beginPath();
    ctx.arc(-10, -50, 2.5, 0, Math.PI * 2);
    ctx.arc(8, -51, 3, 0, Math.PI * 2);
    ctx.arc(-8, -32, 3.5, 0, Math.PI * 2);
    ctx.arc(10, -34, 2, 0, Math.PI * 2);
    ctx.fill();

    // Big Blue Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5, -45, 6, 0, Math.PI * 2);
    ctx.arc(5, -45, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Blue Irises & Pupils
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(-4, -45, 3, 0, Math.PI * 2);
    ctx.arc(4, -45, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(-4, -45, 1.5, 0, Math.PI * 2);
    ctx.arc(4, -45, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Cute Eyelashes
    ctx.fillStyle = '#000000';
    ctx.fillRect(-8, -53, 1, 2);
    ctx.fillRect(-5, -54, 1, 2);
    ctx.fillRect(-2, -53, 1, 2);
    ctx.fillRect(2, -53, 1, 2);
    ctx.fillRect(5, -54, 1, 2);
    ctx.fillRect(8, -53, 1, 2);

    // Nose
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-2, -43, 4, 6);
    ctx.strokeStyle = '#ca8a04';
    ctx.strokeRect(-2, -43, 4, 6);

    // Big Smile & Buck Teeth
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, -37, 8, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-3, -37, 3, 3);
    ctx.fillRect(0.5, -37, 3, 3);

    // Spatula in Hand
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(16, -42, 2, 16);
    ctx.fillRect(14, -46, 6, 6);

    ctx.restore();
  },

  // 2. Patrick Star ⭐
  drawPatrickStar(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    const bob = Math.sin(animTimer * 0.12) * 2;
    ctx.translate(Math.round(x), Math.round(groundY + bob));

    // Green Floral Hawaiian Shorts
    ctx.fillStyle = '#84cc16';
    ctx.beginPath();
    ctx.roundRect(-18, -24, 36, 16, 6);
    ctx.fill();
    // Purple Hawaiian Flower Prints
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.arc(-10, -18, 3, 0, Math.PI * 2);
    ctx.arc(8, -15, 3.5, 0, Math.PI * 2);
    ctx.arc(0, -12, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Pink Starfish Cone Body
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.moveTo(-16, -22);
    ctx.lineTo(-24, -38); // Left arm
    ctx.lineTo(-14, -40);
    ctx.lineTo(0, -68);   // Top Star Point Head
    ctx.lineTo(14, -40);
    ctx.lineTo(24, -38);  // Right arm
    ctx.lineTo(16, -22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#db2777';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Big Round Starfish Belly
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(0, -32, 16, 0, Math.PI * 2);
    ctx.fill();

    // Navel / Bellybutton
    ctx.fillStyle = '#db2777';
    ctx.fillRect(-1, -26, 2, 2);

    // Simple Black Dot Eyes & Eyebrows
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(-4, -50, 2, 0, Math.PI * 2);
    ctx.arc(4, -50, 2, 0, Math.PI * 2);
    ctx.fill();
    // Z-shaped squiggly eyebrows
    ctx.fillRect(-6, -55, 4, 1);
    ctx.fillRect(2, -55, 4, 1);

    // Big Goofy Grin
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, -42, 6, 0, Math.PI);
    ctx.fill();

    ctx.restore();
  },

  // 3. Squidward Tentacles 🦑
  drawSquidward(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    const bob = Math.sin(animTimer * 0.1) * 2;
    ctx.translate(Math.round(x), Math.round(groundY + bob));

    // 4 Turquoise Tentacle Legs
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(-12, -10, 4, 10);
    ctx.fillRect(-5, -12, 4, 12);
    ctx.fillRect(1, -12, 4, 12);
    ctx.fillRect(8, -10, 4, 10);

    // Brown Polo Shirt
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-10, -28, 20, 16);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-8, -26, 16, 12);

    // Turquoise Octopus Head (Bulbous)
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.ellipse(0, -46, 15, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0891b2';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Half-Lidded Sleepy Eyes
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-5, -46, 5, 0, Math.PI * 2);
    ctx.arc(5, -46, 5, 0, Math.PI * 2);
    ctx.fill();
    // Red Irises
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-5, -47, 2, 2);
    ctx.fillRect(3, -47, 2, 2);
    // Eyelids (Halfway down)
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(-5, -46, 5.5, Math.PI, 0);
    ctx.arc(5, -46, 5.5, Math.PI, 0);
    ctx.fill();

    // Iconic Droopy Big Nose
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.roundRect(-4, -44, 8, 16, 4);
    ctx.fill();
    ctx.strokeStyle = '#0891b2';
    ctx.strokeRect(-4, -44, 8, 16);

    // Clarinet in Hands
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-2, -34, 4, 20);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-4, -16, 8, 4); // Bell

    ctx.restore();
  },

  // 4. Mr. Eugene H. Krabs 🦀
  drawMrKrabs(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    const bob = Math.sin(animTimer * 0.14) * 2;
    ctx.translate(Math.round(x), Math.round(groundY + bob));

    // Little Peg Legs
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-8, -6, 4, 6);
    ctx.fillRect(4, -6, 4, 6);

    // Blue Pants with Big Purple Belt
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(-14, -18, 28, 12);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(-14, -16, 28, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-3, -17, 6, 6); // Gold Buckle

    // Light Blue Collared Shirt
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(-12, -28, 24, 10);

    // Red Crab Body & Shell
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(0, -32, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Snapping Big Claws
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(-18, -32, 7, 0, Math.PI * 2);
    ctx.arc(18, -32, 7, 0, Math.PI * 2);
    ctx.fill();

    // Holding Green Dollar Bill 💵
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(-24, -36, 8, 5);

    // Tall Stalk Eyes with Dollar Sign
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-6, -48, 3, 16);
    ctx.fillRect(3, -48, 3, 16);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-4.5, -50, 4, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(4.5, -50, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000000';
    ctx.fillRect(-5, -52, 2, 4);
    ctx.fillRect(4, -52, 2, 4);

    ctx.restore();
  },

  // 5. SpongeBob's Pineapple House 🍍 (Authentic 16-Bit Chunky Pixel Art)
  drawPineappleHouse(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // --- PIXEL PALM LEAF CROWN (TOP) ---
    // Chunky pixelated green palm fronds with stepped pixel blocks
    const fronds = [
      { x: -36, y: -210, w: 14, h: 42, rot: -0.4, c1: '#14532d', c2: '#16a34a', c3: '#22c55e' },
      { x: -20, y: -230, w: 16, h: 56, rot: -0.2, c1: '#14532d', c2: '#16a34a', c3: '#4ade80' },
      { x: 0, y: -245, w: 18, h: 65, rot: 0, c1: '#14532d', c2: '#15803d', c3: '#4ade80' },
      { x: 20, y: -230, w: 16, h: 56, rot: 0.2, c1: '#14532d', c2: '#16a34a', c3: '#4ade80' },
      { x: 36, y: -210, w: 14, h: 42, rot: 0.4, c1: '#14532d', c2: '#16a34a', c3: '#22c55e' }
    ];

    for (const f of fronds) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);

      // Pixel dark outline
      ctx.fillStyle = '#052e16';
      ctx.fillRect(-f.w / 2 - 2, 0, f.w + 4, f.h);

      // Stepped pixel body
      ctx.fillStyle = f.c1;
      ctx.fillRect(-f.w / 2, 2, f.w, f.h - 4);
      ctx.fillStyle = f.c2;
      ctx.fillRect(-f.w / 2 + 3, 2, f.w - 6, f.h - 6);
      ctx.fillStyle = f.c3;
      ctx.fillRect(-f.w / 2 + 5, 4, 4, f.h - 12);

      // Jagged pixel tips
      ctx.fillStyle = '#052e16';
      ctx.fillRect(-4, -6, 8, 6);
      ctx.fillStyle = f.c2;
      ctx.fillRect(-2, -4, 4, 4);

      ctx.restore();
    }

    // --- PINEAPPLE OVAL FRUIT BODY (STEPPED PIXEL BLOCKS) ---
    // Chunky pixel outline and stepped horizontal rows
    const pineappleRows = [
      { y: -190, w: 56, h: 10 },
      { y: -180, w: 80, h: 12 },
      { y: -168, w: 104, h: 14 },
      { y: -154, w: 122, h: 16 },
      { y: -138, w: 134, h: 18 },
      { y: -120, w: 140, h: 20 },
      { y: -100, w: 142, h: 22 },
      { y: -78, w: 138, h: 22 },
      { y: -56, w: 128, h: 20 },
      { y: -36, w: 114, h: 18 },
      { y: -18, w: 92, h: 18 }
    ];

    // 1. Pixel Dark Outline
    ctx.fillStyle = '#451a03';
    for (const r of pineappleRows) {
      ctx.fillRect(-r.w / 2 - 4, r.y - 2, r.w + 8, r.h + 4);
    }

    // 2. Base Golden Orange Pixel Body
    ctx.fillStyle = '#d97706';
    for (const r of pineappleRows) {
      ctx.fillRect(-r.w / 2, r.y, r.w, r.h);
    }

    // 3. Inner Warm Yellow Pixel Shading
    ctx.fillStyle = '#f59e0b';
    for (const r of pineappleRows) {
      ctx.fillRect(-r.w / 2 + 6, r.y + 2, r.w - 12, r.h - 4);
    }

    // 4. Pixelated Diamond Cross-Hatch Pattern (Chunky 12x12 Pixel Diamond Tiles)
    ctx.save();
    for (let py = -180; py <= -10; py += 20) {
      const rowWidth = 120 - Math.abs(py + 95) * 0.55;
      for (let px = -rowWidth / 2; px <= rowWidth / 2; px += 22) {
        const xOffset = ((Math.floor(py / 20) % 2 === 0) ? 0 : 11);
        const tileX = px + xOffset;

        // Dark Diamond Border
        ctx.fillStyle = '#78350f';
        ctx.fillRect(tileX - 9, py - 9, 18, 18);

        // Warm Orange Center
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(tileX - 7, py - 7, 14, 14);

        // Highlight Top-Left Pixel
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(tileX - 7, py - 7, 5, 5);

        // Shadow Bottom-Right Pixel
        ctx.fillStyle = '#b45309';
        ctx.fillRect(tileX + 2, py + 2, 5, 5);
      }
    }
    ctx.restore();

    // --- PIXEL METAL CHIMNEY (RIGHT SIDE) ---
    const chimX = 48;
    const chimY = -150;
    // Chimney Pipe (Chunky stepped pixel metal)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(chimX - 12, chimY - 2, 24, 64);
    ctx.fillStyle = '#475569';
    ctx.fillRect(chimX - 10, chimY, 20, 60);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(chimX - 8, chimY, 6, 60); // Highlight streak
    // Chimney Rim Flange
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(chimX - 15, chimY - 8, 30, 8);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(chimX - 13, chimY - 6, 26, 4);

    // --- PIXEL PORTHOLE WINDOWS (ROUNDED PIXEL FRAMES) ---
    const windows = [
      { x: -32, y: -125, r: 16 },
      { x: 30, y: -80, r: 16 }
    ];

    for (const win of windows) {
      // Dark Outline
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(win.x, win.y, win.r + 3, 0, Math.PI * 2);
      ctx.fill();

      // Steel Bezel Ring
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(win.x, win.y, win.r, 0, Math.PI * 2);
      ctx.fill();

      // Cyan Glass Center
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(win.x, win.y, win.r - 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(win.x, win.y, win.r - 6, 0, Math.PI * 2);
      ctx.fill();

      // Pixel Glare Reflection Streak
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(win.x - 6, win.y - 7, 4, 4);
      ctx.fillRect(win.x - 2, win.y - 3, 3, 3);
    }

    // --- PIXEL ARCHED FRONT DOOR ---
    // Stone Step
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-24, -4, 48, 4);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-22, -3, 44, 3);

    // Wooden Door Frame
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-22, -48, 44, 46);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-19, -45, 38, 43);

    // Wood Planks
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-16, -42, 10, 40);
    ctx.fillRect(-3, -42, 10, 40);
    ctx.fillRect(10, -42, 7, 40);

    // Brass Wheel Knocker
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(8, -24, 6, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(9, -23, 2, 2);

    ctx.restore();
  },

  // 6. Squidward's Tiki Moai House 🗿 (Authentic 16-Bit Pixel Stone)
  drawTikiMoaiHouse(ctx, x, groundY) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Outer Dark Stone Pixel Outline
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-52, -182, 104, 182);

    // Main Slate Blue-Gray Stone Tower
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-48, -178, 96, 178);
    ctx.fillStyle = '#334155';
    ctx.fillRect(-44, -174, 88, 174);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-40, -170, 80, 168);

    // Chunky Heavy Eyebrow Overhang
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-56, -140, 112, 18);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-54, -138, 108, 14);
    ctx.fillStyle = '#334155';
    ctx.fillRect(-52, -136, 104, 8);

    // Two Deep-Set Porthole Eyes under the Brow
    for (const ex of [-24, 24]) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(ex - 12, -114, 24, 24);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(ex - 10, -112, 20, 20);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(ex - 7, -109, 14, 14);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(ex - 5, -107, 10, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ex - 4, -106, 3, 3);
    }

    // Iconic Stepped Stone Long Nose
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-14, -130, 28, 62);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-12, -128, 24, 58);
    ctx.fillStyle = '#334155';
    ctx.fillRect(-9, -126, 18, 54);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-6, -126, 6, 50); // Nose highlight

    // Side Ear Pillars
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-58, -122, 10, 44);
    ctx.fillRect(48, -122, 10, 44);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-56, -120, 6, 40);
    ctx.fillRect(50, -120, 6, 40);

    // Front Doorway
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-20, -44, 40, 44);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-16, -40, 32, 40);

    ctx.restore();
  },

  // 7. Patrick's Rock 🪨 (Authentic 16-Bit Pixel Art Dome)
  drawPatrickRock(ctx, x, groundY) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Stepped Pixel Boulder Outline
    const rockRows = [
      { y: -64, w: 40, h: 8 },
      { y: -56, w: 68, h: 10 },
      { y: -46, w: 90, h: 12 },
      { y: -34, w: 106, h: 14 },
      { y: -20, w: 116, h: 20 }
    ];

    ctx.fillStyle = '#450a0a';
    for (const r of rockRows) {
      ctx.fillRect(-r.w / 2 - 3, r.y - 2, r.w + 6, r.h + 4);
    }

    ctx.fillStyle = '#7f1d1d';
    for (const r of rockRows) {
      ctx.fillRect(-r.w / 2, r.y, r.w, r.h);
    }

    ctx.fillStyle = '#991b1b';
    for (const r of rockRows) {
      ctx.fillRect(-r.w / 2 + 4, r.y + 2, r.w - 8, r.h - 4);
    }

    // Top Pixel Highlight
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-18, -62, 36, 4);
    ctx.fillRect(-28, -52, 56, 4);

    // Bamboo Pole Weather Vane Antenna
    ctx.fillStyle = '#000000';
    ctx.fillRect(-3, -96, 6, 34);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-1.5, -94, 3, 30);

    // Red Arrow Vane
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-12, -92, 24, 6);
    ctx.fillRect(8, -95, 6, 12); // Arrowhead

    ctx.restore();
  },

  // 8. The Krusty Krab Restaurant 🦀 (Authentic 16-Bit Pixel Art)
  drawKrustyKrab(ctx, x, groundY) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Wooden Lobster Barrel Trap Building
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-94, -114, 188, 114);

    ctx.fillStyle = '#78350f';
    ctx.fillRect(-90, -110, 180, 110);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-86, -106, 172, 102);

    // Wooden Slat Ribs
    ctx.fillStyle = '#451a03';
    for (let lx = -86; lx <= 86; lx += 24) {
      ctx.fillRect(lx, -110, 6, 110);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(lx + 2, -110, 2, 110);
      ctx.fillStyle = '#451a03';
    }

    // Glass Front Window
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-68, -72, 136, 54);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-65, -69, 130, 48);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-62, -66, 124, 42);

    // Glass Glare
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fillRect(-50, -64, 20, 38);
    ctx.fillRect(-20, -64, 10, 38);

    // Clamshell Sign Pole
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-5, -170, 10, 60);

    // Clamshell Sign Board
    ctx.fillStyle = '#000000';
    ctx.fillRect(-56, -186, 112, 36);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-52, -182, 104, 28);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-48, -178, 96, 20);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('KRUSTY KRAB', 0, -164);

    ctx.restore();
  },

  // 9. Floating Jellyfish 🪼 (16-Bit Pixel Art)
  drawJellyfish(ctx, x, y, animTimer = 0) {
    ctx.save();
    const floatY = y + Math.sin(animTimer * 0.08) * 8;
    ctx.translate(Math.round(x), Math.round(floatY));

    const pulse = (Math.sin(animTimer * 0.1) + 1) / 2;

    // Stepped Pixel Jelly Dome
    ctx.fillStyle = '#831843';
    ctx.fillRect(-14 - pulse * 2, -14, 28 + pulse * 4, 14);

    ctx.fillStyle = '#db2777';
    ctx.fillRect(-12 - pulse * 2, -12, 24 + pulse * 4, 10);

    ctx.fillStyle = '#f472b6';
    ctx.fillRect(-8, -10, 16, 6);

    // Dangling Pixel Tentacles
    ctx.fillStyle = '#ec4899';
    for (let t = -10; t <= 10; t += 5) {
      const wave = Math.sin(animTimer * 0.15 + t) * 3;
      ctx.fillRect(t + wave, 0, 2, 12);
      ctx.fillRect(t - wave, 12, 2, 6);
    }

    ctx.restore();
  },

  // 10. Ocean Monster Hunter Game Booth 🎣👾 (16-Bit Pixel Art)
  drawMonsterHunterBooth(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Wooden / Coral Plank Counter
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-54, -48, 108, 48);

    ctx.fillStyle = '#0f766e';
    ctx.fillRect(-50, -45, 100, 45);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(-46, -42, 92, 40);

    // Countertop Ledge
    ctx.fillStyle = '#0d9488';
    ctx.fillRect(-56, -52, 112, 10);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(-54, -50, 108, 4);

    // Support Poles with Wrapped Seaweed
    for (const px of [-46, 40]) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px - 1, -120, 8, 70);
      ctx.fillStyle = '#134e4a';
      ctx.fillRect(px, -118, 6, 68);
      // Seaweed spiral
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(px - 2, -100, 10, 4);
      ctx.fillRect(px - 2, -80, 10, 4);
    }

    // Striped Scalloped Awning Canopy (Cyan & Coral Pink)
    const stripes = ['#06b6d4', '#f43f5e', '#06b6d4', '#f43f5e', '#06b6d4', '#f43f5e', '#06b6d4'];
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-62, -132, 124, 28);

    for (let i = 0; i < stripes.length; i++) {
      ctx.fillStyle = stripes[i];
      ctx.fillRect(-58 + i * 16, -130, 16, 24);
      // Scalloped pixel fringe
      ctx.fillRect(-58 + i * 16 + 2, -106, 12, 4);
    }

    // Glowing Monster Hunter Sign Board
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-52, -162, 104, 26);
    ctx.fillStyle = '#042f2e';
    ctx.fillRect(-49, -159, 98, 20);

    const signPulse = (Math.sin(animTimer * 0.1) + 1) / 2;
    ctx.fillStyle = `rgba(111, 227, 200, ${0.8 + signPulse * 0.2})`;
    ctx.font = 'bold 7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MONSTER HUNT', 0, -145);

    // Animated Decorative Pixel Monster Fish in Tank on Counter
    const floatY = Math.sin(animTimer * 0.12) * 3;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-18, -80, 36, 26);
    ctx.fillStyle = 'rgba(6, 182, 212, 0.4)';
    ctx.fillRect(-16, -78, 32, 22);

    // Mini swimming fish
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(-8, -70 + floatY, 12, 6);
    ctx.fillRect(4, -72 + floatY, 4, 10); // tail
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -71 + floatY, 2, 2); // eye

    ctx.restore();
  },

  // 11. Pixel Art Fish SVG Generator (16-Bit Style)
  getPixelFishSVG(facingLeft = false) {
    const flip = facingLeft ? 'style="transform: scaleX(-1);"' : '';
    return `
    <svg width="64" height="40" viewBox="0 0 64 40" ${flip} shape-rendering="crispEdges">
      <!-- Dark Pixel Outline -->
      <rect x="6" y="16" width="4" height="8" fill="#042f2e" />
      <rect x="2" y="12" width="6" height="4" fill="#042f2e" />
      <rect x="2" y="24" width="6" height="4" fill="#042f2e" />
      <rect x="0" y="8" width="4" height="6" fill="#042f2e" />
      <rect x="0" y="26" width="4" height="6" fill="#042f2e" />

      <rect x="10" y="12" width="40" height="16" fill="#042f2e" />
      <rect x="14" y="8" width="32" height="24" fill="#042f2e" />
      <rect x="20" y="4" width="16" height="32" fill="#042f2e" />
      <rect x="50" y="14" width="6" height="12" fill="#042f2e" />
      <rect x="56" y="16" width="4" height="8" fill="#042f2e" />

      <!-- Body Base Cyan -->
      <rect x="12" y="14" width="36" height="12" fill="#0284c7" />
      <rect x="16" y="10" width="28" height="20" fill="#0284c7" />
      <rect x="22" y="6" width="12" height="28" fill="#0284c7" />

      <!-- Top Highlights -->
      <rect x="18" y="10" width="24" height="4" fill="#38bdf8" />
      <rect x="22" y="6" width="10" height="4" fill="#7dd3fc" />

      <!-- Dorsal & Ventral Fins -->
      <rect x="22" y="2" width="8" height="4" fill="#0ea5e9" />
      <rect x="24" y="0" width="4" height="2" fill="#38bdf8" />
      <rect x="22" y="34" width="8" height="4" fill="#0369a1" />

      <!-- Tail Fin -->
      <rect x="4" y="14" width="4" height="12" fill="#0284c7" />
      <rect x="2" y="10" width="4" height="6" fill="#0ea5e9" />
      <rect x="2" y="24" width="4" height="6" fill="#0369a1" />

      <!-- Side Fin -->
      <rect x="26" y="20" width="8" height="6" fill="#0369a1" />
      <rect x="28" y="22" width="6" height="4" fill="#38bdf8" />

      <!-- Big Eye -->
      <rect x="42" y="12" width="8" height="8" fill="#ffffff" />
      <rect x="46" y="14" width="4" height="6" fill="#0f172a" />
      <rect x="44" y="12" width="2" height="2" fill="#ffffff" />

      <!-- Scales & Gill -->
      <rect x="36" y="16" width="2" height="8" fill="#0369a1" />
      <rect x="28" y="14" width="2" height="2" fill="#7dd3fc" />
      <rect x="32" y="18" width="2" height="2" fill="#7dd3fc" />
      <rect x="24" y="18" width="2" height="2" fill="#7dd3fc" />
    </svg>`;
  },

  // 12. Pixel Art Angry Monster SVG Generator (16-Bit Style)
  getPixelMonsterSVG(facingLeft = false) {
    const flip = facingLeft ? 'style="transform: scaleX(-1);"' : '';
    return `
    <svg width="64" height="40" viewBox="0 0 64 40" ${flip} shape-rendering="crispEdges">
      <!-- Dark Red Outline -->
      <rect x="4" y="14" width="6" height="12" fill="#450a0a" />
      <rect x="0" y="8" width="6" height="8" fill="#450a0a" />
      <rect x="0" y="24" width="6" height="8" fill="#450a0a" />
      <rect x="10" y="10" width="40" height="20" fill="#450a0a" />
      <rect x="14" y="6" width="32" height="28" fill="#450a0a" />
      <rect x="20" y="2" width="18" height="36" fill="#450a0a" />
      <rect x="50" y="12" width="8" height="16" fill="#450a0a" />
      <rect x="58" y="16" width="4" height="8" fill="#450a0a" />

      <!-- Spiky Dorsal Fins (Red/Black) -->
      <rect x="18" y="0" width="4" height="6" fill="#dc2626" />
      <rect x="24" y="-2" width="4" height="8" fill="#ef4444" />
      <rect x="30" y="0" width="4" height="6" fill="#dc2626" />
      <rect x="20" y="34" width="6" height="6" fill="#7f1d1d" />
      <rect x="28" y="34" width="6" height="6" fill="#7f1d1d" />

      <!-- Body Fiery Red -->
      <rect x="12" y="12" width="36" height="16" fill="#dc2626" />
      <rect x="16" y="8" width="28" height="24" fill="#dc2626" />
      <rect x="22" y="4" width="14" height="32" fill="#ef4444" />
      <rect x="16" y="8" width="24" height="4" fill="#f87171" />

      <!-- Spiky Tail -->
      <rect x="2" y="10" width="4" height="6" fill="#ef4444" />
      <rect x="2" y="24" width="4" height="6" fill="#991b1b" />
      <rect x="6" y="16" width="4" height="8" fill="#dc2626" />

      <!-- Angry Slanted Eyebrow -->
      <rect x="38" y="8" width="12" height="3" fill="#450a0a" />
      <rect x="46" y="11" width="4" height="3" fill="#450a0a" />

      <!-- Glowing Fiery Eye -->
      <rect x="40" y="12" width="8" height="7" fill="#fef08a" />
      <rect x="44" y="14" width="4" height="5" fill="#7f1d1d" />
      <rect x="46" y="15" width="2" height="3" fill="#000000" />

      <!-- Menacing Open Mouth & Sharp White Fangs -->
      <rect x="38" y="22" width="16" height="8" fill="#450a0a" />
      <rect x="40" y="24" width="12" height="5" fill="#7f1d1d" />

      <!-- Sharp Top & Bottom Fangs -->
      <rect x="40" y="22" width="2" height="3" fill="#ffffff" />
      <rect x="44" y="22" width="2" height="4" fill="#ffffff" />
      <rect x="48" y="22" width="2" height="3" fill="#ffffff" />
      <rect x="42" y="27" width="2" height="3" fill="#ffffff" />
      <rect x="46" y="27" width="2" height="3" fill="#ffffff" />
    </svg>`;
  },

  // 13. Ocean Ascension Giant Bubble Geyser 🫧 (Ocean to Nether Transition)
  drawOceanAscensionBubble(ctx, x, groundY, animTimer = 0, isSealed = false) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Sea Vent Rock Base
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-34, -20, 68, 20);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-30, -18, 60, 18);
    ctx.fillStyle = '#0d9488';
    ctx.fillRect(-26, -14, 52, 14);

    const pulse = (Math.sin(animTimer * 0.1) + 1) / 2;

    if (isSealed) {
      // Sealed Red Laser / Energy Seal
      ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
      ctx.fillRect(-32, -140, 64, 140);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(-32, -140, 64, 140);

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LOCKED (3★)', 0, -148);
    } else {
      // Unsealed Glowing Giant Ascension Bubble
      const floatY = -80 + Math.sin(animTimer * 0.08) * 8;
      const bubbleGrad = ctx.createRadialGradient(0, floatY, 5, 0, floatY, 36);
      bubbleGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      bubbleGrad.addColorStop(0.4, 'rgba(111, 227, 200, 0.6)');
      bubbleGrad.addColorStop(0.8, 'rgba(255, 110, 78, 0.4)');
      bubbleGrad.addColorStop(1, 'rgba(111, 227, 200, 0.1)');

      ctx.fillStyle = bubbleGrad;
      ctx.beginPath();
      ctx.arc(0, floatY, 34 + pulse * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6fe3c8';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Glint highlight
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-14, floatY - 20, 8, 4);
      ctx.fillRect(-18, floatY - 14, 4, 8);

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ASCEND 🫧', 0, floatY - 45);
    }

    ctx.restore();
  },

  // 14. Nether Obsidian Portal 🌌 (16-Bit Minecraft/Terraria Style with Stepped Basalt Base)
  drawNetherPortal(ctx, x, groundY, animTimer = 0, isSealed = false, label = null) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Stepped Dark Basalt Base Platform (as seen in image)
    ctx.fillStyle = '#0a0608';
    ctx.fillRect(-72, -12, 144, 12);
    ctx.fillStyle = '#1c1017';
    ctx.fillRect(-68, -10, 136, 10);
    ctx.fillStyle = '#2d1824';
    ctx.fillRect(-64, -8, 128, 6);

    // Obsidian Frame (Chunky 16-bit pixel blocks with purple glints)
    const obsDark = '#09050d';
    const obsMid = '#170c24';
    const obsGlint = '#3b1854';
    const obsBright = '#6b21a8';

    // 4 Blocks wide (128px), 5 Blocks high (160px)
    // Left Pillar (x: -64 to -32) & Right Pillar (x: 32 to 64)
    for (let py = -160; py <= -32; py += 32) {
      // Left Obsidian Block
      ctx.fillStyle = obsDark;
      ctx.fillRect(-64, py, 32, 32);
      ctx.fillStyle = obsMid;
      ctx.fillRect(-62, py + 2, 28, 28);
      ctx.fillStyle = obsGlint;
      ctx.fillRect(-62, py + 2, 8, 8);
      ctx.fillRect(-44, py + 16, 6, 6);
      ctx.fillStyle = obsBright;
      ctx.fillRect(-60, py + 4, 3, 3);

      // Right Obsidian Block
      ctx.fillStyle = obsDark;
      ctx.fillRect(32, py, 32, 32);
      ctx.fillStyle = obsMid;
      ctx.fillRect(34, py + 2, 28, 28);
      ctx.fillStyle = obsGlint;
      ctx.fillRect(34, py + 2, 8, 8);
      ctx.fillRect(52, py + 16, 6, 6);
      ctx.fillStyle = obsBright;
      ctx.fillRect(36, py + 4, 3, 3);
    }

    // Top Header & Bottom Threshold Blocks
    for (const py of [-160, 0]) {
      for (const px of [-32, 0]) {
        ctx.fillStyle = obsDark;
        ctx.fillRect(px, py, 32, 32);
        ctx.fillStyle = obsMid;
        ctx.fillRect(px + 2, py + 2, 28, 28);
        ctx.fillStyle = obsGlint;
        ctx.fillRect(px + 2, py + 2, 6, 6);
        ctx.fillStyle = obsBright;
        ctx.fillRect(px + 3, py + 3, 2, 2);
      }
    }

    if (isSealed) {
      // Dark Unlit Portal Interior
      ctx.fillStyle = '#050208';
      ctx.fillRect(-32, -128, 64, 128);

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SEALED (4★)', 0, -170);
    } else {
      // Swirling Purple/Magenta Nether Energy Field (Authentic 16-Bit Vertical Striations)
      const portalGrad = ctx.createLinearGradient(0, -128, 0, 0);
      portalGrad.addColorStop(0, '#3b0764');
      portalGrad.addColorStop(0.3, '#701a75');
      portalGrad.addColorStop(0.6, '#c026d3');
      portalGrad.addColorStop(0.85, '#d946ef');
      portalGrad.addColorStop(1, '#4a044e');

      ctx.fillStyle = portalGrad;
      ctx.fillRect(-32, -128, 64, 128);

      // Shimmering Vertical Plasma Bands
      const wave1 = Math.sin(animTimer * 0.12) * 6;
      const wave2 = Math.cos(animTimer * 0.09) * 8;

      ctx.fillStyle = 'rgba(232, 121, 249, 0.45)';
      ctx.fillRect(-22 + wave1, -128, 14, 128);
      ctx.fillStyle = 'rgba(250, 232, 255, 0.6)';
      ctx.fillRect(4 + wave2, -128, 10, 128);

      // Swirling Floating Nether Magic Sparks
      for (let i = 0; i < 9; i++) {
        const px = -28 + ((i * 19 + animTimer * 3) % 56);
        const py = -124 + ((i * 27 + animTimer * 5) % 116);
        ctx.fillStyle = (i % 2 === 0) ? '#f5d0fe' : '#ffffff';
        ctx.fillRect(px, py, 4, 6);
      }

      // Portal Label Tag
      const displayLabel = label || 'NETHER PORTAL';
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(displayLabel, 0, -170);
    }

    ctx.restore();
  },

  // 15. Vertical Cascading Lava Waterfall Stream 🔥 (Minecraft/Terraria style)
  drawLavaWaterfall(ctx, x, topY, bottomY, animTimer = 0) {
    ctx.save();
    const height = bottomY - topY;

    // Dark Lava Rock Conduit / Nozzle at ceiling
    ctx.fillStyle = '#1c0a0d';
    ctx.fillRect(x - 14, topY - 10, 28, 14);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(x - 10, topY - 8, 20, 10);
    ctx.fillStyle = '#ff7700';
    ctx.fillRect(x - 6, topY - 4, 12, 6);

    // Glowing Vertical Lava Stream (16px wide)
    // Outer Glow / Border
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(x - 9, topY, 18, height);

    // Main Orange Lava Body
    ctx.fillStyle = '#ff2a00';
    ctx.fillRect(x - 7, topY, 14, height);

    // Hot Bright Core
    ctx.fillStyle = '#ff7700';
    ctx.fillRect(x - 5, topY, 10, height);
    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(x - 2, topY, 4, height);

    // Stepped Flowing Magma Droplets animation
    for (let i = 0; i < 8; i++) {
      const dropY = topY + ((animTimer * 5 + i * 36) % height);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 1, dropY, 2, 6);
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(x - 3, dropY + 2, 6, 4);
    }

    // Boiling Splash & Sparks at Lava Lake impact
    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(x - 18, bottomY - 6, 36, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 10, bottomY - 8, 20, 4);

    for (let s = 0; s < 4; s++) {
      const sparkX = x + Math.sin(animTimer * 0.2 + s) * 14;
      const sparkY = bottomY - 12 - ((animTimer * 2 + s * 10) % 24);
      ctx.fillStyle = (s % 2 === 0) ? '#ffcc00' : '#ffffff';
      ctx.fillRect(sparkX, sparkY, 3, 3);
    }

    ctx.restore();
  },

  // 16. Pixelated Ground Fire Flame 🔥
  drawPixelFire(ctx, x, y, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    const flicker = Math.floor(animTimer / 4) % 3;

    // Dark Base Coal
    ctx.fillStyle = '#1c0a0d';
    ctx.fillRect(-6, -2, 12, 4);

    // Red Outer Flame
    ctx.fillStyle = '#dc2626';
    if (flicker === 0) {
      ctx.fillRect(-6, -12, 12, 10);
      ctx.fillRect(-4, -16, 8, 6);
      ctx.fillRect(-2, -20, 4, 4);
    } else if (flicker === 1) {
      ctx.fillRect(-7, -14, 14, 12);
      ctx.fillRect(-5, -18, 10, 6);
      ctx.fillRect(-1, -22, 4, 4);
    } else {
      ctx.fillRect(-6, -13, 12, 11);
      ctx.fillRect(-3, -17, 8, 6);
      ctx.fillRect(-3, -21, 4, 4);
    }

    // Orange Middle Flame
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-4, -10, 8, 8);
    ctx.fillRect(-2, -14, 4, 6);

    // Yellow / White Core
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-2, -6, 4, 5);
    ctx.fillRect(-1, -10, 2, 4);

    ctx.restore();
  },

  // 17. Nether Volcano Altar Booth (Game 7: Volcano Pattern Recall)
  drawVolcanoAltarBooth(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Stepped Blackstone Altar Base (16-Bit Blocks)
    ctx.fillStyle = '#080405';
    ctx.fillRect(-68, -52, 136, 52);
    ctx.fillStyle = '#1b0f14';
    ctx.fillRect(-64, -48, 128, 48);
    ctx.fillStyle = '#3b1c24';
    ctx.fillRect(-60, -44, 120, 44);

    // Magma Inlay Veins on Base
    const pulse = (Math.sin(animTimer * 0.15) + 1) / 2;
    ctx.fillStyle = `rgba(255, 119, 0, ${0.7 + pulse * 0.3})`;
    ctx.fillRect(-50, -28, 100, 6);
    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(-38, -26, 76, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-20, -26, 40, 1);

    // Crying Obsidian Pillars with Soul Torches
    for (const px of [-56, 44]) {
      ctx.fillStyle = '#0d0612';
      ctx.fillRect(px, -140, 14, 90);
      ctx.fillStyle = '#220e30';
      ctx.fillRect(px + 2, -138, 10, 86);
      // Purple crying obsidian tear
      ctx.fillStyle = '#c026d3';
      ctx.fillRect(px + 4, -105 + ((animTimer * 2) % 35), 4, 6);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(px + 5, -103 + ((animTimer * 2) % 35), 2, 2);

      // Soul Fire Torch (Cyan flame)
      ctx.fillStyle = '#083344';
      ctx.fillRect(px, -152, 14, 12);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(px + 1, -156, 12, 12);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(px + 3, -160, 8, 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 5, -162, 4, 4);
    }

    // Glowing Lava Altar Sign Board
    ctx.fillStyle = '#080405';
    ctx.fillRect(-62, -175, 124, 32);
    ctx.fillStyle = '#1b0f14';
    ctx.fillRect(-58, -171, 116, 24);

    ctx.fillStyle = '#ffcc00';
    ctx.font = 'bold 7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VOLCANO RECALL', 0, -155);

    // Glowing 3x3 Mini Grid Hologram on Counter
    const gridX = -18;
    const gridY = -84;
    ctx.fillStyle = '#080405';
    ctx.fillRect(gridX - 4, gridY - 4, 42, 36);

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const isLit = ((r + c + Math.floor(animTimer / 18)) % 3 === 0);
        ctx.fillStyle = isLit ? '#ffcc00' : '#3b1c24';
        ctx.fillRect(gridX + c * 12, gridY + r * 10, 10, 8);
        if (isLit) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(gridX + c * 12 + 2, gridY + r * 10 + 2, 3, 2);
        }
      }
    }

    ctx.restore();
  },

  // 18. Minecraft Piglin NPC 🐷 (Chunky 16-Bit Pixel Art with Gold Helmet & Ingot)
  drawPiglin(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    const bob = Math.sin(animTimer * 0.12) * 2;
    ctx.translate(Math.round(x), Math.round(groundY + bob));

    // Gold Boots & Legs
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-10, -12, 8, 12);
    ctx.fillRect(2, -10, 8, 12);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-10, -6, 8, 6);
    ctx.fillRect(2, -6, 8, 6);

    // Brown Leather Tunic & Golden Belt Buckle
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-12, -32, 24, 20);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-10, -30, 20, 16);
    // Gold Belt
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-12, -16, 24, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-2, -17, 6, 6);

    // Piglin Head (16-Bit Peach Pink)
    ctx.fillStyle = '#9f1239';
    ctx.fillRect(-14, -54, 28, 22);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(-12, -52, 24, 18);
    ctx.fillStyle = '#fda4af';
    ctx.fillRect(-10, -50, 20, 14);

    // Floppy Pig Ears (Stepped pixel ears with bob)
    const earBob = Math.sin(animTimer * 0.15) * 2;
    ctx.fillStyle = '#be123c';
    ctx.fillRect(-18, -48 + earBob, 6, 14);
    ctx.fillRect(12, -48 - earBob, 6, 14);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(-16, -46 + earBob, 4, 10);
    ctx.fillRect(14, -46 - earBob, 4, 10);

    // Snout with White 3D Tusks
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(-8, -40, 16, 10);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(-6, -38, 12, 6);

    // Left & Right Tusks
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-10, -38, 3, 6);
    ctx.fillRect(-9, -41, 2, 3);
    ctx.fillRect(7, -38, 3, 6);
    ctx.fillRect(7, -41, 2, 3);

    // Pure White Eyes with Black Pupils
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-10, -48, 6, 6);
    ctx.fillRect(4, -48, 6, 6);
    ctx.fillStyle = '#000000';
    ctx.fillRect(-8, -46, 3, 3);
    ctx.fillRect(4, -46, 3, 3);

    // Holding Golden Ingot with Pixel Shimmer 🪙
    ctx.fillStyle = '#b45309';
    ctx.fillRect(12, -34, 12, 8);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(13, -33, 10, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(14, -33, 4, 2);

    ctx.restore();
  },

  // 19. Minecraft Strider in Lava 🦎 (Chunky 16-Bit Pixel Art)
  drawStrider(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    const bob = Math.sin(animTimer * 0.1) * 4;
    ctx.translate(Math.round(x), Math.round(groundY + bob));

    // Two Tall Skinny Dark Red Legs
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(-14, -26, 8, 26);
    ctx.fillRect(6, -26, 8, 26);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-12, -24, 4, 24);
    ctx.fillRect(8, -24, 4, 24);

    // Chunky Big Red Head/Body (36x34px)
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-20, -60, 40, 36);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-18, -58, 36, 32);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-16, -56, 32, 28);

    // Stepped Drooping Face Hairs / Tendrils
    const hairWave = Math.sin(animTimer * 0.12) * 2;
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-26, -46 + hairWave, 6, 18);
    ctx.fillRect(-23, -40 + hairWave, 6, 20);
    ctx.fillRect(17, -40 - hairWave, 6, 20);
    ctx.fillRect(20, -46 - hairWave, 6, 18);

    // Big Derpy White Eyes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-14, -50, 10, 10);
    ctx.fillRect(4, -50, 10, 10);
    ctx.fillStyle = '#000000';
    ctx.fillRect(-11, -47, 5, 5);
    ctx.fillRect(6, -47, 5, 5);

    // Sad Shivering Pixel Mouth
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(-8, -34, 16, 4);

    ctx.restore();
  },

  // 20. Minecraft Blaze Guardian 🔥 (16-Bit Pixel Art with Orbiting Rods)
  drawBlaze(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    const floatY = -65 + Math.sin(animTimer * 0.12) * 8;
    ctx.translate(Math.round(x), Math.round(groundY + floatY));

    // Dark Smoke Cloud Puffs
    for (let s = 0; s < 3; s++) {
      const sx = Math.sin(animTimer * 0.1 + s) * 8;
      const sy = 12 + s * 8;
      ctx.fillStyle = (s === 0) ? '#1c1917' : '#44403c';
      ctx.fillRect(-10 + sx, sy, 20, 8);
    }

    // Yellow-Orange Blaze Head Cube
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-12, -22, 24, 24);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-10, -20, 20, 20);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-8, -18, 16, 16);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-6, -16, 8, 4);

    // Glowing Eyes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-8, -14, 5, 5);
    ctx.fillRect(3, -14, 5, 5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-6, -13, 3, 3);
    ctx.fillRect(5, -13, 3, 3);

    // 4 Orbiting 16-Bit Blaze Rods with Yellow Cores
    for (let r = 0; r < 4; r++) {
      const angle = (animTimer * 0.08) + (r * (Math.PI / 2));
      const rx = Math.cos(angle) * 26;
      const ry = Math.sin(angle) * 10 - 4;

      // Dark Border
      ctx.fillStyle = '#78350f';
      ctx.fillRect(rx - 3, ry - 12, 6, 24);
      // Bright Orange
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(rx - 2, ry - 10, 4, 20);
      // Glowing Yellow
      ctx.fillStyle = '#facc15';
      ctx.fillRect(rx - 1, ry - 8, 2, 16);
    }

    ctx.restore();
  },

  // 21. Minecraft Giant Jungle Tree 🌴 (16-Bit Pixel Art with Vines & Cocoa Pods)
  drawJungleTree(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Thick Jungle Wood Trunk (32px wide, 180px tall)
    ctx.fillStyle = '#3f2212';
    ctx.fillRect(-20, -180, 40, 180);
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(-16, -178, 32, 178);

    // Bark Stepped Pixel Ridges
    ctx.fillStyle = '#26140a';
    for (let y = -170; y < 0; y += 24) {
      ctx.fillRect(-14, y, 8, 12);
      ctx.fillRect(4, y + 10, 8, 12);
    }

    // Hanging Green Pixel Vines on Trunk
    ctx.fillStyle = '#166534';
    ctx.fillRect(-22, -140, 6, 80);
    ctx.fillRect(16, -120, 6, 70);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(-20, -138, 4, 76);
    ctx.fillRect(18, -118, 4, 66);

    // Hanging Cocoa Pods 🍫
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-22, -90, 8, 12);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-20, -88, 6, 8);

    ctx.fillStyle = '#78350f';
    ctx.fillRect(14, -60, 8, 12);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(16, -58, 6, 8);

    // Giant Stepped Canopy Leaves (120x80px)
    // Dark Shadow Leaves
    ctx.fillStyle = '#14532d';
    ctx.fillRect(-64, -240, 128, 70);
    ctx.fillRect(-80, -220, 160, 40);

    // Mid Emerald Leaves
    ctx.fillStyle = '#15803d';
    ctx.fillRect(-60, -236, 120, 62);
    ctx.fillRect(-76, -216, 152, 32);

    // Bright Top Highlight Leaves
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(-52, -232, 104, 20);
    ctx.fillRect(-40, -244, 80, 14);

    // Dangling pixel leaves from canopy
    for (let lx = -60; lx <= 60; lx += 20) {
      const drop = (Math.sin(animTimer * 0.08 + lx) * 3 + 6);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(lx, -170, 8, drop);
    }

    ctx.restore();
  },

  // 22. Minecraft Pixel Parrot 🦜
  drawJungleParrot(ctx, x, y, animTimer = 0) {
    ctx.save();
    const bob = Math.sin(animTimer * 0.15) * 2;
    ctx.translate(Math.round(x), Math.round(y + bob));

    // Perched Red/Blue/Yellow Tropical Feathers
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-4, -14, 10, 16);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-2, -12, 8, 12);

    // Blue Wing
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-6, -10, 4, 12);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-5, -8, 2, 8);

    // Yellow Crest & Tail
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-2, -18, 4, 6);
    ctx.fillRect(-1, 2, 4, 10);

    // Beak & Eye
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(6, -11, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(2, -13, 3, 3);
    ctx.fillStyle = '#000000';
    ctx.fillRect(3, -12, 2, 2);

    ctx.restore();
  },

  // 23. Minecraft Pixel Ocelot / Jungle Cat 🐆
  drawJungleOcelot(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Yellow/Tan Body with Brown Spots
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-14, -16, 28, 12);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-12, -14, 24, 8);

    // Black/Brown Spots
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-8, -13, 3, 3);
    ctx.fillRect(-2, -11, 3, 3);
    ctx.fillRect(4, -13, 3, 3);

    // Legs
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-12, -4, 4, 4);
    ctx.fillRect(-6, -4, 4, 4);
    ctx.fillRect(4, -4, 4, 4);
    ctx.fillRect(10, -4, 4, 4);

    // Head with Pointy Ears
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(12, -22, 12, 10);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(12, -26, 4, 4); // Left Ear
    ctx.fillRect(20, -26, 4, 4); // Right Ear

    // Green Eyes
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(16, -19, 3, 3);
    ctx.fillRect(21, -19, 3, 3);
    ctx.fillStyle = '#000000';
    ctx.fillRect(17, -18, 2, 2);
    ctx.fillRect(22, -18, 2, 2);

    // Swaying Tail
    const tailAngle = Math.sin(animTimer * 0.12) * 4;
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-18, -18 + tailAngle, 6, 4);
    ctx.fillRect(-22, -22 + tailAngle, 6, 4);

    ctx.restore();
  },

  // 24. Minecraft Pixel Panda 🐼 (Nibbling Bamboo)
  drawJunglePanda(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    const bob = Math.sin(animTimer * 0.08) * 2;
    ctx.translate(Math.round(x), Math.round(groundY + bob));

    // Chunky Black & White Block Body (28x22px)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-14, -22, 28, 22);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-10, -20, 20, 18);

    // Black Legs
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-12, -6, 6, 6);
    ctx.fillRect(6, -6, 6, 6);

    // Panda Head (20x18px)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-10, -38, 20, 18);

    // Black Ears
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-12, -42, 6, 6);
    ctx.fillRect(6, -42, 6, 6);

    // Black Eye Patches with Cute Eyes
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-8, -32, 6, 6);
    ctx.fillRect(2, -32, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-7, -31, 2, 2);
    ctx.fillRect(3, -31, 2, 2);

    // Black Snout
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-3, -24, 6, 3);

    // Green Bamboo Stalk in Hands 🎋
    ctx.fillStyle = '#15803d';
    ctx.fillRect(6, -30, 4, 26);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(7, -28, 2, 22);
    // Bamboo leaves
    ctx.fillRect(10, -32, 6, 4);
    ctx.fillRect(2, -22, 5, 3);

    ctx.restore();
  },

  // 25. Jungle Canopy Jump Booth (Game 8: Vine Timing Challenge)
  drawCanopyJumpBooth(ctx, x, groundY, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    // Mossy Stone Brick Altar Base
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-64, -50, 128, 50);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-60, -46, 120, 46);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(-56, -42, 112, 40);

    // Hanging Vines
    ctx.fillStyle = '#22c55e';
    for (let vx = -48; vx <= 48; vx += 16) {
      ctx.fillRect(vx, -20, 4, 18);
      ctx.fillRect(vx - 2, -10, 8, 4);
    }

    // Wooden Support Pillars
    for (const px of [-54, 44]) {
      ctx.fillStyle = '#26140a';
      ctx.fillRect(px, -135, 12, 85);
      ctx.fillStyle = '#5c3317';
      ctx.fillRect(px + 2, -133, 8, 81);

      // Gold Lantern on top
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(px, -145, 12, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 3, -143, 6, 6);
    }

    // Glowing Sign Board
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(-60, -170, 120, 30);
    ctx.fillStyle = '#065f46';
    ctx.fillRect(-56, -166, 112, 22);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CANOPY JUMP', 0, -152);

    // Swaying Vine Display in Booth
    const vineSway = Math.sin(animTimer * 0.1) * 8;
    ctx.fillStyle = '#166534';
    ctx.fillRect(-2 + vineSway * 0.5, -90, 4, 38);
    // Hanging Monkey Icon
    ctx.fillStyle = '#854d0e';
    ctx.fillRect(-6 + vineSway, -56, 12, 10);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(-2 + vineSway, -54, 6, 6);

    ctx.restore();
  },

  // 26. Expedition Jeep 🚙 (Return to Carnival Finale Vehicle)
  drawExpeditionJeep(ctx, x, groundY, animTimer = 0, isSealed = false) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));

    if (isSealed) {
      // Locked Laser Barrier
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.fillRect(-70, -100, 140, 100);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(-70, -100, 140, 100);

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LOCKED (5★)', 0, -110);
    } else {
      // Glowing Ready Sign
      const pulse = (Math.sin(animTimer * 0.1) + 1) / 2;
      ctx.fillStyle = `rgba(52, 211, 153, ${0.8 + pulse * 0.2})`;
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BOARD JEEP 🚙', 0, -105);
    }

    // 16-Bit Safari Jungle Jeep (Olive Green / Gold)
    // Dark Chassis Base
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-54, -28, 108, 18);

    // Olive Green Jeep Body
    ctx.fillStyle = '#3f6212';
    ctx.fillRect(-50, -46, 100, 24);
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(-48, -44, 96, 20);

    // Front Hood & Grille (facing right)
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(20, -42, 28, 18);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(44, -38, 6, 12); // Front Grille

    // Glowing Round Headlights (Right side)
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(46, -42, 4, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(47, -40, 2, 2);

    // Cabin Windshield & Windows
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-8, -62, 24, 18);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(-6, -60, 20, 14);

    // Heavy Duty Roll Cage (Black Iron Bars)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-38, -64, 4, 20);
    ctx.fillRect(16, -64, 4, 20);
    ctx.fillRect(-38, -66, 58, 4); // Roof Bar

    // Spare Tire on Back
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-58, -44, 10, 20);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-56, -40, 6, 12);

    // Two Big Chunky Mud Tires (with 16-bit rims)
    for (const tx of [-32, 28]) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(tx - 12, -22, 24, 22);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx - 10, -20, 20, 18);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(tx - 4, -14, 8, 8); // Gold Rim
    }

    ctx.restore();
  }
};

window.Sprites = Sprites;






