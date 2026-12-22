"""Generate product preview entries from the single root HTML shell."""
from pathlib import Path
root = Path(__file__).resolve().parents[1]
base = (root / "index.html").read_text()
for slug, title in [("stream-rescue", "Stream Rescue — Broadcast Bus Processing"), ("vocal-rescue", "Vocal Rescue — Vocal Channel Strip")]:
    dest = root / slug
    dest.mkdir(exist_ok=True)
    (dest / "index.html").write_text(base.replace("Rescue DSP — Two Inserts. One Signal Chain.</title>", title + "</title>"))
