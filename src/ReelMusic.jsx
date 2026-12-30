import { useEffect, useState } from "react";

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
