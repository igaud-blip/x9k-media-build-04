import os, json, re, urllib.request

key = os.environ.get("GEMINI_API_KEY", "").strip()
if not key:
    print("No GEMINI_API_KEY, keeping existing files")
    raise SystemExit(0)

master_prompt = ""
if os.path.exists("MASTER_PROMPT.md"):
    with open("MASTER_PROMPT.md", "r", encoding="utf-8") as f:
        master_prompt = f.read()

used = set()
if os.path.exists("used_topics.txt"):
    with open("used_topics.txt", "r", encoding="utf-8") as f:
        used = {line.strip().lower() for line in f if line.strip()}

next_topic = None
if os.path.exists("30_Days_Viral_Topics.txt"):
    with open("30_Days_Viral_Topics.txt", "r", encoding="utf-8") as f:
        for line in f:
            m = re.match(r"Day\s+\d+:\s*(.+)", line.strip())
            if m:
                t = m.group(1).strip()
                if t.lower() not in used:
                    next_topic = t
                    break

if not next_topic:
    print("All topics used")
    raise SystemExit(0)

url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key={key}"

def ask_gemini(prompt_text):
    req = urllib.request.Request(
        url,
        data=json.dumps({"contents": [{"parts": [{"text": prompt_text}]}]}).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=45) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    return data["candidates"][0]["content"]["parts"][0]["text"].strip()

# 1. Generate script.json
p1 = f"""{master_prompt}

TOPIC: "{next_topic}"
Return ONLY valid JSON (no markdown) for inside-out-demo/script.json:
{{
  "title": "{next_topic}",
  "voice": "am_michael",
  "music": "bed",
  "lines": [
    {{"text": "...", "cap": "1-3 WORDS *HIGHLIGHT"}}
  ]
}}"""
raw_json = re.sub(r"^```json\s*|\s*```$", "", ask_gemini(p1))
json.loads(raw_json)
with open("inside-out-demo/script.json", "w", encoding="utf-8") as f:
    f.write(raw_json)

# 2. Generate custom topic-specific shots.js
p2 = f"""{master_prompt}

TOPIC: "{next_topic}"
SCRIPT LINES: {raw_json}

Write ONLY valid JavaScript code (no markdown fences) for inside-out-demo/src/shots.js.
MUST import:
import {{ ctx, W, H, clamp, lerp, eo }} from './core/lib.js';
import {{ L, T }} from './core/timing.js';
MUST export `export function buildShots()` returning `{{ shots, cues }}`.
Use `const cut = (i) => (i === 0 ? 0 : Math.max(0, L(i) - 0.08));`
Draw custom, topic-specific 2D scenes (organs, props, arrows, labels) for EVERY line—NOT a generic silhouette!"""
raw_js = re.sub(r"^```(?:javascript|js)?\s*|\s*```$", "", ask_gemini(p2))
if "export function buildShots" in raw_js:
    with open("inside-out-demo/src/shots.js", "w", encoding="utf-8") as f:
        f.write(raw_js)

with open("used_topics.txt", "a", encoding="utf-8") as f:
    f.write(next_topic + "\n")

print("PRO_MAX_TOPIC_AND_SHOTS_READY:", next_topic)