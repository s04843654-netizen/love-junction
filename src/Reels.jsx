import { useState, useEffect, useRef } from "react";
import { Home, Search, Clapperboard, Heart, User, Send, ArrowLeft, Plus, Bookmark, MessageCircle, Repeat, Volume2, VolumeX, MoreHorizontal, X } from "lucide-react";
import { supabase } from "./supabaseClient";

const bare = { background: "transparent", border: "none", color: "#fff", padding: 0, textAlign: "center" };
const count = { fontSize: 12, fontWeight: 600 };

export default function Reels({ reels, user, filters, busy, go, onBack, onOpenUpload, onShare, onFollow, onUnfollow, onOpenProfile, onDelete, onReport, onBlock, onTrackView }) {
  const [tab, setTab] = useState("reels");
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(false);
  const [rows, setRows] = useState({ likes: [], saves: [], reposts: [] });
  const [following, setFollowing] = useState([]);
  const [comments, setComments] = useState([]);
  const [people, setPeople] = useState({});
  const [sheet, setSheet] = useState(null);
  const [menu, setMenu] = useState(null);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [expanded, setExpanded] = useState(null);
  const videos = useRef({});
  const scroller = useRef(null);

  const list = tab === "friends" ? reels.filter((r) => following.includes(r.user_id)) : reels;
  const say = (m) => { setNote(m); setTimeout(() => setNote(""), 2500); };

  const loadFollowing = async () => {
    const { data } = await supabase.from("follows").select("following").eq("follower", user.id);
    setFollowing((data || []).map((r) => r.following));
  };

  const loadPeople = async (ids) => {
    if (!ids.length) return;
    const { data } = await supabase.from("profiles").select("id, username, name, avatar_url").in("id", ids);
    setPeople((old) => ({ ...old, ...Object.fromEntries((data || []).map((p) => [p.id, p])) }));
  };

  const loadMeta = async () => {
    const ids = reels.map((r) => r.id);
    if (!ids.length) return;
    const [l, s, p, c] = await Promise.all([
      supabase.from("reel_likes").select("reel_id, user_id").in("reel_id", ids),
      supabase.from("saved_reels").select("reel_id, user_id").eq("user_id", user.id),
      supabase.from("reel_reposts").select("reel_id, user_id").in("reel_id", ids),
      supabase.from("reel_comments").select("id, reel_id, user_id, body, created_at").in("reel_id", ids).order("created_at"),
    ]);
    setRows({ likes: l.data || [], saves: s.data || [], reposts: p.data || [] });
    setComments(c.data || []);
    loadPeople([...new Set((c.data || []).map((x) => x.user_id))]);
  };

  useEffect(() => { loadFollowing(); }, []);
  useEffect(() => { loadMeta(); }, [reels]);

  const activeId = list[active]?.id;
  useEffect(() => {
    if (activeId) onTrackView(activeId);
    Object.entries(videos.current).forEach(([id, v]) => {
      if (!v) return;
      if (id !== String(activeId)) return v.pause();
      v.muted = muted;
      v.play().catch(() => { v.muted = true; setMuted(true); v.play().catch(() => {}); });
    });
  }, [activeId, muted]);

  const mine = (key, id) => rows[key].some((x) => x.reel_id == id && x.user_id === user.id);
  const total = (key, id) => rows[key].filter((x) => x.reel_id == id).length;

  const toggle = async (key, table, id) => {
    const on = mine(key, id);
    setRows((o) => ({ ...o, [key]: on ? o[key].filter((x) => !(x.reel_id == id && x.user_id === user.id)) : [...o[key], { reel_id: id, user_id: user.id }] }));
    const { error } = on
      ? await supabase.from(table).delete().eq("reel_id", id).eq("user_id", user.id)
      : await supabase.from(table).insert({ reel_id: id, user_id: user.id });
    if (error) { say("Could not save. Try again."); loadMeta(); }
  };

  const send = async () => {
    const body = text.trim();
    if (!body) return;
    const { error } = await supabase.from("reel_comments").insert({ reel_id: sheet, user_id: user.id, body });
    if (error) return say("Comment not posted.");
    setText(""); loadMeta();
  };

  const follow = async (uid) => {
    const on = following.includes(uid);
    await (on ? onUnfollow(uid) : onFollow(uid));
    await loadFollowing();
    if (!on) say("Follow sent");
  };

  const changeTab = (t) => {
    setTab(t); setActive(0);
    if (scroller.current) scroller.current.scrollTop = 0;
  };

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", background: "#000", color: "#fff" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 20, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px" }}>
        <button onClick={onBack} style={bare}><ArrowLeft size={24} /></button>
        <div style={{ display: "flex", gap: 18, fontSize: 18, fontWeight: 700 }}>
          {["reels", "friends"].map((t) => (
            <button key={t} onClick={() => changeTab(t)} style={{ ...bare, font: "inherit", opacity: tab === t ? 1 : 0.6 }}>{t === "reels" ? "Reels" : "Friends"}</button>
          ))}
        </div>
        <button onClick={onOpenUpload} style={bare}><Plus size={26} /></button>
      </div>

      <div ref={scroller} className="reels-scroll" style={{ flex: 1, minHeight: 0, height: "auto" }}
        onScroll={(e) => setActive(Math.round(e.currentTarget.scrollTop / e.currentTarget.clientHeight))}>
        {!list.length && <p style={{ textAlign: "center", paddingTop: "40vh" }}>{busy ? "Loading reels..." : tab === "friends" ? "No reels from people you follow" : "No reels yet"}</p>}

        {list.map((r, i) => (
          <div key={r.id} className="reel-slide" style={{ height: "100%" }}>
            <video ref={(el) => { videos.current[r.id] = el; }} src={r.video_url} loop playsInline muted={muted}
              preload={Math.abs(i - active) <= 1 ? "auto" : "none"}
              onClick={(e) => { const v = e.currentTarget; v.paused ? v.play() : v.pause(); }}
              onDoubleClick={() => { if (!mine("likes", r.id)) toggle("likes", "reel_likes", r.id); }}
              onLoadedMetadata={(e) => { const v = e.currentTarget; v.style.objectFit = v.videoWidth > v.videoHeight * 0.75 ? "contain" : "cover"; }} style={{ width: "100%", height: "100%", filter: filters.find((f) => f.name === r.filter_name)?.css }} />

            <div style={{ position: "absolute", right: 12, bottom: 14, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, filter: "drop-shadow(0 0 3px #000)" }}>
              <button style={bare} onClick={() => toggle("likes", "reel_likes", r.id)}>
                <Heart size={29} fill={mine("likes", r.id) ? "#ff3040" : "none"} color={mine("likes", r.id) ? "#ff3040" : "#fff"} />
                <div style={count}>{total("likes", r.id)}</div>
              </button>
              <button style={bare} onClick={() => setSheet(r.id)}>
                <MessageCircle size={28} /><div style={count}>{comments.filter((c) => c.reel_id == r.id).length}</div>
              </button>
              <button style={bare} onClick={() => toggle("reposts", "reel_reposts", r.id)}>
                <Repeat size={28} color={mine("reposts", r.id) ? "#22c55e" : "#fff"} /><div style={count}>{total("reposts", r.id)}</div>
              </button>
              <button style={bare} onClick={() => onShare(r)}><Send size={27} /></button>
              <button style={bare} onClick={() => toggle("saves", "saved_reels", r.id)}>
                <Bookmark size={27} fill={mine("saves", r.id) ? "#fff" : "none"} />
              </button>
              <button style={bare} onClick={() => setMuted(!muted)}>{muted ? <VolumeX size={22} /> : <Volume2 size={22} />}</button>
              <button style={bare} onClick={() => setMenu(r)}><MoreHorizontal size={24} /></button>
            </div>

            <div style={{ position: "absolute", left: 14, right: 70, bottom: 14, textAlign: "left", textShadow: "0 1px 4px #000" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <div onClick={() => onOpenProfile(r.profile)} style={{ width: 36, height: 36, borderRadius: "50%", background: `#555 url("${r.profile?.avatar_url || ""}") center/cover` }} />
                <b onClick={() => onOpenProfile(r.profile)}>{r.profile?.username || r.profile?.name || "user"}</b>
                {r.user_id !== user.id && (
                  <button onClick={() => follow(r.user_id)} style={{ ...bare, border: "1px solid #fff", borderRadius: 8, padding: "4px 12px", fontWeight: 600 }}>
                    {following.includes(r.user_id) ? "Following" : "Follow"}
                  </button>
                )}
              </div>
              <div onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                style={{ fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: expanded === r.id ? "normal" : "nowrap" }}>{r.caption}</div>
            </div>
          </div>
        ))}
      </div>

      <nav className="ig-bottom-nav" style={{ position: "static", flexShrink: 0, background: "#000", borderTop: "none" }}>
        {[["home", Home], ["discover", Search], ["reels", Clapperboard], ["likes", Heart], ["profile", User]].map(([key, Icon]) => (
          <button key={key} onClick={() => go(key)} style={{ color: "#fff" }}>
            <span style={{ padding: "6px 16px", borderRadius: 20, background: key === "reels" ? "#262626" : "none" }}><Icon size={24} /></span>
          </button>
        ))}
      </nav>

      {note && <div style={{ position: "absolute", top: 70, left: "50%", transform: "translateX(-50%)", background: "#262626", padding: "8px 14px", borderRadius: 20, zIndex: 40, whiteSpace: "nowrap" }}>{note}</div>}

      {(sheet || menu) && (
        <div onClick={() => { setSheet(null); setMenu(null); setText(""); }} style={{ position: "absolute", inset: 0, zIndex: 120, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxHeight: "65%", display: "flex", flexDirection: "column", background: "#1c1c1e", borderRadius: "18px 18px 0 0", padding: 16 }}>
            {sheet ? (
              <>
                <div style={{ display: "flex", justifyContent: "space-between" }}><b>Comments</b><button style={bare} onClick={() => setSheet(null)}><X size={20} /></button></div>
                <div style={{ overflowY: "auto", minHeight: 120, textAlign: "left" }}>
                  {comments.filter((c) => c.reel_id == sheet).map((c) => (
                    <p key={c.id} style={{ fontSize: 14 }}><b>{people[c.user_id]?.username || "user"}</b> {c.body}</p>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input type="text" placeholder="Add a comment..." value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} style={{ background: "#2c2c2e", color: "#fff", border: "none" }} />
                  <button onClick={send} style={{ ...bare, color: "#3b82f6", fontWeight: 700 }}>Post</button>
                </div>
              </>
            ) : menu.user_id === user.id ? (
              <button style={{ ...bare, color: "#ff3040", padding: 12 }} onClick={() => { onDelete(menu.id); setMenu(null); }}>Delete</button>
            ) : (
              <>
                <button style={{ ...bare, padding: 12 }} onClick={() => { onReport(menu.profile); setMenu(null); }}>Report</button>
                <button style={{ ...bare, padding: 12, color: "#ff3040" }} onClick={() => { onBlock(menu.profile); setMenu(null); }}>Block</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
