// Player Physics Controller with Biome Physics, Scuba Buoyancy & Item Handlers

class Player {
  constructor(x = 180, y = 475) {
    this.x = x;
    this.y = y;
    this.prevX = x;
    this.prevY = y;
    this.width = 16;
    this.height = 36;

    // Movement Vectors
    this.vx = 0;
    this.vy = 0;
    this.facing = 1; // 1 = right, -1 = left

    // Physics Constants (Dynamically updated per Biome)
    this.baseSpeed = 3.2;
    this.sprintSpeed = 5.2;
    this.gravity = 0.38;
    this.jumpForce = -7.5;
    this.maxFall = 9.0;
    this.groundFriction = 0.80;
    this.airFriction = 0.92;

    // Jump Logic
    this.isGrounded = false;
    this.wasGrounded = false;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;
    this.dropThroughTimer = 0;
    this.animTimer = 0;

    // Riding / Interaction state
    this.isRiding = false;
    this.ridingGondola = null;
    this.ridingPlatform = null;

    // Equipment & Currency
    this.starTokens = 50;
    this.hat = 'straw';
    this.holdingSparkler = false;
    this.sparklerCount = 3;
    this.speedBoostTimer = 0;
    this.inventory = ['straw_hat', 'sparkler'];

    // Particles (Dust & Scuba Bubbles)
    this.particles = [];
  }

  update(keys, platforms, ferrisWheel) {
    this.animTimer++;
    this.prevX = this.x;
    this.prevY = this.y;

    this.updateParticles();

    // Biome-Specific Movement Tuning (Ocean = Sluggish Buoyant Physics)
    const isOcean = (window.game && window.game.world && window.game.world.currentBiome === 'ocean');
    if (isOcean) {
      this.gravity = 0.16;
      this.baseSpeed = 2.2;
      this.sprintSpeed = 3.6;
      this.jumpForce = -4.8;
      this.maxFall = 4.0;
      this.groundFriction = 0.82;
      this.airFriction = 0.94;

      if (this.animTimer % 14 === 0) {
        this.addBubble(this.x - this.facing * 6, this.y - 30);
      }
    } else {
      this.gravity = 0.38;
      this.baseSpeed = 3.2;
      this.sprintSpeed = 5.2;
      this.jumpForce = -7.5;
      this.maxFall = 9.0;
      this.groundFriction = 0.80;
      this.airFriction = 0.92;
    }

    if (this.speedBoostTimer > 0) {
      this.speedBoostTimer--;
    }

    // 1. Boarded Ferris Wheel Riding Mode
    if (this.isRiding && this.ridingGondola) {
      this.x = this.ridingGondola.x;
      this.y = this.ridingGondola.y + 14;
      this.vx = 0;
      this.vy = 0;
      this.isGrounded = true;

      if (keys['w'] || keys['arrowup'] || keys[' '] || keys['e']) {
        if (this.canDisembark) {
          this.isRiding = false;
          this.ridingGondola.occupied = false;
          this.ridingGondola = null;
          this.vy = this.jumpForce * 0.8;
          window.sound.playJump();
          this.canDisembark = false;
        }
      } else {
        this.canDisembark = true;
      }
      return;
    }

    // 2. Horizontal Movement
    const isShift = keys['shift'];
    const currentMaxSpeed = (this.speedBoostTimer > 0 || isShift) ? this.sprintSpeed : this.baseSpeed;
    let moveDir = 0;

    if (keys['a'] || keys['arrowleft']) {
      moveDir -= 1;
      this.facing = -1;
    }
    if (keys['d'] || keys['arrowright']) {
      moveDir += 1;
      this.facing = 1;
    }

    if (moveDir !== 0) {
      this.vx += moveDir * (this.isGrounded ? 0.75 : 0.48);
      this.vx = Math.max(-currentMaxSpeed, Math.min(currentMaxSpeed, this.vx));

      if (this.isGrounded && this.animTimer % 10 === 0) {
        if (isOcean) {
          this.addBubble(this.x, this.y - 10);
        } else {
          this.addDust(this.x - this.facing * 6, this.y, -this.facing * 0.6, -0.5);
        }
      }
    } else {
      this.vx *= this.isGrounded ? this.groundFriction : this.airFriction;
      if (Math.abs(this.vx) < 0.05) this.vx = 0;
    }

    // 3. Jump Buffering & Coyote Time
    if (this.isGrounded) {
      this.coyoteTimer = 6;
      if (!this.wasGrounded) {
        if (isOcean) {
          this.addBubble(this.x - 5, this.y - 15);
          this.addBubble(this.x + 5, this.y - 15);
        } else {
          this.addDust(this.x - 5, this.y, -1.2, -0.4);
          this.addDust(this.x + 5, this.y, 1.2, -0.4);
        }
        window.sound.playLand();
      }
    } else {
      if (this.coyoteTimer > 0) this.coyoteTimer--;
    }
    this.wasGrounded = this.isGrounded;

    if (keys['w'] || keys['arrowup'] || keys[' ']) {
      this.jumpBuffer = 6;
    } else {
      if (this.jumpBuffer > 0) this.jumpBuffer--;
    }

    // Drop through semi-solid platforms
    const isDownPressed = keys['s'] || keys['arrowdown'];
    if (isDownPressed && (keys['w'] || keys['arrowup'] || keys[' '])) {
      this.dropThroughTimer = 14;
      this.y += 3;
    }
    if (this.dropThroughTimer > 0) this.dropThroughTimer--;

    // Jump execution
    if (this.jumpBuffer > 0 && this.coyoteTimer > 0 && this.dropThroughTimer === 0) {
      this.vy = this.jumpForce;
      this.isGrounded = false;
      this.coyoteTimer = 0;
      this.jumpBuffer = 0;
      this.ridingPlatform = null;
      if (isOcean) {
        this.addBubble(this.x, this.y - 20);
      }
      window.sound.playJump();
    }

    // 4. Gravity & Max Fall
    this.vy += this.gravity;
    if (this.vy > this.maxFall) {
      this.vy = this.maxFall;
    }

    // 5. Integrate Position
    this.x += this.vx;
    this.y += this.vy;

    // Platform Collisions
    this.isGrounded = false;

    if (platforms) {
      for (const plat of platforms) {
        if (plat.type === 'solid') {
          // Solid Ground Collision
          if (this.y >= plat.y && this.prevY <= plat.y + 10 && this.x >= plat.x - 10 && this.x <= plat.x + plat.w + 10) {
            this.y = plat.y;
            this.vy = 0;
            this.isGrounded = true;
          }
        } else if (plat.type === 'semisolid') {
          // Elevated Boardwalks
          if (this.dropThroughTimer === 0) {
            const playerFeet = this.y;
            const prevPlayerFeet = this.prevY;
            const platTop = plat.y;

            if (this.x >= plat.x - 6 && this.x <= plat.x + plat.w + 6) {
              if (prevPlayerFeet <= platTop + 4 && playerFeet >= platTop - 4 && this.vy >= 0) {
                this.y = platTop;
                this.vy = 0;
                this.isGrounded = true;
              }
            }
          }
        }
      }
    }

    // Absolute Ground Safety Clamping
    const groundY = (window.game && window.game.world) ? window.game.world.groundY : 475;
    if (this.y > groundY) {
      this.y = groundY;
      this.vy = 0;
      this.isGrounded = true;
    }

    // 6. Collision with Ferris Wheel Gondolas
    if (ferrisWheel && this.dropThroughTimer === 0) {
      ferrisWheel.checkPlayerCollision(this);
    }

    // Boundaries across extended carnival, spaceship, or ocean
    if (window.game && window.game.world) {
      const currentBiome = window.game.world.currentBiome;
      if (currentBiome === 'carnival') {
        const hasToken1 = window.Telemetry && window.Telemetry.hasToken('eye_of_horus');
        if (!hasToken1) {
          if (this.x >= 2650) {
            this.x = 2650;
            this.vx = 0;
            if (this.animTimer % 90 === 0) {
              window.UI.showToast("🔒 Path to Space sealed! Win Token 1 at Simon Says Manor to break the barrier!");
            }
          }
        } else {
          this.x = Math.max(25, Math.min(3750, this.x));
        }
      } else if (currentBiome === 'spaceship') {
        const hasToken2 = window.Telemetry && window.Telemetry.hasToken('cosmic_ankh');
        if (!hasToken2) {
          if (this.x >= 1420) {
            this.x = 1420;
            this.vx = 0;
            if (this.animTimer % 90 === 0) {
              window.UI.showToast("🔒 Escape Capsules Sealed! Calibrate the Sorter to win Token 2!");
            }
          }
        } else {
          this.x = Math.max(25, Math.min(1700, this.x));
        }
      } else if (currentBiome === 'ocean') {
        this.x = Math.max(25, Math.min(2350, this.x));
      }
    }
  }

  boardFerrisWheel(gondola) {
    if (!gondola) return;
    this.isRiding = true;
    this.ridingGondola = gondola;
    gondola.occupied = true;
    this.canDisembark = false;
    window.sound.playCoin();
  }

  addDust(x, y, vx, vy) {
    for (let i = 0; i < 3; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 2,
        vx: vx + (Math.random() - 0.5) * 0.8,
        vy: vy + (Math.random() - 0.5) * 0.4,
        size: Math.floor(Math.random() * 3) + 2,
        color: '#d97706',
        life: 14,
        maxLife: 14
      });
    }
  }

  addBubble(x, y) {
    this.particles.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -0.8 - Math.random() * 0.7,
      size: Math.random() < 0.5 ? 3 : 2,
      color: 'rgba(224, 242, 254, 0.85)',
      life: 30,
      maxLife: 30
    });
  }

  addSparklerParticles(x, y) {
    const colors = ['#fef08a', '#f87171', '#38bdf8', '#fb923c', '#ffffff'];
    for (let i = 0; i < 2; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 2.5,
        vy: (Math.random() - 0.8) * 2.5,
        size: 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 20,
        maxLife: 20
      });
    }
  }

  launchSparkler() {
    if (this.sparklerCount > 0) {
      this.sparklerCount--;
      this.holdingSparkler = true;
      window.sound.playSparkle();
      window.UI.showToast(`✨ Sparkler ignited! (${this.sparklerCount} left)`);

      setTimeout(() => {
        this.holdingSparkler = false;
      }, 6000);
    } else {
      window.UI.showToast("⚠️ No sparklers left! Buy more at the Prize Booth.");
      window.sound.playHit();
    }
  }

  updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    if (this.holdingSparkler) {
      const sparkX = this.x + this.facing * 10;
      const sparkY = this.y - 20;
      this.addSparklerParticles(sparkX, sparkY);
    }
  }

  draw(ctx) {
    for (const p of this.particles) {
      const alpha = p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1.0;

    const currentBiome = (window.game && window.game.world) ? window.game.world.currentBiome : 'carnival';

    Sprites.drawPlayer(ctx, this.x, this.y, {
      facing: this.facing,
      isGrounded: this.isGrounded,
      vx: this.vx,
      vy: this.vy,
      animTimer: this.animTimer,
      hat: this.hat,
      holdingSparkler: this.holdingSparkler,
      isRiding: this.isRiding,
      biome: currentBiome
    });
  }
}

window.Player = Player;
