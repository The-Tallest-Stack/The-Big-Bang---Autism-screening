// Admin & Clinician Protected Real-time Multi-Table Assessment Controller (5 Games)
// Includes High-Readability Tables, Live Search & Status Filters, and Autism Likelihood Pre-Screening Report Generator

const AdminDashboard = {
  data: {
    participants: [],
    dart_records: [],
    switch_records: [],
    hanoi_records: [],
    simon_records: [],
    alien_records: []
  },
  activeTab: 'all',
  searchQuery: '',
  statusFilter: 'all',
  currentReport: null,
  pollTimer: null,
  authToken: null,

  init() {
    this.authToken = sessionStorage.getItem('stardew_admin_token');
    if (!this.authToken) {
      this.showLoginGate();
    } else {
      this.hideLoginGate();
      this.fetchMetrics();
      this.setupSearch();
      this.startLivePolling();
    }
  },

  showLoginGate() {
    document.getElementById('adminLoginGate').style.display = 'flex';
    document.getElementById('mainAdminContent').style.display = 'none';
  },

  hideLoginGate() {
    document.getElementById('adminLoginGate').style.display = 'none';
    document.getElementById('mainAdminContent').style.display = 'block';
  },

  async loginAdmin() {
    const u = document.getElementById('gateUsername').value.trim();
    const p = document.getElementById('gatePassword').value.trim();
    const errorEl = document.getElementById('gateError');
    errorEl.style.display = 'none';

    try {
      const resp = await fetch('/api/auth/admin_login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: u, password: p })
      });
      const res = await resp.json();
      if (res.success && res.token) {
        this.authToken = res.token;
        sessionStorage.setItem('stardew_admin_token', res.token);
        this.hideLoginGate();
        this.fetchMetrics();
        this.setupSearch();
        this.startLivePolling();
      } else {
        errorEl.textContent = res.error || "Invalid login credentials.";
        errorEl.style.display = 'block';
      }
    } catch (e) {
      errorEl.textContent = "Server connection error.";
      errorEl.style.display = 'block';
    }
  },

  logoutAdmin() {
    this.authToken = null;
    sessionStorage.removeItem('stardew_admin_token');
    if (this.pollTimer) clearInterval(this.pollTimer);
    this.showLoginGate();
  },

  startLivePolling() {
    if (this.pollTimer) clearInterval(this.pollTimer);
    this.pollTimer = setInterval(() => this.fetchMetrics(), 2500);
  },

  async fetchMetrics() {
    if (!this.authToken) return;
    try {
      const resp = await fetch('/api/admin/metrics', {
        headers: {
          'Authorization': `Bearer ${this.authToken}`
        }
      });

      if (resp.status === 401) {
        this.logoutAdmin();
        return;
      }

      const json = await resp.json();
      if (json.success) {
        this.data = json.data;
        this.renderKPIs();
        this.renderAllTables();
      }
    } catch (err) {
      console.warn("Live fetch retrying:", err);
    }
  },

  renderKPIs() {
    const participants = this.data.participants || [];
    const total = participants.length;
    const dartCount = (this.data.dart_records || []).length;
    const switchCount = (this.data.switch_records || []).length;
    const hanoiCount = (this.data.hanoi_records || []).length;
    const simonCount = (this.data.simon_records || []).length;
    const alienCount = (this.data.alien_records || []).length;

    document.getElementById('kpiTotal').textContent = total;
    document.getElementById('kpiDarts').textContent = `${dartCount} Trials`;
    document.getElementById('kpiSwitch').textContent = `${switchCount} Trials`;
    document.getElementById('kpiHanoi').textContent = `${hanoiCount} Trials`;
    if (document.getElementById('kpiSimon')) document.getElementById('kpiSimon').textContent = `${simonCount} Trials`;
    if (document.getElementById('kpiAlien')) document.getElementById('kpiAlien').textContent = `${alienCount} Trials`;

    // Tab count badges
    const setBadge = (id, count) => {
      const el = document.getElementById(id);
      if (el) el.textContent = count;
    };
    setBadge('badgeCount_participants', total);
    setBadge('badgeCount_darts', dartCount);
    setBadge('badgeCount_switch', switchCount);
    setBadge('badgeCount_hanoi', hanoiCount);
    setBadge('badgeCount_simon', simonCount);
    setBadge('badgeCount_alien', alienCount);
  },

  setTab(tabId) {
    this.activeTab = tabId;
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    const targetBtn = document.getElementById(`tabBtn_${tabId}`);
    if (targetBtn) targetBtn.classList.add('active');

    const sections = ['all', 'participants', 'darts', 'switch', 'hanoi', 'simon', 'alien'];
    sections.forEach(s => {
      const el = document.getElementById(`section_${s}`);
      if (el) el.style.display = (this.activeTab === 'all' || this.activeTab === s) ? 'block' : 'none';
    });
  },

  setStatusFilter(filter) {
    this.statusFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    const targetBtn = document.getElementById(`filterBtn_${filter}`);
    if (targetBtn) targetBtn.classList.add('active');
    this.renderParticipantsTable();
  },

  setupSearch() {
    const input = document.getElementById('searchParticipantInput');
    if (!input) return;

    input.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this.renderAllTables();
    });
  },

  formatDateTime(isoStr) {
    if (!isoStr) return 'N/A';
    try {
      const d = new Date(isoStr.replace(' ', 'T'));
      if (isNaN(d.getTime())) return isoStr;
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' +
             d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    } catch (e) {
      return isoStr;
    }
  },

  renderAllTables() {
    this.renderParticipantsTable();
    this.renderDartsTable();
    this.renderSwitchTable();
    this.renderHanoiTable();
    this.renderSimonTable();
    this.renderAlienTable();
  },

  // ==========================================
  // 1. PARTICIPANTS OVERVIEW TABLE (POLISHED & READABLE)
  // ==========================================
  renderParticipantsTable() {
    const tbody = document.getElementById('participantsTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const list = (this.data.participants || []).filter(p => {
      // Search text match
      const q = this.searchQuery;
      const matchesSearch = !q ||
        p.name.toLowerCase().includes(q) ||
        String(p.user_id).includes(q) ||
        (p.gender && p.gender.toLowerCase().includes(q)) ||
        (p.overall_risk_index && p.overall_risk_index.toLowerCase().includes(q));

      // Status filter match
      let matchesStatus = true;
      const risk = p.overall_risk_index || '';
      if (this.statusFilter === 'eval') {
        matchesStatus = risk.includes('Evaluation') || risk.includes('Further');
      } else if (this.statusFilter === 'monitor') {
        matchesStatus = risk.includes('Monitor') || risk.includes('Reassess');
      } else if (this.statusFilter === 'typical') {
        matchesStatus = risk.includes('Typical');
      }

      return matchesSearch && matchesStatus;
    });

    const countTag = document.getElementById('tagCount_participants');
    if (countTag) countTag.textContent = `${list.length} Students`;

    const filterInd = document.getElementById('filterCountIndicator');
    if (filterInd) {
      const total = (this.data.participants || []).length;
      filterInd.textContent = `Showing ${list.length} of ${total} participants`;
    }

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding: 24px; color:#64748b;">No participant records match active search & filter criteria.</td></tr>`;
      return;
    }

    for (const p of list) {
      const tr = document.createElement('tr');
      
      // Status badge calculation
      let badgeClass = 'badge-progress';
      let badgeIcon = '⏳';
      const risk = p.overall_risk_index || 'In Progress';
      if (risk.includes('Typical')) {
        badgeClass = 'badge-typical';
        badgeIcon = '✓';
      } else if (risk.includes('Monitor')) {
        badgeClass = 'badge-monitor';
        badgeIcon = '⚠';
      } else if (risk.includes('Evaluation') || risk.includes('Further')) {
        badgeClass = 'badge-eval';
        badgeIcon = '🚨';
      }

      // Score pills helper
      const formatScore = (val) => {
        if (val === null || val === undefined) return '<span style="color:#94a3b8;">Pending</span>';
        const num = parseFloat(val);
        const cls = num >= 80 ? 'score-high' : (num >= 60 ? 'score-med' : 'score-low');
        return `<span class="score-pill ${cls}">${num.toFixed(0)} / 100</span>`;
      };

      // User Initials
      const initials = p.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() || 'P';

      tr.innerHTML = `
        <td>
          <div class="user-cell">
            <div class="user-avatar-badge">${initials}</div>
            <div>
              <div class="user-name-title">${p.name}</div>
              <div class="user-id-sub">Participant ID #${p.user_id}</div>
            </div>
          </div>
        </td>
        <td><b>${p.age || '8'} yrs</b> <span style="color:#64748b;">(${p.gender || 'Not specified'})</span></td>
        <td>
          <span style="color:#d97706; font-weight:700; background:#fef3c7; padding:3px 8px; border-radius:12px; border:1px solid #fde68a;">
            𓂀 ${p.tokens_collected || 0}/5 Glyphs
          </span>
        </td>
        <td>
          <div class="trial-chips">
            <span class="mini-chip" title="Balloon Darts Trials">🎯 ${p.dart_count || 0}</span>
            <span class="mini-chip" title="Task Switch Trials">🔄 ${p.switch_count || 0}</span>
            <span class="mini-chip" title="Tower of Hanoi Trials">🏛️ ${p.hanoi_count || 0}</span>
            <span class="mini-chip" title="Simon Says Trials">🪞 ${p.simon_count || 0}</span>
            <span class="mini-chip" title="Wisconsin Card Sorting Test (WCST) Trials">🛸 ${p.alien_count || 0}</span>
          </div>
        </td>
        <td>${formatScore(p.motor_score)}</td>
        <td>${formatScore(p.flexibility_score)}</td>
        <td>${formatScore(p.planning_score)}</td>
        <td><span class="badge-status ${badgeClass}"><span>${badgeIcon}</span> ${risk}</span></td>
        <td style="text-align: center;">
          <button class="btn-report" onclick="AdminDashboard.openStudentReport(${p.user_id})">
            📄 Generate Report
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    }
  },

  // ==========================================
  // 2. TABLE 1: DART SHOOTING (MOTOR COORDINATION)
  // ==========================================
  renderDartsTable() {
    const tbody = document.getElementById('dartsTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const list = (this.data.dart_records || []).filter(d =>
      !this.searchQuery || d.player_name.toLowerCase().includes(this.searchQuery)
    );

    const countTag = document.getElementById('tagCount_darts');
    if (countTag) countTag.textContent = `${list.length} Records`;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 20px; color:#64748b;">No dart shooting game records yet.</td></tr>`;
      return;
    }

    for (const d of list) {
      const tr = document.createElement('tr');
      const accCls = d.accuracy_pct >= 75 ? 'score-high' : (d.accuracy_pct >= 50 ? 'score-med' : 'score-low');

      tr.innerHTML = `
        <td>
          <div style="font-weight:700; color:#0f172a;">${d.player_name}</div>
          <div style="font-size:11px; color:#64748b;">Trial #${d.id} • User #${d.user_id}</div>
        </td>
        <td>${d.age} yrs / ${d.gender}</td>
        <td><b style="color:#0369a1;">${Math.round(d.reaction_time_ms)} ms</b></td>
        <td>${Math.round(d.aim_time_ms)} ms</td>
        <td><b>${d.hits}</b> Hits / <b>${d.misses}</b> Misses</td>
        <td><span class="score-pill ${accCls}">${d.accuracy_pct.toFixed(0)}%</span></td>
        <td><b style="color:#d97706;">${d.score} ★</b></td>
        <td style="font-size:12px; color:#64748b;">${this.formatDateTime(d.created_at)}</td>
      `;
      tbody.appendChild(tr);
    }
  },

  // ==========================================
  // 3. TABLE 2: TASK SWITCHING (COGNITIVE FLEXIBILITY)
  // ==========================================
  renderSwitchTable() {
    const tbody = document.getElementById('switchTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const list = (this.data.switch_records || []).filter(s =>
      !this.searchQuery || s.player_name.toLowerCase().includes(this.searchQuery)
    );

    const countTag = document.getElementById('tagCount_switch');
    if (countTag) countTag.textContent = `${list.length} Records`;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 20px; color:#64748b;">No shape-to-color switch records yet.</td></tr>`;
      return;
    }

    for (const s of list) {
      const tr = document.createElement('tr');
      const postCls = s.post_switch_acc_pct >= 75 ? 'score-high' : 'score-low';
      const persevCls = s.perseveration_errors === 0 ? 'score-high' : (s.perseveration_errors <= 1 ? 'score-med' : 'score-low');

      tr.innerHTML = `
        <td>
          <div style="font-weight:700; color:#0f172a;">${s.player_name}</div>
          <div style="font-size:11px; color:#64748b;">Trial #${s.id} • User #${s.user_id}</div>
        </td>
        <td>${s.age} yrs / ${s.gender}</td>
        <td>${s.pre_switch_acc_pct.toFixed(0)}%</td>
        <td><span class="score-pill ${postCls}">${s.post_switch_acc_pct.toFixed(0)}%</span></td>
        <td><span class="score-pill ${persevCls}">${s.perseveration_errors === 0 ? '0 (Optimal)' : s.perseveration_errors + ' errors'}</span></td>
        <td><b style="color:#7c3aed;">${Math.round(s.switch_latency_ms)} ms</b></td>
        <td style="font-size:12px; color:#64748b;">${this.formatDateTime(s.created_at)}</td>
      `;
      tbody.appendChild(tr);
    }
  },

  // ==========================================
  // 4. TABLE 3: TOWER OF HANOI (EXECUTIVE PLANNING)
  // ==========================================
  renderHanoiTable() {
    const tbody = document.getElementById('hanoiTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const list = (this.data.hanoi_records || []).filter(h =>
      !this.searchQuery || h.player_name.toLowerCase().includes(this.searchQuery)
    );

    const countTag = document.getElementById('tagCount_hanoi');
    if (countTag) countTag.textContent = `${list.length} Records`;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 20px; color:#64748b;">No Tower of Hanoi records yet.</td></tr>`;
      return;
    }

    for (const h of list) {
      const tr = document.createElement('tr');
      const extraCls = h.extra_moves === 0 ? 'score-high' : (h.extra_moves <= 2 ? 'score-med' : 'score-low');

      tr.innerHTML = `
        <td>
          <div style="font-weight:700; color:#0f172a;">${h.player_name}</div>
          <div style="font-size:11px; color:#64748b;">Trial #${h.id} • User #${h.user_id}</div>
        </td>
        <td>${h.age} yrs / ${h.gender}</td>
        <td><b style="color:#0284c7;">${h.moves_taken} moves</b> <span style="font-size:11px; color:#64748b;">(Min: ${h.min_moves})</span></td>
        <td><span class="score-pill ${extraCls}">${h.extra_moves === 0 ? '0 (Optimal)' : '+' + h.extra_moves + ' extra'}</span></td>
        <td><b>${Math.round(h.planning_time_ms)} ms</b></td>
        <td>${h.invalid_attempts === 0 ? '<span style="color:#16a34a;">0</span>' : '<span style="color:#dc2626; font-weight:700;">' + h.invalid_attempts + '</span>'}</td>
        <td><span class="badge-status badge-typical">✓ Completed</span></td>
        <td style="font-size:12px; color:#64748b;">${this.formatDateTime(h.created_at)}</td>
      `;
      tbody.appendChild(tr);
    }
  },

  // ==========================================
  // 5. TABLE 4: SIMON SAYS (MOTOR IMITATION & INHIBITION)
  // ==========================================
  renderSimonTable() {
    const tbody = document.getElementById('simonTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const list = (this.data.simon_records || []).filter(sm =>
      !this.searchQuery || sm.player_name.toLowerCase().includes(this.searchQuery)
    );

    const countTag = document.getElementById('tagCount_simon');
    if (countTag) countTag.textContent = `${list.length} Records`;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 20px; color:#64748b;">No Simon Says records yet.</td></tr>`;
      return;
    }

    for (const sm of list) {
      const tr = document.createElement('tr');
      const evilCls = sm.evil_acc_pct >= 75 ? 'score-high' : 'score-low';
      const persevCls = sm.perseverative_errors === 0 ? 'score-high' : 'score-low';

      tr.innerHTML = `
        <td>
          <div style="font-weight:700; color:#0f172a;">${sm.player_name}</div>
          <div style="font-size:11px; color:#64748b;">Trial #${sm.id} • User #${sm.user_id}</div>
        </td>
        <td>${sm.age} yrs / ${sm.gender}</td>
        <td><span class="score-pill score-high">${sm.normal_acc_pct.toFixed(0)}%</span></td>
        <td><span class="score-pill ${evilCls}">${sm.evil_acc_pct.toFixed(0)}%</span></td>
        <td>${Math.round(sm.avg_normal_rt_ms)} ms</td>
        <td><b style="color:#e11d48;">${Math.round(sm.inhibition_switch_rt_ms)} ms</b></td>
        <td><span class="score-pill ${persevCls}">${sm.perseverative_errors}</span></td>
        <td style="font-size:12px; color:#64748b;">${this.formatDateTime(sm.created_at)}</td>
      `;
      tbody.appendChild(tr);
    }
  },

  // ==========================================
  // 6. TABLE 5: WISCONSIN CARD SORTING TEST (WCST)
  // ==========================================
  renderAlienTable() {
    const tbody = document.getElementById('alienTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const list = (this.data.alien_records || []).filter(al =>
      !this.searchQuery || al.player_name.toLowerCase().includes(this.searchQuery)
    );

    const countTag = document.getElementById('tagCount_alien');
    if (countTag) countTag.textContent = `${list.length} Records`;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 20px; color:#64748b;">No Wisconsin Card Sorting Test (WCST) records yet.</td></tr>`;
      return;
    }

    for (const al of list) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div style="font-weight:700; color:#0f172a;">${al.player_name}</div>
          <div style="font-size:11px; color:#64748b;">Trial #${al.id} • User #${al.user_id}</div>
        </td>
        <td>${al.age} yrs / ${al.gender}</td>
        <td><b style="color:#d97706;">${al.score} pts</b></td>
        <td><b style="color:#059669;">${al.total_shifts} Set Shifts</b></td>
        <td>${Math.round(al.avg_shift_latency_ms)} ms</td>
        <td>${Math.round(al.avg_discovery_time_ms)} ms</td>
        <td style="font-size:12px; color:#64748b;">${this.formatDateTime(al.created_at)}</td>
      `;
      tbody.appendChild(tr);
    }
  },

  // ==========================================
  // CLINICAL STUDENT ASSESSMENT REPORT GENERATOR
  // ==========================================
  async openStudentReport(userId) {
    if (!this.authToken) return;

    try {
      const resp = await fetch(`/api/admin/student_report/${userId}`, {
        headers: { 'Authorization': `Bearer ${this.authToken}` }
      });
      const json = await resp.json();

      if (!json.success || !json.report) {
        alert(json.error || "Unable to generate student report.");
        return;
      }

      this.currentReport = json.report;
      this.populateReportModal(json.report);
      document.getElementById('studentReportModal').style.display = 'flex';
    } catch (e) {
      console.error("Error fetching report:", e);
      alert("Failed to load clinical student report.");
    }
  },

  populateReportModal(rep) {
    const user = rep.user;
    const meta = rep.assessment_meta;
    const risk = rep.risk_profile;
    const domains = rep.domains;

    // Student Header & Metadata
    document.getElementById('repStudentName').textContent = `${user.name} — Clinical Pre-Screening Profile`;
    document.getElementById('repMetaId').textContent = `#${user.id}`;
    document.getElementById('repMetaAgeGender').textContent = `${user.age || 8} yrs / ${user.gender || 'Not specified'}`;
    document.getElementById('repMetaBattery').textContent = `${meta.games_completed} of ${meta.total_games} Tasks (${meta.confidence_pct}%)`;
    document.getElementById('repMetaTokens').textContent = `𓂀 ${meta.tokens_collected || 0}/5 Glyphs`;
    document.getElementById('repMetaDate').textContent = meta.generated_at;

    // Hero Likelihood Card
    const likelihoodNum = risk.autism_likelihood_pct;
    document.getElementById('repLikelihoodNum').textContent = `${likelihoodNum}%`;
    document.getElementById('repLikelihoodCircle').style.background = risk.risk_color;
    
    const heroCard = document.getElementById('repLikelihoodHero');
    const badgeEl = document.getElementById('repLikelihoodBadge');
    
    if (likelihoodNum < 25) {
      heroCard.style.background = '#f0fdf4';
      heroCard.style.borderColor = '#86efac';
      badgeEl.style.background = '#dcfce7';
      badgeEl.style.color = '#166534';
    } else if (likelihoodNum < 50) {
      heroCard.style.background = '#f0f9ff';
      heroCard.style.borderColor = '#7dd3fc';
      badgeEl.style.background = '#e0f2fe';
      badgeEl.style.color = '#0369a1';
    } else if (likelihoodNum < 75) {
      heroCard.style.background = '#fffbeb';
      heroCard.style.borderColor = '#fde68a';
      badgeEl.style.background = '#fef3c7';
      badgeEl.style.color = '#92400e';
    } else {
      heroCard.style.background = '#fef2f2';
      heroCard.style.borderColor = '#fca5a5';
      badgeEl.style.background = '#fee2e2';
      badgeEl.style.color = '#991b1b';
    }

    badgeEl.textContent = risk.risk_badge;
    document.getElementById('repLikelihoodDesc').textContent = risk.risk_description;
    document.getElementById('repConfidenceNote').textContent = `Assessment Confidence: ${meta.confidence_level}`;

    // Multi-Domain Progress Bars
    const domainsContainer = document.getElementById('repDomainsList');
    domainsContainer.innerHTML = '';

    const domainKeys = ['cognitive_flexibility', 'inhibitory_control', 'executive_planning', 'sensory_motor', 'rule_discovery'];
    for (const key of domainKeys) {
      const d = domains[key];
      if (!d) continue;

      const card = document.createElement('div');
      card.className = 'domain-card';

      const scoreVal = d.score || 0;
      let barColor = '#16a34a'; // Green
      if (scoreVal < 60) barColor = '#dc2626'; // Red
      else if (scoreVal < 75) barColor = '#d97706'; // Amber

      card.innerHTML = `
        <div class="domain-header">
          <div>${d.name}</div>
          <div style="color:${barColor}; font-weight:800;">${scoreVal.toFixed(0)} / 100 (${d.status})</div>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${Math.max(5, scoreVal)}%; background: ${barColor};"></div>
        </div>
        <div class="domain-footer">
          <span>Benchmark: ${d.benchmark}</span>
          <span>Marker Risk: ${d.risk_pct ? d.risk_pct.toFixed(0) + '%' : 'Low'}</span>
        </div>
      `;
      domainsContainer.appendChild(card);
    }

    // Behavioral Flags Grid
    const flagsContainer = document.getElementById('repFlagsGrid');
    flagsContainer.innerHTML = '';
    const flags = rep.behavioral_flags || [];
    if (flags.length === 0) {
      flagsContainer.innerHTML = `
        <div style="background:#f0fdf4; border-left:4px solid #16a34a; padding:12px 14px; border-radius:8px; font-size:12px; color:#14532d;">
          <b>✓ No Marked Behavioral Flags Detected</b> — Set-shifting, motor suppression, and planning patterns align with typical childhood baselines.
        </div>
      `;
    } else {
      for (const f of flags) {
        const flagEl = document.createElement('div');
        flagEl.className = 'flag-card';
        flagEl.innerHTML = `
          <div class="flag-title">⚠️ ${f.title}</div>
          <div class="flag-desc">${f.desc} <span style="font-size:10px; color:#64748b; display:block; margin-top:3px;">Domain: ${f.domain}</span></div>
        `;
        flagsContainer.appendChild(flagEl);
      }
    }

    // Strengths List
    const strengthsUl = document.getElementById('repStrengthsList');
    strengthsUl.innerHTML = '';
    for (const s of (rep.strengths || [])) {
      const li = document.createElement('li');
      li.textContent = s;
      strengthsUl.appendChild(li);
    }

    // Concerns List
    const concernsUl = document.getElementById('repConcernsList');
    concernsUl.innerHTML = '';
    for (const c of (rep.areas_of_concern || [])) {
      const li = document.createElement('li');
      li.textContent = c;
      concernsUl.appendChild(li);
    }

    // Recommendations List
    const recsUl = document.getElementById('repRecommendationsList');
    recsUl.innerHTML = '';
    for (const r of (rep.recommendations || [])) {
      const li = document.createElement('li');
      li.textContent = r;
      recsUl.appendChild(li);
    }

    // Clinical Narrative Synthesis
    const narrativeEl = document.getElementById('repNarrativeText');
    const paragraphs = rep.clinical_narrative || [];
    narrativeEl.innerHTML = paragraphs.map(p => `<p style="margin-bottom:8px;">${p.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}</p>`).join('');
  },

  closeStudentReport() {
    document.getElementById('studentReportModal').style.display = 'none';
  },

  printReport() {
    window.print();
  },

  exportReportJSON() {
    if (!this.currentReport) return;
    const blob = new Blob([JSON.stringify(this.currentReport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Clinical_Report_Participant_${this.currentReport.user.id}_${this.currentReport.user.name.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  // Quick Report Selector (From Toolbar)
  openQuickReportSelector() {
    const sel = document.getElementById('quickStudentSelect');
    if (!sel) return;
    sel.innerHTML = '<option value="">-- Choose Participant --</option>';

    const participants = this.data.participants || [];
    for (const p of participants) {
      const opt = document.createElement('option');
      opt.value = p.user_id;
      opt.textContent = `#${p.user_id} - ${p.name} (${p.overall_risk_index || 'In Progress'})`;
      sel.appendChild(opt);
    }

    document.getElementById('quickSelectorModal').style.display = 'flex';
  },

  closeQuickReportSelector() {
    document.getElementById('quickSelectorModal').style.display = 'none';
  },

  confirmQuickReportSelect() {
    const sel = document.getElementById('quickStudentSelect');
    const userId = sel ? sel.value : null;
    if (!userId) {
      alert("Please select a participant from the list.");
      return;
    }
    this.closeQuickReportSelector();
    this.openStudentReport(userId);
  },

  exportCSV() {
    if (!this.authToken) return;
    window.location.href = `/api/export/csv?token=${this.authToken}`;
  }
};

window.addEventListener('load', () => {
  AdminDashboard.init();
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    AdminDashboard.closeStudentReport();
    AdminDashboard.closeQuickReportSelector();
  }
});

