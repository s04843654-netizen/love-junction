# Story + Post + Reel music:  python music_all.py
import re, shutil, pathlib

app = pathlib.Path("src/App.jsx")
s = app.read_text(encoding="utf-8")

HOOK = '''
  const [jamTracks, setJamTracks] = useState([]);
  useEffect(() => {
    if (editorTool !== "music") return;
    const t = setTimeout(async () => {
      const q = new URLSearchParams({
        client_id: import.meta.env.VITE_JAMENDO_ID, format: "json", limit: "30",
        order: "popularity_total", ccnc: "false", ccnd: "false", ccsa: "false",
      });
      if (editorMusicSearch) q.set("search", editorMusicSearch);
      try {
        const data = await (await fetch("https://api.jamendo.com/v3.0/tracks/?" + q)).json();
        if (data.headers.status !== "success") return setMsg(data.headers.error_message);
        setJamTracks(data.results.map((x) => ({
          id: x.id, title: x.name + " - " + x.artist_name + " (Jamendo)", artist: x.artist_name,
          duration: Math.floor(x.duration / 60) + ":" + String(x.duration % 60).padStart(2, "0"),
          reels: "Jamendo", url: x.audio + "#" + x.id,
        })));
      } catch { setMsg("Songs could not load."); }
    }, 400);
    return () => clearTimeout(t);
  }, [editorTool, editorMusicSearch]);'''

if "jamTracks" not in s:
    mark = 'const [editorMusicSearch, setEditorMusicSearch] = useState("");'
    line = re.search(r'^.*MUSIC_TRACKS\.filter\(.*$', s, re.M)
    if mark not in s or not line:
        raise SystemExit("App.jsx is different from expected. Nothing was changed.")
    indent = re.match(r'\s*', line.group()).group()
    s = s[:line.start()] + indent + "{jamTracks.map(tr => (" + s[line.end():]
    s = s.replace(mark, mark + HOOK, 1)

# play the song in stories
if "src={currentItem.music_url}" not in s:
    s = s.replace("{currentItem.music_title && (",
        "{currentItem.music_url && <audio key={currentItem.id} src={currentItem.music_url} autoPlay loop />}\n          {currentItem.music_title && (", 1)

# artist credit link
if "jamendo.com/track" not in s:
    s = s.replace("♪ {currentItem.music_title}",
        '<a href={"https://www.jamendo.com/track/" + currentItem.music_url?.split("#")[1]} target="_blank" rel="noreferrer" style={{ color: "#fff" }}>♪ {currentItem.music_title}</a>', 1)

env = pathlib.Path(".env")
old = env.read_text(encoding="utf-8-sig") if env.exists() else ""
if "VITE_JAMENDO_ID=" not in old:
    cid = input("Paste your Jamendo Client ID: ").strip()
    if not cid:
        raise SystemExit("No Client ID. Nothing was changed.")
    env.write_text(old + "\nVITE_JAMENDO_ID=" + cid + "\n", encoding="utf-8")

ig = pathlib.Path(".gitignore")
g = ig.read_text(encoding="utf-8") if ig.exists() else ""
if ".env" not in g.split():
    ig.write_text(g + "\n.env\n", encoding="utf-8")

shutil.copy(app, "App.jsx.before-jamendo")
app.write_text(s, encoding="utf-8")
print("Story: done")

# Story + Post + Reel music:  python music_all.py
import re, shutil, pathlib

REEL = r'''import { useEffect, useState } from "react";

// Plays the chosen song along with whichever reel video is playing
export default function ReelMusic({ reels }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    let video = null;
    const find = (v) => reels.find((r) => r.video_url === (v.getAttribute("src") || v.currentSrc));
    const sync = (e) => {
      const v = e.target;
      if (v.tagName !== "VIDEO") return;
      if (e.type === "pause") { if (v === video) audio.pause(); return; }
      if (e.type === "volumechange") { if (v === video) audio.muted = v.muted; return; }
      const r = find(v);
      video = v;
      setNow(r?.music_url ? r : null);
      if (!r?.music_url) return audio.pause();
      if (audio.src !== r.music_url) audio.src = r.music_url;
      audio.muted = v.muted;
      audio.play().catch(() => {});
    };
    const events = ["play", "pause", "volumechange"];
    events.forEach((n) => document.addEventListener(n, sync, true));
    document.querySelectorAll("video").forEach((v) => { if (!v.paused) sync({ target: v, type: "play" }); });
    return () => { events.forEach((n) => document.removeEventListener(n, sync, true)); audio.pause(); };
  }, [reels]);

  if (!now) return null;
  return (
    <a href={"https://www.jamendo.com/track/" + now.music_url.split("#")[1]} target="_blank" rel="noreferrer"
      style={{ position: "absolute", top: 60, left: 14, zIndex: 40, color: "#fff", fontSize: 12, background: "#0008", padding: "4px 10px", borderRadius: 12 }}>
      ♪ {now.music_title}
    </a>
  );
}
'''

app = pathlib.Path("src/App.jsx")
s = app.read_text(encoding="utf-8")
missed = []

def before(mark, new, name):
    global s
    i = s.find(mark)
    if i < 0:
        missed.append(name)
    else:
        s = s[:i] + new + s[i:]

def link(v):
    return ('{%s.music_url && (<div style={{ padding: "6px 12px" }}>'
            '<a href={"https://www.jamendo.com/track/" + %s.music_url.split("#")[1]} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>♪ {%s.music_title}</a>'
            '<audio src={%s.music_url} controls preload="none" style={{ width: "100%%" }} /></div>)}\n') % (v, v, v, v)

# reels
if "<ReelMusic" not in s:
    before("<Reels\n" if "<Reels\n" in s else "<Reels ", "<ReelMusic reels={reels} />\n            ", "reels")
    s = s.replace('import Reels from "./Reels";', 'import Reels from "./Reels";\nimport ReelMusic from "./ReelMusic";', 1)

# posts: load song columns
for old in ['post_type, audience")', 'location, created_at, views, post_type").eq("id", pid)']:
    if old in s:
        s = s.replace(old, old.replace('")', ', music_title, music_url")', 1), 1)

# posts: show player (skips if you already added it by hand)
if "src={p.music_url}" not in s:
    before('<div style={{ padding: "8px 12px 12px" }}>', link("p"), "home post")
if "src={viewPost.music_url}" not in s:
    if "{/* Public Post View" not in s: missed.append("post page")
    s = s.replace("{/* Public Post View", link("viewPost") + "{/* Public Post View", 1)

pathlib.Path("src/ReelMusic.jsx").write_text(REEL, encoding="utf-8")
shutil.copy(app, "App.jsx.before-music2")
app.write_text(s, encoding="utf-8")
print("Done" if not missed else "Done, but not added: " + ", ".join(missed))
