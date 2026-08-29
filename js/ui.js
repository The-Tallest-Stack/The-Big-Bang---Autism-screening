// Stardew Carnival HUD, Interaction Bubbles, Fireworks Celebration & Toast Notifications

const UI = {
  tooltipEl: null,
  toastContainerEl: null,
  tokenCountEl: null,
  fireworks: [],

  init() {
    this.tooltipEl = document.getElementById('interactionTooltip');
    this.toastContainerEl = document.getElementById('toastContainer');
    this.tokenCountEl = document.getElementById('tokenCountDisplay');
  },

  updateHUD() {
    if (this.tokenCountEl && window.game && window.game.player) {
      this.tokenCountEl.textContent = window.game.player.starTokens;
    }
  },

  showPrompt(text, screenX, screenY) {
    if (!this.tooltipEl) return;
    this.tooltipEl.style.display = 'block';
    this.tooltipEl.style.left = `${screenX}px`;
    this.tooltipEl.style.top = `${screenY}px`;
    this.tooltipEl.innerHTML = text;
  },

  hidePrompt() {
    if (this.tooltipEl) {
      this.tooltipEl.style.display = 'none';
    }
  },

  showToast(msg) {
    if (!this.toastContainerEl) return;
    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.textContent = msg;
    this.toastContainerEl.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 2600);
  },

  // Launch fireworks at player position or world position
  launchFirework(worldX, worldY) {
    window.sound.playFirework();
    const colors = ['#ff4757', '#2ed573', '#1e90ff', '#ffa502', '#ffd32a', '#ff6b81', '#ffffff'];
    const burstCount = 28;
    const color = colors[Math.floor(Math.random() * colors.length)];

    for (let i = 0; i < burstCount; i++) {
      const angle = (i * Math.PI * 2) / burstCount + (Math.random() * 0.2);
      const speed = 2 + Math.random() * 4.5;
      this.fireworks.push({
        x: worldX,
        y: worldY - 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 3 + 2,
        color: color,
        life: 30,
        maxLife: 30
      });
    }
  },

  updateFireworks() {
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const f = this.fireworks[i];
      f.x += f.vx;
      f.y += f.vy;
      f.vy += 0.08; // gravity on sparks
      f.life--;
      if (f.life <= 0) {
        this.fireworks.splice(i, 1);
      }
    }
  },

  drawFireworks(ctx) {
    for (const f of this.fireworks) {
      const alpha = f.life / f.maxLife;
      ctx.fillStyle = f.color;
      ctx.globalAlpha = alpha;
      ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
    }
    ctx.globalAlpha = 1.0;
  }
};

window.UI = UI;
