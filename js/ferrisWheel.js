// Dedicated Ferris Wheel System with Rideable Physics Gondolas & Carnival Lighting

class FerrisWheel {
  constructor(cx = 1460, cy = 310, radius = 140, gondolaCount = 8) {
    this.cx = cx;
    this.cy = cy;
    this.radius = radius;
    this.gondolaCount = gondolaCount;
    this.angle = 0;
    this.speed = 0.006;
    this.gondolas = [];
    this.colors = ['#ef4444', '#3b82f6', '#fbbf24', '#22c55e', '#a855f7', '#f97316', '#14b8a6', '#ec4899'];

    this.cartWidth = 44;
    this.cartHeight = 28;

    this.initGondolas();
  }

  initGondolas() {
    this.gondolas = [];
    for (let i = 0; i < this.gondolaCount; i++) {
      this.gondolas.push({
        id: i,
        angleOffset: (i * Math.PI * 2) / this.gondolaCount,
        x: 0,
        y: 0,
        prevX: 0,
        prevY: 0,
        color: this.colors[i % this.colors.length],
        occupied: false
      });
    }
    this.updatePositions();
  }

  update() {
    this.angle += this.speed;
    if (this.angle > Math.PI * 2) {
      this.angle -= Math.PI * 2;
    }
    this.updatePositions();
  }

  updatePositions() {
    for (let i = 0; i < this.gondolaCount; i++) {
      const g = this.gondolas[i];
      g.prevX = g.x;
      g.prevY = g.y;

      const currentAngle = this.angle + g.angleOffset;
      g.x = this.cx + Math.cos(currentAngle) * this.radius;
      g.y = this.cy + Math.sin(currentAngle) * this.radius;
    }
  }

  checkPlayerCollision(player) {
    for (const g of this.gondolas) {
      const platLeft = g.x - this.cartWidth / 2;
      const platRight = g.x + this.cartWidth / 2;
      const platTop = g.y + 2;

      const playerFeet = player.y;
      const prevPlayerFeet = player.prevY;
      const playerWidth = 16;

      if (player.x + playerWidth / 2 >= platLeft && player.x - playerWidth / 2 <= platRight) {
        if (prevPlayerFeet <= platTop + 8 && playerFeet >= platTop - 8 && player.vy >= 0) {
          player.y = platTop;
          player.vy = 0;
          player.isGrounded = true;
          player.ridingPlatform = g;

          const dx = g.x - g.prevX;
          const dy = g.y - g.prevY;
          player.x += dx;
          player.y += dy;
          return true;
        }
      }
    }
    return false;
  }

  getLowestGondola() {
    let lowest = this.gondolas[0];
    for (const g of this.gondolas) {
      if (g.y > lowest.y) {
        lowest = g;
      }
    }
    return lowest;
  }

  draw(ctx, animTimer = 0) {
    ctx.save();
    ctx.translate(Math.round(this.cx), Math.round(this.cy));

    // Base Support A-Frame Legs (Extends down to ground level 475, which is +165 from cy=310)
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-115, 165);
    ctx.moveTo(0, 0);
    ctx.lineTo(115, 165);
    ctx.stroke();

    // Cross Braces
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-65, 90);
    ctx.lineTo(65, 90);
    ctx.moveTo(-90, 135);
    ctx.lineTo(90, 135);
    ctx.stroke();

    // Boarding Platform Ramp at Ground Level
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-50, 145, 100, 20);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-48, 147, 96, 5);

    // Dual Outer Rings
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.65, 0, Math.PI * 2);
    ctx.stroke();

    // Structural Spokes with Carnival Bulbs
    for (let i = 0; i < this.gondolaCount; i++) {
      const spokeAngle = this.angle + (i * Math.PI * 2) / this.gondolaCount;
      const sx = Math.cos(spokeAngle) * this.radius;
      const sy = Math.sin(spokeAngle) * this.radius;

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      // Flashing Carnival Fairy Bulbs
      const bulbColor = ((Math.floor(animTimer / 8) + i) % 2 === 0) ? '#fef08a' : '#ef4444';
      ctx.fillStyle = bulbColor;
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Mid-ring bulb
      ctx.fillStyle = ((Math.floor(animTimer / 8) + i + 1) % 2 === 0) ? '#38bdf8' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(sx * 0.65, sy * 0.65, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center Hub Wheel Cap
    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Draw Gondola Cabins
    for (const g of this.gondolas) {
      this.drawGondola(ctx, g, animTimer);
    }
  }

  drawGondola(ctx, g, animTimer) {
    ctx.save();
    ctx.translate(Math.round(g.x), Math.round(g.y));

    // Natural pendulum swinging
    const swing = Math.sin(this.angle * 2 + g.id) * 0.06;
    ctx.rotate(swing);

    // Hanger Rods
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-this.cartWidth / 2 + 5, 8);
    ctx.moveTo(0, 0);
    ctx.lineTo(this.cartWidth / 2 - 5, 8);
    ctx.stroke();

    // Canopy Roof
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-this.cartWidth / 2 - 2, 6, this.cartWidth + 4, 4);
    ctx.fillStyle = g.color;
    ctx.fillRect(-this.cartWidth / 2, 4, this.cartWidth, 3);

    // Cabin Body
    ctx.fillStyle = g.color;
    ctx.fillRect(-this.cartWidth / 2, 10, this.cartWidth, this.cartHeight - 6);

    // Windows with warm light
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-this.cartWidth / 2 + 5, 12, this.cartWidth - 10, 10);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.7)';
    ctx.fillRect(-this.cartWidth / 2 + 6, 13, this.cartWidth - 12, 8);

    // Passenger silhouette if occupied
    if (g.occupied) {
      ctx.fillStyle = '#1e1005';
      ctx.fillRect(-4, 15, 8, 6);
    }

    // Base Rim
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-this.cartWidth / 2, this.cartHeight + 4, this.cartWidth, 3);

    ctx.restore();
  }
}

window.FerrisWheel = FerrisWheel;
