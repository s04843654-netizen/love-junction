import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Search, Send, Mic, Square, Paperclip, Smile, X, Check, CheckCheck, Clock, MoreVertical } from "lucide-react";
import { supabase } from "./supabaseClient";
import "./Chat.css";

const MAX = 50 * 1024 * 1024;
const EMOJI = ["😀","😂","🥰","😍","😎","😢","😡","👍","👏","🙏","🔥","❤️","💯","🎉","✨","🌸"];
const time = (d) => new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const label = (m) =>
  m.body ||
  m.file_name ||
  (m.image_url || m.file_type === "image"
    ? "Photo"
    : m.file_type === "audio"
    ? "Voice message"
    : m.file_type === "video"
    ? "Video"
    : m.file_type || "Shared post");

// Compress photo to 1280px JPEG
async function shrink(file) {
  if (!/image\/(jpeg|png|webp)/.test(file.type)) return file;
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1280 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = img.width * k;
  c.height = img.height * k;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.75));
  return blob && blob.size < file.size
    ? new File([blob], "photo.jpg", { type: "image/jpeg" })
    : file;
}

function parseMediaRef(raw) {
  if (!raw) return { bucket: null, path: null, external: false };
  if (!raw.startsWith("http")) {
    return { bucket: null, path: raw.replace(/^\/+/, ""), external: false };
  }
  const markers = [
    { bucket: "chat_media", marker: "/chat_media/" },
    { bucket: "chat_images", marker: "/chat_images/" },
  ];
  for (const { bucket, marker } of markers) {
    const idx = raw.indexOf(marker);
    if (idx !== -1) {
      const path = raw.slice(idx + marker.length).split("?")[0];
      return { bucket, path: decodeURIComponent(path), external: false };
    }
  }
  return { bucket: null, path: null, external: true };
}

export default function Chat({ user, peer, settings = {}, online, onBack, onProfile, onImage, onReport, onBlock }) {
  const [msgs, setMsgs] = useState([]);
  const [read, setRead] = useState([]);
  const [signedUrls, setSignedUrls] = useState({});
  const pending = useRef(new Set());

  const draftKey = `lj_draft_${user.id}_${peer.id}`;
  const [text, setText] = useState(() => localStorage.getItem(draftKey) || "");
  const [reply, setReply] = useState(null);
  const [edit, setEdit] = useState(null);
  const [sheet, setSheet] = useState(null);
  const [query, setQuery] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [rec, setRec] = useState(null);
  const [typing, setTyping] = useState(false);
  const [timer, setTimer] = useState(0);
  const [people, setPeople] = useState([]);

  const end = useRef(null);
  const press = useRef({});
  const lastId = useRef(null);

  const pair = [user.id, peer.id].sort();
  const thread = `and(sender.eq.${user.id},receiver.eq.${peer.id}),and(sender.eq.${peer.id},receiver.eq.${user.id})`;

  const check = ({ error }) => {
    if (error) setError(error.message);
    return !error;
  };

  const resolveUrl = (raw) => {
    if (!raw) return "";
    if (raw.startsWith("data:") || raw.startsWith("blob:")) return raw;
    const cached = signedUrls[raw];
    if (cached === "FAILED") return "FAILED";
    if (cached) return cached;
    const parsed = parseMediaRef(raw);
    if (parsed.external) return raw;
    return "";
  };

  const load = async () => {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .or(thread)
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) return setError(error.message);

    const list = data
      .reverse()
      .filter(
        (m) =>
          !m.deleted_for_me?.includes(user.id) &&
          !(m.expires_at && new Date(m.expires_at) < new Date())
      );
    setMsgs(list);

    const theirs = list.filter((m) => m.sender === peer.id).map((m) => m.id);
    if (settings.show_read_receipts && theirs.length) {
      const { data: done } = await supabase
        .from("message_reads")
        .select("message_id")
        .eq("reader_id", user.id)
        .in("message_id", theirs);
      const have = new Set((done || []).map((r) => r.message_id));
      const rows = theirs
        .filter((id) => !have.has(id))
        .map((id) => ({ message_id: id, reader_id: user.id }));
      if (rows.length) await supabase.from("message_reads").insert(rows);
    }

    if (list.length) {
      const { data: r } = await supabase
        .from("message_reads")
        .select("message_id")
        .eq("reader_id", peer.id)
        .in("message_id", list.map((m) => m.id));
      setRead((r || []).map((x) => x.message_id));
    }
  };

  useEffect(() => {
    load();
    supabase
      .from("chat_settings")
      .select("disappear_seconds")
      .eq("user_a", pair[0])
      .eq("user_b", pair[1])
      .maybeSingle()
      .then(({ data }) => setTimer(data?.disappear_seconds || 0));

    const ch = supabase
      .channel("chat-" + pair.join("-"))
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, load)
      .subscribe();

    const poll = setInterval(async () => {
      const { data } = await supabase
        .from("typing_status")
        .select("is_typing, updated_at")
        .eq("user_id", peer.id)
        .eq("chat_with", user.id)
        .maybeSingle();
      setTyping(!!data?.is_typing && Date.now() - new Date(data.updated_at) < 5000);
    }, 3000);

    const slow = setInterval(load, 15000);
    return () => {
      supabase.removeChannel(ch);
      clearInterval(poll);
      clearInterval(slow);
    };
    // eslint-disable-next-line
  }, [peer.id]);

  // Generate signed URLs for private chat media
  useEffect(() => {
    let active = true;
    const run = async () => {
      const raws = new Set();
      msgs.forEach((m) => {
        if (m.file_url) raws.add(m.file_url);
        if (m.image_url) raws.add(m.image_url);
      });

      const updates = {};
      for (const raw of raws) {
        if (signedUrls[raw] || pending.current.has(raw)) continue;
        const parsed = parseMediaRef(raw);
        if (parsed.external) {
          updates[raw] = raw;
          continue;
        }
        if (!parsed.path) {
          updates[raw] = "FAILED";
          continue;
        }

        pending.current.add(raw);
        const bucketsToTry = [];
        if (parsed.bucket) bucketsToTry.push(parsed.bucket);
        for (const b of ["chat_media", "chat_images"]) {
          if (!bucketsToTry.includes(b)) bucketsToTry.push(b);
        }

        let signed = null;
        let lastErr = null;
        for (const b of bucketsToTry) {
          const { data, error } = await supabase.storage
            .from(b)
            .createSignedUrl(parsed.path, 60 * 60 * 6);
          if (error) {
            lastErr = error;
            console.error("Signed URL error [" + b + "]:", parsed.path, error.message);
            continue;
          }
          if (data?.signedUrl) {
            signed = data.signedUrl;
            break;
          }
        }

        if (signed) {
          updates[raw] = signed;
        } else {
          console.error("Failed to sign media:", raw, lastErr?.message);
          updates[raw] = "FAILED";
        }
        pending.current.delete(raw);
      }

      if (active && Object.keys(updates).length) {
        setSignedUrls((prev) => ({ ...prev, ...updates }));
      }
    };
    run();
    return () => {
      active = false;
    };
    // eslint-disable-next-line
  }, [msgs]);

  useEffect(() => {
    const id = msgs[msgs.length - 1]?.id;
    if (id !== lastId.current) {
      lastId.current = id;
      end.current?.scrollIntoView();
    }
  }, [msgs]);

  const insert = async (fields, to = peer.id) => {
    const secs = to === peer.id ? timer : 0;
    return check(
      await supabase.from("messages").insert({
        sender: user.id,
        receiver: to,
        expires_at: secs ? new Date(Date.now() + secs * 1000).toISOString() : null,
        ...fields,
      })
    );
  };

  const type = (v) => {
    setText(v);
    if (!edit) localStorage.setItem(draftKey, v);
    if (settings.send_typing) {
      supabase
        .from("typing_status")
        .upsert(
          {
            user_id: user.id,
            chat_with: peer.id,
            is_typing: !!v,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,chat_with" }
        )
        .then(() => {});
    }
  };

  const send = async () => {
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    const ok = edit
      ? check(
          await supabase
            .from("messages")
            .update({ body, edited_at: new Date().toISOString() })
            .eq("id", edit.id)
        )
      : await insert({ body, reply_to_id: reply?.id || null });
    setBusy(false);
    if (ok) {
      type("");
      setEdit(null);
      setReply(null);
      load();
    }
  };

  const upload = async (original, kind) => {
    if (!original) return;
    setBusy(true);
    setError("");
    try {
      const file = await shrink(original);
      if (file.size > MAX) return setError("Files larger than 50 MB cannot be sent.");

      const fileType =
        kind ||
        (file.type.startsWith("image/")
          ? "image"
          : file.type.startsWith("video/")
          ? "video"
          : file.type.startsWith("audio/")
          ? "audio"
          : "file");

      const path = `${user.id}/${Date.now()}.${file.name.split(".").pop()}`;
      if (!check(await supabase.storage.from("chat_media").upload(path, file))) return;

      if (
        await insert({
          body: "",
          file_url: path,
          file_type: fileType,
          file_name: fileType === "file" ? file.name : null,
          view_once: !!sheet?.once && (fileType === "image" || fileType === "video"),
          reply_to_id: reply?.id || null,
        })
      ) {
        setReply(null);
        load();
      }
    } catch (e) {
      setError("Could not send file: " + e.message);
    } finally {
      setBusy(false);
      setSheet(null);
    }
  };

  const record = async () => {
    if (rec) return rec.stop();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
      const parts = [];
      r.ondataavailable = (e) => parts.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setRec(null);
        const ext = r.mimeType.includes("mp4") ? "m4a" : "webm";
        upload(new File(parts, "voice." + ext, { type: r.mimeType }), "audio");
      };
      r.start();
      setRec(r);
    } catch {
      setError("Allow microphone access to send a voice message.");
    }
  };

  const down = (e, m) => {
    press.current = {
      x: e.clientX,
      y: e.clientY,
      t: setTimeout(() => setSheet({ type: "menu", msg: m }), 450),
    };
  };
  const move = (e) => {
    if (Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > 10) {
      clearTimeout(press.current.t);
    }
  };
  const up = (e, m) => {
    clearTimeout(press.current.t);
    if (Math.abs(e.clientX - press.current.x) > 60 && !m.deleted_for_all) {
      setReply(m);
      setEdit(null);
    }
  };

  const act = async (fn) => {
    setSheet(null);
    await fn();
    load();
  };
  const patch = (m, values) =>
    act(async () => check(await supabase.from("messages").update(values).eq("id", m.id)));

  const openForward = async (m) => {
    const { data: f } = await supabase
      .from("follows")
      .select("following")
      .eq("follower", user.id);
    const { data } = await supabase
      .from("profiles")
      .select("id, username, name")
      .in("id", (f || []).map((x) => x.following));
    setPeople(data || []);
    setSheet({ type: "forward", msg: m });
  };

  const setDisappear = async (secs) => {
    setSheet(null);
    if (
      check(
        await supabase
          .from("chat_settings")
          .upsert(
            { user_a: pair[0], user_b: pair[1], disappear_seconds: secs },
            { onConflict: "user_a,user_b" }
          )
      )
    ) {
      setTimer(secs);
    }
  };

  const content = (m) => {
    if (m.deleted_for_all) return <i>This message was deleted</i>;
    const raw = m.file_url || m.image_url;
    const url = resolveUrl(raw);
    const kind = m.file_type || (m.image_url ? "image" : null);

    if (m.view_once && raw) {
      if (m.sender === user.id)
        return <i>View once {kind === "video" ? "video" : "photo"}</i>;
      if (m.viewed)
        return <i>{kind === "video" ? "Video" : "Photo"} has already been viewed</i>;
      if (url === "FAILED") return <i>Media unavailable</i>;
      if (!url) return <i>Loading media...</i>;
      return (
        <button
          onClick={() => {
            onImage(url);
            patch(m, { viewed: true });
          }}
        >
          👁 View once
        </button>
      );
    }

    if (raw) {
      if (url === "FAILED")
        return <span style={{ opacity: 0.7, fontSize: 12 }}>Media unavailable</span>;
      if (!url)
        return <span style={{ opacity: 0.7, fontSize: 12 }}>Loading media...</span>;
    }

    if (kind === "image") return <img src={url} alt="photo" onClick={() => onImage(url)} />;
    if (kind === "video") return <video src={url} controls playsInline preload="metadata" />;
    if (kind === "audio") return <audio src={url} controls preload="metadata" />;
    if (kind === "file")
      return (
        <a href={url} target="_blank" rel="noreferrer" style={{ color: "inherit" }}>
          📄 {m.file_name}
        </a>
      );
    if (m.shared_preview) {
      const p = m.shared_preview;
      return (
        <div>
          {p.type === "reel" ? (
            <video src={p.thumb} controls preload="metadata" />
          ) : (
            <img src={p.thumb} alt="shared post" onClick={() => onImage(p.thumb)} />
          )}
          {p.caption}
        </div>
      );
    }
    return m.body;
  };

  const pinned = [...msgs].reverse().find((m) => m.pinned && !m.deleted_for_all);
  const shown = query
    ? msgs.filter(
        (m) => !m.deleted_for_all && label(m).toLowerCase().includes(query.toLowerCase())
      )
    : msgs;
  const s = sheet?.msg;

  return (
    <main className="lj">
      <header className="lj-bar">
        <button onClick={onBack} aria-label="Back">
          <ArrowLeft />
        </button>
        <div className="lj-name" onClick={() => onProfile(peer)}>
          <b>{peer.username || peer.name}</b>
          <small>{typing ? "typing..." : online ? "online" : "offline"}</small>
        </div>
        <button onClick={() => setQuery(query === null ? "" : null)} aria-label="Search">
          <Search size={20} />
        </button>
        <button onClick={() => setSheet({ type: "timer" })} aria-label="Disappearing messages">
          <Clock size={20} />
        </button>
        <button onClick={() => setSheet({ type: "more" })} aria-label="More">
          <MoreVertical size={20} />
        </button>
      </header>

      {query !== null && (
        <input
          type="text"
          autoFocus
          placeholder="Search this chat"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}

      {pinned && (
        <div className="lj-strip">
          <span>📌 {label(pinned)}</span>
          <button onClick={() => patch(pinned, { pinned: false })}>
            <X size={14} />
          </button>
        </div>
      )}

      <div className="lj-list">
        {shown.map((m) => {
          const mine = m.sender === user.id;
          const q = msgs.find((x) => x.id === m.reply_to_id);
          return (
            <div
              key={m.id}
              className={"lj-row" + (mine ? " me" : "")}
              onPointerDown={(e) => down(e, m)}
              onPointerMove={move}
              onPointerUp={(e) => up(e, m)}
              onPointerCancel={() => clearTimeout(press.current.t)}
              onContextMenu={(e) => {
                e.preventDefault();
                setSheet({ type: "menu", msg: m });
              }}
            >
              <div className="lj-msg">
                {m.forwarded_from && <div className="lj-quote">Forwarded</div>}
                {q && (
                  <div className="lj-quote">
                    {q.deleted_for_all ? "Deleted message" : label(q).slice(0, 60)}
                  </div>
                )}
                {content(m)}
                {m.reactions && <div>{Object.values(m.reactions).join(" ")}</div>}
                <div className="lj-meta">
                  {m.edited_at && "edited "}
                  {time(m.created_at)}{" "}
                  {mine &&
                    settings.show_read_receipts &&
                    (read.includes(m.id) ? (
                      <CheckCheck size={13} />
                    ) : (
                      <Check size={13} />
                    ))}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>

      {error && (
        <div className="lj-strip" role="alert">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={14} />
          </button>
        </div>
      )}

      {(reply || edit) && (
        <div className="lj-strip">
          <span>
            {edit ? "Edit: " : "Reply: "}
            {label(edit || reply)}
          </span>
          <button
            onClick={() => {
              if (edit) type("");
              setReply(null);
              setEdit(null);
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="lj-input">
        <button onClick={() => setSheet({ type: "emoji" })} aria-label="Emoji">
          <Smile />
        </button>
        <textarea
          rows={1}
          placeholder={busy ? "Sending..." : rec ? "Recording..." : "Message"}
          value={text}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button onClick={() => setSheet({ type: "attach", once: false })} aria-label="Attach">
          <Paperclip />
        </button>
        {text.trim() ? (
          <button className="lj-send" onClick={send} aria-label="Send">
            <Send size={18} />
          </button>
        ) : (
          <button className="lj-send" onClick={record} disabled={busy} aria-label="Voice message">
            {rec ? <Square size={18} /> : <Mic size={18} />}
          </button>
        )}
      </div>

      {sheet && (
        <div
          className="lj-veil"
          onClick={(e) => e.target === e.currentTarget && setSheet(null)}
        >
          <div className="lj-sheet">
            {sheet.type === "menu" && (
              <>
                {!s.deleted_for_all && (
                  <>
                    <div>
                      {["❤️","👍","😂","🔥","😢","👏"].map((x) => (
                        <button
                          key={x}
                          onClick={() =>
                            patch(s, { reactions: { ...s.reactions, [user.id]: x } })
                          }
                        >
                          {x}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => {
                        setReply(s);
                        setEdit(null);
                        setSheet(null);
                      }}
                    >
                      Reply
                    </button>
                    {s.body && (
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(s.body);
                          setSheet(null);
                        }}
                      >
                        Copy
                      </button>
                    )}
                    {s.body && s.sender === user.id && (
                      <button
                        onClick={() => {
                          setEdit(s);
                          setText(s.body);
                          setReply(null);
                          setSheet(null);
                        }}
                      >
                        Edit
                      </button>
                    )}
                    {!s.view_once && !s.expires_at && (
                      <button onClick={() => openForward(s)}>Forward</button>
                    )}
                    <button onClick={() => patch(s, { pinned: !s.pinned })}>
                      {s.pinned ? "Unpin" : "Pin"}
                    </button>
                  </>
                )}
                <button
                  onClick={() =>
                    patch(s, { deleted_for_me: [...(s.deleted_for_me || []), user.id] })
                  }
                >
                  Delete for me
                </button>
                {s.sender === user.id && (
                  <button
                    onClick={() =>
                      patch(s, {
                        deleted_for_all: true,
                        body: "",
                        image_url: null,
                        file_url: null,
                        shared_preview: null,
                        pinned: false,
                      })
                    }
                  >
                    Delete for everyone
                  </button>
                )}
              </>
            )}

            {sheet.type === "forward" &&
              (people.length ? (
                people.map((p) => (
                  <button
                    key={p.id}
                    onClick={() =>
                      act(() =>
                        insert(
                          {
                            body: s.body,
                            image_url: s.image_url,
                            file_url: s.file_url,
                            file_type: s.file_type,
                            file_name: s.file_name,
                            shared_preview: s.shared_preview,
                            shared_type: s.shared_type,
                            forwarded_from: s.sender,
                          },
                          p.id
                        )
                      )
                    }
                  >
                    {p.username || p.name}
                  </button>
                ))
              ) : (
                <p>Follow someone first to forward a message.</p>
              ))}

            {sheet.type === "emoji" &&
              EMOJI.map((x) => (
                <span
                  key={x}
                  style={{ fontSize: 30, padding: 6, cursor: "pointer" }}
                  onClick={() => type(text + x)}
                >
                  {x}
                </span>
              ))}

            {sheet.type === "attach" && (
              <>
                <label>
                  <input
                    type="checkbox"
                    checked={sheet.once}
                    onChange={(e) => setSheet({ ...sheet, once: e.target.checked })}
                  />{" "}
                  Make this a view-once photo/video
                </label>
                <p>
                  <input
                    type="file"
                    disabled={busy}
                    onChange={(e) => upload(e.target.files[0])}
                  />
                </p>
                <small>Photo, video, or file up to 50 MB</small>
              </>
            )}

            {sheet.type === "timer" &&
              [["Off", 0], ["1 day", 86400], ["1 week", 604800]].map(([n, v]) => (
                <button key={v} onClick={() => setDisappear(v)}>
                  {n}
                  {timer === v ? " ✓" : ""}
                </button>
              ))}

            {sheet.type === "more" && (
              <>
                <button
                  onClick={() => {
                    setSheet(null);
                    onReport(peer);
                  }}
                >
                  Report
                </button>
                <button
                  onClick={() => {
                    setSheet(null);
                    onBlock(peer);
                  }}
                >
                  Block
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}