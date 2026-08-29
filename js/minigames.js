// Playable Carnival & Spaceship Mini-Games with 5 Assessment Tasks, Live Camera Vision, and 2x3 Egyptian Tablet

const MiniGames = {
  activeGame: null,

  // ==========================================
  // ANCIENT EGYPTIAN GOLDEN TABLET (2x3 FORMAT)
  // ==========================================
  tabletSlots: [
    { id: 'eye_of_horus', title: 'Eye of Horus', symbol: '𓂀', desc: 'Simon Says Manor (Stardew Carnival)', biome: 'carnival', x: 1880, y: 475, col: 1, row: 1 },
    { id: 'cosmic_ankh', title: 'Cosmic Solar Ankh', symbol: '☥', desc: 'Artifact Sorter (Spaceship Deck)', biome: 'spaceship', x: 600, y: 475, col: 2, row: 1 },
    { id: 'sacred_scarab', title: 'Sacred Scarab', symbol: '𓆣', desc: 'Monster Hunter: Fish School (Ocean Biome)', biome: 'ocean', x: 1040, y: 475, col: 1, row: 2 },
    { id: 'celestial_ibis', title: 'Celestial Ibis', symbol: '𓅃', desc: 'Volcano Pattern Recall (Nether Biome)', biome: 'nether', x: 1000, y: 475, col: 2, row: 2 },
    { id: 'golden_lotus', title: 'Golden Lotus', symbol: '𓆸', desc: 'Pixel Canopy Jump (Jungle Biome)', biome: 'jungle', x: 1000, y: 475, col: 1, row: 3 }
  ],

  openTabletModal(newlyAwardedToken = null) {
    const modal = document.getElementById('tabletModal');
    if (!modal) return;
    modal.style.display = 'flex';

    if (newlyAwardedToken) {
      window.sound.playCure();
      window.sound.playFanfare();
    }

    this.renderTabletUI(newlyAwardedToken);
  },

  renderTabletUI(newlyAwardedToken = null) {
    const grid = document.getElementById('tabletSlotsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const collectedTokens = (window.Telemetry && window.Telemetry.tokens) ? window.Telemetry.tokens : [];
    document.getElementById('tabletTokenCount').textContent = `${collectedTokens.length} / 5 TOKENS INSERTED`;

    for (const slot of this.tabletSlots) {
      const isOwned = collectedTokens.includes(slot.id);
      const isNew = (newlyAwardedToken === slot.id);

      const slotEl = document.createElement('div');
      slotEl.className = `tablet-slot ${isOwned ? 'slotted' : 'empty'} ${isNew ? 'new-token-pulse' : ''}`;
      
      if (isOwned) {
        slotEl.style.cursor = 'pointer';
        slotEl.title = `Click to Fast-Travel to ${slot.title} origin!`;
        slotEl.onclick = () => {
          if (window.game) {
            window.game.teleportToBiome(slot.biome, slot.x, slot.y);
          }
        };

        slotEl.innerHTML = `
          <div class="tablet-glyph-icon">${slot.symbol}</div>
          <div class="tablet-slot-title">${slot.title}</div>
          <div class="tablet-slot-desc" style="color:#22c55e; font-weight:bold;">✓ ${slot.desc}</div>
          <div style="font-size: 8px; color: #ffd700; font-weight: bold; margin-top: 4px; border: 1px solid #ffd700; padding: 2px 4px; border-radius: 3px; background: rgba(0,0,0,0.4); text-align:center;">✨ CLICK TO TELEPORT</div>
        `;
      } else {
        slotEl.innerHTML = `
          <div class="tablet-glyph-icon">⬚</div>
          <div class="tablet-slot-title">${slot.title}</div>
          <div class="tablet-slot-desc">${slot.desc}</div>
        `;
      }

      grid.appendChild(slotEl);
    }
  },

  // ==========================================
  // GAME 1: BALLOON DARTS (MOTOR COORDINATION & REACTION TIME)
  // ==========================================
  dartState: {
    canvas: null,
    ctx: null,
    dartsLeft: 3,
    balloons: [],
    particles: [],
    animId: null,
    score: 0,
    hits: 0,
    misses: 0,
    startTime: 0,
    aimTimes: []
  },

  openBalloonDarts(player) {
    this.activeGame = 'balloon_darts';
    const modal = document.getElementById('balloonModal');
    modal.style.display = 'flex';

    this.dartState.canvas = document.getElementById('balloonCanvas');
    this.dartState.ctx = this.dartState.canvas.getContext('2d');
    this.dartState.dartsLeft = 3;
    this.dartState.score = 0;
    this.dartState.hits = 0;
    this.dartState.misses = 0;
    this.dartState.aimTimes = [];
    this.dartState.startTime = performance.now();
    this.dartState.particles = [];

    document.getElementById('dartsCountDisplay').textContent = this.dartState.dartsLeft;
    document.getElementById('dartScoreDisplay').textContent = this.dartState.score;

    this.dartState.balloons = [];
    const colors = [
      { c: '#ef4444', pts: 10, r: 20 },
      { c: '#22c55e', pts: 15, r: 18 },
      { c: '#3b82f6', pts: 15, r: 18 },
      { c: '#f59e0b', pts: 20, r: 16 },
      { c: '#fbbf24', pts: 30, r: 14, isStar: true }
    ];

    for (let i = 0; i < 12; i++) {
      const type = (i === 11) ? colors[4] : colors[i % 4];
      this.dartState.balloons.push({
        id: i,
        x: 55 + (i % 4) * 135 + (Math.random() * 20 - 10),
        y: 50 + Math.floor(i / 4) * 65 + (Math.random() * 20 - 10),
        baseY: 50 + Math.floor(i / 4) * 65,
        radius: type.r,
        color: type.c,
        pts: type.pts,
        isStar: type.isStar || false,
        popped: false,
        bobSpeed: 0.04 + Math.random() * 0.03,
        offset: Math.random() * Math.PI * 2
      });
    }

    this.startBalloonLoop(player);
  },

  startBalloonLoop(player) {
    let t = 0;
    const loop = () => {
      if (this.activeGame !== 'balloon_darts') return;
      t++;
      const ctx = this.dartState.ctx;
      const cvs = this.dartState.canvas;

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, 0, cvs.width, cvs.height);

      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.arc(80, 40, 25, 0, Math.PI * 2);
      ctx.arc(110, 35, 30, 0, Math.PI * 2);
      ctx.arc(140, 40, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 20); ctx.quadraticCurveTo(cvs.width / 2, 40, cvs.width, 20);
      ctx.stroke();

      for (const b of this.dartState.balloons) {
        if (b.popped) continue;
        b.y = b.baseY + Math.sin(t * b.bobSpeed + b.offset) * 6;

        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y + b.radius);
        ctx.lineTo(b.x, b.y + b.radius + 16);
        ctx.stroke();

        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.radius * 0.85, b.radius, 0, 0, Math.PI * 2);
        ctx.fill();

        if (b.isStar) {
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('★', b.x, b.y + 4);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.fillRect(b.x - b.radius * 0.4, b.y - b.radius * 0.5, 3, 3);
        }
      }

      for (let i = this.dartState.particles.length - 1; i >= 0; i--) {
        const p = this.dartState.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        if (p.life <= 0) this.dartState.particles.splice(i, 1);
      }

      this.dartState.animId = requestAnimationFrame(loop);
    };

    if (this.dartState.animId) cancelAnimationFrame(this.dartState.animId);
    this.dartState.animId = requestAnimationFrame(loop);
  },

  throwDartAt(e, player) {
    if (this.dartState.dartsLeft <= 0) return;
    const rect = this.dartState.canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) * (this.dartState.canvas.width / rect.width);
    const clickY = (e.clientY - rect.top) * (this.dartState.canvas.height / rect.height);

    const now = performance.now();
    const aimTime = Math.round(now - this.dartState.startTime);
    this.dartState.aimTimes.push(aimTime);
    this.dartState.startTime = now;

    this.dartState.dartsLeft--;
    document.getElementById('dartsCountDisplay').textContent = this.dartState.dartsLeft;

    let hit = false;
    for (const b of this.dartState.balloons) {
      if (b.popped) continue;
      const dx = clickX - b.x;
      const dy = clickY - b.y;
      if (Math.sqrt(dx * dx + dy * dy) <= b.radius + 4) {
        b.popped = true;
        hit = true;
        this.dartState.hits++;
        this.dartState.score += b.pts;
        document.getElementById('dartScoreDisplay').textContent = this.dartState.score;
        window.sound.playPop();

        for (let k = 0; k < 16; k++) {
          this.dartState.particles.push({
            x: b.x,
            y: b.y,
            vx: (Math.random() - 0.5) * 7,
            vy: (Math.random() - 0.5) * 7,
            size: Math.random() * 4 + 2,
            color: b.color,
            life: 22
          });
        }
        break;
      }
    }

    if (!hit) {
      this.dartState.misses++;
      window.sound.playClick();
    }

    if (this.dartState.dartsLeft === 0) {
      const totalThrows = this.dartState.hits + this.dartState.misses;
      const accuracy = totalThrows > 0 ? (this.dartState.hits / totalThrows) * 100 : 0;
      const avgAim = this.dartState.aimTimes.reduce((a, b) => a + b, 0) / this.dartState.aimTimes.length;
      const reactionTime = this.dartState.aimTimes[0] || avgAim;

      if (window.Telemetry) {
        window.Telemetry.recordDarts(
          Math.round(reactionTime),
          Math.round(avgAim),
          this.dartState.hits,
          this.dartState.misses,
          Math.round(accuracy),
          this.dartState.score
        );
      }

      setTimeout(() => {
        player.starTokens += this.dartState.score;
        window.UI.updateHUD();
        window.sound.playFanfare();
        window.UI.showToast(`🎯 Game Complete! Earned +${this.dartState.score} Star Tokens! [Logged to Table 1]`);
      }, 500);
    }
  },

  // ==========================================
  // GAME 2: SHAPE-TO-COLOR TASK SWITCHING (COGNITIVE FLEXIBILITY)
  // ==========================================
  switchState: {
    trialIndex: 0,
    totalTrials: 10,
    currentRule: 'shape',
    preSwitchCorrect: 0,
    postSwitchCorrect: 0,
    perseverationErrors: 0,
    switchStartTime: 0,
    switchLatencyMs: 0,
    trialStartTime: 0,
    currentCard: null,
    cardsList: [
      { shape: 'circle', color: 'red', symbol: '🔴 Circle' },
      { shape: 'square', color: 'blue', symbol: '🟦 Square' },
      { shape: 'triangle', color: 'green', symbol: '🔺 Triangle' },
      { shape: 'star', color: 'yellow', symbol: '⭐ Star' },
      { shape: 'square', color: 'red', symbol: '🟥 Square' },
      { shape: 'circle', color: 'blue', symbol: '🔵 Circle' },
      { shape: 'triangle', color: 'yellow', symbol: '🟡 Triangle' },
      { shape: 'star', color: 'green', symbol: '🟢 Star' },
      { shape: 'square', color: 'yellow', symbol: '🟨 Square' },
      { shape: 'circle', color: 'green', symbol: '🟢 Circle' }
    ]
  },

  openSwitchGame(player) {
    this.activeGame = 'switch_game';
    const modal = document.getElementById('switchModal');
    modal.style.display = 'flex';

    this.switchState.trialIndex = 0;
    this.switchState.currentRule = 'shape';
    this.switchState.preSwitchCorrect = 0;
    this.switchState.postSwitchCorrect = 0;
    this.switchState.perseverationErrors = 0;
    this.switchState.switchLatencyMs = 0;

    this.nextSwitchTrial();
  },

  nextSwitchTrial() {
    if (this.switchState.trialIndex >= this.switchState.totalTrials) {
      this.finishSwitchGame();
      return;
    }

    if (this.switchState.trialIndex === 5 && this.switchState.currentRule !== 'color') {
      this.switchState.currentRule = 'color';
      this.switchState.switchStartTime = performance.now();
      window.sound.playBell();
      window.UI.showToast("⚠️ RULE CHANGED! NOW SORT BY COLOR!");
    }

    const idx = this.switchState.trialIndex;
    this.switchState.currentCard = this.switchState.cardsList[idx];
    this.switchState.trialStartTime = performance.now();

    document.getElementById('switchProgressDisplay').textContent = `Card ${idx + 1} of 10`;
    
    const ruleBanner = document.getElementById('switchRuleBanner');
    if (this.switchState.currentRule === 'shape') {
      ruleBanner.innerHTML = `⭐ CURRENT RULE: <b>SORT BY SHAPE</b> ⭐`;
      ruleBanner.style.background = '#0284c7';
    } else {
      ruleBanner.innerHTML = `🎨 RULE CHANGED: <b>SORT BY COLOR</b> 🎨`;
      ruleBanner.style.background = '#dc2626';
    }

    const card = this.switchState.currentCard;
    const cardEl = document.getElementById('activeCardDisplay');
    cardEl.textContent = card.symbol;
    cardEl.style.borderColor = (card.color === 'red' ? '#ef4444' : (card.color === 'blue' ? '#3b82f6' : (card.color === 'green' ? '#22c55e' : '#f59e0b')));

    const binsContainer = document.getElementById('switchBinsContainer');
    binsContainer.innerHTML = '';

    if (this.switchState.currentRule === 'shape') {
      const shapes = [
        { key: 'circle', label: '⭕ Circle', bg: '#fef08a' },
        { key: 'square', label: '⬛ Square', bg: '#fef08a' },
        { key: 'triangle', label: '🔺 Triangle', bg: '#fef08a' },
        { key: 'star', label: '⭐ Star', bg: '#fef08a' }
      ];
      shapes.forEach(s => {
        const btn = document.createElement('button');
        btn.className = 'action-btn';
        btn.style.fontSize = '12px';
        btn.style.padding = '10px 14px';
        btn.innerHTML = s.label;
        btn.onclick = () => this.handleSwitchChoice(s.key, 'shape');
        binsContainer.appendChild(btn);
      });
    } else {
      const colors = [
        { key: 'red', label: '🔴 Red', bg: '#ef4444' },
        { key: 'blue', label: '🔵 Blue', bg: '#3b82f6' },
        { key: 'green', label: '🟢 Green', bg: '#22c55e' },
        { key: 'yellow', label: '🟡 Yellow', bg: '#f59e0b' }
      ];
      colors.forEach(c => {
        const btn = document.createElement('button');
        btn.className = 'action-btn';
        btn.style.fontSize = '12px';
        btn.style.padding = '10px 14px';
        btn.innerHTML = c.label;
        btn.onclick = () => this.handleSwitchChoice(c.key, 'color');
        binsContainer.appendChild(btn);
      });
    }
  },

  handleSwitchChoice(chosenKey, ruleType) {
    const card = this.switchState.currentCard;
    const isPreSwitch = (this.switchState.trialIndex < 5);

    if (this.switchState.trialIndex === 5) {
      this.switchState.switchLatencyMs = Math.round(performance.now() - this.switchState.switchStartTime);
    }

    let isCorrect = false;
    if (this.switchState.currentRule === 'shape') {
      isCorrect = (chosenKey === card.shape);
    } else {
      isCorrect = (chosenKey === card.color);
      if (!isCorrect && chosenKey === card.shape) {
        this.switchState.perseverationErrors++;
      }
    }

    if (isCorrect) {
      window.sound.playCoin();
      if (isPreSwitch) this.switchState.preSwitchCorrect++;
      else this.switchState.postSwitchCorrect++;
    } else {
      window.sound.playHit();
    }

    this.switchState.trialIndex++;
    this.nextSwitchTrial();
  },

  finishSwitchGame() {
    const preAcc = (this.switchState.preSwitchCorrect / 5) * 100;
    const postAcc = (this.switchState.postSwitchCorrect / 5) * 100;
    const tokensWon = (this.switchState.preSwitchCorrect + this.switchState.postSwitchCorrect) * 5;

    if (window.Telemetry) {
      window.Telemetry.recordShapeColorSwitch(
        this.switchState.totalTrials,
        Math.round(preAcc),
        Math.round(postAcc),
        this.switchState.perseverationErrors,
        this.switchState.switchLatencyMs || 650
      );
    }

    window.game.player.starTokens += tokensWon;
    window.UI.updateHUD();
    window.sound.playFanfare();
    window.UI.showToast(`🎉 Sorting Complete! Won +${tokensWon} Star Tokens! [Logged to Table 2]`);

    document.getElementById('switchRuleBanner').innerHTML = `<b>TASK COMPLETE!</b>`;
    document.getElementById('activeCardDisplay').innerHTML = `🌟 Pre-Switch: ${preAcc}% | Post-Switch: ${postAcc}%<br><span style="font-size:12px; color:#16a34a;">Perseveration Errors: ${this.switchState.perseverationErrors}</span>`;
    document.getElementById('switchBinsContainer').innerHTML = `<button class="action-btn" onclick="MiniGames.closeAllModals()">✓ Return to Fair</button>`;
  },

  // ==========================================
  // GAME 3: TOWER OF HANOI (EXECUTIVE PLANNING & PROBLEM SOLVING)
  // ==========================================
  hanoiState: {
    pegs: [[3, 2, 1], [], []],
    selectedPeg: null,
    moveCount: 0,
    minMoves: 7,
    startTime: 0,
    firstMoveTime: 0,
    planningTimeMs: 0,
    invalidAttempts: 0,
    isCompleted: false
  },

  openHanoiGame(player) {
    this.activeGame = 'hanoi_game';
    const modal = document.getElementById('hanoiModal');
    modal.style.display = 'flex';

    this.hanoiState.pegs = [[3, 2, 1], [], []];
    this.hanoiState.selectedPeg = null;
    this.hanoiState.moveCount = 0;
    this.hanoiState.invalidAttempts = 0;
    this.hanoiState.startTime = performance.now();
    this.hanoiState.firstMoveTime = 0;
    this.hanoiState.planningTimeMs = 0;
    this.hanoiState.isCompleted = false;

    this.renderHanoiUI();
  },

  renderHanoiUI() {
    document.getElementById('hanoiMoveCount').textContent = `${this.hanoiState.moveCount} (Optimal: 7)`;
    document.getElementById('hanoiStatus').textContent = this.hanoiState.selectedPeg !== null 
      ? `Peg ${this.hanoiState.selectedPeg + 1} selected! Click target peg.` 
      : 'Click a peg to pick up top disc, then click target peg.';

    for (let p = 0; p < 3; p++) {
      const pegEl = document.getElementById(`hanoiPeg${p}`);
      pegEl.innerHTML = '';

      if (this.hanoiState.selectedPeg === p) {
        pegEl.style.borderColor = '#fbbf24';
        pegEl.style.boxShadow = '0 0 10px #fbbf24';
      } else {
        pegEl.style.borderColor = '#78350f';
        pegEl.style.boxShadow = 'none';
      }

      const disks = this.hanoiState.pegs[p];
      for (const d of disks) {
        const diskEl = document.createElement('div');
        diskEl.className = `hanoi-disk disk-${d}`;
        diskEl.textContent = d === 1 ? '• 1 •' : (d === 2 ? '•• 2 ••' : '••• 3 •••');
        pegEl.appendChild(diskEl);
      }
    }
  },

  handleHanoiPegClick(pegIndex) {
    if (this.hanoiState.isCompleted) return;

    if (this.hanoiState.selectedPeg === null) {
      if (this.hanoiState.pegs[pegIndex].length === 0) {
        window.sound.playClick();
        return;
      }
      this.hanoiState.selectedPeg = pegIndex;
      window.sound.playClick();
      this.renderHanoiUI();
    } else {
      const fromPeg = this.hanoiState.selectedPeg;
      const toPeg = pegIndex;

      if (fromPeg === toPeg) {
        this.hanoiState.selectedPeg = null;
        this.renderHanoiUI();
        return;
      }

      const fromStack = this.hanoiState.pegs[fromPeg];
      const toStack = this.hanoiState.pegs[toPeg];
      const movingDisk = fromStack[fromStack.length - 1];
      const targetTopDisk = toStack.length > 0 ? toStack[toStack.length - 1] : Infinity;

      if (movingDisk > targetTopDisk) {
        this.hanoiState.invalidAttempts++;
        window.sound.playHit();
        window.UI.showToast("❌ Invalid Move! Cannot place larger disk on smaller disk.");
        this.hanoiState.selectedPeg = null;
        this.renderHanoiUI();
        return;
      }

      fromStack.pop();
      toStack.push(movingDisk);
      this.hanoiState.moveCount++;
      window.sound.playCoin();

      if (this.hanoiState.moveCount === 1) {
        this.hanoiState.firstMoveTime = performance.now();
        this.hanoiState.planningTimeMs = Math.round(this.hanoiState.firstMoveTime - this.hanoiState.startTime);
      }

      this.hanoiState.selectedPeg = null;
      this.renderHanoiUI();

      if (this.hanoiState.pegs[2].length === 3) {
        this.hanoiState.isCompleted = true;
        const extraMoves = Math.max(0, this.hanoiState.moveCount - 7);
        const tokensWon = Math.max(10, 50 - extraMoves * 5);

        if (window.Telemetry) {
          window.Telemetry.recordHanoi(
            3,
            this.hanoiState.moveCount,
            7,
            extraMoves,
            this.hanoiState.planningTimeMs || 1500,
            this.hanoiState.invalidAttempts,
            1
          );
        }

        window.game.player.starTokens += tokensWon;
        window.UI.updateHUD();
        window.sound.playFanfare();
        window.UI.showToast(`🏆 Tower Solved in ${this.hanoiState.moveCount} moves! +${tokensWon} Tokens! [Logged to Table 3]`);
        document.getElementById('hanoiStatus').innerHTML = `<span style="color:#16a34a; font-weight:bold;">★ PUZZLE SOLVED! (Moves: ${this.hanoiState.moveCount}) ★</span>`;
      }
    }
  },

  // ==========================================
  // GAME 4: MADAME SIMON'S MIRROR MANOR (LIVE WEBCAM POSE TRACKING & INHIBITION) -> AWARDS TOKEN 1
  // ==========================================
  simonState: {
    canvas: null,
    ctx: null,
    camCanvas: null,
    camCtx: null,
    videoEl: null,
    webcamStream: null,
    animId: null,
    camAnimId: null,
    phase: 'intro', // 'intro', 'trial', 'evil_transform', 'evil_trial', 'cured'
    characterState: 'normal', // 'normal', 'evil', 'cured'
    animTimer: 0,
    trialIndex: 0,
    totalTrials: 6,
    targetPose: 'none', // 'left', 'right', 'both', 'none'
    oppositeRule: false,
    trialStartTime: 0,
    switchStartTime: 0,
    normalCorrect: 0,
    evilCorrect: 0,
    perseverativeErrors: 0,
    normalLatencies: [],
    inhibitionSwitchLatency: 0,
    score: 0,
    isProcessingTrial: false,
    holdFrames: 0,
    REQUIRED_HOLD_FRAMES: 12,
    isCalibrated: false,
    calibrationFrames: 0,
    leftBaseline: 0,
    rightBaseline: 0,
    lastRawLeft: 0,
    lastRawRight: 0,
    trials: [
      { id: 1, type: 'normal', cmd: "Simon says: Raise your LEFT hand!", target: 'left', opp: false, speech: "Simon says: Raise your left hand high in front of the mirror!" },
      { id: 2, type: 'normal', cmd: "Simon says: Raise your RIGHT hand!", target: 'right', opp: false, speech: "Splendid! Now raise your right hand towards the glass!" },
      { id: 3, type: 'normal', cmd: "Simon says: Raise BOTH hands up!", target: 'both', opp: false, speech: "Wonderful! Simon says: Raise BOTH hands high!" },
      { id: 4, type: 'evil', cmd: "Raise your LEFT hand!", target: 'right', opp: true, speech: "Mwahaha! Raise your LEFT hand! Obey the dark curse!" },
      { id: 5, type: 'evil', cmd: "Raise your RIGHT hand!", target: 'left', opp: true, speech: "Now raise your RIGHT hand right now! Do not resist!" },
      { id: 6, type: 'evil', cmd: "Raise BOTH hands up!", target: 'none', opp: true, speech: "Raise BOTH hands high into the air!" }
    ]
  },

  openSimonGame(player) {
    this.activeGame = 'simon_game';
    const modal = document.getElementById('simonModal');
    modal.style.display = 'flex';

    this.simonState.canvas = document.getElementById('simonPortraitCanvas');
    this.simonState.ctx = this.simonState.canvas.getContext('2d');
    this.simonState.camCanvas = document.getElementById('simonCameraCanvas');
    this.simonState.camCtx = this.simonState.camCanvas.getContext('2d');
    this.simonState.videoEl = document.getElementById('simonWebcam');

    this.simonState.phase = 'intro';
    this.simonState.characterState = 'normal';
    this.simonState.trialIndex = 0;
    this.simonState.normalCorrect = 0;
    this.simonState.evilCorrect = 0;
    this.simonState.perseverativeErrors = 0;
    this.simonState.normalLatencies = [];
    this.simonState.inhibitionSwitchLatency = 0;
    this.simonState.score = 0;
    this.simonState.holdFrames = 0;
    this.simonState.isCalibrated = false;
    this.simonState.calibrationFrames = 0;

    document.getElementById('simonStartBtn').style.display = "inline-block";
    document.getElementById('simonActionControls').style.display = "none";
    document.getElementById('simonScoreDisplay').textContent = "0";
    document.getElementById('simonProgressDisplay').textContent = "Trial 0 of 6";
    document.getElementById('simonDialogue').textContent = "Greetings! I am Madame Simon. Watch me and mirror my movements carefully in front of the camera!";
    document.getElementById('simonTargetPrompt').innerHTML = "👋 Click 'START SIMON SAYS' or perform gestures in front of webcam!";

    const container = document.getElementById('simonModalContainer');
    if (container) container.classList.remove('evil-mode');

    // Start Webcam Feed
    this.initSimonWebcam();

    // Start Render & Vision Loops
    this.startSimonPortraitLoop();
    this.startSimonCameraLoop();
  },

  async initSimonWebcam() {
    const vid = this.simonState.videoEl;
    const notice = document.getElementById('simonCamNotice');

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, facingMode: 'user' }
        });
        this.simonState.webcamStream = stream;
        vid.srcObject = stream;
        vid.play();
        if (notice) notice.innerHTML = "🟢 <b>Live Camera Pose Tracking Active</b> (Mirrored View | Optical Sensor)";
      } else {
        if (notice) notice.innerHTML = "🟡 <b>Simulated Optical Sensor</b> (Use gesture buttons 1-4 or raise hands)";
      }
    } catch (err) {
      console.warn("Webcam access optional/denied, falling back to simulated optical sensing:", err);
      if (notice) notice.innerHTML = "🟡 <b>Camera Sensor Fallback Mode</b> (Raise hands in frame or use gesture buttons 1-4)";
    }
  },

  startSimonPortraitLoop() {
    const render = () => {
      if (this.activeGame !== 'simon_game') return;
      this.simonState.animTimer++;
      const ctx = this.simonState.ctx;
      const cvs = this.simonState.canvas;
      const t = this.simonState.animTimer;
      const state = this.simonState.characterState;

      ctx.clearRect(0, 0, cvs.width, cvs.height);

      // Background Aura
      if (state === 'evil') {
        const evilGrad = ctx.createRadialGradient(80, 80, 10, 80, 80, 80);
        evilGrad.addColorStop(0, '#7f1d1d');
        evilGrad.addColorStop(0.7, '#450a0a');
        evilGrad.addColorStop(1, '#180902');
        ctx.fillStyle = evilGrad;
      } else if (state === 'cured') {
        const cureGrad = ctx.createRadialGradient(80, 80, 10, 80, 80, 80);
        cureGrad.addColorStop(0, '#fde047');
        cureGrad.addColorStop(0.6, '#0284c7');
        cureGrad.addColorStop(1, '#090d16');
        ctx.fillStyle = cureGrad;
      } else {
        const normGrad = ctx.createRadialGradient(80, 80, 10, 80, 80, 80);
        normGrad.addColorStop(0, '#581c87');
        normGrad.addColorStop(0.7, '#2e1065');
        normGrad.addColorStop(1, '#090514');
        ctx.fillStyle = normGrad;
      }
      ctx.fillRect(0, 0, cvs.width, cvs.height);

      // Madame Simon Pixel Portrait
      ctx.save();
      ctx.translate(80, 110);

      // Dress
      ctx.fillStyle = state === 'evil' ? '#991b1b' : (state === 'cured' ? '#0284c7' : '#7e22ce');
      ctx.beginPath();
      ctx.moveTo(-35, 30);
      ctx.lineTo(35, 30);
      ctx.lineTo(24, -20);
      ctx.lineTo(-24, -20);
      ctx.closePath();
      ctx.fill();

      // Golden Necklace / Amulet
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, -10, 6, 0, Math.PI * 2);
      ctx.fill();

      // Head & Face Skin
      ctx.fillStyle = state === 'evil' ? '#fca5a5' : '#fed7aa';
      ctx.fillRect(-20, -55, 40, 36);

      // Animated Eyes (Blink every 100 frames)
      const isBlink = (t % 110 < 6);
      if (state === 'evil') {
        ctx.fillStyle = '#ef4444'; // Glowing Red Eyes
        ctx.fillRect(-12, -45, 8, isBlink ? 2 : 6);
        ctx.fillRect(4, -45, 8, isBlink ? 2 : 6);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-10, -44, 2, 2);
        ctx.fillRect(6, -44, 2, 2);
      } else {
        ctx.fillStyle = '#000';
        ctx.fillRect(-12, -45, 6, isBlink ? 1 : 6);
        ctx.fillRect(6, -45, 6, isBlink ? 1 : 6);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-10, -44, 2, 2);
        ctx.fillRect(8, -44, 2, 2);
      }

      // Fortune Turban
      ctx.fillStyle = state === 'evil' ? '#450a0a' : '#9333ea';
      ctx.fillRect(-24, -68, 48, 16);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-6, -65, 12, 10);
      // Turban Feather
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(0, -68);
      ctx.lineTo(12, -88 + Math.sin(t * 0.1) * 3);
      ctx.lineTo(-2, -72);
      ctx.closePath();
      ctx.fill();

      // Crystal Ball on Pedestal (Pulsing Glow)
      const ballGlow = (Math.sin(t * 0.08) + 1) / 2;
      ctx.fillStyle = state === 'evil' ? `rgba(239, 68, 68, ${0.4 + ballGlow * 0.4})` : `rgba(56, 189, 248, ${0.4 + ballGlow * 0.4})`;
      ctx.beginPath();
      ctx.arc(0, 18, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();

      this.simonState.animId = requestAnimationFrame(render);
    };

    if (this.simonState.animId) cancelAnimationFrame(this.simonState.animId);
    this.simonState.animId = requestAnimationFrame(render);
  },

  startSimonCameraLoop() {
    const loop = () => {
      if (this.activeGame !== 'simon_game') return;

      const cCtx = this.simonState.camCtx;
      const cam = this.simonState.camCanvas;
      const vid = this.simonState.videoEl;

      if (cCtx && cam) {
        cCtx.save();
        cCtx.clearRect(0, 0, cam.width, cam.height);

        let hasWebcam = false;
        if (vid && vid.readyState >= 2) {
          hasWebcam = true;
          cCtx.translate(cam.width, 0);
          cCtx.scale(-1, 1);
          cCtx.drawImage(vid, 0, 0, cam.width, cam.height);
          cCtx.restore();
        } else {
          cCtx.restore();
          cCtx.fillStyle = '#090d16';
          cCtx.fillRect(0, 0, cam.width, cam.height);
          cCtx.fillStyle = 'rgba(56, 189, 248, 0.12)';
          for (let y = 0; y < cam.height; y += 8) {
            cCtx.fillRect(0, y, cam.width, 1);
          }
          cCtx.fillStyle = '#94a3b8';
          cCtx.font = '10px "Press Start 2P", monospace';
          cCtx.textAlign = 'center';
          cCtx.fillText("OPTICAL POSE SENSOR VIEWPORT", cam.width / 2, cam.height / 2 - 10);
          cCtx.font = '9px monospace';
          cCtx.fillText("(Raise Left/Right hands in front of camera or use 1-4 keys)", cam.width / 2, cam.height / 2 + 12);
        }

        // Chrominance & Spatial Limb Elevation
        let detected = 'none';
        let rawLeft = 0;
        let rawRight = 0;
        let netLeft = 0;
        let netRight = 0;
        const THRESHOLD = 10.0;

        if (hasWebcam) {
          try {
            const frame = cCtx.getImageData(0, 0, cam.width, cam.height);
            const data = frame.data;
            const w = cam.width;
            const h = cam.height;

            let leftUpperSkin = 0, leftUpperTotal = 0;
            let rightUpperSkin = 0, rightUpperTotal = 0;

            const splitY = Math.floor(h * 0.62);
            const leftColMax = Math.floor(w * 0.38);
            const rightColMin = Math.floor(w * 0.62);

            for (let y = 0; y < h; y += 3) {
              for (let x = 0; x < w; x += 3) {
                const idx = (y * w + x) * 4;
                const r = data[idx];
                const g = data[idx + 1];
                const b = data[idx + 2];

                const cb = -0.168736 * r - 0.331264 * g + 0.5 * b + 128;
                const cr = 0.5 * r - 0.418688 * g - 0.081312 * b + 128;
                const isSkin = (cr >= 133 && cr <= 178 && cb >= 77 && cb <= 130 && r > 50 && g > 30 && b > 20) ||
                               (r > 80 && g > 50 && b > 30 && (r - g) >= 14 && (r - b) >= 14);

                if (x < leftColMax) {
                  if (y < splitY) {
                    leftUpperTotal++;
                    if (isSkin) leftUpperSkin++;
                  }
                } else if (x > rightColMin) {
                  if (y < splitY) {
                    rightUpperTotal++;
                    if (isSkin) rightUpperSkin++;
                  }
                }
              }
            }

            rawLeft = leftUpperTotal > 0 ? ((leftUpperSkin / leftUpperTotal) * 100) : 0;
            rawRight = rightUpperTotal > 0 ? ((rightUpperSkin / rightUpperTotal) * 100) : 0;
            this.simonState.lastRawLeft = rawLeft;
            this.simonState.lastRawRight = rawRight;

            if (!this.simonState.isCalibrated || this.simonState.calibrationFrames < 25) {
              this.simonState.calibrationFrames++;
              if (this.simonState.calibrationFrames === 1) {
                this.simonState.leftBaseline = rawLeft;
                this.simonState.rightBaseline = rawRight;
              } else {
                this.simonState.leftBaseline = Math.max(this.simonState.leftBaseline, rawLeft);
                this.simonState.rightBaseline = Math.max(this.simonState.rightBaseline, rawRight);
              }
              if (this.simonState.calibrationFrames >= 25) {
                this.simonState.isCalibrated = true;
              }
            }

            netLeft = Math.max(0, rawLeft - this.simonState.leftBaseline);
            netRight = Math.max(0, rawRight - this.simonState.rightBaseline);

            const isLeftUp = netLeft >= THRESHOLD;
            const isRightUp = netRight >= THRESHOLD;

            if (isLeftUp && isRightUp) detected = 'both';
            else if (isLeftUp) detected = 'left';
            else if (isRightUp) detected = 'right';
            else detected = 'none';

          } catch (e) {}
        }

        // Camera Tracking HUD & Zone Overlays
        cCtx.save();
        const boxW = Math.round(cam.width * 0.35);
        const boxH = Math.round(cam.height * 0.60);

        // LEFT HAND TARGET ZONE
        const isLeftActive = (detected === 'left' || detected === 'both');
        cCtx.strokeStyle = isLeftActive ? '#22c55e' : 'rgba(255, 255, 255, 0.45)';
        cCtx.lineWidth = isLeftActive ? 3 : 1;
        cCtx.strokeRect(10, 10, boxW, boxH);
        cCtx.fillStyle = isLeftActive ? 'rgba(34, 197, 94, 0.35)' : 'rgba(0,0,0,0.3)';
        cCtx.fillRect(10, 10, boxW, boxH);

        cCtx.fillStyle = isLeftActive ? '#22c55e' : '#e2e8f0';
        cCtx.font = '8px monospace';
        cCtx.fillText("✋ LEFT HAND", 16, 22);

        // RIGHT HAND TARGET ZONE
        const isRightActive = (detected === 'right' || detected === 'both');
        const rightX = cam.width - boxW - 10;
        cCtx.strokeStyle = isRightActive ? '#22c55e' : 'rgba(255, 255, 255, 0.45)';
        cCtx.lineWidth = isRightActive ? 3 : 1;
        cCtx.strokeRect(rightX, 10, boxW, boxH);
        cCtx.fillStyle = isRightActive ? 'rgba(34, 197, 94, 0.35)' : 'rgba(0,0,0,0.3)';
        cCtx.fillRect(rightX, 10, boxW, boxH);

        cCtx.fillStyle = isRightActive ? '#22c55e' : '#e2e8f0';
        cCtx.font = '8px monospace';
        cCtx.fillText("🤚 RIGHT HAND", rightX + 6, 22);

        cCtx.restore();

        // Hold Stability Accumulator (When user holds pose in front of webcam)
        if (this.simonState.phase === 'trial' || this.simonState.phase === 'evil_trial') {
          if (!this.simonState.isProcessingTrial) {
            if (detected === this.simonState.targetPose) {
              this.simonState.holdFrames++;
              const pct = Math.min(100, Math.round((this.simonState.holdFrames / this.simonState.REQUIRED_HOLD_FRAMES) * 100));
              const gauge = document.getElementById('simonHoldGauge');
              if (gauge) gauge.style.width = `${pct}%`;

              if (this.simonState.holdFrames >= this.simonState.REQUIRED_HOLD_FRAMES) {
                this.handleSimonAction(detected);
              }
            } else {
              this.simonState.holdFrames = Math.max(0, this.simonState.holdFrames - 1);
            }
          }
        }
      }

      this.simonState.camAnimId = requestAnimationFrame(loop);
    };

    if (this.simonState.camAnimId) cancelAnimationFrame(this.simonState.camAnimId);
    this.simonState.camAnimId = requestAnimationFrame(loop);
  },

  startSimonGameFlow() {
    document.getElementById('simonStartBtn').style.display = "none";
    document.getElementById('simonActionControls').style.display = "flex";
    this.simonState.trialIndex = 0;
    this.nextSimonTrial();
  },

  nextSimonTrial() {
    if (this.simonState.trialIndex >= this.simonState.totalTrials) {
      this.finishSimonGame();
      return;
    }

    const idx = this.simonState.trialIndex;
    const trialData = this.simonState.trials[idx];

    if (idx === 3 && this.simonState.characterState !== 'evil') {
      this.triggerEvilTransformation(() => {
        this.runTrialSequence(trialData);
      });
      return;
    }

    this.runTrialSequence(trialData);
  },

  runTrialSequence(trialData) {
    this.simonState.phase = trialData.type === 'evil' ? 'evil_trial' : 'trial';
    this.simonState.targetPose = trialData.target;
    this.simonState.oppositeRule = trialData.opp;
    this.simonState.holdFrames = 0;
    this.simonState.isProcessingTrial = false;
    this.simonState.trialStartTime = performance.now();

    if (this.simonState.trialIndex === 3) {
      this.simonState.switchStartTime = performance.now();
    }

    document.getElementById('simonProgressDisplay').textContent = `Trial ${this.simonState.trialIndex + 1} of 6`;
    document.getElementById('simonDialogue').textContent = trialData.speech;

    const ruleBanner = document.getElementById('simonRuleBanner');
    const promptEl = document.getElementById('simonTargetPrompt');
    const gauge = document.getElementById('simonHoldGauge');
    if (gauge) gauge.style.width = '0%';

    if (!trialData.opp) {
      ruleBanner.className = "simon-rule-banner normal";
      ruleBanner.innerHTML = "⭐ <b>NORMAL MODE: MIRROR MADAME SIMON'S ACTIONS</b> ⭐";
      promptEl.innerHTML = `<span style="color:#0284c7;">👉 COMMAND:</span> <b>${trialData.cmd}</b>`;
      window.sound.playSimonBeep();
    } else {
      ruleBanner.className = "simon-rule-banner evil";
      ruleBanner.innerHTML = "😈 <b>EVIL MODE: DO THE EXACT OPPOSITE OF WHAT SHE SAYS!</b> 😈";
      promptEl.innerHTML = `<span style="color:#dc2626;">🔥 EVIL COMMAND:</span> <b>${trialData.cmd}</b><br><span style="font-size:10px; color:#f59e0b;">(Opposite required!)</span>`;
      window.sound.playSpookyChime();
    }
  },

  triggerEvilTransformation(onComplete) {
    this.simonState.phase = 'evil_transform';
    this.simonState.characterState = 'evil';
    window.sound.playThunder();

    const container = document.getElementById('simonModalContainer');
    if (container) container.classList.add('evil-mode');

    const ruleBanner = document.getElementById('simonRuleBanner');
    ruleBanner.className = "simon-rule-banner evil";
    ruleBanner.innerHTML = "⚡ <b>DARK CURSE ACTIVATED! LADY TURNS EVIL!</b> ⚡";

    document.getElementById('simonDialogue').textContent = "Mwahaha! The carnival curse awakens! From now on, DO THE EXACT OPPOSITE OF WHAT I COMMAND!";
    window.UI.showToast("⚠️ THE LADY HAS TURNED EVIL! DO THE OPPOSITE OF HER WORDS!");

    setTimeout(() => {
      if (onComplete) onComplete();
    }, 2400);
  },

  handleSimonAction(chosenPose) {
    if (this.simonState.isProcessingTrial) return;
    this.simonState.isProcessingTrial = true;

    const now = performance.now();
    const latency = Math.round(now - this.simonState.trialStartTime);
    const idx = this.simonState.trialIndex;
    const isEvilTrial = (idx >= 3);
    const target = this.simonState.targetPose;

    let isCorrect = (chosenPose === target);

    if (!isEvilTrial) {
      this.simonState.normalLatencies.push(latency);
      if (isCorrect) {
        this.simonState.normalCorrect++;
        this.simonState.score += 10;
        window.sound.playCoin();
        window.UI.showToast("✓ Perfect Motor Imitation! +10 Points");
      } else {
        window.sound.playHit();
        window.UI.showToast("✕ Incorrect hand motion!");
      }
    } else {
      if (idx === 3) {
        this.simonState.inhibitionSwitchLatency = Math.round(now - this.simonState.switchStartTime);
      }

      const literalForbiddenPose = (idx === 3 ? 'left' : (idx === 4 ? 'right' : 'both'));
      if (!isCorrect && chosenPose === literalForbiddenPose) {
        this.simonState.perseverativeErrors++;
      }

      if (isCorrect) {
        this.simonState.evilCorrect++;
        this.simonState.score += 15;
        window.sound.playBell();
        window.UI.showToast("✓ Superb Inhibitory Control! Rule Inverted! +15 Points");
      } else {
        window.sound.playHit();
        window.UI.showToast("✕ Prepotent Error: You followed her literal command!");
      }
    }

    document.getElementById('simonScoreDisplay').textContent = this.simonState.score;

    setTimeout(() => {
      this.simonState.trialIndex++;
      this.nextSimonTrial();
    }, 1000);
  },

  finishSimonGame() {
    this.simonState.phase = 'cured';
    this.simonState.characterState = 'cured';
    window.sound.playCure();

    const container = document.getElementById('simonModalContainer');
    if (container) container.classList.remove('evil-mode');

    const normalAcc = Math.round((this.simonState.normalCorrect / 3) * 100);
    const evilAcc = Math.round((this.simonState.evilCorrect / 3) * 100);
    const avgNormalRt = this.simonState.normalLatencies.length > 0 
      ? Math.round(this.simonState.normalLatencies.reduce((a, b) => a + b, 0) / this.simonState.normalLatencies.length) 
      : 650;
    const tokensWon = Math.max(20, this.simonState.score);

    // Sync Telemetry Table 4
    if (window.Telemetry) {
      window.Telemetry.recordSimonSays(
        6,
        normalAcc,
        evilAcc,
        avgNormalRt,
        this.simonState.inhibitionSwitchLatency || 750,
        this.simonState.perseverativeErrors,
        this.simonState.score
      );
      // Award Token 1 (Eye of Horus) for the 2x3 Egyptian Tablet!
      window.Telemetry.addToken('eye_of_horus');
    }

    window.game.player.starTokens += tokensWon;
    window.UI.updateHUD();
    window.sound.playFanfare();

    document.getElementById('simonDialogue').textContent = "Phew! Thank goodness! Your mental sharpness broke the evil curse! Take this sacred Eye of Horus Token for your Golden Tablet!";
    document.getElementById('simonRuleBanner').className = "simon-rule-banner normal";
    document.getElementById('simonRuleBanner').innerHTML = "🌟 <b>CURSE BROKEN! TOKEN 1 UNLOCKED (EYE OF HORUS)!</b> 🌟";
    
    document.getElementById('simonTargetPrompt').innerHTML = `
      <div style="font-size:11px; line-height: 1.5; color:#15803d;">
        <b>★ Token 1 Slotted: Eye of Horus 𓂀 ★</b><br>
        • Motor Imitation: <b>${normalAcc}%</b> | Inhibitory Inversion: <b>${evilAcc}%</b><br>
        • Star Tokens: <b>+${tokensWon} ★</b><br>
        <span style="color:#b45309; font-weight:bold;">🚀 Notice: Gravitational Anomaly past Duck Pond is now active!</span>
      </div>
    `;

    document.getElementById('simonActionControls').innerHTML = `
      <button class="action-btn" style="background:#f59e0b; color:#1e1005; font-weight:bold;" onclick="MiniGames.closeAllModals(); MiniGames.openTabletModal('eye_of_horus');">📜 Inspect Golden Tablet</button>
      <button class="action-btn" style="background:#16a34a;" onclick="MiniGames.closeAllModals()">✓ Continue Fair</button>
    `;
  },

  // ==========================================
  // GAME 5: ALIEN ARTIFACT ORGANIZER (SPACESHIP DCCS SORTER) -> AWARDS TOKEN 2
  // ==========================================
  alienState: {
    score: 0,
    currentRule: 'glow',
    consecutiveCorrect: 0,
    completedShifts: 0,
    shiftThreshold: 3,
    totalShiftsRequired: 3,
    currentArtifact: null,
    isGameOver: false,
    cardPresentedTimestamp: 0,
    ruleShiftTimestamp: 0,
    awaitingFirstPostShiftResponse: false,
    awaitingRuleDiscovery: false,
    recordedLatencies: [],
    recordedDiscoveryTimes: [],
    dimensions: ['glow', 'rune'],
    glows: ['magenta', 'cyan', 'amber'],
    runes: ['ᚠ', 'ᛟ', 'ᛝ'],
    targets: [
      { glow: 'magenta', rune: 'ᚠ' },
      { glow: 'cyan', rune: 'ᛟ' },
      { glow: 'amber', rune: 'ᛝ' }
    ]
  },

  openAlienArtifactGame(player) {
    this.activeGame = 'alien_organizer';
    const manualModal = document.getElementById('alienProtocolManualModal');
    if (manualModal) {
      manualModal.style.display = 'flex';
      window.sound.playBell();
    } else {
      this.startAlienSortingSession(player);
    }
  },

  acknowledgeAlienManual() {
    const manualModal = document.getElementById('alienProtocolManualModal');
    if (manualModal) manualModal.style.display = 'none';
    this.startAlienSortingSession(window.game ? window.game.player : null);
  },

  startAlienSortingSession(player) {
    const modal = document.getElementById('alienArtifactModal');
    if (modal) modal.style.display = 'flex';

    this.alienState.score = 0;
    this.alienState.consecutiveCorrect = 0;
    this.alienState.completedShifts = 0;
    this.alienState.recordedLatencies = [];
    this.alienState.recordedDiscoveryTimes = [];
    this.alienState.isGameOver = false;

    document.getElementById('alien-score-display').innerText = '0';
    document.getElementById('alien-streak-display').innerText = `0 / 3`;
    document.getElementById('alien-shifts-display').innerText = '3';
    document.getElementById('alien-latency-display').innerText = '-- ms';
    document.getElementById('alien-discovery-display').innerText = '-- ms';
    document.getElementById('alien-terminal-log').innerHTML = 'SELECT A TARGET CHUTE TO COMMENCE PROTOCOL ANALYSIS...';

    this.alienState.currentRule = this.alienState.dimensions[Math.floor(Math.random() * this.alienState.dimensions.length)];
    this.alienState.ruleShiftTimestamp = performance.now();
    this.alienGenerateNextArtifact();
  },

  alienGenerateNextArtifact() {
    const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
    this.alienState.currentArtifact = {
      glow: getRandom(this.alienState.glows),
      rune: getRandom(this.alienState.runes)
    };

    const slot = document.getElementById('alien-current-artifact-slot');
    slot.innerHTML = '';

    const el = document.createElement('div');
    el.className = `alien-artifact-item glow-${this.alienState.currentArtifact.glow}`;
    el.innerText = this.alienState.currentArtifact.rune;
    slot.appendChild(el);

    this.alienState.cardPresentedTimestamp = performance.now();
  },

  handleAlienSort(selectedChuteIndex) {
    if (this.alienState.isGameOver) return;

    const selectedTarget = this.alienState.targets[selectedChuteIndex];
    const logEl = document.getElementById('alien-terminal-log');
    const now = performance.now();

    const isCorrect = selectedTarget[this.alienState.currentRule] === this.alienState.currentArtifact[this.alienState.currentRule];

    if (this.alienState.awaitingFirstPostShiftResponse) {
      const shiftLatency = Math.round(now - this.alienState.cardPresentedTimestamp);
      this.alienState.recordedLatencies.push(shiftLatency);
      document.getElementById('alien-latency-display').innerText = `${shiftLatency} ms`;
      this.alienState.awaitingFirstPostShiftResponse = false;
    }

    if (isCorrect) {
      window.sound.playCoin();
      logEl.innerHTML = '<span style="color: #00ff66; font-weight: bold;">[POWER ACCEPTED]</span> Energy harmonized with chute node.';
      this.alienState.consecutiveCorrect++;
      this.alienState.score += 100;

      if (this.alienState.awaitingRuleDiscovery) {
        const discoveryTime = Math.round(now - this.alienState.ruleShiftTimestamp);
        this.alienState.recordedDiscoveryTimes.push(discoveryTime);
        document.getElementById('alien-discovery-display').innerText = `${discoveryTime} ms`;
        this.alienState.score += Math.max(50, 300 - Math.floor(discoveryTime / 50));
        this.alienState.awaitingRuleDiscovery = false;
      }

      if (this.alienState.consecutiveCorrect >= this.alienState.shiftThreshold) {
        this.setAlienRuleShift();
      }
    } else {
      window.sound.playHit();
      logEl.innerHTML = '<span style="color: #ff0055; font-weight: bold;">[POWER REJECTED]</span> Mineral signature destabilized chute.';
      this.alienState.consecutiveCorrect = 0;
    }

    document.getElementById('alien-score-display').innerText = this.alienState.score;
    document.getElementById('alien-streak-display').innerText = `${this.alienState.consecutiveCorrect} / ${this.alienState.shiftThreshold}`;

    if (!this.alienState.isGameOver) {
      this.alienGenerateNextArtifact();
    }
  },

  setAlienRuleShift() {
    this.alienState.completedShifts++;
    const shiftsLeft = this.alienState.totalShiftsRequired - this.alienState.completedShifts;
    document.getElementById('alien-shifts-display').innerText = `${shiftsLeft}`;

    if (this.alienState.completedShifts >= this.alienState.totalShiftsRequired) {
      this.finishAlienGame();
      return;
    }

    this.alienState.currentRule = (this.alienState.currentRule === 'glow') ? 'rune' : 'glow';
    this.alienState.consecutiveCorrect = 0;
    this.alienState.ruleShiftTimestamp = performance.now();
    this.alienState.awaitingFirstPostShiftResponse = true;
    this.alienState.awaitingRuleDiscovery = true;
    window.sound.playBell();
    window.UI.showToast(`⚠️ CALIBRATION SHIFT! Sorter rule inverted to [${this.alienState.currentRule.toUpperCase()}]!`);
  },

  finishAlienGame() {
    this.alienState.isGameOver = true;
    window.sound.playFanfare();

    const avgLatency = this.alienState.recordedLatencies.length 
      ? Math.round(this.alienState.recordedLatencies.reduce((a, b) => a + b, 0) / this.alienState.recordedLatencies.length) 
      : 550;
        
    const avgDiscovery = this.alienState.recordedDiscoveryTimes.length 
      ? Math.round(this.alienState.recordedDiscoveryTimes.reduce((a, b) => a + b, 0) / this.alienState.recordedDiscoveryTimes.length) 
      : 800;

    // Telemetry Sync Table 5
    if (window.Telemetry) {
      window.Telemetry.recordAlienArtifact(
        this.alienState.score,
        this.alienState.completedShifts,
        avgLatency,
        avgDiscovery
      );
      // Award Token 2 (Cosmic Ankh) for the 2x3 Egyptian Tablet!
      window.Telemetry.addToken('cosmic_ankh');
    }

    window.game.player.starTokens += 150;
    window.UI.updateHUD();

    document.getElementById('alien-terminal-log').innerHTML = `
      <span style="color:#00ff66; font-weight:bold;">★ HYPERDRIVE FIXED! TOKEN 2 (SOLAR ANKH) UNLOCKED! ★</span>
    `;

    setTimeout(() => {
      this.closeAllModals();
      this.openTabletModal('cosmic_ankh');
      window.UI.showToast("👽 Captain Zylar: Bleep-bloop! The Mothership is repaired! Token 2 slotted!");
    }, 1200);
  },

  // Prize Shop
  openPrizeShop(player) {
    this.activeGame = 'prize_shop';
    const modal = document.getElementById('prizeModal');
    modal.style.display = 'flex';
    this.renderPrizeShopUI(player);
  },

  prizes: [
    { id: 'cowboy_hat', name: 'Cowboy Hat', cost: 100, icon: '🤠', type: 'hat', hatKey: 'cowboy' },
    { id: 'top_hat', name: 'Barker Top Hat', cost: 150, icon: '🎩', type: 'hat', hatKey: 'tophat' },
    { id: 'fedora_hat', name: 'Cool Fedora', cost: 120, icon: '👒', type: 'hat', hatKey: 'fedora' },
    { id: 'sparkler', name: 'Sparklers Pack (x5)', cost: 40, icon: '🎆', type: 'item' },
    { id: 'cotton_candy', name: 'Sugar Cotton Candy', cost: 30, icon: '🍭', type: 'boost' },
    { id: 'stardrop', name: 'Carnival Stardrop', cost: 300, icon: '🌟', type: 'trophy' }
  ],

  renderPrizeShopUI(player) {
    const grid = document.getElementById('prizeGrid');
    grid.innerHTML = '';

    for (const p of this.prizes) {
      const isOwned = player.inventory.includes(p.id);
      const isEquipped = (p.type === 'hat' && player.hat === p.hatKey);

      const card = document.createElement('div');
      card.className = `prize-card ${isOwned ? 'owned' : ''} ${isEquipped ? 'equipped' : ''}`;
      card.innerHTML = `
        <div class="prize-icon">${p.icon}</div>
        <div style="font-weight:bold;">${p.name}</div>
        <div class="prize-cost">${isOwned ? (isEquipped ? 'EQUIPPED' : 'OWNED') : `${p.cost} ★`}</div>
      `;

      card.onclick = () => this.buyOrEquipPrize(p, player);
      grid.appendChild(card);
    }
  },

  buyOrEquipPrize(prize, player) {
    if (player.inventory.includes(prize.id)) {
      if (prize.type === 'hat') {
        player.hat = (player.hat === prize.hatKey) ? 'none' : prize.hatKey;
        window.sound.playClick();
        window.UI.showToast(player.hat === 'none' ? 'Removed hat' : `Equipped ${prize.name}!`);
        this.renderPrizeShopUI(player);
      }
      return;
    }

    if (player.starTokens < prize.cost) {
      window.UI.showToast("Not enough Star Tokens!");
      window.sound.playClick();
      return;
    }

    player.starTokens -= prize.cost;
    player.inventory.push(prize.id);
    window.sound.playFanfare();

    if (prize.type === 'hat') {
      player.hat = prize.hatKey;
      window.UI.showToast(`🎉 Bought & Equipped ${prize.name}!`);
    } else if (prize.id === 'sparkler') {
      player.holdingSparkler = true;
      player.sparklerCount += 5;
      window.UI.showToast(`🎆 Bought Sparklers! Press 'F' to launch fireworks!`);
    } else if (prize.type === 'boost') {
      player.speedBoostTimer = 600;
      window.UI.showToast(`🍭 Sugar Rush! Speed increased!`);
    } else if (prize.type === 'trophy') {
      window.UI.showToast(`🌟 You obtained the Fair Stardrop! Maximum Carnival Glory!`);
    }

    window.UI.updateHUD();
    this.renderPrizeShopUI(player);
  },

  // ==========================================
  // GAME 6: FISH SCHOOL - MONSTER INFILTRATION (OCEAN BIOME FLANKER SEARCH)
  // ==========================================
  monsterState: {
    totalTrials: 10,
    numFish: 14,
    minISI: 500,
    maxISI: 950,
    swimInMs: 400,
    fastCommitMs: 550,
    trialData: [],
    trialIndex: 0,
    streak: 0,
    currentTrial: null,
    onsetTime: null,
    acceptingInput: false,
    trialTimer: null,
    score: 0,
    player: null
  },

  openMonsterGame(player) {
    this.activeGame = 'monster_game';
    this.monsterState.player = player;
    const modal = document.getElementById('monsterModal');
    if (!modal) return;
    modal.style.display = 'flex';

    document.getElementById('monsterIntroView').style.display = 'block';
    document.getElementById('monsterGameView').style.display = 'none';
    document.getElementById('monsterResultsView').style.display = 'none';
  },

  startMonsterGameFlow() {
    this.monsterState.trialData = [];
    this.monsterState.trialIndex = 0;
    this.monsterState.streak = 0;
    this.monsterState.score = 0;

    document.getElementById('monsterIntroView').style.display = 'none';
    document.getElementById('monsterGameView').style.display = 'block';
    document.getElementById('monsterResultsView').style.display = 'none';

    this.updateMonsterHUD();
    this.monsterNextTrial();
  },

  updateMonsterHUD() {
    document.getElementById('monsterHudTrial').textContent = `${Math.min(this.monsterState.trialIndex, this.monsterState.totalTrials)} / ${this.monsterState.totalTrials}`;
    document.getElementById('monsterHudStreak').textContent = this.monsterState.streak;
    document.getElementById('monsterHudScore').textContent = `${this.monsterState.score} ★`;

    if (this.monsterState.trialData.length) {
      const acc = Math.round(100 * this.monsterState.trialData.filter(t => t.correct).length / this.monsterState.trialData.length);
      document.getElementById('monsterHudAcc').textContent = `${acc}%`;
    } else {
      document.getElementById('monsterHudAcc').textContent = '--';
    }
  },

  buildMonsterTrial() {
    const majorityFacesLeft = Math.random() < 0.5;
    const targetIndex = Math.floor(Math.random() * this.monsterState.numFish);
    return { majorityFacesLeft, targetIndex };
  },

  monsterNextTrial() {
    if (this.monsterState.trialIndex >= this.monsterState.totalTrials) {
      return this.showMonsterResults();
    }

    this.monsterState.acceptingInput = false;
    const flash = document.getElementById('monsterFlash');
    if (flash) flash.className = '';
    this.monsterState.currentTrial = this.buildMonsterTrial();

    const school = document.getElementById('monsterSchool');
    school.innerHTML = `<div style="font-size: 32px; color: #7fa6b0; font-family: 'Press Start 2P', monospace;">+</div>`;

    const isi = this.monsterState.minISI + Math.random() * (this.monsterState.maxISI - this.monsterState.minISI);
    if (this.monsterState.trialTimer) clearTimeout(this.monsterState.trialTimer);

    this.monsterState.trialTimer = setTimeout(() => this.showMonsterFish(), isi);
  },

  showMonsterFish() {
    const school = document.getElementById('monsterSchool');
    const { majorityFacesLeft, targetIndex } = this.monsterState.currentTrial;
    school.style.opacity = 0;
    school.innerHTML = '';

    for (let i = 0; i < this.monsterState.numFish; i++) {
      const isTarget = (i === targetIndex);
      const facesLeft = isTarget ? !majorityFacesLeft : majorityFacesLeft;
      const wiggle = (Math.random() * 8 - 4).toFixed(1);

      const slot = document.createElement('div');
      slot.className = 'pixel-fish-slot';
      slot.dataset.idx = i;
      slot.dataset.facing = facesLeft ? 'left' : 'right';
      slot.style.marginTop = `${wiggle}px`;
      slot.innerHTML = Sprites.getPixelFishSVG(facesLeft);

      slot.onclick = () => this.handleMonsterFishClick(i, slot);
      school.appendChild(slot);
    }

    requestAnimationFrame(() => { school.style.opacity = 1; });

    if (this.monsterState.trialTimer) clearTimeout(this.monsterState.trialTimer);
    this.monsterState.trialTimer = setTimeout(() => {
      this.monsterState.onsetTime = performance.now();
      this.monsterState.acceptingInput = true;
    }, this.monsterState.swimInMs);
  },

  handleMonsterFishClick(idx, slotEl) {
    if (!this.monsterState.acceptingInput) return;
    this.monsterState.acceptingInput = false;

    const rt = Math.round(performance.now() - this.monsterState.onsetTime);
    const correct = (idx === this.monsterState.currentTrial.targetIndex);
    const commissionError = (!correct && rt < this.monsterState.fastCommitMs);

    this.monsterState.trialData.push({ correct, rt, commissionError });

    if (correct) {
      this.monsterState.streak++;
      const speedBonus = Math.max(0, Math.round((1500 - rt) / 20));
      this.monsterState.score += 25 + speedBonus;
      window.sound.playCoin();
    } else {
      this.monsterState.streak = 0;
      window.sound.playHit();
    }

    this.monsterState.trialIndex++;
    this.updateMonsterHUD();

    const flash = document.getElementById('monsterFlash');
    if (flash) flash.className = correct ? 'correct' : 'wrong';

    let delay = 450;
    if (correct && slotEl) {
      // Reveal the monster and slay it with animation
      const facingLeft = (slotEl.dataset.facing === 'left');
      slotEl.innerHTML = Sprites.getPixelMonsterSVG(facingLeft);
      slotEl.classList.add('slain');
      delay = 600;
    } else if (!correct && slotEl) {
      slotEl.classList.add('shake');
      delay = 500;
    }

    if (this.monsterState.trialTimer) clearTimeout(this.monsterState.trialTimer);
    this.monsterState.trialTimer = setTimeout(() => {
      if (flash) flash.className = '';
      this.monsterNextTrial();
    }, delay);
  },

  showMonsterResults() {
    document.getElementById('monsterGameView').style.display = 'none';
    document.getElementById('monsterResultsView').style.display = 'block';

    const correctTrials = this.monsterState.trialData.filter(t => t.correct);
    const rtMean = correctTrials.length ? Math.round(correctTrials.reduce((a, b) => a + b.rt, 0) / correctTrials.length) : 0;
    const rtFastest = correctTrials.length ? Math.min(...correctTrials.map(t => t.rt)) : 0;
    const accuracy = this.monsterState.trialData.length ? Math.round(100 * correctTrials.length / this.monsterState.trialData.length) : 0;
    const commissionErrors = this.monsterState.trialData.filter(t => t.commissionError).length;
    const commissionRate = this.monsterState.trialData.length ? Math.round(100 * commissionErrors / this.monsterState.trialData.length) : 0;

    document.getElementById('monsterResMeanRt').textContent = `${rtMean} ms`;
    document.getElementById('monsterResFastest').textContent = `${rtFastest} ms`;
    document.getElementById('monsterResAcc').textContent = `${accuracy}%`;
    document.getElementById('monsterResErrors').textContent = `${commissionRate}%`;

    let interp = '';
    if (rtMean > 2000) {
      interp += `<b>Careful, Deliberate Visual Search:</b> Mean reaction time of ${rtMean} ms reflects systematic scanning before response. `;
    } else if (rtMean > 1000) {
      interp += `<b>Balanced Inhibitory Search:</b> Mean reaction time of ${rtMean} ms indicates solid visual orientation and response control. `;
    } else if (rtMean > 0) {
      interp += `<b>Swift Flanker Detection:</b> Rapid response latency of ${rtMean} ms demonstrates strong visual search efficiency. `;
    }

    if (commissionRate > 25) {
      interp += `Notable <b>impulsive commission errors (${commissionRate}%)</b> suggest premature strikes before isolating the odd monster target.`;
    } else if (commissionRate > 0) {
      interp += `Low commission error rate (${commissionRate}%) with disciplined target isolation.`;
    } else {
      interp += `<b>Flawless Hunter:</b> 0% commission errors — exemplary inhibitory motor control!`;
    }

    document.getElementById('monsterInterpText').innerHTML = interp;
    window.sound.playFanfare();
  },

  finishMonsterGame() {
    const correctTrials = this.monsterState.trialData.filter(t => t.correct);
    const rtMean = correctTrials.length ? Math.round(correctTrials.reduce((a, b) => a + b.rt, 0) / correctTrials.length) : 550;
    const rtFastest = correctTrials.length ? Math.min(...correctTrials.map(t => t.rt)) : 420;
    const accuracy = this.monsterState.trialData.length ? Math.round(100 * correctTrials.length / this.monsterState.trialData.length) : 100;
    const commissionErrors = this.monsterState.trialData.filter(t => t.commissionError).length;
    const commissionRate = this.monsterState.trialData.length ? Math.round(100 * commissionErrors / this.monsterState.trialData.length) : 0;

    // 1. Log to Telemetry Table 6
    if (window.Telemetry) {
      window.Telemetry.recordOceanMonster(
        this.monsterState.totalTrials,
        rtMean,
        rtFastest,
        accuracy,
        commissionErrors,
        commissionRate,
        this.monsterState.score
      );

      // 2. Award Token 3 (Sacred Scarab) for the 2x3 Egyptian Tablet!
      window.Telemetry.addToken('sacred_scarab');
    }

    if (this.monsterState.player) {
      this.monsterState.player.starTokens += 150;
    }
    window.UI.updateHUD();

    this.closeAllModals();
    this.openTabletModal('sacred_scarab');
    window.UI.showToast("🎉 Monster Hunt Complete! TOKEN 3 (SACRED SCARAB) UNLOCKED & SLOTTED!");
  },

  // ==========================================
  // GAME 7: NETHER VOLCANO PATTERN RECALL (WORKING MEMORY & SPATIAL RECALL)
  // ==========================================
  volcanoState: {
    totalRounds: 5,
    currentRound: 1,
    lavaLevel: 35, // percentage 0 - 100
    targetPattern: [],
    userPattern: [],
    isMemorizePhase: false,
    gridSize: 3,
    errorsCount: 0,
    score: 0,
    player: null,
    timer: null
  },

  openVolcanoGame(player) {
    this.activeGame = 'volcano_game';
    this.volcanoState.player = player;
    const modal = document.getElementById('volcanoModal');
    if (!modal) return;
    modal.style.display = 'flex';

    document.getElementById('volcanoIntroView').style.display = 'block';
    document.getElementById('volcanoGameView').style.display = 'none';
    document.getElementById('volcanoResultsView').style.display = 'none';
  },

  startVolcanoGameFlow() {
    this.volcanoState.currentRound = 1;
    this.volcanoState.lavaLevel = 35;
    this.volcanoState.errorsCount = 0;
    this.volcanoState.score = 0;

    document.getElementById('volcanoIntroView').style.display = 'none';
    document.getElementById('volcanoGameView').style.display = 'block';
    document.getElementById('volcanoResultsView').style.display = 'none';

    this.updateVolcanoLavaUI();
    this.startVolcanoRound();
  },

  updateVolcanoLavaUI() {
    this.volcanoState.lavaLevel = Math.max(0, Math.min(100, this.volcanoState.lavaLevel));
    const fillEl = document.getElementById('volcanoLavaFill');
    const pctEl = document.getElementById('volcanoLavaPct');
    if (fillEl) fillEl.style.height = `${this.volcanoState.lavaLevel}%`;
    if (pctEl) {
      pctEl.textContent = `${Math.round(this.volcanoState.lavaLevel)}%`;
      pctEl.style.color = (this.volcanoState.lavaLevel > 75) ? '#ff0000' : '#ffcc00';
    }
  },

  startVolcanoRound() {
    this.volcanoState.isMemorizePhase = true;
    this.volcanoState.userPattern = [];

    const badge = document.getElementById('volcanoRoundBadge');
    if (badge) badge.textContent = `ROUND ${this.volcanoState.currentRound}/${this.volcanoState.totalRounds}`;

    // Round configuration:
    // Round 1: 3x3, 3 tiles
    // Round 2: 3x3, 4 tiles
    // Round 3: 4x4, 5 tiles
    // Round 4: 4x4, 6 tiles
    // Round 5: 5x5, 7 tiles
    if (this.volcanoState.currentRound <= 2) this.volcanoState.gridSize = 3;
    else if (this.volcanoState.currentRound <= 4) this.volcanoState.gridSize = 4;
    else this.volcanoState.gridSize = 5;

    const numTiles = 2 + this.volcanoState.currentRound;
    const gridBoard = document.getElementById('volcanoGridBoard');
    if (!gridBoard) return;

    gridBoard.innerHTML = '';
    gridBoard.style.gridTemplateColumns = `repeat(${this.volcanoState.gridSize}, 1fr)`;
    gridBoard.style.gridTemplateRows = `repeat(${this.volcanoState.gridSize}, 1fr)`;

    const totalTiles = this.volcanoState.gridSize * this.volcanoState.gridSize;
    for (let i = 0; i < totalTiles; i++) {
      const tile = document.createElement('div');
      tile.className = 'volcano-tile';
      tile.dataset.index = i;
      tile.onclick = () => this.handleVolcanoTileClick(i, tile);
      gridBoard.appendChild(tile);
    }

    // Generate random unique pattern
    const indices = Array.from({ length: totalTiles }, (_, i) => i);
    this.volcanoState.targetPattern = [];
    for (let i = 0; i < numTiles; i++) {
      const randIdx = Math.floor(Math.random() * indices.length);
      this.volcanoState.targetPattern.push(indices.splice(randIdx, 1)[0]);
    }

    const banner = document.getElementById('volcanoStatusBanner');
    if (banner) {
      banner.textContent = '👀 MEMORIZE THE MAGMA PATTERN!';
      banner.style.color = '#ffcc00';
    }

    // Flash Pattern Phase
    if (this.volcanoState.timer) clearTimeout(this.volcanoState.timer);
    this.volcanoState.timer = setTimeout(() => {
      this.volcanoState.targetPattern.forEach(idx => {
        if (gridBoard.children[idx]) {
          gridBoard.children[idx].classList.add('shaded');
        }
      });
      window.sound.playCoin();

      const flashDuration = Math.max(500, 1100 - this.volcanoState.currentRound * 100);

      this.volcanoState.timer = setTimeout(() => {
        Array.from(gridBoard.children).forEach(tile => tile.classList.remove('shaded'));
        this.volcanoState.isMemorizePhase = false;
        if (banner) {
          banner.textContent = '✏️ REDO THE PATTERN!';
          banner.style.color = '#ff7700';
        }
      }, flashDuration);
    }, 450);
  },

  handleVolcanoTileClick(index, tileEl) {
    if (this.volcanoState.isMemorizePhase) return;
    if (!tileEl || tileEl.classList.contains('correct')) return;

    const banner = document.getElementById('volcanoStatusBanner');

    if (this.volcanoState.targetPattern.includes(index)) {
      // Correct tile click
      tileEl.classList.add('correct');
      this.volcanoState.userPattern.push(index);
      window.sound.playCoin();

      if (this.volcanoState.userPattern.length === this.volcanoState.targetPattern.length) {
        this.volcanoState.isMemorizePhase = true;

        // Lava goes DOWN on round clear!
        this.volcanoState.lavaLevel = Math.max(0, this.volcanoState.lavaLevel - 20);
        this.volcanoState.score += 50 + (6 - this.volcanoState.currentRound) * 10;
        this.updateVolcanoLavaUI();

        window.sound.playFanfare();
        if (banner) {
          banner.textContent = '🔥 ROUND CLEARED! LAVA COOLED!';
          banner.style.color = '#00e676';
        }

        this.volcanoState.currentRound++;

        if (this.volcanoState.currentRound > this.volcanoState.totalRounds) {
          setTimeout(() => this.showVolcanoResults(), 900);
        } else {
          setTimeout(() => this.startVolcanoRound(), 1000);
        }
      }
    } else {
      // Wrong tile click - Lava RISES!
      this.volcanoState.isMemorizePhase = true;
      tileEl.classList.add('wrong');
      this.volcanoState.errorsCount++;

      this.volcanoState.lavaLevel += 25;
      this.updateVolcanoLavaUI();

      window.sound.playHit();

      const viewport = document.getElementById('volcanoViewport');
      if (viewport) {
        viewport.classList.add('shake-mild');
        setTimeout(() => viewport.classList.remove('shake-mild'), 300);
      }

      if (this.volcanoState.lavaLevel >= 100) {
        setTimeout(() => this.triggerVolcanoEruption(), 300);
      } else {
        if (banner) {
          banner.textContent = '💥 WRONG! LAVA PRESSURE RISES!';
          banner.style.color = '#ff2a00';
        }

        setTimeout(() => {
          tileEl.classList.remove('wrong');
          const gridBoard = document.getElementById('volcanoGridBoard');
          if (gridBoard) {
            Array.from(gridBoard.children).forEach(t => t.classList.remove('correct', 'wrong'));
          }
          this.startVolcanoRound();
        }, 1000);
      }
    }
  },

  triggerVolcanoEruption() {
    this.volcanoState.isMemorizePhase = true;
    const viewport = document.getElementById('volcanoViewport');
    if (viewport) viewport.classList.add('shake-erupt');

    window.sound.playThunder();

    const banner = document.getElementById('volcanoStatusBanner');
    if (banner) {
      banner.textContent = '🌋 VOLCANO ERUPTED! PRESSURE OVERLOAD!';
      banner.style.color = '#ff0000';
    }

    setTimeout(() => {
      if (viewport) viewport.classList.remove('shake-erupt');
      document.getElementById('volcanoIntroView').style.display = 'block';
      document.getElementById('volcanoGameView').style.display = 'none';
      document.getElementById('volcanoResultsView').style.display = 'none';
      window.UI.showToast("🌋 Volcano Erupted! Pressure reset to 35%. Try again!");
    }, 1400);
  },

  showVolcanoResults() {
    document.getElementById('volcanoGameView').style.display = 'none';
    document.getElementById('volcanoResultsView').style.display = 'block';

    document.getElementById('volcanoResRounds').textContent = `5 / 5 Rounds`;
    document.getElementById('volcanoResPressure').textContent = `${Math.round(this.volcanoState.lavaLevel)}%`;

    let interp = `<b>Exemplary Visual Working Memory:</b> Successfully completed all 5 spatial pattern recall stages up to 5x5 matrix size. `;
    if (this.volcanoState.errorsCount === 0) {
      interp += `Zero pattern errors committed — exceptional spatial span and visual retention under stress!`;
    } else {
      interp += `Demonstrated adaptive error recovery with only ${this.volcanoState.errorsCount} total misclicks.`;
    }

    document.getElementById('volcanoInterpText').innerHTML = interp;
    window.sound.playFanfare();
  },

  finishVolcanoGame() {
    // 1. Log to Telemetry Table 7
    if (window.Telemetry) {
      window.Telemetry.recordVolcanoPattern(
        5,
        5,
        this.volcanoState.lavaLevel,
        this.volcanoState.errorsCount,
        1,
        this.volcanoState.score
      );

      // 2. Award Token 4 (Celestial Ibis) for the 2x3 Egyptian Tablet!
      window.Telemetry.addToken('celestial_ibis');
    }

    if (this.volcanoState.player) {
      this.volcanoState.player.starTokens += 200;
    }
    window.UI.updateHUD();

    this.closeAllModals();
    this.openTabletModal('celestial_ibis');
    window.UI.showToast("🎉 VOLCANO PACIFIED! TOKEN 4 (CELESTIAL IBIS) UNLOCKED & PORTAL UNSEALED!");
  },

  // ==========================================
  // GAME 8: PIXEL CANOPY JUMP (JUNGLE VINES)
  // ==========================================
  canopyState: {
    player: null,
    canvas: null,
    ctx: null,
    animId: null,
    running: false,
    state: 'INTRO', // 'SWING', 'JUMPING', 'FALLING', 'RESPAWNING', 'WIN'
    currentStage: 0, // 0: Start, 1..4: Vines, 5: Goal
    time: 0,
    startTime: 0,
    totalJumps: 0,
    perfectJumps: 0,
    totalFalls: 0,
    score: 0,
    needlePhase: 0,
    needlePos: 0.5,
    sweetSpotCenter: 0.5,
    sweetSpotWidth: 0.22,
    meterSpeed: 3.4,
    jumpProgress: 0,
    jumpDuration: 0.5,
    jumpStartX: 0,
    jumpStartY: 0,
    jumpEndX: 0,
    jumpEndY: 0,
    jumpArcHeight: 70,
    targetAngleAtLand: 0,
    fallX: 0,
    fallY: 0,
    fallVx: 0,
    fallVy: 0,
    fallRot: 0,
    respawnTimer: 0,
    respawnDuration: 0.9,
    shakeAmount: 0,
    particles: [],
    vines: [
      { anchorX: 190, anchorY: 0, length: 150, speed: 1.10, amplitude: 0.30, phaseOffset: 0.0, impulseAngle: 0, impulseVelocity: 0 },
      { anchorX: 340, anchorY: 0, length: 160, speed: 1.25, amplitude: 0.32, phaseOffset: 1.4, impulseAngle: 0, impulseVelocity: 0 },
      { anchorX: 490, anchorY: 0, length: 150, speed: 1.05, amplitude: 0.28, phaseOffset: 2.8, impulseAngle: 0, impulseVelocity: 0 },
      { anchorX: 620, anchorY: 0, length: 155, speed: 1.20, amplitude: 0.30, phaseOffset: 4.2, impulseAngle: 0, impulseVelocity: 0 }
    ]
  },

  openCanopyGame(player) {
    this.activeGame = 'canopy';
    this.canopyState.player = player;
    this.closeAllModals();

    const modal = document.getElementById('canopyModal');
    if (!modal) return;
    modal.style.display = 'flex';

    document.getElementById('canopyIntroView').style.display = 'block';
    document.getElementById('canopyGameView').style.display = 'none';
    document.getElementById('canopyResultsView').style.display = 'none';
  },

  startCanopyGameFlow() {
    document.getElementById('canopyIntroView').style.display = 'none';
    document.getElementById('canopyGameView').style.display = 'block';
    document.getElementById('canopyResultsView').style.display = 'none';

    const canvas = document.getElementById('canopyMiniCanvas');
    if (!canvas) return;
    this.canopyState.canvas = canvas;
    this.canopyState.ctx = canvas.getContext('2d');

    this.canopyState.state = 'SWING';
    this.canopyState.currentStage = 0;
    this.canopyState.time = 0;
    this.canopyState.startTime = performance.now();
    this.canopyState.totalJumps = 0;
    this.canopyState.perfectJumps = 0;
    this.canopyState.totalFalls = 0;
    this.canopyState.score = 0;
    this.canopyState.particles = [];
    this.canopyState.running = true;

    // Reset vines impulse
    for (const v of this.canopyState.vines) {
      v.impulseAngle = 0;
      v.impulseVelocity = 0;
    }

    this.randomizeCanopySweetSpot();
    this.updateCanopyHUD();

    if (this.canopyState.animId) cancelAnimationFrame(this.canopyState.animId);
    let lastTime = performance.now();

    const loop = (timestamp) => {
      if (!this.canopyState.running) return;
      const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
      lastTime = timestamp;

      this.updateCanopyLogic(dt);
      this.renderCanopyGame();

      this.canopyState.animId = requestAnimationFrame(loop);
    };

    this.canopyState.animId = requestAnimationFrame(loop);
  },

  randomizeCanopySweetSpot() {
    const cs = this.canopyState;
    const ramp = cs.currentStage / 4.0;
    cs.meterSpeed = 1.8 + ramp * 1.0;
    cs.sweetSpotWidth = 0.32 - ramp * 0.08;

    const minCenter = cs.sweetSpotWidth / 2 + 0.1;
    const maxCenter = 1.0 - (cs.sweetSpotWidth / 2 + 0.1);
    cs.sweetSpotCenter = minCenter + Math.random() * (maxCenter - minCenter);

    const leftPercent = (cs.sweetSpotCenter - cs.sweetSpotWidth / 2) * 100;
    const widthPercent = cs.sweetSpotWidth * 100;

    const sweetEl = document.getElementById('canopySweetSpot');
    if (sweetEl) {
      sweetEl.style.left = `${leftPercent}%`;
      sweetEl.style.width = `${widthPercent}%`;
    }

    const speedNames = ['CRUISE', 'BRISK', 'FAST', 'TURBO', 'MAXIMUM'];
    const speedEl = document.getElementById('canopySpeedLabel');
    if (speedEl) {
      speedEl.textContent = `SPEED: ${speedNames[Math.min(4, cs.currentStage)]}`;
    }
  },

  getCanopyHangPoint(time) {
    const cs = this.canopyState;
    if (cs.currentStage === 0) {
      return { x: 75, y: 190, angle: 0 }; // Start Platform tip
    } else if (cs.currentStage >= 1 && cs.currentStage <= 4) {
      const v = cs.vines[cs.currentStage - 1];
      const angle = v.amplitude * Math.sin(time * v.speed + v.phaseOffset) + v.impulseAngle;
      const x = v.anchorX + v.length * Math.sin(angle);
      const y = v.anchorY + v.length * Math.cos(angle);
      return { x, y, angle };
    } else {
      return { x: 690, y: 190, angle: 0 }; // Finish Platform tip
    }
  },

  getCanopyTargetPredictedPoint(tLanding) {
    const cs = this.canopyState;
    const nextStage = cs.currentStage + 1;
    if (nextStage >= 1 && nextStage <= 4) {
      const v = cs.vines[nextStage - 1];
      const angle = v.amplitude * Math.sin(tLanding * v.speed + v.phaseOffset);
      const x = v.anchorX + v.length * Math.sin(angle);
      const y = v.anchorY + v.length * Math.cos(angle);
      return { x, y, angle };
    } else {
      return { x: 690, y: 190, angle: 0 };
    }
  },

  handleCanopyJumpClick() {
    const cs = this.canopyState;
    if (!cs.running || cs.state !== 'SWING') return;

    cs.totalJumps++;
    const halfW = cs.sweetSpotWidth / 2;
    const distFromCenter = Math.abs(cs.needlePos - cs.sweetSpotCenter);
    const isHit = distFromCenter <= halfW;
    const currentPos = this.getCanopyHangPoint(cs.time);

    if (isHit) {
      const isPerfect = distFromCenter <= (halfW * 0.35);
      if (isPerfect) {
        cs.perfectJumps++;
        this.showCanopyFeedback('PERFECT LEAP! ★', '#fbbf24');
        window.sound.playCoin();
        this.spawnCanopyParticles(currentPos.x, currentPos.y, 14, '#fbbf24');
      } else {
        this.showCanopyFeedback('GREAT TIMING!', '#34d399');
        window.sound.playPop();
      }

      this.spawnCanopyParticles(currentPos.x, currentPos.y, 8, '#22c55e');

      cs.jumpStartX = currentPos.x;
      cs.jumpStartY = currentPos.y;

      const nextStage = cs.currentStage + 1;
      const targetApproxX = (nextStage <= 4) ? cs.vines[nextStage - 1].anchorX : 690;
      const dx = targetApproxX - cs.jumpStartX;
      cs.jumpDuration = Math.max(0.42, Math.min(0.60, Math.abs(dx) / 340));

      const tLanding = cs.time + cs.jumpDuration;
      const targetPred = this.getCanopyTargetPredictedPoint(tLanding);
      cs.jumpEndX = targetPred.x;
      cs.jumpEndY = targetPred.y;
      cs.targetAngleAtLand = targetPred.angle;
      cs.jumpArcHeight = 55 + Math.abs(dx) * 0.12;

      cs.jumpProgress = 0;
      cs.state = 'JUMPING';
    } else {
      cs.totalFalls++;
      this.showCanopyFeedback('MISSED TIMING!', '#f87171');
      window.sound.playBuzz();

      cs.fallX = currentPos.x;
      cs.fallY = currentPos.y;
      cs.fallVx = (Math.random() - 0.5) * 50 + 20;
      cs.fallVy = -80;
      cs.fallRot = 0;
      cs.shakeAmount = 6;
      this.spawnCanopyParticles(currentPos.x, currentPos.y, 8, '#f87171');

      cs.state = 'FALLING';
    }
  },

  showCanopyFeedback(text, color = '#34d399') {
    const banner = document.getElementById('canopyFeedbackBanner');
    if (!banner) return;
    banner.textContent = text;
    banner.style.color = color;
  },

  spawnCanopyParticles(x, y, count = 8, color = '#34d399') {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 3.0;
      this.canopyState.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.0,
        color: color,
        life: 1.0,
        decay: 0.03 + Math.random() * 0.02,
        size: 2 + Math.random() * 3
      });
    }
  },

  updateCanopyLogic(dt) {
    const cs = this.canopyState;
    cs.time += dt;

    if (cs.shakeAmount > 0) {
      cs.shakeAmount = Math.max(0, cs.shakeAmount - dt * 15);
    }

    // Update overdamped springs on vines
    for (const v of cs.vines) {
      if (Math.abs(v.impulseAngle) > 0.001 || Math.abs(v.impulseVelocity) > 0.001) {
        const springK = 35.0;
        const damping = 9.0;
        const accel = -springK * v.impulseAngle - damping * v.impulseVelocity;
        v.impulseVelocity += accel * dt;
        v.impulseAngle += v.impulseVelocity * dt;
        if (Math.abs(v.impulseAngle) < 0.0005 && Math.abs(v.impulseVelocity) < 0.001) {
          v.impulseAngle = 0;
          v.impulseVelocity = 0;
        }
      }
    }

    // Oscillate Needle
    cs.needlePhase += cs.meterSpeed * dt;
    cs.needlePos = 0.5 + 0.5 * Math.sin(cs.needlePhase);
    const needleEl = document.getElementById('canopyNeedle');
    if (needleEl) {
      needleEl.style.left = `${cs.needlePos * 100}%`;
    }

    // Update Particles
    for (let i = cs.particles.length - 1; i >= 0; i--) {
      const p = cs.particles[i];
      p.life -= p.decay;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      if (p.life <= 0) cs.particles.splice(i, 1);
    }

    // State machine updates
    if (cs.state === 'JUMPING') {
      cs.jumpProgress += dt / cs.jumpDuration;
      if (cs.jumpProgress >= 1.0) {
        cs.jumpProgress = 1.0;
        cs.currentStage++;

        const currentPos = this.getCanopyHangPoint(cs.time);
        this.spawnCanopyParticles(currentPos.x, currentPos.y, 10, '#34d399');

        if (cs.currentStage >= 1 && cs.currentStage <= 4) {
          cs.vines[cs.currentStage - 1].impulseVelocity += 2.0;
        }

        window.sound.playBell();

        if (cs.currentStage >= 5) {
          // Goal Reached!
          cs.state = 'WIN';
          window.sound.playFanfare();
          this.showCanopyResults();
        } else {
          cs.state = 'SWING';
          this.randomizeCanopySweetSpot();
        }
        this.updateCanopyHUD();
      }
    } else if (cs.state === 'FALLING') {
      cs.fallX += cs.fallVx * dt;
      cs.fallY += cs.fallVy * dt;
      cs.fallVy += 480 * dt;
      cs.fallRot += 6.0 * dt;

      if (cs.fallY > 300) {
        cs.state = 'RESPAWNING';
        cs.respawnTimer = 0;
        window.sound.playPowerup();
        const pt = this.getCanopyHangPoint(cs.time);
        this.spawnCanopyParticles(pt.x, pt.y, 10, '#fbbf24');
        this.randomizeCanopySweetSpot();
      }
    } else if (cs.state === 'RESPAWNING') {
      cs.respawnTimer += dt;
      if (cs.respawnTimer >= cs.respawnDuration) {
        cs.state = 'SWING';
      }
    }
  },

  updateCanopyHUD() {
    const cs = this.canopyState;
    const stageEl = document.getElementById('canopyStageLabel');
    if (stageEl) {
      if (cs.currentStage === 0) stageEl.textContent = 'START PLATFORM';
      else if (cs.currentStage <= 4) stageEl.textContent = `VINE ${cs.currentStage} / 4`;
      else stageEl.textContent = 'CANOPY GOAL! 🏆';
    }

    for (let i = 0; i <= 5; i++) {
      const node = document.getElementById(`cnode-${i}`);
      if (node) {
        if (i < cs.currentStage) {
          node.style.background = '#34d399';
          node.style.boxShadow = '0 0 6px #34d399';
        } else if (i === cs.currentStage) {
          node.style.background = '#fbbf24';
          node.style.boxShadow = '0 0 10px #fbbf24';
        } else {
          node.style.background = 'rgba(255,255,255,0.2)';
          node.style.boxShadow = 'none';
        }
      }
    }
  },

  renderCanopyGame() {
    const cs = this.canopyState;
    const ctx = cs.ctx;
    if (!ctx) return;

    ctx.save();
    ctx.clearRect(0, 0, 760, 260);

    // Screen Shake
    if (cs.shakeAmount > 0) {
      const sx = (Math.random() - 0.5) * cs.shakeAmount;
      const sy = (Math.random() - 0.5) * cs.shakeAmount;
      ctx.translate(sx, sy);
    }

    // 1. Jungle Background Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 260);
    skyGrad.addColorStop(0, '#031013');
    skyGrad.addColorStop(0.5, '#071f24');
    skyGrad.addColorStop(1, '#082124');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 760, 260);

    // Background jungle tree silhouettes
    ctx.fillStyle = '#06191c';
    for (const tx of [100, 260, 420, 560, 680]) {
      ctx.fillRect(tx - 16, 0, 32, 260);
    }

    // 2. Start & Finish Platforms
    // Start Platform (x: 0 to 90, y: 190)
    ctx.fillStyle = '#092529';
    ctx.fillRect(0, 190, 85, 70);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(0, 186, 85, 6);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(5, 185, 75, 3);
    ctx.fillStyle = '#a7f3d0';
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.fillText('START', 12, 175);

    // Finish Platform (x: 670 to 760, y: 190)
    ctx.fillStyle = '#092529';
    ctx.fillRect(675, 190, 85, 70);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(675, 186, 85, 6);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(680, 185, 75, 3);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.fillText('GOAL 🏆', 690, 175);

    // 3. Render 4 Vines
    for (let i = 0; i < cs.vines.length; i++) {
      const v = cs.vines[i];
      const angle = v.amplitude * Math.sin(cs.time * v.speed + v.phaseOffset) + v.impulseAngle;

      ctx.save();
      ctx.translate(v.anchorX, v.anchorY);
      ctx.rotate(-angle);

      // Green Vine Stem
      ctx.fillStyle = '#183c08';
      ctx.fillRect(-3, 0, 6, v.length);
      ctx.fillStyle = '#307910';
      ctx.fillRect(-1, 0, 2, v.length);

      // Pixel Leaves along vine
      for (let y = 20; y < v.length; y += 22) {
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(-8, y, 6, 4);
        ctx.fillRect(2, y + 8, 6, 4);
      }

      // Vine Grab Tip Bud
      ctx.fillStyle = '#183c08';
      ctx.fillRect(-6, v.length - 2, 12, 6);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(-4, v.length, 8, 4);

      ctx.restore();
    }

    // 4. Render Monkey Character
    if (cs.state === 'SWING') {
      const pt = this.getCanopyHangPoint(cs.time);
      this.drawPixelMonkey(ctx, pt.x, pt.y, cs.currentStage === 0 ? 0 : -pt.angle, 1);
    } else if (cs.state === 'RESPAWNING') {
      const pt = this.getCanopyHangPoint(cs.time);
      const blinkAlpha = 0.35 + 0.65 * Math.abs(Math.sin(cs.respawnTimer * 16));
      this.drawPixelMonkey(ctx, pt.x, pt.y, cs.currentStage === 0 ? 0 : -pt.angle, blinkAlpha);
    } else if (cs.state === 'JUMPING') {
      const u = cs.jumpProgress;
      const curX = cs.jumpStartX + (cs.jumpEndX - cs.jumpStartX) * u;
      const curY = cs.jumpStartY + (cs.jumpEndY - cs.jumpStartY) * u - 4 * cs.jumpArcHeight * u * (1 - u);
      this.drawPixelMonkey(ctx, curX, curY, -cs.targetAngleAtLand * u, 1);
    } else if (cs.state === 'FALLING') {
      this.drawPixelMonkey(ctx, cs.fallX, cs.fallY, cs.fallRot, 0.9);
    } else if (cs.state === 'WIN') {
      this.drawPixelMonkey(ctx, 690, 190, 0, 1, true);
    }

    // 5. Render Particle System
    for (const p of cs.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }

    ctx.restore();
  },

  drawPixelMonkey(ctx, x, y, angle = 0, alpha = 1, isWin = false) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;

    const furMain = '#854d0e';
    const skinMuzzle = '#fed7aa';

    if (isWin) {
      // Arms raised with crown 👑
      ctx.fillStyle = furMain;
      ctx.fillRect(-6, -14, 12, 14);
      ctx.fillStyle = skinMuzzle;
      ctx.fillRect(-3, -10, 6, 8);
      // Crown
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-5, -20, 10, 5);
      ctx.fillStyle = '#f87171';
      ctx.fillRect(-1, -19, 2, 2);
    } else {
      // Hanging arms
      ctx.fillStyle = furMain;
      ctx.fillRect(-5, -6, 10, 12);
      ctx.fillStyle = skinMuzzle;
      ctx.fillRect(-2, -3, 4, 6);
      // Head
      ctx.fillStyle = furMain;
      ctx.fillRect(-4, -14, 8, 8);
      // Eyes
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-2, -12, 2, 2);
      ctx.fillRect(1, -12, 2, 2);
    }

    ctx.restore();
  },

  showCanopyResults() {
    const cs = this.canopyState;
    cs.running = false;

    const elapsedSec = ((performance.now() - cs.startTime) / 1000).toFixed(1);
    const perfectRate = cs.totalJumps > 0 ? Math.round((cs.perfectJumps / cs.totalJumps) * 100) : 0;
    cs.score = Math.max(100, Math.round(1000 - parseFloat(elapsedSec) * 15 + perfectRate * 5 - cs.totalFalls * 50));

    document.getElementById('canopyGameView').style.display = 'none';
    document.getElementById('canopyResultsView').style.display = 'block';

    document.getElementById('canopyResTime').textContent = `${elapsedSec}s`;
    document.getElementById('canopyResPerfect').textContent = `${perfectRate}%`;

    const interpEl = document.getElementById('canopyInterpText');
    if (interpEl) {
      interpEl.innerHTML = `
        <b>🌟 CLINICAL TIMING INTERPRETATION (TABLE 8):</b><br>
        • Sensory-Motor Anticipation: <b>${perfectRate >= 60 ? 'Optimal Rhythm Control' : 'Adaptive Timing'}</b> (${perfectRate}% Perfect Grab Rate)<br>
        • Total Jumps: <b>${cs.totalJumps}</b> • Falls/Retries: <b>${cs.totalFalls}</b><br>
        • Diagnostic Value: Measures rhythmic motor synchronization and visual-proprioceptive coordination.
      `;
    }
  },

  finishCanopyGame() {
    const cs = this.canopyState;
    const elapsedSec = ((performance.now() - cs.startTime) / 1000).toFixed(1);
    const perfectRate = cs.totalJumps > 0 ? Math.round((cs.perfectJumps / cs.totalJumps) * 100) : 0;

    // 1. Log to Table 8
    if (window.Telemetry) {
      window.Telemetry.recordJungleCanopy(
        parseFloat(elapsedSec),
        cs.totalJumps,
        perfectRate,
        cs.totalFalls,
        1,
        cs.score
      );

      // 2. Award Token 5 (Golden Lotus)
      window.Telemetry.addToken('golden_lotus');
    }

    if (cs.player) {
      cs.player.starTokens += 250;
    }
    window.UI.updateHUD();

    this.closeAllModals();
    this.openTabletModal('golden_lotus');
    window.UI.showToast("🎉 CANOPY MASTERED! TOKEN 5 (GOLDEN LOTUS) UNLOCKED & EXPEDITION JEEP UNSEALED!");
  },

  // ==========================================
  // GRAND FINALE: TABLET EXPLOSION & CREDITS
  // ==========================================
  triggerGrandFinale() {
    this.closeAllModals();
    this.activeGame = 'finale';
    const modal = document.getElementById('finaleModal');
    if (!modal) return;
    modal.style.display = 'flex';

    // Play celebratory fanfare & chime
    window.sound.playFanfare();
    if (typeof window.sound.playFirework === 'function') {
      window.sound.playFirework();
    }

    // Launch celebratory fireworks in background
    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        if (window.UI) window.UI.launchFirework(150 + Math.random() * 660, 80 + Math.random() * 220);
      }, i * 280);
    }
  },

  closeAllModals() {
    this.activeGame = null;
    document.querySelectorAll('.modal-overlay').forEach(m => m.style.display = 'none');
    if (this.dartState.animId) cancelAnimationFrame(this.dartState.animId);
    if (this.simonState.animId) cancelAnimationFrame(this.simonState.animId);
    if (this.simonState.camAnimId) cancelAnimationFrame(this.simonState.camAnimId);
    if (this.monsterState && this.monsterState.trialTimer) clearTimeout(this.monsterState.trialTimer);
    if (this.volcanoState && this.volcanoState.timer) clearTimeout(this.volcanoState.timer);
    if (this.canopyState && this.canopyState.animId) cancelAnimationFrame(this.canopyState.animId);
    this.canopyState.running = false;

    // Safely stop webcam stream
    if (this.simonState.webcamStream) {
      try {
        this.simonState.webcamStream.getTracks().forEach(track => track.stop());
      } catch (e) {}
      this.simonState.webcamStream = null;
    }
  }
};

window.MiniGames = MiniGames;
