# 🎡 Stardew Carnival: Autism Screening Through Interactive Play 🎪

An interactive 2D pixel platformer and observational assessment-support system built in response to **Problem Statement 2: Autism Screening Through Interactive Play** (inspired by India's START project for non-specialist assessment of sensory, motor, and cognitive tasks).

---

> [!IMPORTANT]
> **Pre-Screening & Assessment Support Position**:
> This platform is strictly designed to capture **measurable observational telemetry** (reaction times, motor precision, task switching, and repetitive choice patterns). It serves as **pre-screening and assessment support**, and does **not** constitute a formal clinical medical diagnosis.

---

## 🌟 Key Assessment Tasks & Dedicated Database Tables

### 1. 🎯 Game 1: Dart Shooting Gallery (`dart_game_metrics`)
- **Domain**: Visual-Motor Coordination & Reaction Time
- **Telemetry**: Reaction Time (ms), Aiming Latency (ms), Hits, Misses, Accuracy (%), Score

### 2. 🔄 Game 2: Shape-to-Color Task Switching (`shape_color_switch_metrics`)
- **Domain**: Cognitive Flexibility & Task Switching (DCCS Protocol)
- **Gameplay**: Player matches cards by **SHAPE** (Circle, Square, Triangle, Star) for trials 1–5, then the rule suddenly switches to match by **COLOR** (Red, Blue, Green, Yellow) for trials 6–10.
- **Telemetry**: Pre-Switch Accuracy (%), Post-Switch Accuracy (%), Perseveration Errors (persisting with shape rule after switch), Switch Latency (ms)

### 3. 🏛️ Game 3: Tower of Hanoi (`hanoi_game_metrics`)
- **Domain**: Executive Function, Planning & Problem Solving
- **Gameplay**: Move 3 colored discs from Peg 1 to Peg 3. Larger discs cannot be placed on smaller discs.
- **Telemetry**: Total Moves Taken vs Optimal (7), Extra Moves, Initial Planning Latency (ms), Invalid Attempt Errors, Completion Status

---

## 🌅 10-Minute Day/Night Cycle (24 in-game hours = 10 real minutes)
- **Sunrise (6:00 AM - 9:00 AM)**: Soft golden morning glow.
- **Day (9:00 AM - 5:00 PM)**: Vibrant Stardew blue sky with drifting clouds.
- **Sunset (5:00 PM - 8:00 PM)**: Magenta/purple/orange twilight with mountain silhouettes.
- **Night (8:00 PM - 6:00 AM)**: Deep midnight starry sky with glowing crescent moon and street lanterns.
- **Clock Widget**: Real-time HUD clock tracking in-game time (`📅 Fall, Mon. 16 - ☀️ 8:00 AM`).

---

## 🚀 How to Run the Server & Share with Friends

### 1. Start the Server
Open your terminal in `c:\Users\karthi\ieee` and run:

```powershell
python server.py
```

### 2. Open in Browser
- **Game URL (Local)**: [http://localhost:8000](http://localhost:8000)
- **Admin Dashboard**: [http://localhost:8000/admin.html](http://localhost:8000/admin.html)
- **Share to Friends on Wi-Fi**: Open `http://<your-ip>:8000` (printed in terminal) from any phone, tablet, or PC on the same Wi-Fi!

### 3. Default Credentials
- **Admin Login**: `admin` / `carnival123`
- **Participant Login**: Just enter **Name**, **Age**, and select **Gender** (`Boy`, `Girl`, `Other`, `Prefer not to say`)!
