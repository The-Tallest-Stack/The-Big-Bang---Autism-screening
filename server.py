# Multi-User Python Server for Autism Assessment Support Platform with 5 Dedicated Game Endpoints
import http.server
import socketserver
import json
import urllib.parse
import os
import socket
import csv
import io
import sys
from database import (
    init_db,
    reset_database,
    login_or_create_participant,
    authenticate_admin_credentials,
    validate_admin_token,
    record_dart_metric,
    record_switch_metric,
    record_hanoi_metric,
    record_simon_metric,
    record_alien_artifact_metric,
    record_ocean_monster_metric,
    record_volcano_pattern_metric,
    record_jungle_canopy_metric,
    get_admin_dashboard_data,
    get_player_stats,
    generate_student_clinical_report
)

# Ensure UTF-8 output on Windows consoles
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

PORT = 8000
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"

class AssessmentRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def _send_json(self, data, status=200):
        response = json.dumps(data).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(response)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()
        self.wfile.write(response)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()

    def _get_auth_token(self, query):
        auth_header = self.headers.get('Authorization', '')
        if auth_header.startswith('Bearer '):
            return auth_header.split(' ')[1].strip()
        if 'token' in query:
            return query['token'][0].strip()
        return None

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        # 1. API: Protected Live Admin Metrics
        if path == '/api/admin/metrics':
            token = self._get_auth_token(query)
            if not validate_admin_token(token):
                self._send_json({"success": False, "error": "Unauthorized. Valid admin session token required."}, 401)
                return
            data = get_admin_dashboard_data()
            self._send_json({"success": True, "data": data})
            return

        # 2. API: Protected Export CSV
        if path == '/api/export/csv':
            token = self._get_auth_token(query)
            if not validate_admin_token(token):
                self.send_response(401)
                self.send_header('Content-Type', 'text/plain')
                self.end_headers()
                self.wfile.write(b"401 Unauthorized: Admin session required to export clinical telemetry.")
                return

            data = get_admin_dashboard_data()
            output = io.StringIO()
            writer = csv.writer(output)
            
            writer.writerow(["=== PARTICIPANT SUMMARY ==="])
            writer.writerow(["ID", "Name", "Age", "Gender", "Tokens Collected", "Last Active", "Darts Played", "Switch Played", "Hanoi Played", "Simon Played", "Alien Played", "Motor Score", "Flexibility Score", "Planning Score", "Pre-Screening Status"])
            for p in data['participants']:
                writer.writerow([p['user_id'], p['name'], p['age'], p['gender'], p.get('tokens_collected', 0), p['last_active'], p['dart_count'], p['switch_count'], p['hanoi_count'], p.get('simon_count', 0), p.get('alien_count', 0), p['motor_score'], p['flexibility_score'], p['planning_score'], p['overall_risk_index']])

            writer.writerow([])
            writer.writerow(["=== TABLE 1: DART SHOOTING (MOTOR COORDINATION) ==="])
            writer.writerow(["ID", "Player", "Age", "Gender", "Session", "Reaction Time (ms)", "Aim Latency (ms)", "Hits", "Misses", "Accuracy (%)", "Score", "Timestamp"])
            for d in data['dart_records']:
                writer.writerow([d['id'], d['player_name'], d['age'], d['gender'], d['session_id'], d['reaction_time_ms'], d['aim_time_ms'], d['hits'], d['misses'], d['accuracy_pct'], d['score'], d['created_at']])

            writer.writerow([])
            writer.writerow(["=== TABLE 2: SHAPE TO COLOR TASK SWITCHING (COGNITIVE FLEXIBILITY) ==="])
            writer.writerow(["ID", "Player", "Age", "Gender", "Session", "Total Trials", "Pre-Switch Acc (%)", "Post-Switch Acc (%)", "Perseveration Errors", "Switch Latency (ms)", "Timestamp"])
            for s in data['switch_records']:
                writer.writerow([s['id'], s['player_name'], s['age'], s['gender'], s['session_id'], s['total_trials'], s['pre_switch_acc_pct'], s['post_switch_acc_pct'], s['perseveration_errors'], s['switch_latency_ms'], s['created_at']])

            writer.writerow([])
            writer.writerow(["=== TABLE 3: TOWER OF HANOI (PLANNING & EXECUTIVE FUNCTION) ==="])
            writer.writerow(["ID", "Player", "Age", "Gender", "Session", "Disks", "Moves Taken", "Min Moves", "Extra Moves", "Planning Time (ms)", "Invalid Attempts", "Completed", "Timestamp"])
            for h in data['hanoi_records']:
                writer.writerow([h['id'], h['player_name'], h['age'], h['gender'], h['session_id'], h['disk_count'], h['moves_taken'], h['min_moves'], h['extra_moves'], h['planning_time_ms'], h['invalid_attempts'], h['completed'], h['created_at']])

            writer.writerow([])
            writer.writerow(["=== TABLE 4: SIMON SAYS MIRROR MANOR (MOTOR IMITATION & INHIBITION SWITCH) ==="])
            writer.writerow(["ID", "Player", "Age", "Gender", "Session", "Total Trials", "Normal Acc (%)", "Evil Acc (%)", "Normal RT (ms)", "Inhibition Switch RT (ms)", "Perseverative Errors", "Score", "Timestamp"])
            for sm in data.get('simon_records', []):
                writer.writerow([sm['id'], sm['player_name'], sm['age'], sm['gender'], sm['session_id'], sm['total_trials'], sm['normal_acc_pct'], sm['evil_acc_pct'], sm['avg_normal_rt_ms'], sm['inhibition_switch_rt_ms'], sm['perseverative_errors'], sm['score'], sm['created_at']])

            writer.writerow([])
            writer.writerow(["=== TABLE 5: WISCONSIN CARD SORTING TEST (WCST) ==="])
            writer.writerow(["ID", "Player", "Age", "Gender", "Session", "Score", "Total Shifts", "Avg Shift Latency (ms)", "Avg Discovery Time (ms)", "Timestamp"])
            for al in data.get('alien_records', []):
                writer.writerow([al['id'], al['player_name'], al['age'], al['gender'], al['session_id'], al['score'], al['total_shifts'], al['avg_shift_latency_ms'], al['avg_discovery_time_ms'], al['created_at']])

            csv_bytes = output.getvalue().encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'text/csv')
            self.send_header('Content-Disposition', 'attachment; filename="stardew_autism_assessment_records.csv"')
            self.send_header('Content-Length', str(len(csv_bytes)))
            self.end_headers()
            self.wfile.write(csv_bytes)
            return

        # 3. API: Player Personal Stats (For "Check Stats" Menu)
        if path.startswith('/api/player/stats/'):
            user_id = path.split('/')[-1]
            try:
                stats = get_player_stats(int(user_id))
                if stats:
                    self._send_json({"success": True, "stats": stats})
                else:
                    self._send_json({"success": False, "error": "Player not found"}, 404)
            except ValueError:
                self._send_json({"success": False, "error": "Invalid User ID"}, 400)
            return

        # 4. API: Protected Student Clinical Assessment Report Generator
        if path.startswith('/api/admin/student_report/'):
            token = self._get_auth_token(query)
            if not validate_admin_token(token):
                self._send_json({"success": False, "error": "Unauthorized. Valid admin session token required."}, 401)
                return
            user_id = path.split('/')[-1]
            try:
                report = generate_student_clinical_report(int(user_id))
                if report:
                    self._send_json({"success": True, "report": report})
                else:
                    self._send_json({"success": False, "error": "Student participant not found"}, 404)
            except ValueError:
                self._send_json({"success": False, "error": "Invalid Student ID"}, 400)
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else "{}"
        try:
            data = json.loads(body)
        except Exception:
            data = {}

        # 1. API: Participant Login (Name, Age, Gender)
        if path == '/api/auth/participant_login':
            name = data.get('name', '').strip() or "Explorer"
            age = int(data.get('age', 8))
            gender = data.get('gender', 'Boy').strip()
            user = login_or_create_participant(name, age, gender)
            self._send_json({"success": True, "user": user})
            return

        # 2. API: Admin Login (Username & Password) -> Returns Auth Token
        if path == '/api/auth/admin_login':
            username = data.get('username', '').strip()
            password = data.get('password', '').strip()
            auth_res = authenticate_admin_credentials(username, password)
            if auth_res:
                self._send_json({
                    "success": True, 
                    "token": auth_res['token'], 
                    "admin": auth_res['user'],
                    "expires_at": auth_res['expires_at']
                })
            else:
                self._send_json({"success": False, "error": "Invalid admin credentials (Default: admin / carnival123)"}, 401)
            return

        # 3. API: Ingest Darts Metric (Table 1)
        if path == '/api/metrics/darts':
            record_dart_metric(
                int(data.get('user_id', 1)),
                str(data.get('player_name', 'Player')),
                int(data.get('age', 8)),
                str(data.get('gender', 'Boy')),
                str(data.get('session_id', 'sess_1')),
                float(data.get('reaction_time_ms', 0.0)),
                float(data.get('aim_time_ms', 0.0)),
                int(data.get('hits', 0)),
                int(data.get('misses', 0)),
                float(data.get('accuracy_pct', 0.0)),
                int(data.get('score', 0))
            )
            self._send_json({"success": True, "message": "Dart metric logged to Table 1"})
            return

        # 4. API: Ingest Shape-to-Color Task Switching Metric (Table 2)
        if path == '/api/metrics/switch':
            record_switch_metric(
                int(data.get('user_id', 1)),
                str(data.get('player_name', 'Player')),
                int(data.get('age', 8)),
                str(data.get('gender', 'Boy')),
                str(data.get('session_id', 'sess_1')),
                int(data.get('total_trials', 10)),
                float(data.get('pre_switch_acc_pct', 100.0)),
                float(data.get('post_switch_acc_pct', 100.0)),
                int(data.get('perseveration_errors', 0)),
                float(data.get('switch_latency_ms', 0.0))
            )
            self._send_json({"success": True, "message": "Task switch metric logged to Table 2"})
            return

        # 5. API: Ingest Tower of Hanoi Metric (Table 3)
        if path == '/api/metrics/hanoi':
            record_hanoi_metric(
                int(data.get('user_id', 1)),
                str(data.get('player_name', 'Player')),
                int(data.get('age', 8)),
                str(data.get('gender', 'Boy')),
                str(data.get('session_id', 'sess_1')),
                int(data.get('disk_count', 3)),
                int(data.get('moves_taken', 7)),
                int(data.get('min_moves', 7)),
                int(data.get('extra_moves', 0)),
                float(data.get('planning_time_ms', 0.0)),
                int(data.get('invalid_attempts', 0)),
                int(data.get('completed', 1))
            )
            self._send_json({"success": True, "message": "Tower of Hanoi metric logged to Table 3"})
            return

        # 6. API: Ingest Simon Says Mirror Manor Metric (Table 4)
        if path == '/api/metrics/simon':
            record_simon_metric(
                int(data.get('user_id', 1)),
                str(data.get('player_name', 'Player')),
                int(data.get('age', 8)),
                str(data.get('gender', 'Boy')),
                str(data.get('session_id', 'sess_1')),
                int(data.get('total_trials', 6)),
                float(data.get('normal_acc_pct', 100.0)),
                float(data.get('evil_acc_pct', 100.0)),
                float(data.get('avg_normal_rt_ms', 500.0)),
                float(data.get('inhibition_switch_rt_ms', 700.0)),
                int(data.get('perseverative_errors', 0)),
                int(data.get('score', 50))
            )
            self._send_json({"success": True, "message": "Simon Says metric logged to Table 4"})
            return

        # 7. API: Ingest Alien Artifact Organizer Metric (Table 5)
        if path == '/api/metrics/alien_artifact':
            record_alien_artifact_metric(
                int(data.get('user_id', 1)),
                str(data.get('player_name', 'Player')),
                int(data.get('age', 8)),
                str(data.get('gender', 'Boy')),
                str(data.get('session_id', 'sess_1')),
                int(data.get('score', 0)),
                int(data.get('total_shifts', 3)),
                float(data.get('avg_shift_latency_ms', 0.0)),
                float(data.get('avg_discovery_time_ms', 0.0))
            )
            self._send_json({"success": True, "message": "Alien Artifact metric logged to Table 5"})
            return

        # 8. API: Ingest Ocean Monster Infiltration Metric (Table 6)
        if path == '/api/metrics/ocean_monster':
            record_ocean_monster_metric(
                int(data.get('user_id', 1)),
                str(data.get('player_name', 'Player')),
                int(data.get('age', 8)),
                str(data.get('gender', 'Boy')),
                str(data.get('session_id', 'sess_1')),
                int(data.get('total_trials', 10)),
                float(data.get('mean_rt_ms', 0.0)),
                float(data.get('fastest_slay_ms', 0.0)),
                float(data.get('accuracy_pct', 0.0)),
                int(data.get('commission_errors', 0)),
                float(data.get('commission_rate_pct', 0.0)),
                int(data.get('score', 0))
            )
            self._send_json({"success": True, "message": "Ocean Monster metric logged to Table 6"})
            return

        # 9. API: Ingest Volcano Pattern Recall Metric (Table 7)
        if path == '/api/metrics/volcano_pattern':
            record_volcano_pattern_metric(
                int(data.get('user_id', 1)),
                str(data.get('player_name', 'Player')),
                int(data.get('age', 8)),
                str(data.get('gender', 'Boy')),
                str(data.get('session_id', 'sess_1')),
                int(data.get('rounds_cleared', 5)),
                int(data.get('total_rounds', 5)),
                float(data.get('final_lava_pressure', 20.0)),
                int(data.get('errors_count', 0)),
                int(data.get('completed', 1)),
                int(data.get('score', 0))
            )
            self._send_json({"success": True, "message": "Volcano Pattern metric logged to Table 7"})
            return

        # 10. API: Ingest Jungle Canopy Jump Metric (Table 8)
        if path == '/api/metrics/jungle_canopy':
            record_jungle_canopy_metric(
                int(data.get('user_id', 1)),
                str(data.get('player_name', 'Player')),
                int(data.get('age', 8)),
                str(data.get('gender', 'Boy')),
                str(data.get('session_id', 'sess_1')),
                float(data.get('clear_time_sec', 0.0)),
                int(data.get('total_jumps', 0)),
                float(data.get('perfect_rate_pct', 0.0)),
                int(data.get('falls_count', 0)),
                int(data.get('completed', 1)),
                int(data.get('score', 0))
            )
            self._send_json({"success": True, "message": "Jungle Canopy metric logged to Table 8"})
            return

        # 11. API: Reset Database Fresh
        if path == '/api/admin/reset_db':
            reset_database()
            self._send_json({"success": True, "message": "Database reset successfully"})
            return

        self._send_json({"error": "Endpoint not found"}, 404)

def run_server():
    init_db()
    local_ip = get_local_ip()

    server_address = ('', PORT)
    httpd = socketserver.ThreadingTCPServer(server_address, AssessmentRequestHandler)
    httpd.allow_reuse_address = True

    print("\n" + "=" * 65)
    print("STARDEW CARNIVAL - AUTISM ASSESSMENT SUPPORT SERVER (5 GAMES)")
    print("=" * 65)
    print(f"Local URL (Your Computer):      http://localhost:{PORT}")
    print(f"Network URL (Share to Friends): http://{local_ip}:{PORT}")
    print(f"Clinician / Admin Dashboard:    http://localhost:{PORT}/admin.html")
    print("-" * 65)
    print("Default Admin Login:   admin / carnival123")
    print("=" * 65 + "\n")

    try:
        httpd.serve_forever()
    except (KeyboardInterrupt, SystemExit):
        print("\nStopping server...")
    finally:
        httpd.server_close()

if __name__ == '__main__':
    run_server()
