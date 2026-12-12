import os, json, re, urllib.request

key = os.environ.get("GEMINI_API_KEY", "").strip()
if not key:
    print("No GEMINI_API_KEY, keeping existing script.json")
    raise SystemExit(0)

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
    print("All topics used; keeping existing script.json")
    raise SystemExit(0)

prompt = f'''Write a punchy, high-retention 30-second YouTube Shorts script for Inside Out 2D X-Ray style on:
"{next_topic}"
Return ONLY valid JSON (no markdown) matching:
{{
  "title": "{next_topic}",
  "voice": "am_michael",
  "music": "bed",
  "lines": [
    {{"text": "...", "cap": "1-3 WORDS *HIGHLIGHT"}}
  ]
}}
Keep it 9 to 11 short, punchy lines.'''

url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key={key}"
req = urllib.request.Request(
    url,
    data=json.dumps({"contents": [{"parts": [{"text": prompt}]}]}).encode("utf-8"),
    headers={"Content-Type": "application/json"},
)
with urllib.request.urlopen(req, timeout=30) as resp:
    data = json.loads(resp.read().decode("utf-8"))

raw = data["candidates"][0]["content"]["parts"][0]["text"].strip()
raw = re.sub(r"^```json\s*|\s*```$", "", raw)
json.loads(raw)  # validate JSON

with open("inside-out-demo/script.json", "w", encoding="utf-8") as f:
    f.write(raw)

with open("used_topics.txt", "a", encoding="utf-8") as f:
    f.write(next_topic + "\n")

print("NEXT_TOPIC_READY:", next_topic)