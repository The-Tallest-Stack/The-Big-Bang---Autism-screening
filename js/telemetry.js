// Telemetry Client Engine with 5 Dedicated Game Ingest Endpoints & Tablet Token State

const Telemetry = {
  currentUser: null,
  sessionId: null,
  tokens: [], // Array of collected token ids: ['eye_of_horus', 'cosmic_ankh', ...]

  init() {
    this.sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);

    const savedUser = localStorage.getItem('stardew_participant');
    if (savedUser) {
      try {
        this.currentUser = JSON.parse(savedUser);
      } catch (e) {
        this.currentUser = null;
      }
    }

    if (!this.currentUser) {
      this.currentUser = {
        id: 2,
        name: 'Aarav',
        age: 8,
        gender: 'Boy',
        role: 'participant',
        tokens: []
      };
    }

    // Connect to server and sync participant ID
    this.loginParticipant(this.currentUser.name, this.currentUser.age || 8, this.currentUser.gender || 'Boy');

    const savedTokens = localStorage.getItem('stardew_tokens_' + this.currentUser.name);
    if (savedTokens) {
      try {
        this.tokens = JSON.parse(savedTokens);
      } catch (e) {
        this.tokens = [];
      }
    }
  },

  async loginParticipant(name, age, gender) {
    try {
      const resp = await fetch('/api/auth/participant_login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, age, gender })
      });
      const data = await resp.json();
      if (data.success) {
        this.currentUser = data.user;
        localStorage.setItem('stardew_participant', JSON.stringify(data.user));
        
        const savedTokens = localStorage.getItem('stardew_tokens_' + this.currentUser.name);
        this.tokens = savedTokens ? JSON.parse(savedTokens) : [];
        return data.user;
      }
    } catch (e) {
      console.warn("Offline participant login:", e);
      this.currentUser = { id: Math.floor(Math.random() * 800) + 10, name, age, gender, role: 'participant' };
      localStorage.setItem('stardew_participant', JSON.stringify(this.currentUser));
      this.tokens = [];
      return this.currentUser;
    }
  },

  addToken(tokenId) {
    if (!this.tokens.includes(tokenId)) {
      this.tokens.push(tokenId);
      if (this.currentUser && this.currentUser.name) {
        localStorage.setItem('stardew_tokens_' + this.currentUser.name, JSON.stringify(this.tokens));
      }
      return true;
    }
    return false;
  },

  hasToken(tokenId) {
    return this.tokens.includes(tokenId);
  },

  getTokenCount() {
    return this.tokens.length;
  },

  // 1. Log Game 1: Darts / Balloon Shooting (Table 1)
  async recordDarts(reactionTimeMs, aimTimeMs, hits, misses, accuracyPct, score) {
    const payload = {
      user_id: this.currentUser ? this.currentUser.id : 1,
      player_name: this.currentUser ? this.currentUser.name : 'Player',
      age: this.currentUser ? this.currentUser.age : 8,
      gender: this.currentUser ? this.currentUser.gender : 'Boy',
      session_id: this.sessionId,
      reaction_time_ms: reactionTimeMs,
      aim_time_ms: aimTimeMs,
      hits: hits,
      misses: misses,
      accuracy_pct: accuracyPct,
      score: score
    };

    try {
      await fetch('/api/metrics/darts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn("Telemetry offline queued:", err);
    }
  },

  // 2. Log Game 2: Shape-to-Color Task Switching (Table 2)
  async recordShapeColorSwitch(totalTrials, preAcc, postAcc, perseverationErrors, switchLatencyMs) {
    const payload = {
      user_id: this.currentUser ? this.currentUser.id : 1,
      player_name: this.currentUser ? this.currentUser.name : 'Player',
      age: this.currentUser ? this.currentUser.age : 8,
      gender: this.currentUser ? this.currentUser.gender : 'Boy',
      session_id: this.sessionId,
      total_trials: totalTrials,
      pre_switch_acc_pct: preAcc,
      post_switch_acc_pct: postAcc,
      perseveration_errors: perseverationErrors,
      switch_latency_ms: switchLatencyMs
    };

    try {
      await fetch('/api/metrics/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn("Telemetry offline queued:", err);
    }
  },

  // 3. Log Game 3: Tower of Hanoi Planning (Table 3)
  async recordHanoi(diskCount, movesTaken, minMoves, extraMoves, planningTimeMs, invalidAttempts, completed = 1) {
    const payload = {
      user_id: this.currentUser ? this.currentUser.id : 1,
      player_name: this.currentUser ? this.currentUser.name : 'Player',
      age: this.currentUser ? this.currentUser.age : 8,
      gender: this.currentUser ? this.currentUser.gender : 'Boy',
      session_id: this.sessionId,
      disk_count: diskCount,
      moves_taken: movesTaken,
      min_moves: minMoves,
      extra_moves: extraMoves,
      planning_time_ms: planningTimeMs,
      invalid_attempts: invalidAttempts,
      completed: completed
    };

    try {
      await fetch('/api/metrics/hanoi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn("Telemetry offline queued:", err);
    }
  },

  // 4. Log Game 4: Simon Says Motor Imitation & Inhibition (Table 4)
  async recordSimonSays(totalTrials, normalAcc, evilAcc, avgNormalRt, inhibitionSwitchRt, perseverativeErrors, score) {
    const payload = {
      user_id: this.currentUser ? this.currentUser.id : 1,
      player_name: this.currentUser ? this.currentUser.name : 'Player',
      age: this.currentUser ? this.currentUser.age : 8,
      gender: this.currentUser ? this.currentUser.gender : 'Boy',
      session_id: this.sessionId,
      total_trials: totalTrials,
      normal_acc_pct: normalAcc,
      evil_acc_pct: evilAcc,
      avg_normal_rt_ms: avgNormalRt,
      inhibition_switch_rt_ms: inhibitionSwitchRt,
      perseverative_errors: perseverativeErrors,
      score: score
    };

    try {
      await fetch('/api/metrics/simon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn("Telemetry offline queued:", err);
    }
  },

  // 5. Log Game 5: Alien Artifact Organizer (Table 5)
  async recordAlienArtifact(score, totalShifts, avgShiftLatency, avgDiscoveryTime) {
    const payload = {
      user_id: this.currentUser ? this.currentUser.id : 1,
      player_name: this.currentUser ? this.currentUser.name : 'Player',
      age: this.currentUser ? this.currentUser.age : 8,
      gender: this.currentUser ? this.currentUser.gender : 'Boy',
      session_id: this.sessionId,
      score: score,
      total_shifts: totalShifts,
      avg_shift_latency_ms: avgShiftLatency,
      avg_discovery_time_ms: avgDiscoveryTime
    };

    try {
      await fetch('/api/metrics/alien_artifact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn("Telemetry offline queued:", err);
    }
  },

  // 6. Log Game 6: Ocean Monster Infiltration & Flanker Inhibitory Search (Table 6)
  async recordOceanMonster(totalTrials, meanRt, fastestSlay, accuracyPct, commissionErrors, commissionRatePct, score) {
    const payload = {
      user_id: this.currentUser ? this.currentUser.id : 1,
      player_name: this.currentUser ? this.currentUser.name : 'Player',
      age: this.currentUser ? this.currentUser.age : 8,
      gender: this.currentUser ? this.currentUser.gender : 'Boy',
      session_id: this.sessionId,
      total_trials: totalTrials,
      mean_rt_ms: meanRt,
      fastest_slay_ms: fastestSlay,
      accuracy_pct: accuracyPct,
      commission_errors: commissionErrors,
      commission_rate_pct: commissionRatePct,
      score: score
    };

    try {
      await fetch('/api/metrics/ocean_monster', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn("Telemetry offline queued:", err);
    }
  },

  // 7. Log Game 7: Volcano Magma Pattern Recall (Table 7)
  async recordVolcanoPattern(roundsCleared, totalRounds, finalLavaPressure, errorsCount, completed, score) {
    const payload = {
      user_id: this.currentUser ? this.currentUser.id : 1,
      player_name: this.currentUser ? this.currentUser.name : 'Player',
      age: this.currentUser ? this.currentUser.age : 8,
      gender: this.currentUser ? this.currentUser.gender : 'Boy',
      session_id: this.sessionId,
      rounds_cleared: roundsCleared,
      total_rounds: totalRounds,
      final_lava_pressure: finalLavaPressure,
      errors_count: errorsCount,
      completed: completed ? 1 : 0,
      score: score
    };

    try {
      await fetch('/api/metrics/volcano_pattern', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn("Telemetry offline queued:", err);
    }
  },

  // 8. Log Game 8: Jungle Canopy Jump & Vine Timing (Table 8)
  async recordJungleCanopy(clearTimeSec, totalJumps, perfectRatePct, fallsCount, completed, score) {
    const payload = {
      user_id: this.currentUser ? this.currentUser.id : 1,
      player_name: this.currentUser ? this.currentUser.name : 'Player',
      age: this.currentUser ? this.currentUser.age : 8,
      gender: this.currentUser ? this.currentUser.gender : 'Boy',
      session_id: this.sessionId,
      clear_time_sec: clearTimeSec,
      total_jumps: totalJumps,
      perfect_rate_pct: perfectRatePct,
      falls_count: fallsCount,
      completed: completed ? 1 : 0,
      score: score
    };

    try {
      await fetch('/api/metrics/jungle_canopy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn("Telemetry offline queued:", err);
    }
  }
};

window.Telemetry = Telemetry;

Telemetry.init();
