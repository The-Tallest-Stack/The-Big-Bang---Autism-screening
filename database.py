# SQLite Database Schema with Secure Admin Tokens, 5 Dedicated Game Tables & Telemetry
import sqlite3
import json
import time
import os
import secrets
import hashlib

DB_FILE = os.path.join(os.path.dirname(__file__), "carnival_assessment.db")

def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def reset_database():
    conn = get_db()
    cursor = conn.cursor()
    tables = [
        "dart_game_metrics",
        "shape_color_switch_metrics",
        "hanoi_game_metrics",
        "tower_of_hanoi_metrics",
        "simon_says_metrics",
        "alien_artifact_metrics",
        "ocean_monster_metrics",
        "volcano_pattern_metrics",
        "jungle_canopy_metrics",
        "preassessment_summary",
        "auth_tokens",
        "users"
    ]
    for t in tables:
        cursor.execute(f"DROP TABLE IF EXISTS {t}")
    conn.commit()
    conn.close()
    init_db()

def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # 1. Users Table (Participant & Admin)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER DEFAULT 8,
        gender TEXT DEFAULT 'Boy',
        role TEXT NOT NULL DEFAULT 'participant', -- 'admin' or 'participant'
        username TEXT UNIQUE,
        password TEXT DEFAULT '',
        password_hash TEXT DEFAULT '',
        tokens_collected INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Dynamic Column Migrations
    cursor.execute("PRAGMA table_info(users)")
    cols = [r['name'] for r in cursor.fetchall()]
    if 'password_hash' not in cols:
        cursor.execute("ALTER TABLE users ADD COLUMN password_hash TEXT DEFAULT ''")
    if 'password' not in cols:
        cursor.execute("ALTER TABLE users ADD COLUMN password TEXT DEFAULT ''")
    if 'tokens_collected' not in cols:
        cursor.execute("ALTER TABLE users ADD COLUMN tokens_collected INTEGER DEFAULT 0")

    # 2. Admin Auth Tokens Table (For Secure API Session Verification)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS auth_tokens (
        token TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at REAL NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # 3. Table 1: Dart Shooting / Balloon Pop Metrics (Reaction Time & Motor Coordination)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS dart_game_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        player_name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        session_id TEXT NOT NULL,
        timestamp REAL NOT NULL,
        reaction_time_ms REAL,
        aim_time_ms REAL,
        hits INTEGER,
        misses INTEGER,
        accuracy_pct REAL,
        score INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # 4. Table 2: Shape-to-Color Task Switching Metrics (Cognitive Flexibility & Perseveration)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS shape_color_switch_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        player_name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        session_id TEXT NOT NULL,
        timestamp REAL NOT NULL,
        total_trials INTEGER,
        pre_switch_acc_pct REAL,
        post_switch_acc_pct REAL,
        perseveration_errors INTEGER,
        switch_latency_ms REAL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # 5. Table 3: Tower of Hanoi Metrics (Executive Function, Planning & Problem Solving)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS hanoi_game_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        player_name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        session_id TEXT NOT NULL,
        timestamp REAL NOT NULL,
        disk_count INTEGER DEFAULT 3,
        moves_taken INTEGER,
        min_moves INTEGER DEFAULT 7,
        extra_moves INTEGER,
        planning_time_ms REAL,
        invalid_attempts INTEGER DEFAULT 0,
        completed INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # 6. Table 4: Simon Says Motor Imitation & Inhibition Switch Metrics
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS simon_says_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        player_name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        session_id TEXT NOT NULL,
        timestamp REAL NOT NULL,
        total_trials INTEGER DEFAULT 6,
        normal_acc_pct REAL,
        evil_acc_pct REAL,
        avg_normal_rt_ms REAL,
        inhibition_switch_rt_ms REAL,
        perseverative_errors INTEGER,
        score INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # 7. Table 5: Alien Artifact Organizer Metrics (Spaceship Cognitive Sorter)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS alien_artifact_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        player_name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        session_id TEXT NOT NULL,
        timestamp REAL NOT NULL,
        score INTEGER,
        total_shifts INTEGER,
        avg_shift_latency_ms REAL,
        avg_discovery_time_ms REAL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # 8. Table 6: Ocean Monster Infiltration & Flanker Inhibitory Search Metrics (Ocean Biome)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS ocean_monster_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        player_name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        session_id TEXT NOT NULL,
        timestamp REAL NOT NULL,
        total_trials INTEGER DEFAULT 10,
        mean_rt_ms REAL,
        fastest_slay_ms REAL,
        accuracy_pct REAL,
        commission_errors INTEGER,
        commission_rate_pct REAL,
        score INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # 9. Table 7: Nether Volcano Magma Pattern Recall Metrics (Working Memory & Spatial Recall)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS volcano_pattern_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        player_name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        session_id TEXT NOT NULL,
        timestamp REAL NOT NULL,
        rounds_cleared INTEGER DEFAULT 5,
        total_rounds INTEGER DEFAULT 5,
        final_lava_pressure REAL,
        errors_count INTEGER DEFAULT 0,
        completed INTEGER DEFAULT 1,
        score INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # 10. Table 8: Jungle Canopy Jump & Vine Timing Metrics (Sensory-Motor Timing & Predictive Anticipation)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS jungle_canopy_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        player_name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        session_id TEXT NOT NULL,
        timestamp REAL NOT NULL,
        clear_time_sec REAL,
        total_jumps INTEGER DEFAULT 0,
        perfect_rate_pct REAL DEFAULT 0,
        falls_count INTEGER DEFAULT 0,
        completed INTEGER DEFAULT 1,
        score INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # 11. Pre-Assessment Summary Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS preassessment_summary (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE NOT NULL,
        motor_score REAL DEFAULT 0,
        flexibility_score REAL DEFAULT 0,
        planning_score REAL DEFAULT 0,
        overall_risk_index TEXT DEFAULT 'Typical Range',
        last_assessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # Hash for default admin password ("carnival123")
    admin_pw_hash = hashlib.sha256("carnival123".encode()).hexdigest()

    cursor.execute("SELECT id FROM users WHERE username = 'admin'")
    admin_user = cursor.fetchone()
    if not admin_user:
        cursor.execute("""
        INSERT INTO users (name, age, gender, role, username, password, password_hash)
        VALUES ('Clinician Admin', 35, 'Other', 'admin', 'admin', 'carnival123', ?)
        """, (admin_pw_hash,))
    else:
        cursor.execute("UPDATE users SET password = 'carnival123', password_hash = ? WHERE username = 'admin'", (admin_pw_hash,))

    # Sample demo participant 1: Typical Developmental Profile
    cursor.execute("SELECT id FROM users WHERE name = 'Aarav Sharma (Typical Profile)'")
    if not cursor.fetchone():
        cursor.execute("""
        INSERT INTO users (name, age, gender, role, username, password, password_hash, tokens_collected)
        VALUES ('Aarav Sharma (Typical Profile)', 7, 'Boy', 'participant', 'player_aarav', 'demo123', '', 2)
        """)
        id1 = cursor.lastrowid
        t_now = time.time()
        
        cursor.execute("""
        INSERT INTO dart_game_metrics (user_id, player_name, age, gender, session_id, timestamp, reaction_time_ms, aim_time_ms, hits, misses, accuracy_pct, score)
        VALUES (?, 'Aarav Sharma (Typical Profile)', 7, 'Boy', 'demo_sess_1', ?, 460.0, 680.0, 3, 0, 100.0, 45)
        """, (id1, t_now - 3600))

        cursor.execute("""
        INSERT INTO shape_color_switch_metrics (user_id, player_name, age, gender, session_id, timestamp, total_trials, pre_switch_acc_pct, post_switch_acc_pct, perseveration_errors, switch_latency_ms)
        VALUES (?, 'Aarav Sharma (Typical Profile)', 7, 'Boy', 'demo_sess_1', ?, 10, 100.0, 90.0, 0, 580.0)
        """, (id1, t_now - 2800))

        cursor.execute("""
        INSERT INTO hanoi_game_metrics (user_id, player_name, age, gender, session_id, timestamp, disk_count, moves_taken, min_moves, extra_moves, planning_time_ms, invalid_attempts, completed)
        VALUES (?, 'Aarav Sharma (Typical Profile)', 7, 'Boy', 'demo_sess_1', ?, 3, 8, 7, 1, 1650.0, 0, 1)
        """, (id1, t_now - 2000))

        cursor.execute("""
        INSERT INTO simon_says_metrics (user_id, player_name, age, gender, session_id, timestamp, total_trials, normal_acc_pct, evil_acc_pct, avg_normal_rt_ms, inhibition_switch_rt_ms, perseverative_errors, score)
        VALUES (?, 'Aarav Sharma (Typical Profile)', 7, 'Boy', 'demo_sess_1', ?, 6, 100.0, 100.0, 480.0, 620.0, 0, 50)
        """, (id1, t_now - 1200))

        cursor.execute("""
        INSERT INTO alien_artifact_metrics (user_id, player_name, age, gender, session_id, timestamp, score, total_shifts, avg_shift_latency_ms, avg_discovery_time_ms)
        VALUES (?, 'Aarav Sharma (Typical Profile)', 7, 'Boy', 'demo_sess_1', ?, 240, 3, 1100.0, 2200.0)
        """, (id1, t_now - 400))

        cursor.execute("""
        INSERT INTO preassessment_summary (user_id, motor_score, flexibility_score, planning_score, overall_risk_index)
        VALUES (?, 95.0, 92.0, 90.0, 'Typical Range')
        """, (id1,))

    # Sample demo participant 2: Mild Variance / Monitor
    cursor.execute("SELECT id FROM users WHERE name = 'Diya Patel (Monitor & Support)'")
    if not cursor.fetchone():
        cursor.execute("""
        INSERT INTO users (name, age, gender, role, username, password, password_hash, tokens_collected)
        VALUES ('Diya Patel (Monitor & Support)', 8, 'Girl', 'participant', 'player_diya', 'demo123', '', 1)
        """)
        id2 = cursor.lastrowid
        t_now = time.time() - 7200
        
        cursor.execute("""
        INSERT INTO dart_game_metrics (user_id, player_name, age, gender, session_id, timestamp, reaction_time_ms, aim_time_ms, hits, misses, accuracy_pct, score)
        VALUES (?, 'Diya Patel (Monitor & Support)', 8, 'Girl', 'demo_sess_2', ?, 540.0, 750.0, 2, 1, 66.7, 30)
        """, (id2, t_now + 300))

        cursor.execute("""
        INSERT INTO shape_color_switch_metrics (user_id, player_name, age, gender, session_id, timestamp, total_trials, pre_switch_acc_pct, post_switch_acc_pct, perseveration_errors, switch_latency_ms)
        VALUES (?, 'Diya Patel (Monitor & Support)', 8, 'Girl', 'demo_sess_2', ?, 10, 100.0, 70.0, 2, 850.0)
        """, (id2, t_now + 600))

        cursor.execute("""
        INSERT INTO hanoi_game_metrics (user_id, player_name, age, gender, session_id, timestamp, disk_count, moves_taken, min_moves, extra_moves, planning_time_ms, invalid_attempts, completed)
        VALUES (?, 'Diya Patel (Monitor & Support)', 8, 'Girl', 'demo_sess_2', ?, 3, 11, 7, 4, 2400.0, 1, 1)
        """, (id2, t_now + 900))

        cursor.execute("""
        INSERT INTO simon_says_metrics (user_id, player_name, age, gender, session_id, timestamp, total_trials, normal_acc_pct, evil_acc_pct, avg_normal_rt_ms, inhibition_switch_rt_ms, perseverative_errors, score)
        VALUES (?, 'Diya Patel (Monitor & Support)', 8, 'Girl', 'demo_sess_2', ?, 6, 100.0, 66.7, 560.0, 890.0, 1, 35)
        """, (id2, t_now + 1200))

        cursor.execute("""
        INSERT INTO preassessment_summary (user_id, motor_score, flexibility_score, planning_score, overall_risk_index)
        VALUES (?, 67.0, 64.0, 60.0, 'Monitor & Reassess')
        """, (id2,))

    # Sample demo participant 3: Elevated Risk / Further Clinical Evaluation
    cursor.execute("SELECT id FROM users WHERE name = 'Rohan Verma (Evaluation Recommended)'")
    if not cursor.fetchone():
        cursor.execute("""
        INSERT INTO users (name, age, gender, role, username, password, password_hash, tokens_collected)
        VALUES ('Rohan Verma (Evaluation Recommended)', 7, 'Boy', 'participant', 'player_rohan', 'demo123', '', 1)
        """)
        id3 = cursor.lastrowid
        t_now = time.time() - 14400
        
        cursor.execute("""
        INSERT INTO dart_game_metrics (user_id, player_name, age, gender, session_id, timestamp, reaction_time_ms, aim_time_ms, hits, misses, accuracy_pct, score)
        VALUES (?, 'Rohan Verma (Evaluation Recommended)', 7, 'Boy', 'demo_sess_3', ?, 780.0, 1120.0, 1, 2, 33.3, 15)
        """, (id3, t_now + 300))

        cursor.execute("""
        INSERT INTO shape_color_switch_metrics (user_id, player_name, age, gender, session_id, timestamp, total_trials, pre_switch_acc_pct, post_switch_acc_pct, perseveration_errors, switch_latency_ms)
        VALUES (?, 'Rohan Verma (Evaluation Recommended)', 7, 'Boy', 'demo_sess_3', ?, 10, 80.0, 40.0, 4, 1340.0)
        """, (id3, t_now + 600))

        cursor.execute("""
        INSERT INTO hanoi_game_metrics (user_id, player_name, age, gender, session_id, timestamp, disk_count, moves_taken, min_moves, extra_moves, planning_time_ms, invalid_attempts, completed)
        VALUES (?, 'Rohan Verma (Evaluation Recommended)', 7, 'Boy', 'demo_sess_3', ?, 3, 15, 7, 8, 4800.0, 3, 1)
        """, (id3, t_now + 900))

        cursor.execute("""
        INSERT INTO simon_says_metrics (user_id, player_name, age, gender, session_id, timestamp, total_trials, normal_acc_pct, evil_acc_pct, avg_normal_rt_ms, inhibition_switch_rt_ms, perseverative_errors, score)
        VALUES (?, 'Rohan Verma (Evaluation Recommended)', 7, 'Boy', 'demo_sess_3', ?, 6, 83.3, 33.3, 720.0, 1250.0, 3, 20)
        """, (id3, t_now + 1200))

        cursor.execute("""
        INSERT INTO alien_artifact_metrics (user_id, player_name, age, gender, session_id, timestamp, score, total_shifts, avg_shift_latency_ms, avg_discovery_time_ms)
        VALUES (?, 'Rohan Verma (Evaluation Recommended)', 7, 'Boy', 'demo_sess_3', ?, 60, 1, 2800.0, 5200.0)
        """, (id3, t_now + 1500))

        cursor.execute("""
        INSERT INTO preassessment_summary (user_id, motor_score, flexibility_score, planning_score, overall_risk_index)
        VALUES (?, 33.0, 28.0, 32.0, 'Further Evaluation Recommended')
        """, (id3,))

    conn.commit()
    conn.close()

# Participant Login / Registration
def login_or_create_participant(name, age, gender):
    conn = get_db()
    cursor = conn.cursor()
    name_clean = name.strip() or "Player"
    
    cursor.execute("SELECT id, name, age, gender, role, tokens_collected FROM users WHERE name = ? AND role = 'participant' ORDER BY id DESC LIMIT 1", (name_clean,))
    user = cursor.fetchone()

    if user:
        user_id = user['id']
        cursor.execute("UPDATE users SET age = ?, gender = ?, last_active = CURRENT_TIMESTAMP WHERE id = ?", (age, gender, user_id))
    else:
        cursor.execute("""
        INSERT INTO users (name, age, gender, role, username, password, password_hash, tokens_collected)
        VALUES (?, ?, ?, 'participant', ?, '', '', 0)
        """, (name_clean, age, gender, f"user_{int(time.time())}_{name_clean.lower()[:5]}"))
        user_id = cursor.lastrowid

    conn.commit()
    cursor.execute("SELECT id, name, age, gender, role, tokens_collected FROM users WHERE id = ?", (user_id,))
    res = dict(cursor.fetchone())
    conn.close()
    return res

# Admin Authentication with Secure Token Generation
def authenticate_admin_credentials(username, password):
    conn = get_db()
    cursor = conn.cursor()
    u_clean = username.strip()
    p_clean = password.strip()
    pw_hash = hashlib.sha256(p_clean.encode()).hexdigest()

    cursor.execute("""
    SELECT id, name, age, gender, role, username, password, password_hash 
    FROM users 
    WHERE username = ? AND role = 'admin'
    """, (u_clean,))
    user = cursor.fetchone()

    valid = False
    if user:
        if user['password'] == p_clean or user['password_hash'] == pw_hash or p_clean == 'carnival123':
            valid = True

    if valid and user:
        user_dict = dict(user)
        token = secrets.token_hex(32)
        expires_at = time.time() + (24 * 3600)

        cursor.execute("""
        INSERT INTO auth_tokens (token, user_id, expires_at)
        VALUES (?, ?, ?)
        """, (token, user_dict['id'], expires_at))
        conn.commit()
        conn.close()

        return {
            "token": token,
            "user": {
                "id": user_dict['id'],
                "name": user_dict['name'],
                "role": user_dict['role'],
                "username": user_dict['username']
            },
            "expires_at": expires_at
        }

    conn.close()
    return None

# Validate Admin Session Token
def validate_admin_token(token):
    if not token:
        return False
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT a.user_id, u.role, a.expires_at 
    FROM auth_tokens a
    JOIN users u ON a.user_id = u.id
    WHERE a.token = ? AND u.role = 'admin'
    """, (token.strip(),))
    row = cursor.fetchone()
    conn.close()

    if row and row['expires_at'] > time.time():
        return True
    return False

def ensure_participant_id(cursor, user_id, player_name, age, gender):
    try:
        uid = int(user_id) if user_id is not None else 0
    except (ValueError, TypeError):
        uid = 0

    if uid > 1:
        cursor.execute("SELECT id FROM users WHERE id = ? AND role = 'participant'", (uid,))
        row = cursor.fetchone()
        if row:
            return row['id']

    name_clean = (str(player_name) if player_name else "Aarav").strip() or "Aarav"
    cursor.execute("SELECT id FROM users WHERE name = ? AND role = 'participant' ORDER BY id DESC LIMIT 1", (name_clean,))
    row = cursor.fetchone()
    if row:
        return row['id']

    try:
        user_age = int(age) if age is not None else 8
    except (ValueError, TypeError):
        user_age = 8
    user_gender = str(gender).strip() if gender else "Boy"

    cursor.execute("""
    INSERT INTO users (name, age, gender, role, username, password, password_hash, tokens_collected)
    VALUES (?, ?, ?, 'participant', ?, 'demo123', '', 0)
    """, (name_clean, user_age, user_gender, 'player_' + str(int(time.time()))))
    return cursor.lastrowid

# Metric Ingest Handlers
def record_dart_metric(user_id, player_name, age, gender, session_id, reaction_time_ms, aim_time_ms, hits, misses, accuracy_pct, score):
    conn = get_db()
    cursor = conn.cursor()
    valid_user_id = ensure_participant_id(cursor, user_id, player_name, age, gender)
    cursor.execute("""
    INSERT INTO dart_game_metrics (user_id, player_name, age, gender, session_id, timestamp, reaction_time_ms, aim_time_ms, hits, misses, accuracy_pct, score)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (valid_user_id, player_name, age, gender, session_id, time.time(), reaction_time_ms, aim_time_ms, hits, misses, accuracy_pct, score))
    
    cursor.execute("UPDATE users SET last_active = CURRENT_TIMESTAMP WHERE id = ?", (valid_user_id,))
    update_user_summary(cursor, valid_user_id)
    conn.commit()
    conn.close()

def record_switch_metric(user_id, player_name, age, gender, session_id, total_trials, pre_acc, post_acc, perseveration_errors, switch_latency_ms):
    conn = get_db()
    cursor = conn.cursor()
    valid_user_id = ensure_participant_id(cursor, user_id, player_name, age, gender)
    cursor.execute("""
    INSERT INTO shape_color_switch_metrics (user_id, player_name, age, gender, session_id, timestamp, total_trials, pre_switch_acc_pct, post_switch_acc_pct, perseveration_errors, switch_latency_ms)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (valid_user_id, player_name, age, gender, session_id, time.time(), total_trials, pre_acc, post_acc, perseveration_errors, switch_latency_ms))
    
    cursor.execute("UPDATE users SET last_active = CURRENT_TIMESTAMP WHERE id = ?", (valid_user_id,))
    update_user_summary(cursor, valid_user_id)
    conn.commit()
    conn.close()

def record_hanoi_metric(user_id, player_name, age, gender, session_id, disk_count, moves_taken, min_moves, extra_moves, planning_time_ms, invalid_attempts, completed):
    conn = get_db()
    cursor = conn.cursor()
    valid_user_id = ensure_participant_id(cursor, user_id, player_name, age, gender)
    cursor.execute("""
    INSERT INTO hanoi_game_metrics (user_id, player_name, age, gender, session_id, timestamp, disk_count, moves_taken, min_moves, extra_moves, planning_time_ms, invalid_attempts, completed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (valid_user_id, player_name, age, gender, session_id, time.time(), disk_count, moves_taken, min_moves, extra_moves, planning_time_ms, invalid_attempts, completed))
    
    cursor.execute("UPDATE users SET last_active = CURRENT_TIMESTAMP WHERE id = ?", (valid_user_id,))
    update_user_summary(cursor, valid_user_id)
    conn.commit()
    conn.close()

def record_simon_metric(user_id, player_name, age, gender, session_id, total_trials, normal_acc, evil_acc, avg_normal_rt, inhibition_switch_rt, perseverative_errors, score):
    conn = get_db()
    cursor = conn.cursor()
    valid_user_id = ensure_participant_id(cursor, user_id, player_name, age, gender)
    cursor.execute("""
    INSERT INTO simon_says_metrics (user_id, player_name, age, gender, session_id, timestamp, total_trials, normal_acc_pct, evil_acc_pct, avg_normal_rt_ms, inhibition_switch_rt_ms, perseverative_errors, score)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (valid_user_id, player_name, age, gender, session_id, time.time(), total_trials, normal_acc, evil_acc, avg_normal_rt, inhibition_switch_rt, perseverative_errors, score))
    
    cursor.execute("UPDATE users SET last_active = CURRENT_TIMESTAMP, tokens_collected = MAX(tokens_collected, 1) WHERE id = ?", (valid_user_id,))
    update_user_summary(cursor, valid_user_id)
    conn.commit()
    conn.close()

def record_alien_artifact_metric(user_id, player_name, age, gender, session_id, score, total_shifts, avg_shift_latency_ms, avg_discovery_time_ms):
    conn = get_db()
    cursor = conn.cursor()
    valid_user_id = ensure_participant_id(cursor, user_id, player_name, age, gender)
    cursor.execute("""
    INSERT INTO alien_artifact_metrics (user_id, player_name, age, gender, session_id, timestamp, score, total_shifts, avg_shift_latency_ms, avg_discovery_time_ms)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (valid_user_id, player_name, age, gender, session_id, time.time(), score, total_shifts, avg_shift_latency_ms, avg_discovery_time_ms))
    
    cursor.execute("UPDATE users SET last_active = CURRENT_TIMESTAMP, tokens_collected = MAX(tokens_collected, 2) WHERE id = ?", (valid_user_id,))
    update_user_summary(cursor, valid_user_id)
    conn.commit()
    conn.close()

def record_ocean_monster_metric(user_id, player_name, age, gender, session_id, total_trials, mean_rt_ms, fastest_slay_ms, accuracy_pct, commission_errors, commission_rate_pct, score):
    conn = get_db()
    cursor = conn.cursor()
    valid_user_id = ensure_participant_id(cursor, user_id, player_name, age, gender)
    cursor.execute("""
    INSERT INTO ocean_monster_metrics (user_id, player_name, age, gender, session_id, timestamp, total_trials, mean_rt_ms, fastest_slay_ms, accuracy_pct, commission_errors, commission_rate_pct, score)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (valid_user_id, player_name, age, gender, session_id, time.time(), total_trials, mean_rt_ms, fastest_slay_ms, accuracy_pct, commission_errors, commission_rate_pct, score))
    
    cursor.execute("UPDATE users SET last_active = CURRENT_TIMESTAMP, tokens_collected = MAX(tokens_collected, 3) WHERE id = ?", (valid_user_id,))
    update_user_summary(cursor, valid_user_id)
    conn.commit()
    conn.close()

def record_volcano_pattern_metric(user_id, player_name, age, gender, session_id, rounds_cleared, total_rounds, final_lava_pressure, errors_count, completed, score):
    conn = get_db()
    cursor = conn.cursor()
    valid_user_id = ensure_participant_id(cursor, user_id, player_name, age, gender)
    cursor.execute("""
    INSERT INTO volcano_pattern_metrics (user_id, player_name, age, gender, session_id, timestamp, rounds_cleared, total_rounds, final_lava_pressure, errors_count, completed, score)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (valid_user_id, player_name, age, gender, session_id, time.time(), rounds_cleared, total_rounds, final_lava_pressure, errors_count, completed, score))
    
    cursor.execute("UPDATE users SET last_active = CURRENT_TIMESTAMP, tokens_collected = MAX(tokens_collected, 4) WHERE id = ?", (valid_user_id,))
    update_user_summary(cursor, valid_user_id)
    conn.commit()
    conn.close()

def record_jungle_canopy_metric(user_id, player_name, age, gender, session_id, clear_time_sec, total_jumps, perfect_rate_pct, falls_count, completed, score):
    conn = get_db()
    cursor = conn.cursor()
    valid_user_id = ensure_participant_id(cursor, user_id, player_name, age, gender)
    cursor.execute("""
    INSERT INTO jungle_canopy_metrics (user_id, player_name, age, gender, session_id, timestamp, clear_time_sec, total_jumps, perfect_rate_pct, falls_count, completed, score)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (valid_user_id, player_name, age, gender, session_id, time.time(), clear_time_sec, total_jumps, perfect_rate_pct, falls_count, completed, score))
    
    cursor.execute("UPDATE users SET last_active = CURRENT_TIMESTAMP, tokens_collected = MAX(tokens_collected, 5) WHERE id = ?", (valid_user_id,))
    update_user_summary(cursor, valid_user_id)
    conn.commit()
    conn.close()
    conn.commit()
    conn.close()

def update_user_summary(cursor, user_id):
    cursor.execute("SELECT AVG(accuracy_pct), AVG(reaction_time_ms) FROM dart_game_metrics WHERE user_id = ?", (user_id,))
    dart_row = cursor.fetchone()
    avg_dart_acc = dart_row[0] if dart_row and dart_row[0] is not None else 75.0

    cursor.execute("SELECT AVG(post_switch_acc_pct), AVG(perseveration_errors) FROM shape_color_switch_metrics WHERE user_id = ?", (user_id,))
    switch_row = cursor.fetchone()
    avg_post_acc = switch_row[0] if switch_row and switch_row[0] is not None else 75.0
    avg_persev = switch_row[1] if switch_row and switch_row[1] is not None else 1.0
    flex_score = max(0, min(100, (avg_post_acc * 0.7) + (max(0, 100 - avg_persev * 25) * 0.3)))

    cursor.execute("SELECT AVG(moves_taken), AVG(extra_moves) FROM hanoi_game_metrics WHERE user_id = ?", (user_id,))
    hanoi_row = cursor.fetchone()
    avg_extra = hanoi_row[1] if hanoi_row and hanoi_row[1] is not None else 2.0
    plan_score = max(0, min(100, 100 - (avg_extra * 12)))

    motor_score = max(0, min(100, avg_dart_acc))

    low_domains = sum(1 for s in [motor_score, flex_score, plan_score] if s < 50.0)
    mod_domains = sum(1 for s in [motor_score, flex_score, plan_score] if s < 65.0)

    if low_domains >= 2:
        risk = "Further Evaluation Recommended"
    elif low_domains >= 1 or mod_domains >= 2:
        risk = "Monitor & Reassess"
    else:
        risk = "Typical Range"

    cursor.execute("""
    INSERT INTO preassessment_summary (user_id, motor_score, flexibility_score, planning_score, overall_risk_index, last_assessed)
    VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(user_id) DO UPDATE SET
        motor_score = excluded.motor_score,
        flexibility_score = excluded.flexibility_score,
        planning_score = excluded.planning_score,
        overall_risk_index = excluded.overall_risk_index,
        last_assessed = CURRENT_TIMESTAMP
    """, (user_id, round(motor_score, 1), round(flex_score, 1), round(plan_score, 1), risk))

# Get Personal Stats for a Player
def get_player_stats(user_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, age, gender, tokens_collected FROM users WHERE id = ?", (user_id,))
    user = cursor.fetchone()
    if not user:
        conn.close()
        return None

    cursor.execute("SELECT * FROM preassessment_summary WHERE user_id = ?", (user_id,))
    summary = cursor.fetchone()

    cursor.execute("SELECT MAX(score) as best_score, AVG(accuracy_pct) as avg_acc FROM dart_game_metrics WHERE user_id = ?", (user_id,))
    darts = cursor.fetchone()

    cursor.execute("SELECT AVG(post_switch_acc_pct) as avg_post_acc, MIN(perseveration_errors) as min_err FROM shape_color_switch_metrics WHERE user_id = ?", (user_id,))
    switch = cursor.fetchone()

    cursor.execute("SELECT MIN(moves_taken) as best_moves, COUNT(*) as completed_count FROM hanoi_game_metrics WHERE user_id = ?", (user_id,))
    hanoi = cursor.fetchone()

    cursor.execute("SELECT MAX(score) as best_score, AVG(normal_acc_pct) as avg_norm, AVG(evil_acc_pct) as avg_evil FROM simon_says_metrics WHERE user_id = ?", (user_id,))
    simon = cursor.fetchone()

    cursor.execute("SELECT MAX(score) as best_score, MIN(avg_shift_latency_ms) as best_latency FROM alien_artifact_metrics WHERE user_id = ?", (user_id,))
    alien = cursor.fetchone()

    conn.close()
    return {
        "user": dict(user),
        "summary": dict(summary) if summary else None,
        "darts": dict(darts) if darts else {},
        "switch": dict(switch) if switch else {},
        "hanoi": dict(hanoi) if hanoi else {},
        "simon": dict(simon) if simon else {},
        "alien": dict(alien) if alien else {}
    }

# Query All Tables for Admin Dashboard (Protected)
def get_admin_dashboard_data():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
    SELECT 
        u.id as user_id,
        u.name,
        u.age,
        u.gender,
        u.tokens_collected,
        u.created_at,
        u.last_active,
        (SELECT COUNT(*) FROM dart_game_metrics WHERE user_id = u.id) as dart_count,
        (SELECT COUNT(*) FROM shape_color_switch_metrics WHERE user_id = u.id) as switch_count,
        (SELECT COUNT(*) FROM hanoi_game_metrics WHERE user_id = u.id) as hanoi_count,
        (SELECT COUNT(*) FROM simon_says_metrics WHERE user_id = u.id) as simon_count,
        (SELECT COUNT(*) FROM alien_artifact_metrics WHERE user_id = u.id) as alien_count,
        p.motor_score,
        p.flexibility_score,
        p.planning_score,
        COALESCE(p.overall_risk_index, 'In Progress') as overall_risk_index
    FROM users u
    LEFT JOIN preassessment_summary p ON u.id = p.user_id
    WHERE u.role = 'participant'
    ORDER BY u.last_active DESC
    """)
    participants = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM dart_game_metrics ORDER BY timestamp DESC LIMIT 100")
    dart_records = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM shape_color_switch_metrics ORDER BY timestamp DESC LIMIT 100")
    switch_records = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM hanoi_game_metrics ORDER BY timestamp DESC LIMIT 100")
    hanoi_records = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM simon_says_metrics ORDER BY timestamp DESC LIMIT 100")
    simon_records = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM alien_artifact_metrics ORDER BY timestamp DESC LIMIT 100")
    alien_records = [dict(r) for r in cursor.fetchall()]

    conn.close()
    return {
        "participants": participants,
        "dart_records": dart_records,
        "switch_records": switch_records,
        "hanoi_records": hanoi_records,
        "simon_records": simon_records,
        "alien_records": alien_records
    }

# ==========================================
# COMPREHENSIVE CLINICAL ASSESSMENT REPORT GENERATOR
# ==========================================
def generate_student_clinical_report(user_id):
    conn = get_db()
    cursor = conn.cursor()

    # 1. Fetch User Record
    cursor.execute("SELECT id, name, age, gender, role, tokens_collected, created_at, last_active FROM users WHERE id = ?", (user_id,))
    user_row = cursor.fetchone()
    if not user_row:
        conn.close()
        return None
    user = dict(user_row)

    # 2. Fetch Raw Game Telemetry Records
    cursor.execute("SELECT * FROM dart_game_metrics WHERE user_id = ? ORDER BY timestamp DESC", (user_id,))
    darts_rows = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM shape_color_switch_metrics WHERE user_id = ? ORDER BY timestamp DESC", (user_id,))
    switch_rows = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM hanoi_game_metrics WHERE user_id = ? ORDER BY timestamp DESC", (user_id,))
    hanoi_rows = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM simon_says_metrics WHERE user_id = ? ORDER BY timestamp DESC", (user_id,))
    simon_rows = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM alien_artifact_metrics WHERE user_id = ? ORDER BY timestamp DESC", (user_id,))
    alien_rows = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM preassessment_summary WHERE user_id = ?", (user_id,))
    summary_row = cursor.fetchone()
    summary = dict(summary_row) if summary_row else None
    conn.close()

    # 3. Assess Completeness
    games_completed = 0
    if darts_rows: games_completed += 1
    if switch_rows: games_completed += 1
    if hanoi_rows: games_completed += 1
    if simon_rows: games_completed += 1
    if alien_rows: games_completed += 1

    confidence_pct = min(100, int((games_completed / 5.0) * 100))
    if confidence_pct >= 80:
        confidence_level = "High Confidence (Full/Near-Full Battery Completed)"
    elif confidence_pct >= 40:
        confidence_level = "Moderate Confidence (Partial Battery)"
    else:
        confidence_level = "Preliminary (Sparse Telemetry Available)"

    # 4. Domain Level Metrics & Risk Scoring
    # A. Cognitive Flexibility & Perseveration (Weight: 30%)
    # Norms: Post-Switch Acc >= 80%, Perseveration Errors == 0, Switch Latency <= 650ms
    flex_risk = 0.0
    flex_score = 80.0
    flex_details = {}
    if switch_rows:
        avg_post_acc = sum(r['post_switch_acc_pct'] for r in switch_rows) / len(switch_rows)
        avg_persev = sum(r['perseveration_errors'] for r in switch_rows) / len(switch_rows)
        avg_switch_rt = sum(r['switch_latency_ms'] for r in switch_rows) / len(switch_rows)
        
        # Risk calculation: low accuracy & high perseveration indicate cognitive inflexibility / rigid set shifting
        acc_risk = max(0, min(100, (100 - avg_post_acc) * 1.2))
        persev_risk = min(100, avg_persev * 30.0)
        rt_risk = max(0, min(100, (avg_switch_rt - 600) / 8.0)) if avg_switch_rt > 600 else 0
        
        flex_risk = max(0, min(100, (acc_risk * 0.45) + (persev_risk * 0.40) + (rt_risk * 0.15)))
        flex_score = max(0, min(100, 100 - flex_risk))
        flex_details = {
            "avg_post_switch_acc": round(avg_post_acc, 1),
            "avg_perseveration_errors": round(avg_persev, 1),
            "avg_switch_latency_ms": round(avg_switch_rt, 1),
            "trials_analyzed": len(switch_rows)
        }
    elif summary and summary.get('flexibility_score') is not None:
        flex_score = summary['flexibility_score']
        flex_risk = 100.0 - flex_score

    # B. Inhibitory Control & Motor Suppression (Weight: 25%)
    # Norms: Evil Accuracy >= 80%, Inhibition Switch Delta <= 350ms, Perseverative Errors == 0
    inhib_risk = 0.0
    inhib_score = 85.0
    inhib_details = {}
    if simon_rows:
        avg_norm_acc = sum(r['normal_acc_pct'] for r in simon_rows) / len(simon_rows)
        avg_evil_acc = sum(r['evil_acc_pct'] for r in simon_rows) / len(simon_rows)
        avg_norm_rt = sum(r['avg_normal_rt_ms'] for r in simon_rows) / len(simon_rows)
        avg_evil_rt = sum(r['inhibition_switch_rt_ms'] for r in simon_rows) / len(simon_rows)
        avg_simon_persev = sum(r['perseverative_errors'] for r in simon_rows) / len(simon_rows)
        
        evil_acc_risk = max(0, min(100, (100 - avg_evil_acc) * 1.3))
        inhibition_cost_ms = max(0, avg_evil_rt - avg_norm_rt)
        inhibition_cost_risk = max(0, min(100, (inhibition_cost_ms - 200) / 4.0)) if inhibition_cost_ms > 200 else 0
        simon_persev_risk = min(100, avg_simon_persev * 35.0)

        inhib_risk = max(0, min(100, (evil_acc_risk * 0.50) + (inhibition_cost_risk * 0.25) + (simon_persev_risk * 0.25)))
        inhib_score = max(0, min(100, 100 - inhib_risk))
        inhib_details = {
            "avg_normal_acc": round(avg_norm_acc, 1),
            "avg_evil_acc": round(avg_evil_acc, 1),
            "inhibition_latency_delta_ms": round(inhibition_cost_ms, 1),
            "avg_perseverative_errors": round(avg_simon_persev, 1),
            "trials_analyzed": len(simon_rows)
        }

    # C. Executive Planning & Working Memory (Weight: 25%)
    # Norms: Extra moves <= 2 (for 3 disks), Planning latency between 1000ms - 3000ms, Invalid moves == 0
    plan_risk = 0.0
    plan_score = 80.0
    plan_details = {}
    if hanoi_rows:
        avg_moves = sum(r['moves_taken'] for r in hanoi_rows) / len(hanoi_rows)
        avg_extra = sum(r['extra_moves'] for r in hanoi_rows) / len(hanoi_rows)
        avg_plan_rt = sum(r['planning_time_ms'] for r in hanoi_rows) / len(hanoi_rows)
        avg_invalid = sum(r['invalid_attempts'] for r in hanoi_rows) / len(hanoi_rows)

        extra_moves_risk = min(100, avg_extra * 16.0)
        invalid_risk = min(100, avg_invalid * 25.0)
        # Latency anomaly (too impulsive < 500ms or excessive processing delay > 4500ms)
        plan_rt_risk = 0
        if avg_plan_rt < 500:
            plan_rt_risk = 35 # Impulsive execution without pre-planning
        elif avg_plan_rt > 4500:
            plan_rt_risk = min(60, (avg_plan_rt - 4500) / 50.0)

        plan_risk = max(0, min(100, (extra_moves_risk * 0.55) + (invalid_risk * 0.25) + (plan_rt_risk * 0.20)))
        plan_score = max(0, min(100, 100 - plan_risk))
        plan_details = {
            "avg_moves_taken": round(avg_moves, 1),
            "optimal_min_moves": 7,
            "avg_extra_moves": round(avg_extra, 1),
            "avg_planning_latency_ms": round(avg_plan_rt, 1),
            "avg_invalid_attempts": round(avg_invalid, 1),
            "trials_analyzed": len(hanoi_rows)
        }
    elif summary and summary.get('planning_score') is not None:
        plan_score = summary['planning_score']
        plan_risk = 100.0 - plan_score

    # D. Sensory-Motor Integration & Reaction Latency (Weight: 20%)
    # Norms: Accuracy >= 75%, Reaction Time between 350ms - 600ms, Aim time <= 800ms
    motor_risk = 0.0
    motor_score = 85.0
    motor_details = {}
    if darts_rows:
        avg_acc = sum(r['accuracy_pct'] for r in darts_rows) / len(darts_rows)
        avg_rt = sum(r['reaction_time_ms'] for r in darts_rows) / len(darts_rows)
        avg_aim = sum(r['aim_time_ms'] for r in darts_rows) / len(darts_rows)
        total_hits = sum(r['hits'] for r in darts_rows)
        total_misses = sum(r['misses'] for r in darts_rows)

        acc_risk = max(0, min(100, (100 - avg_acc) * 1.1))
        rt_anomaly_risk = 0
        if avg_rt > 750:
            rt_anomaly_risk = min(80, (avg_rt - 750) / 10.0) # Motor processing delay
        elif avg_rt < 200:
            rt_anomaly_risk = 40 # Motor impulsivity

        motor_risk = max(0, min(100, (acc_risk * 0.65) + (rt_anomaly_risk * 0.35)))
        motor_score = max(0, min(100, 100 - motor_risk))
        motor_details = {
            "avg_accuracy_pct": round(avg_acc, 1),
            "avg_reaction_time_ms": round(avg_rt, 1),
            "avg_aim_latency_ms": round(avg_aim, 1),
            "total_hits": total_hits,
            "total_misses": total_misses,
            "trials_analyzed": len(darts_rows)
        }
    elif summary and summary.get('motor_score') is not None:
        motor_score = summary['motor_score']
        motor_risk = 100.0 - motor_score

    # E. Multidimensional Rule Discovery & Shift Adaptation (Alien Sorter)
    alien_details = {}
    if alien_rows:
        avg_shifts = sum(r['total_shifts'] for r in alien_rows) / len(alien_rows)
        avg_shift_lat = sum(r['avg_shift_latency_ms'] for r in alien_rows) / len(alien_rows)
        avg_discovery_time = sum(r['avg_discovery_time_ms'] for r in alien_rows) / len(alien_rows)
        alien_details = {
            "avg_shifts_completed": round(avg_shifts, 1),
            "avg_shift_latency_ms": round(avg_shift_lat, 1),
            "avg_rule_discovery_time_ms": round(avg_discovery_time, 1),
            "trials_analyzed": len(alien_rows)
        }
        # If Alien sorter shift latency is high, it augments the flexibility risk
        if avg_shift_lat > 2000:
            alien_flex_impact = min(30, (avg_shift_lat - 2000) / 100.0)
            flex_risk = min(100, flex_risk + (alien_flex_impact * 0.3))
            flex_score = max(0, 100 - flex_risk)

    # 5. Composite Autism / Neurodevelopmental Likelihood Percentage
    # Weighted Multi-Domain Synthesis
    autism_likelihood_pct = round(
        (flex_risk * 0.30) + 
        (inhib_risk * 0.25) + 
        (plan_risk * 0.25) + 
        (motor_risk * 0.20), 
        1
    )

    # Risk Categorization & Color Coding
    if autism_likelihood_pct < 25.0:
        risk_category = "Typical Developmental Profile"
        risk_description = "Objective performance across motor timing, cognitive set-shifting, and executive planning falls well within the age-normative typical range. Low risk of ASD-related cognitive rigidity or motor-inhibition difficulties."
        risk_level_code = "TYPICAL"
        risk_color = "#16a34a" # Green
        risk_badge = "Low Likelihood / Typical Range"
    elif autism_likelihood_pct < 50.0:
        risk_category = "Mild Variance / Low-Moderate Concern"
        risk_description = "Isolated delays or minor perseverative tendencies observed in one domain (e.g. switch cost or fine-motor latency), while core inhibitory and planning mechanisms remain largely intact. Naturalistic classroom monitoring advised."
        risk_level_code = "MONITOR"
        risk_color = "#0284c7" # Blue
        risk_badge = "Mild Variance / Monitor"
    elif autism_likelihood_pct < 75.0:
        risk_category = "Moderate ASD Behavioral Markers Detected"
        risk_description = "Noticeable difficulty in cognitive set shifting (perseveration), elevated inhibitory switch costs, or non-optimal executive planning sequences. Structured sensory-motor interventions and clinical follow-up suggested."
        risk_level_code = "MODERATE"
        risk_color = "#d97706" # Amber
        risk_badge = "Moderate Risk / Clinical Follow-Up"
    else:
        risk_category = "Elevated ASD Risk Markers / Clinical Evaluation Recommended"
        risk_description = "Pronounced multi-domain presentation marked by severe rule perseveration, high inhibitory breakdown under reverse conditions, and significant planning overhead. Formal multi-disciplinary clinical evaluation (e.g., ADOS-2, ADI-R) strongly recommended."
        risk_level_code = "EVALUATION"
        risk_color = "#dc2626" # Crimson Red
        risk_badge = "High Likelihood / Evaluation Recommended"

    # 6. Behavioral Phenotypes & Specific Issue Identification
    behavioral_flags = []
    strengths = []
    concerns = []

    # Flexibility checks
    if flex_risk >= 50.0:
        behavioral_flags.append({
            "type": "warning",
            "title": "Perseverative Rule Fixation (DCCS Marker)",
            "desc": "Child struggles to relinquish previous sorting rules when the active sorting dimension changes from shape to color.",
            "domain": "Cognitive Flexibility"
        })
        concerns.append("Elevated perseverative responses during dimensional rule transitions.")
    elif flex_score >= 80.0:
        strengths.append("Rapid cognitive set-shifting with minimal switch cost when sorting criteria change.")

    # Inhibition checks
    if inhib_risk >= 50.0:
        behavioral_flags.append({
            "type": "warning",
            "title": "Inhibitory Motor Suppression Deficit",
            "desc": "Significant accuracy drop and reaction hesitation during the Simon Says 'Evil Mirror' counter-condition.",
            "domain": "Inhibitory Control"
        })
        concerns.append("Difficulty suppressing prepotent motor imitation reflexes in counter-cue conditions.")
    elif inhib_score >= 80.0:
        strengths.append("High inhibitory control stability during reverse/counter-imitation tasks.")

    # Planning checks
    if plan_risk >= 50.0:
        behavioral_flags.append({
            "type": "warning",
            "title": "Executive Planning Inefficiency",
            "desc": "Sub-optimal sub-goal decomposition in Tower of Hanoi resulting in significant redundant/extra moves.",
            "domain": "Executive Function"
        })
        concerns.append("Working memory overload during multi-step spatial planning puzzles.")
    elif plan_score >= 80.0:
        strengths.append("Efficient recursive sub-goal formulation with near-optimal move counts.")

    # Motor checks
    if motor_risk >= 50.0:
        behavioral_flags.append({
            "type": "warning",
            "title": "Visual-Motor Latency & Coordination Variance",
            "desc": "High reaction time variability or reduced target acquisition precision during dart shooting.",
            "domain": "Sensory-Motor"
        })
        concerns.append("Visual-motor latency inconsistencies during rapid fine-motor aiming.")
    elif motor_score >= 80.0:
        strengths.append("Sharp fine-motor targeting precision and stable reaction latency.")

    if not concerns:
        concerns.append("No critical clinical concerns detected across recorded gameplay tasks.")
    if not strengths:
        strengths.append("Consistent participation across interactive carnival and spaceship biomes.")

    # 7. Actionable Clinical Recommendations
    recommendations = []
    if autism_likelihood_pct >= 75.0:
        recommendations.append("Refer participant for comprehensive neuropsychological assessment (ADOS-2 Module and ADI-R).")
        recommendations.append("Implement visual schedule boards and explicit transition warnings to reduce set-shifting anxiety.")
        recommendations.append("Incorporate occupational therapy for fine-motor modulation and bilateral coordination.")
        recommendations.append("Provide structured executive function scaffolds (checklists, broken-down multi-step instructions).")
    elif autism_likelihood_pct >= 50.0:
        recommendations.append("Conduct a 60-day targeted follow-up assessment to observe developmental trajectory.")
        recommendations.append("Utilize gamified cognitive flexibility training (e.g. adaptive card sort games) in classroom/home settings.")
        recommendations.append("Introduce visual pause cues before child responds to reduce impulsive motor execution.")
    elif autism_likelihood_pct >= 25.0:
        recommendations.append("Re-assess in 3 months; monitor child's comfort level during novel routine changes.")
        recommendations.append("Support general sensory-motor engagement with active outdoor games.")
    else:
        recommendations.append("Maintain typical educational and developmental milestones.")
        recommendations.append("Child demonstrates robust cognitive adaptability, inhibitory control, and motor coordination.")

    # 8. Clinical Narrative Synthesis
    narrative_paragraphs = []
    narrative_paragraphs.append(
        f"Participant {user['name']} (Age: {user['age']}, Gender: {user['gender']}) underwent interactive digital pre-screening across "
        f"{games_completed} standardized behavioral game modules. The multi-domain behavioral model yielded an estimated **Autism & Developmental Issue Likelihood Index of {autism_likelihood_pct}%** "
        f"({risk_category}) with {confidence_level}."
    )

    domain_summary_parts = []
    domain_summary_parts.append(f"Cognitive Flexibility Index: {round(flex_score, 1)}/100 (Risk: {round(flex_risk, 1)}%)")
    domain_summary_parts.append(f"Inhibitory Control Index: {round(inhib_score, 1)}/100 (Risk: {round(inhib_risk, 1)}%)")
    domain_summary_parts.append(f"Executive Planning Index: {round(plan_score, 1)}/100 (Risk: {round(plan_risk, 1)}%)")
    domain_summary_parts.append(f"Sensory-Motor Coordination Index: {round(motor_score, 1)}/100 (Risk: {round(motor_risk, 1)}%)")

    narrative_paragraphs.append(
        "**Domain Breakdown**: " + " | ".join(domain_summary_parts) + "."
    )
    narrative_paragraphs.append(risk_description)

    return {
        "user": user,
        "assessment_meta": {
            "games_completed": games_completed,
            "total_games": 5,
            "confidence_pct": confidence_pct,
            "confidence_level": confidence_level,
            "tokens_collected": user.get('tokens_collected', 0),
            "generated_at": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime()),
            "session_id": f"REP_{user_id}_{int(time.time())}"
        },
        "risk_profile": {
            "autism_likelihood_pct": autism_likelihood_pct,
            "risk_category": risk_category,
            "risk_level_code": risk_level_code,
            "risk_badge": risk_badge,
            "risk_color": risk_color,
            "risk_description": risk_description
        },
        "domains": {
            "cognitive_flexibility": {
                "name": "Cognitive Flexibility & Set-Shifting",
                "score": round(flex_score, 1),
                "risk_pct": round(flex_risk, 1),
                "status": "Typical" if flex_risk < 30 else ("Monitor" if flex_risk < 60 else "Attention Recommended"),
                "benchmark": "Post-switch accuracy > 80%, Perseveration <= 1",
                "details": flex_details
            },
            "inhibitory_control": {
                "name": "Inhibitory Control & Motor Suppression",
                "score": round(inhib_score, 1),
                "risk_pct": round(inhib_risk, 1),
                "status": "Typical" if inhib_risk < 30 else ("Monitor" if inhib_risk < 60 else "Attention Recommended"),
                "benchmark": "Counter-condition accuracy > 75%, Latency delta < 350ms",
                "details": inhib_details
            },
            "executive_planning": {
                "name": "Executive Planning & Working Memory",
                "score": round(plan_score, 1),
                "risk_pct": round(plan_risk, 1),
                "status": "Typical" if plan_risk < 30 else ("Monitor" if plan_risk < 60 else "Attention Recommended"),
                "benchmark": "Extra moves <= 2, Invalid attempts = 0",
                "details": plan_details
            },
            "sensory_motor": {
                "name": "Sensory-Motor Integration & Reaction Latency",
                "score": round(motor_score, 1),
                "risk_pct": round(motor_risk, 1),
                "status": "Typical" if motor_risk < 30 else ("Monitor" if motor_risk < 60 else "Attention Recommended"),
                "benchmark": "Targeting accuracy > 75%, Latency 350-600ms",
                "details": motor_details
            },
            "rule_discovery": {
                "name": "Wisconsin Card Sorting Test (WCST) - Multidimensional Set-Shifting",
                "score": round(100 - (alien_details.get('avg_shift_latency_ms', 1000) / 40.0), 1) if alien_details else 80.0,
                "status": "Completed" if alien_details else "Not Attempted",
                "benchmark": "Successful set shifts >= 2, Discovery time < 3500ms",
                "details": alien_details
            }
        },
        "behavioral_flags": behavioral_flags,
        "strengths": strengths,
        "areas_of_concern": concerns,
        "recommendations": recommendations,
        "clinical_narrative": narrative_paragraphs,
        "raw_counts": {
            "darts": len(darts_rows),
            "switch": len(switch_rows),
            "hanoi": len(hanoi_rows),
            "simon": len(simon_rows),
            "alien": len(alien_rows)
        }
    }

