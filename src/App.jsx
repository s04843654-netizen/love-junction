import { useState, useEffect, useRef } from "react";
import "./index.css";
import { supabase } from "./supabaseClient";

function App() {
  const [page, setPage] = useState("home");
  const [likes, setLikes] = useState([0, 0, 0]);
  const [user, setUser] = useState(null);
  const [msg, setMsg] = useState("");
  const [okMsg, setOkMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [cards, setCards] = useState([]);
  const [matchList, setMatchList] = useState([]);
  const [me, setMe] = useState({ name: "", city: "", bio: "", gender: "", avatar_url: "" });
  const [uploading, setUploading] = useState(false);

  const [chatWith, setChatWith] = useState(null);
  const [chatMsgs, setChatMsgs] = useState([]);
  const [chatText, setChatText] = useState("");
  const endRef = useRef(null);

  const [isAdmin, setIsAdmin] = useState(false);
  const [adminReports, setAdminReports] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);

  const posts = [
    { name: "Aarav", text: "Welcome everyone! Let's make new friends. 💜" },
    { name: "Priya", text: "What are your hobbies? Share with us! 🌸" },
    { name: "Rahul", text: "Wishing everyone a wonderful day! ❤️" }
  ];

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session ? data.session.user : null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session ? session.user : null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }
    supabase.rpc("is_admin").then(({ data, error }) => {
      if (!error && data) setIsAdmin(true);
      else setIsAdmin(false);
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    if (page === "discover") loadDiscover();
    if (page === "matches") loadMatches();
    if (page === "profile") loadProfile();
    if (page === "admin") loadAdmin();
    // eslint-disable-next-line
  }, [page, user]);

  useEffect(() => {
    if (page !== "chat" || !chatWith || !user) return;
    loadChat(chatWith.id);
    const timer = setInterval(() => loadChat(chatWith.id), 3000);
    return () => clearInterval(timer);
    // eslint-disable-next-line
  }, [page, chatWith, user]);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth" });
  }, [chatMsgs]);

  const go = (p) => {
    setMsg("");
    setOkMsg("");
    setPage(p);
  };

  const handleLike = (index) => {
    setLikes((oldLikes) =>
      oldLikes.map((like, i) => (i === index ? like + 1 : like))
    );
  };

  const isAdult = (dateStr) => {
    const birth = new Date(dateStr);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age >= 18;
  };

  // ---------- Auth ----------
  const handleSignup = async () => {
    if (!name.trim()) return setMsg("Please enter your name.");
    if (!dob) return setMsg("Please enter your date of birth.");
    if (!isAdult(dob)) return setMsg("You must be 18 or older to join.");
    if (!email.trim()) return setMsg("Please enter your email.");
    if (password.length < 6) return setMsg("Password must be at least 6 characters.");

    setBusy(true);
    setMsg("");
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim(), dob } }
    });
    setBusy(false);

    if (error) return setMsg(error.message);
    if (data.session) {
      setPassword("");
      go("profile");
    } else {
      setMsg("Account created! Please check your email to confirm, then login.");
    }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password) return setMsg("Please enter email and password.");
    setBusy(true);
    setMsg("");
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });
    setBusy(false);
    if (error) return setMsg(error.message);
    setPassword("");
    go("discover");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCards([]);
    setMatchList([]);
    setChatWith(null);
    setChatMsgs([]);
    setIsAdmin(false);
    go("home");
  };

  // ---------- Profile ----------
  const loadProfile = async () => {
    const { data } = await supabase
      .from("profiles")
      .select("name, city, bio, gender, avatar_url")
      .eq("id", user.id)
      .single();
    if (data) {
      setMe({
        name: data.name || "",
        city: data.city || "",
        bio: data.bio || "",
        gender: data.gender || "",
        avatar_url: data.avatar_url || ""
      });
    }
  };

  const saveProfile = async () => {
    setBusy(true);
    setMsg("");
    setOkMsg("");
    const { error } = await supabase
      .from("profiles")
      .update({ city: me.city.trim(), bio: me.bio.trim(), gender: me.gender })
      .eq("id", user.id);
    setBusy(false);
    if (error) return setMsg(error.message);
    setOkMsg("Profile saved! 💜");
  };

  // फोटो अपलोड
  const uploadAvatar = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return setMsg("Please select an image file (jpg/png).");
    }
    if (file.size > 2 * 1024 * 1024) {
      return setMsg("Photo must be under 2 MB.");
    }

    setUploading(true);
    setMsg("");
    setOkMsg("");

    const path = user.id + "/avatar-" + Date.now() + "." + file.name.split(".").pop();
    const { error: upErr } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true });

    if (upErr) {
      setUploading(false);
      return setMsg("Upload failed: " + upErr.message);
    }

    const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
    const url = pub.publicUrl;

    const { error: dbErr } = await supabase
      .from("profiles")
      .update({ avatar_url: url })
      .eq("id", user.id);

    setUploading(false);
    if (dbErr) return setMsg(dbErr.message);

    setMe((m) => ({ ...m, avatar_url: url }));
    setOkMsg("Photo uploaded! 📸");
  };

  // ---------- Safety ----------
  const reportUser = async (p) => {
    const reason = window.prompt(
      "Why are you reporting " + (p.name || "this person") + "?"
    );
    if (reason === null) return;
    const { error } = await supabase
      .from("reports")
      .insert({ reporter: user.id, reported: p.id, reason: reason.trim() });
    if (error) return setMsg(error.message);
    setOkMsg("Report submitted. Thank you for keeping Love Junction safe. 🛡️");
  };

  const blockUser = async (p) => {
    if (!window.confirm("Block " + (p.name || "this person") + "? You will not be able to chat with them.")) return;
    const { error } = await supabase
      .from("blocks")
      .insert({ blocker: user.id, blocked: p.id });
    if (error && error.code !== "23505") return setMsg(error.message);
    setMatchList((l) => l.filter((x) => x.id !== p.id));
    setCards((c) => c.filter((x) => x.id !== p.id));
    setChatWith(null);
    go("matches");
  };

  const getBlockedIds = async () => {
    const { data } = await supabase
      .from("blocks")
      .select("blocked")
      .eq("blocker", user.id);
    return (data || []).map((r) => r.blocked);
  };

  // ---------- Discover ----------
  const loadDiscover = async () => {
    setBusy(true);
    setMsg("");
    const { data: sent } = await supabase
      .from("likes")
      .select("to_user")
      .eq("from_user", user.id);
    const likedIds = (sent || []).map((r) => r.to_user);
    const blockedIds = await getBlockedIds();

    const { data: all, error } = await supabase
      .from("profiles")
      .select("id, name, age, city, bio, gender, avatar_url")
      .neq("id", user.id);
    setBusy(false);
    if (error) return setMsg(error.message);
    setCards(
      (all || []).filter((p) => !likedIds.includes(p.id) && !blockedIds.includes(p.id))
    );
  };

  const passCard = (p) => {
    setCards((c) => c.filter((x) => x.id !== p.id));
  };

  const likeCard = async (p) => {
    setMsg("");
    setOkMsg("");
    const { error } = await supabase
      .from("likes")
      .insert({ from_user: user.id, to_user: p.id });
    if (error && error.code !== "23505") return setMsg(error.message);

    const { data } = await supabase
      .from("likes")
      .select("id")
      .eq("from_user", p.id)
      .eq("to_user", user.id);
    if (data && data.length > 0) {
      setOkMsg("It's a Match with " + (p.name || "this person") + "! 🎉 Open Matches to chat.");
    }
    setCards((c) => c.filter((x) => x.id !== p.id));
  };

  // ---------- Matches ----------
  const loadMatches = async () => {
    setBusy(true);
    const { data: sent } = await supabase
      .from("likes")
      .select("to_user")
      .eq("from_user", user.id);
    const { data: got } = await supabase
      .from("likes")
      .select("from_user")
      .eq("to_user", user.id);
    const blockedIds = await getBlockedIds();
    const sentIds = (sent || []).map((r) => r.to_user);
    const ids = (got || [])
      .map((r) => r.from_user)
      .filter((id) => sentIds.includes(id) && !blockedIds.includes(id));

    if (ids.length === 0) {
      setBusy(false);
      return setMatchList([]);
    }
    const { data } = await supabase
      .from("profiles")
      .select("id, name, age, city, avatar_url")
      .in("id", ids);
    setBusy(false);
    setMatchList(data || []);
  };

  // ---------- Chat ----------
  const openChat = (p) => {
    setChatWith(p);
    setChatMsgs([]);
    setChatText("");
    go("chat");
  };

  const loadChat = async (otherId) => {
    const { data } = await supabase
      .from("messages")
      .select("id, sender, body, created_at")
      .or(
        "and(sender.eq." + user.id + ",receiver.eq." + otherId + ")," +
        "and(sender.eq." + otherId + ",receiver.eq." + user.id + ")"
      )
      .order("created_at", { ascending: true })
      .limit(200);
    setChatMsgs(data || []);
  };

  const sendMsg = async () => {
    const text = chatText.trim();
    if (!text || !chatWith) return;
    setChatText("");
    setMsg("");
    const { error } = await supabase
      .from("messages")
      .insert({ sender: user.id, receiver: chatWith.id, body: text });
    if (error) return setMsg(error.message);
    loadChat(chatWith.id);
  };

  // ---------- Admin ----------
  const loadAdmin = async () => {
    setBusy(true);
    setMsg("");
    setOkMsg("");

    const { data: adminData, error: adminError } = await supabase.rpc("is_admin");
    if (adminError) {
      setBusy(false);
      setIsAdmin(false);
      return setMsg("Admin check error: " + adminError.message);
    }
    if (!adminData) {
      setBusy(false);
      setIsAdmin(false);
      return;
    }

    setIsAdmin(true);

    const { data: reps } = await supabase
      .from("reports")
      .select("id, reporter, reported, reason, created_at")
      .order("created_at", { ascending: false })
      .limit(100);

    const { data: users } = await supabase
      .from("profiles")
      .select("id, name, age, city, bio, avatar_url")
      .limit(200);

    setAdminReports(reps || []);
    setAdminUsers(users || []);
    setBusy(false);
  };

  const banUser = async (p) => {
    const { error } = await supabase
      .from("profiles")
      .update({ bio: "BANNED" })
      .eq("id", p.id);
    if (error) return setMsg(error.message);
    setOkMsg("User banned.");
    loadAdmin();
  };

  const unbanUser = async (p) => {
    const { error } = await supabase
      .from("profiles")
      .update({ bio: "" })
      .eq("id", p.id);
    if (error) return setMsg(error.message);
    setOkMsg("User unbanned.");
    loadAdmin();
  };

  const message = msg ? (
    <p style={{ color: "#d6336c", fontWeight: 600, margin: "6px 0" }}>{msg}</p>
  ) : null;
  const okMessage = okMsg ? (
    <p style={{ color: "#7c3aed", fontWeight: 700, margin: "6px 0" }}>{okMsg}</p>
  ) : null;

  const needLogin = (
    <main className="hero">
      <h1>💜 Please Login</h1>
      <p>Login or create an account to continue.</p>
      <div className="form">
        <button className="start" onClick={() => go("login")}>Login</button>
        <button className="start" onClick={() => go("signup")}>Sign Up</button>
      </div>
    </main>
  );

  const userName = user && user.user_metadata && user.user_metadata.name;

  // फोटो दिखाने वाला छोटा हेल्पर
  const Avatar = ({ url, size = 80 }) => (
    url ? (
      <img
        src={url}
        alt="avatar"
        style={{
          width: size, height: size,
          borderRadius: "50%",
          objectFit: "cover",
          border: "3px solid #9c27b0",
          marginBottom: 8
        }}
      />
    ) : (
      <div style={{
        width: size, height: size,
        borderRadius: "50%",
        background: "#f3e5f5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.5,
        marginBottom: 8
      }}>💜</div>
    )
  );

  return (
    <div className="app">

      <header className="navbar">
        <h2 onClick={() => go("home")}>💜 Love Junction</h2>

        <div>
          <button onClick={() => go("home")}>Home</button>
          <button onClick={() => go("community")}>Community</button>
          {user && <button onClick={() => go("discover")}>Discover</button>}
          {user && <button onClick={() => go("matches")}>Matches</button>}
          {user && <button onClick={() => go("profile")}>My Profile</button>}
          {user && isAdmin && <button onClick={() => go("admin")}>Admin</button>}
          {!user && <button onClick={() => go("login")}>Login</button>}
          {!user && <button onClick={() => go("signup")}>Sign Up</button>}
          {user && <button onClick={handleLogout}>Logout</button>}
        </div>
      </header>

      {page === "home" && (
        <main className="hero">
          <div className="heart">💗</div>
          <h1>Welcome to Love Junction</h1>
          <p>Meet new people, make friends and connect.</p>

          <button className="start" onClick={() => go(user ? "discover" : "signup")}>
            {user ? "Start Discovering" : "Join Now"}
          </button>

          <p className="age">A safe and friendly community. 18+ only.</p>
        </main>
      )}

      {page === "login" && (
        <main className="hero">
          <h1>Welcome Back ❤️</h1>

          <div className="form">
            <input type="email" placeholder="Email Address"
              value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Password"
              value={password} onChange={(e) => setPassword(e.target.value)} />

            {message}

            <button className="start" onClick={handleLogin} disabled={busy}>
              {busy ? "Please wait..." : "Login"}
            </button>

            <p onClick={() => go("signup")}>
              New here? Create Account
            </p>
          </div>
        </main>
      )}

      {page === "signup" && (
        <main className="hero">
          <h1>Create Your Account 💗</h1>

          <div className="form">
            <input type="text" placeholder="Your Name"
              value={name} onChange={(e) => setName(e.target.value)} />
            <label style={{ textAlign: "left", fontSize: 14 }}>Date of Birth (18+ only)</label>
            <input type="date"
              value={dob} onChange={(e) => setDob(e.target.value)} />
            <input type="email" placeholder="Email Address"
              value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Create Password (min 6 characters)"
              value={password} onChange={(e) => setPassword(e.target.value)} />

            {message}

            <button className="start" onClick={handleSignup} disabled={busy}>
              {busy ? "Please wait..." : "Create Account"}
            </button>

            <p onClick={() => go("login")}>
              Already registered? Login
            </p>
          </div>
        </main>
      )}

      {page === "community" && !user && needLogin}

      {page === "community" && user && (
        <main className="hero">
          <h1>💜 Our Community</h1>
          <p>Hi {userName || "friend"}! Share positivity and make new friends!</p>

          <div className="form">
            {posts.map((post, index) => (
              <div key={index} className="post">
                <h3>{post.name}</h3>
                <p>{post.text}</p>

                <button onClick={() => handleLike(index)}>
                  ❤️ Like {likes[index]}
                </button>

                <button onClick={() =>
                  alert("Post report submitted for review.")
                }>
                  🚩 Report
                </button>
              </div>
            ))}
          </div>
        </main>
      )}

      {page === "profile" && !user && needLogin}

      {page === "profile" && user && (
        <main className="hero">
          <h1>My Profile 💗</h1>

          <div style={{ textAlign: "center" }}>
            <Avatar url={me.avatar_url} size={110} />
          </div>

          <label className="start" style={{ cursor: "pointer", display: "inline-block" }}>
            {uploading ? "Uploading..." : "📷 Upload Photo"}
            <input
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => uploadAvatar(e.target.files[0])}
              disabled={uploading}
            />
          </label>

          {message}
          {okMessage}

          <p>Hi {me.name || userName || "friend"}! Tell others about yourself.</p>

          <div className="form">
            <input type="text" placeholder="Your City"
              value={me.city} onChange={(e) => setMe({ ...me, city: e.target.value })} />
            <select value={me.gender}
              onChange={(e) => setMe({ ...me, gender: e.target.value })}
              style={{ padding: 12, borderRadius: 12 }}>
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <input type="text" placeholder="Short bio (hobbies, interests)"
              value={me.bio} onChange={(e) => setMe({ ...me, bio: e.target.value })} />

            <button className="start" onClick={saveProfile} disabled={busy}>
              {busy ? "Please wait..." : "Save Profile"}
            </button>
          </div>
        </main>
      )}

      {page === "discover" && !user && needLogin}

      {page === "discover" && user && (
        <main className="hero">
          <h1>💞 Discover</h1>
          {message}
          {okMessage}

          <div className="form">
            {busy && <p>Loading...</p>}
            {!busy && cards.length === 0 && (
              <p>No more profiles right now. Come back later! 🌸</p>
            )}
            {cards.length > 0 && (
              <div className="post">
                <div style={{ textAlign: "center" }}>
                  <Avatar url={cards[0].avatar_url} size={120} />
                </div>
                <h3>{cards[0].name || "New member"}{cards[0].age ? ", " + cards[0].age : ""}</h3>
                <p>📍 {cards[0].city || "City not added"}</p>
                <p>{cards[0].bio || "No bio yet."}</p>

                <button onClick={() => passCard(cards[0])}>✖️ Pass</button>
                <button onClick={() => likeCard(cards[0])}>💜 Like</button>
                <button onClick={() => reportUser(cards[0])}>🚩 Report</button>
              </div>
            )}
          </div>
        </main>
      )}

      {page === "matches" && !user && needLogin}

      {page === "matches" && user && (
        <main className="hero">
          <h1>💬 Your Matches</h1>
          {message}
          {okMessage}

          <div className="form">
            {busy && <p>Loading...</p>}
            {!busy && matchList.length === 0 && (
              <p>No matches yet. Like some profiles in Discover! 💜</p>
            )}
            {matchList.map((m) => (
              <div key={m.id} className="post">
                <div style={{ textAlign: "center" }}>
                  <Avatar url={m.avatar_url} size={90} />
                </div>
                <h3>{m.name || "Member"}{m.age ? ", " + m.age : ""}</h3>
                <p>📍 {m.city || "City not added"}</p>

                <button onClick={() => openChat(m)}>💬 Chat</button>
                <button onClick={() => reportUser(m)}>🚩 Report</button>
                <button onClick={() => blockUser(m)}>🚫 Block</button>
              </div>
            ))}
          </div>
        </main>
      )}

      {page === "chat" && !user && needLogin}

      {page === "chat" && user && (
        <main className="hero">
          <h1>💬 {chatWith ? chatWith.name || "Chat" : "Chat"}</h1>
          <button className="start" onClick={() => go("matches")}>⬅️ Back to Matches</button>
          {message}
          {okMessage}

          {!chatWith && (
            <div className="form">
              <button className="start" onClick={() => go("matches")}>Go to Matches</button>
            </div>
          )}

          {chatWith && (
            <div className="form">
              <div style={{ textAlign: "center" }}>
                <Avatar url={chatWith.avatar_url} size={70} />
              </div>

              <div className="post" style={{ maxHeight: 320, overflowY: "auto", textAlign: "left" }}>
                {chatMsgs.length === 0 && <p>Say hi! 👋</p>}
                {chatMsgs.map((m) => (
                  <div key={m.id} style={{
                    display: "flex",
                    justifyContent: m.sender === user.id ? "flex-end" : "flex-start",
                    margin: "6px 0"
                  }}>
                    <span style={{
                      background: m.sender === user.id ? "#9c27b0" : "#f3e5f5",
                      color: m.sender === user.id ? "#fff" : "#333",
                      padding: "8px 12px",
                      borderRadius: 14,
                      maxWidth: "75%"
                    }}>
                      {m.body}
                    </span>
                  </div>
                ))}
                <div ref={endRef} />
              </div>

              <input type="text" placeholder="Type a message..."
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMsg()} />

              <button className="start" onClick={sendMsg}>Send</button>
              <button onClick={() => reportUser(chatWith)}>🚩 Report</button>
              <button onClick={() => blockUser(chatWith)}>🚫 Block</button>
            </div>
          )}
        </main>
      )}

      {page === "admin" && !user && needLogin}

      {page === "admin" && user && (
        <main className="hero">
          <h1>🛡️ Admin Panel</h1>
          {message}
          {okMessage}

          {busy && <p>Loading...</p>}

          {!busy && !isAdmin && (
            <p>Access denied. Only admin can see this page.</p>
          )}

          {!busy && isAdmin && (
            <div className="form">
              <h2>🚩 Reports</h2>
              {adminReports.length === 0 && <p>No reports yet.</p>}
              {adminReports.map((r) => (
                <div key={r.id} className="post">
                  <p><b>Reporter:</b> {r.reporter}</p>
                  <p><b>Reported:</b> {r.reported}</p>
                  <p><b>Reason:</b> {r.reason || "(none)"}</p>
                </div>
              ))}

              <h2>👥 Users</h2>
              {adminUsers.map((u) => (
                <div key={u.id} className="post">
                  <div style={{ textAlign: "center" }}>
                    <Avatar url={u.avatar_url} size={70} />
                  </div>
                  <p><b>{u.name || "No name"}</b>{u.age ? ", " + u.age : ""}</p>
                  <p>📍 {u.city || "City not added"}</p>
                  <p>{u.bio || "No bio"}</p>
                  <button onClick={() => banUser(u)}>🚫 Ban</button>
                  <button onClick={() => unbanUser(u)}>✅ Unban</button>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      <footer>© 2026 Love Junction</footer>

    </div>
  );
}

export default App;