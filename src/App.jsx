import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home, Search, Clapperboard, Heart, User, Bell, Send, Shield, LogOut, Grid3x3, Trash2, UserPlus, Bookmark, MessageCircle, Share2, Eye, MapPin
} from "lucide-react";
import "./index.css";
import { supabase } from "./supabaseClient";

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const match = location.pathname.match(/^\/user\/(.+)$/);
  const urlUserId = match ? match[1] : null;
  const postMatch = location.pathname.match(/^\/post\/(.+)$/);
  const urlPostId = postMatch ? postMatch[1] : null;

  const [user, setUser] = useState(null);
  const [msg, setMsg] = useState("");
  const [okMsg, setOkMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState("login");

  const [cards, setCards] = useState([]);
  const [matchList, setMatchList] = useState([]);
  const [me, setMe] = useState({ name: "", city: "", bio: "", gender: "", avatar_url: "", age: "", dob: "", is_banned: false });
  const [uploading, setUploading] = useState(false);
  const [editProfile, setEditProfile] = useState(false);
  const [profileTab, setProfileTab] = useState("grid");

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [hashtagPosts, setHashtagPosts] = useState([]);
  const [trendingTags, setTrendingTags] = useState([]);

  // ===== CHAT STATES =====
  const [chatWith, setChatWith] = useState(null);
  const [chatMsgs, setChatMsgs] = useState([]);
  const [chatText, setChatText] = useState("");
  const endRef = useRef(null);
  const [chatImage, setChatImage] = useState(null);
  const [chatUploading, setChatUploading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [chatMeta, setChatMeta] = useState({});

  // ===== STORY & REELS STATS =====
  const [storyStats, setStoryStats] = useState({ views: [], likes: [], replies: [] });
  const [reelViews, setReelViews] = useState({});

  const [isAdmin, setIsAdmin] = useState(false);
  const [adminReports, setAdminReports] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminStats, setAdminStats] = useState({ users: 0, posts: 0, reels: 0, reports: 0, banned: 0 });
  const [auditLogs, setAuditLogs] = useState([]);
  const [reportedPosts, setReportedPosts] = useState([]);

  const [feedPosts, setFeedPosts] = useState([]);
  const [postCaption, setPostCaption] = useState("");
  const [postImage, setPostImage] = useState(null);
  const [postLocation, setPostLocation] = useState(""); // ✅ Location State
  const [uploadingPost, setUploadingPost] = useState(false);
  const [following, setFollowing] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [myPosts, setMyPosts] = useState([]);
  const [myReels, setMyReels] = useState([]);
  const [savedReels, setSavedReels] = useState([]);

  const [postLikes, setPostLikes] = useState({});
  const [likedByMe, setLikedByMe] = useState([]);
  const [openComments, setOpenComments] = useState(null);
  const [commentsMap, setCommentsMap] = useState({});
  const [commentText, setCommentText] = useState("");

  const [notifs, setNotifs] = useState([]);
  const [viewProfile, setViewProfile] = useState(null);
  const [viewProfilePosts, setViewProfilePosts] = useState([]);
  const [viewProfileFollowers, setViewProfileFollowers] = useState([]);
  const [viewProfileFollowing, setViewProfileFollowing] = useState([]);
  const [viewPost, setViewPost] = useState(null);

  const [stories, setStories] = useState([]);
  const [viewingStory, setViewingStory] = useState(null);
  const [storyUploading, setStoryUploading] = useState(false);
  const [storyFile, setStoryFile] = useState(null);
  const [storyLikes, setStoryLikes] = useState([]);
  const [storyReplies, setStoryReplies] = useState([]);
  const [storyReplyText, setStoryReplyText] = useState("");

  const [reels, setReels] = useState([]);
  const [reelVideoFile, setReelVideoFile] = useState(null);
  const [reelCaption, setReelCaption] = useState("");
  const [reelUploading, setReelUploading] = useState(false);
  const [reelLikes, setReelLikes] = useState({});
  const [reelLikedByMe, setReelLikedByMe] = useState([]);
  const [reelCommentsOpen, setReelCommentsOpen] = useState(null);
  const [reelCommentsMap, setReelCommentsMap] = useState({});
  const [reelCommentText, setReelCommentText] = useState("");
  const [savedReelIds, setSavedReelIds] = useState([]);

  const [openMenu, setOpenMenu] = useState(null);
  const [fullImage, setFullImage] = useState(null);
  const [fullReel, setFullReel] = useState(null);

  const page = location.pathname.startsWith("/user/") ? "userprofile"
    : location.pathname.startsWith("/post/") ? "postview"
    : (location.pathname.replace("/", "") || "auth");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session ? data.session.user : null;
      setUser(u);
      if (u && location.pathname === "/") navigate("/home");
      if (!u && location.pathname !== "/auth") navigate("/auth");
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session ? session.user : null;
      setUser(u);
      if (u && location.pathname === "/") navigate("/home");
      if (!u) navigate("/auth");
    });
    return () => listener.subscription.unsubscribe();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (!user) { setIsAdmin(false); return; }
    supabase.rpc("is_admin").then(({ data, error }) => {
      if (!error && data) setIsAdmin(true); else setIsAdmin(false);
    });
    loadUnreadCount();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    if (page === "discover") { loadDiscover(); loadTrending(); }
    if (page === "matches") loadMatches();
    if (page === "profile") { loadProfile(); loadMyPosts(); loadMyReels(); loadSavedReels(); loadFollowing(); }
    if (page === "admin") loadAdmin();
    if (page === "home" || page === "likes") { loadFeed(); if (page === "home") loadStories(); }
    if (page === "notifications") loadNotifs();
    if (page === "reels") loadReels();
    if (page === "userprofile" && urlUserId) loadOtherProfile(urlUserId);
    if (page === "postview" && urlPostId) loadPostView(urlPostId);
    // eslint-disable-next-line
  }, [page, user, urlUserId, urlPostId]);

  // ===== CHAT POLLING + TYPING =====
  useEffect(() => {
    if (page !== "chat" || !chatWith || !user) return;
    loadChat(chatWith.id);
    const timer = setInterval(async () => {
      loadChat(chatWith.id);
      const { data } = await supabase.from("typing_status")
        .select("is_typing, updated_at")
        .eq("user_id", chatWith.id).eq("chat_with", user.id).single();
      if (data) {
        const fresh = new Date(data.updated_at).getTime() > Date.now() - 5000;
        setTyping(data.is_typing && fresh);
      } else setTyping(false);
    }, 2500);
    return () => clearInterval(timer);
    // eslint-disable-next-line
  }, [page, chatWith, user]);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth" });
  }, [chatMsgs]);

  const go = (p) => { setMsg(""); setOkMsg(""); setOpenMenu(null); setViewProfile(null); setViewPost(null); setFullImage(null); setFullReel(null); navigate("/" + p); };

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
    setBusy(true); setMsg("");
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(), password, options: { data: { name: name.trim(), dob } }
    });
    setBusy(false);
    if (error) return setMsg(error.message);
    if (data.session) { setPassword(""); go("profile"); }
    else setMsg("Account created! Please check your email to confirm, then login.");
  };

  const handleLogin = async () => {
    if (!email.trim() || !password) return setMsg("Please enter email and password.");
    setBusy(true); setMsg("");
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return setMsg(error.message);

    const { data: prof } = await supabase.from("profiles")
      .select("is_banned").eq("id", data.user.id).single();
    if (prof && prof.is_banned) {
      await supabase.auth.signOut();
      return setMsg("Your account has been suspended. Contact support.");
    }

    setPassword(""); go("home");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCards([]); setMatchList([]); setChatWith(null); setChatMsgs([]); setIsAdmin(false);
    go("auth");
  };

  // ---------- Profile ----------
  const loadProfile = async () => {
    const { data } = await supabase.from("profiles")
      .select("name, age, city, bio, gender, avatar_url, is_banned").eq("id", user.id).single();
    if (data) setMe({
      name: data.name || "", age: data.age || "", city: data.city || "",
      bio: data.bio || "", gender: data.gender || "", avatar_url: data.avatar_url || "", dob: "",
      is_banned: data.is_banned || false
    });
  };

  const saveProfile = async () => {
    setBusy(true); setMsg(""); setOkMsg("");
    const { error } = await supabase.from("profiles")
      .update({ name: me.name.trim(), city: me.city.trim(), bio: me.bio.trim(), gender: me.gender }).eq("id", user.id);
    setBusy(false);
    if (error) return setMsg(error.message);
    setOkMsg("Profile saved! 💜"); setEditProfile(false);
  };

  const uploadAvatar = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setMsg("Please select an image file.");
    if (file.size > 2 * 1024 * 1024) return setMsg("Photo must be under 2 MB.");
    setUploading(true); setMsg(""); setOkMsg("");
    const path = user.id + "/avatar-" + Date.now() + "." + file.name.split(".").pop();
    const { error: upErr } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (upErr) { setUploading(false); return setMsg("Upload failed: " + upErr.message); }
    const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
    const url = pub.publicUrl;
    const { error: dbErr } = await supabase.from("profiles").update({ avatar_url: url }).eq("id", user.id);
    setUploading(false);
    if (dbErr) return setMsg(dbErr.message);
    setMe((m) => ({ ...m, avatar_url: url }));
    setOkMsg("Photo uploaded! 📸");
  };

  // ---------- Hashtags ----------
  const extractHashtags = (text) => {
    const tags = text.match(/#[a-zA-Z0-9_]+/g) || [];
    return [...new Set(tags.map((t) => t.slice(1).toLowerCase()))];
  };

  const savePostHashtags = async (postId, caption) => {
    const tags = extractHashtags(caption);
    for (const tag of tags) {
      let { data: existing } = await supabase.from("hashtags").select("id").eq("tag", tag).single();
      let hashtagId;
      if (existing) hashtagId = existing.id;
      else {
        const { data: created } = await supabase.from("hashtags").insert({ tag }).select("id").single();
        if (created) hashtagId = created.id;
      }
      if (hashtagId) {
        await supabase.from("post_hashtags").insert({ post_id: postId, hashtag_id: hashtagId });
      }
    }
  };

  const loadTrending = async () => {
    const { data } = await supabase.from("post_hashtags").select("hashtag_id");
    if (!data) return;
    const counts = {};
    data.forEach((r) => { counts[r.hashtag_id] = (counts[r.hashtag_id] || 0) + 1; });
    const topIds = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id]) => id);
    if (topIds.length === 0) { setTrendingTags([]); return; }
    const { data: tags } = await supabase.from("hashtags").select("id, tag").in("id", topIds);
    const list = (tags || []).map((t) => ({ ...t, count: counts[t.id] || 0 }));
    setTrendingTags(list);
  };

  const searchByHashtag = async (tagRaw) => {
    const tag = tagRaw.replace("#", "").trim().toLowerCase();
    if (!tag) return;
    const { data: ht } = await supabase.from("hashtags").select("id").eq("tag", tag).single();
    if (!ht) { setHashtagPosts([]); return; }
    const { data: links } = await supabase.from("post_hashtags").select("post_id").eq("hashtag_id", ht.id);
    const ids = (links || []).map((l) => l.post_id);
    if (ids.length === 0) { setHashtagPosts([]); return; }
    const { data: posts } = await supabase.from("posts")
      .select("id, caption, image_url, created_at, user_id").in("id", ids).order("created_at", { ascending: false });
    setHashtagPosts(posts || []);
  };

  // ---------- Feed / Post ----------
  const loadFeed = async () => {
    setBusy(true); setMsg("");
    const { data, error } = await supabase.from("posts")
      .select("id, user_id, caption, image_url, location, created_at") // ✅ location add
      .order("created_at", { ascending: false }).limit(50);
    if (error) { setBusy(false); return setMsg(error.message); }
    const ids = [...new Set((data || []).map((p) => p.user_id))];
    let profilesMap = {};
    if (ids.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, avatar_url").in("id", ids);
      (profs || []).forEach((pr) => { profilesMap[pr.id] = pr; });
    }
    const feed = (data || []).map((p) => ({ ...p, profile: profilesMap[p.user_id] || {} }));
    setFeedPosts(feed);
    if (feed.length > 0) {
      const postIds = feed.map((p) => p.id);
      const { data: likes } = await supabase.from("post_likes").select("post_id, user_id").in("post_id", postIds);
      const counts = {}; const mine = [];
      (likes || []).forEach((l) => {
        counts[l.post_id] = (counts[l.post_id] || 0) + 1;
        if (l.user_id === user.id) mine.push(l.post_id);
      });
      setPostLikes(counts); setLikedByMe(mine);
    }
    setBusy(false);
  };

  const createPost = async () => {
    if (!postCaption.trim() && !postImage) return setMsg("Write something or add a photo.");
    setUploadingPost(true); setMsg(""); setOkMsg("");
    let imageUrl = null;
    if (postImage) {
      const path = user.id + "/post-" + Date.now() + "." + postImage.name.split(".").pop();
      const { error: upErr } = await supabase.storage.from("posts").upload(path, postImage);
      if (upErr) { setUploadingPost(false); return setMsg("Upload failed: " + upErr.message); }
      const { data: pub } = supabase.storage.from("posts").getPublicUrl(path);
      imageUrl = pub.publicUrl;
    }
    const { data: inserted, error } = await supabase.from("posts").insert({
      user_id: user.id, caption: postCaption.trim(), image_url: imageUrl, location: postLocation.trim() // ✅ location save
    }).select("id").single();
    if (error) { setUploadingPost(false); return setMsg(error.message); }
    if (inserted && inserted.id) await savePostHashtags(inserted.id, postCaption);
    setUploadingPost(false);
    setPostCaption(""); setPostImage(null); setPostLocation("");
    setOkMsg("Post shared! 🎉"); loadFeed();
  };

  const deletePost = async (postId) => {
    if (!window.confirm("Delete this post? (Photo will stay in storage)")) return;
    const { error } = await supabase.from("posts").delete().eq("id", postId).eq("user_id", user.id);
    if (error) return setMsg(error.message);
    setOkMsg("Post deleted.");
    loadFeed();
    if (page === "profile") loadMyPosts();
  };

  const toggleLike = async (postId) => {
    const already = likedByMe.includes(postId);
    if (already) await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", user.id);
    else {
      await supabase.from("post_likes").insert({ post_id: postId, user_id: user.id });
      const post = feedPosts.find((p) => p.id === postId);
      if (post && post.user_id !== user.id) {
        await supabase.from("notifications").insert({
          user_id: post.user_id, actor_id: user.id, type: "like", post_id: postId, body: "liked your post"
        });
      }
    }
    loadFeed();
  };

  const openCommentsFor = async (postId) => {
    if (openComments === postId) return setOpenComments(null);
    setOpenComments(postId);
    const { data } = await supabase.from("comments").select("id, user_id, body, created_at")
      .eq("post_id", postId).order("created_at", { ascending: true }).limit(50);
    const ids = [...new Set((data || []).map((c) => c.user_id))];
    let profilesMap = {};
    if (ids.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, avatar_url").in("id", ids);
      (profs || []).forEach((pr) => { profilesMap[pr.id] = pr; });
    }
    const withProfiles = (data || []).map((c) => ({ ...c, profile: profilesMap[c.user_id] || {} }));
    setCommentsMap((m) => ({ ...m, [postId]: withProfiles }));
  };

  const addComment = async (postId) => {
    if (!commentText.trim()) return;
    const body = commentText.trim(); setCommentText("");
    const { error } = await supabase.from("comments").insert({ post_id: postId, user_id: user.id, body });
    if (error) return setMsg(error.message);
    const post = feedPosts.find((p) => p.id === postId);
    if (post && post.user_id !== user.id) {
      await supabase.from("notifications").insert({
        user_id: post.user_id, actor_id: user.id, type: "comment", post_id: postId, body: "commented: " + body
      });
    }
    openCommentsFor(postId);
  };

  const loadMyPosts = async () => {
    const { data } = await supabase.from("posts").select("id, caption, image_url, location, created_at")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(30);
    setMyPosts(data || []);
  };

  const loadMyReels = async () => {
    const { data } = await supabase.from("reels").select("id, video_url, caption, created_at")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(30);
    setMyReels(data || []);
  };

  const loadSavedReels = async () => {
    const { data: links } = await supabase.from("saved_reels").select("reel_id").eq("user_id", user.id);
    const ids = (links || []).map((l) => l.reel_id);
    setSavedReelIds(ids);
    if (ids.length === 0) { setSavedReels([]); return; }
    const { data: rs } = await supabase.from("reels").select("id, video_url, caption, created_at").in("id", ids);
    setSavedReels(rs || []);
  };

  // ---------- Follow / Notifs / Safety / Discover / Matches / Chat / Admin / Other profile ----------
  const loadFollowing = async () => {
    const { data: f1 } = await supabase.from("follows").select("following").eq("follower", user.id);
    const { data: f2 } = await supabase.from("follows").select("follower").eq("following", user.id);
    setFollowing((f1 || []).map((r) => r.following));
    setFollowers((f2 || []).map((r) => r.follower));
  };

  const followUser = async (otherId) => {
    const { error } = await supabase.from("follows").insert({ follower: user.id, following: otherId });
    if (error && error.code !== "23505") return setMsg(error.message);
    await supabase.from("notifications").insert({
      user_id: otherId, actor_id: user.id, type: "follow", body: "started following you"
    });
    loadFollowing();
  };

  const unfollowUser = async (otherId) => {
    const { error } = await supabase.from("follows").delete().eq("follower", user.id).eq("following", otherId);
    if (error) return setMsg(error.message);
    loadFollowing();
  };

  const loadNotifs = async () => {
    setBusy(true);
    const { data } = await supabase.from("notifications").select("id, actor_id, type, post_id, body, is_read, created_at")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(50);
    const ids = [...new Set((data || []).map((n) => n.actor_id))];
    let profilesMap = {};
    if (ids.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, avatar_url").in("id", ids);
      (profs || []).forEach((pr) => { profilesMap[pr.id] = pr; });
    }
    setNotifs((data || []).map((n) => ({ ...n, actor: profilesMap[n.actor_id] || {} })));
    setBusy(false);
  };

  const markAllRead = async () => {
    await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false);
    loadNotifs();
  };

  const reportUser = async (p) => {
    const reason = window.prompt("Why are you reporting " + (p?.name || "this person") + "?");
    if (reason === null) return;
    const { error } = await supabase.from("reports").insert({ reporter: user.id, reported: p.id, reason: reason.trim() });
    if (error) return setMsg(error.message);
    setOkMsg("Report submitted. 🛡️");
  };

  const blockUser = async (p) => {
    if (!window.confirm("Block " + (p?.name || "this person") + "?")) return;
    const { error } = await supabase.from("blocks").insert({ blocker: user.id, blocked: p.id });
    if (error && error.code !== "23505") return setMsg(error.message);
    setMatchList((l) => l.filter((x) => x.id !== p.id));
    setCards((c) => c.filter((x) => x.id !== p.id));
    setChatWith(null); go("matches");
  };

  const getBlockedIds = async () => {
    const { data } = await supabase.from("blocks").select("blocked").eq("blocker", user.id);
    return (data || []).map((r) => r.blocked);
  };

  const loadDiscover = async () => {
    setBusy(true); setMsg("");
    const { data: sent } = await supabase.from("likes").select("to_user").eq("from_user", user.id);
    const likedIds = (sent || []).map((r) => r.to_user);
    const blockedIds = await getBlockedIds();
    const { data: all, error } = await supabase.from("profiles")
      .select("id, name, age, city, bio, gender, avatar_url").neq("id", user.id);
    setBusy(false);
    if (error) return setMsg(error.message);
    setCards((all || []).filter((p) => !likedIds.includes(p.id) && !blockedIds.includes(p.id)));
  };

  const searchProfiles = async (q) => {
    setSearchQuery(q);
    const query = q.trim().toLowerCase();
    if (!query) { setSearchResults([]); setHashtagPosts([]); return; }
    if (query.startsWith("#")) {
      await searchByHashtag(query);
      setSearchResults([]);
      return;
    }
    setHashtagPosts([]);
    const { data } = await supabase.from("profiles")
      .select("id, name, age, city, bio, gender, avatar_url")
      .neq("id", user.id)
      .ilike("name", "%" + query + "%")
      .limit(30);
    setSearchResults(data || []);
  };

  const passCard = (p) => setCards((c) => c.filter((x) => x.id !== p.id));

  const likeCard = async (p) => {
    setMsg(""); setOkMsg("");
    const { error } = await supabase.from("likes").insert({ from_user: user.id, to_user: p.id });
    if (error && error.code !== "23505") return setMsg(error.message);
    const { data } = await supabase.from("likes").select("id").eq("from_user", p.id).eq("to_user", user.id);
    if (data && data.length > 0) setOkMsg("It's a Match with " + (p.name || "this person") + "! 🎉");
    setCards((c) => c.filter((x) => x.id !== p.id));
  };

  const loadMatches = async () => {
    setBusy(true);
    const { data: sent } = await supabase.from("likes").select("to_user").eq("from_user", user.id);
    const { data: got } = await supabase.from("likes").select("from_user").eq("to_user", user.id);
    const blockedIds = await getBlockedIds();
    const sentIds = (sent || []).map((r) => r.to_user);
    const ids = (got || []).map((r) => r.from_user).filter((id) => sentIds.includes(id) && !blockedIds.includes(id));
    if (ids.length === 0) { setBusy(false); setMatchList([]); return; }

    const { data } = await supabase.from("profiles").select("id, name, age, city, avatar_url").in("id", ids);
    const list = data || [];
    setMatchList(list);

    const meta = {};
    for (const u of list) {
      const { data: msgs } = await supabase.from("messages")
        .select("id, sender, body, created_at")
        .or("and(sender.eq." + user.id + ",receiver.eq." + u.id + "),and(sender.eq." + u.id + ",receiver.eq." + user.id + ")")
        .order("created_at", { ascending: false })
        .limit(10);
      const last = msgs && msgs.length > 0 ? msgs[0] : null;

      let unread = 0;
      if (msgs) {
        const unreadMsgs = msgs.filter((m) => m.sender === u.id);
        if (unreadMsgs.length > 0) {
          const { data: reads } = await supabase.from("message_reads")
            .select("message_id").eq("reader_id", user.id)
            .in("message_id", unreadMsgs.map((m) => m.id));
          const readIds = (reads || []).map((r) => r.message_id);
          unread = unreadMsgs.filter((m) => !readIds.includes(m.id)).length;
        }
      }

      meta[u.id] = {
        lastMsg: last ? (last.body || "📷 Photo") : "",
        time: last ? new Date(last.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
        unread,
      };
    }
    setChatMeta(meta);
    setBusy(false);
  };

  const openChat = (p) => { setChatWith(p); setChatMsgs([]); setChatText(""); setChatImage(null); setOpenMenu(null); go("chat"); };

  const loadChat = async (otherId) => {
    const { data } = await supabase.from("messages").select("id, sender, body, image_url, created_at")
      .or("and(sender.eq." + user.id + ",receiver.eq." + otherId + "),and(sender.eq." + otherId + ",receiver.eq." + user.id + ")")
      .order("created_at", { ascending: true }).limit(200);
    const msgs = data || [];
    setChatMsgs(msgs);

    const toMark = msgs.filter((m) => m.sender === otherId).map((m) => m.id);
    for (const id of toMark) {
      await supabase.from("message_reads").insert({ message_id: id, reader_id: user.id });
    }
    loadUnreadCount();
  };

  // ⚠️ गाली/फिल्टर हटा दिया गया है (जैसा आपने कहा)
  const sendMsg = async () => {
    const text = chatText.trim();
    if (!text || !chatWith) return;
    setChatText(""); setMsg("");
    const { error } = await supabase.from("messages").insert({ sender: user.id, receiver: chatWith.id, body: text });
    if (error) return setMsg(error.message);
    loadChat(chatWith.id);
  };

  const sendImage = async () => {
    if (!chatImage || !chatWith) return;
    setChatUploading(true); setMsg("");
    const ext = chatImage.name.split(".").pop();
    const path = user.id + "/chat-" + Date.now() + "." + ext;
    const { error: upErr } = await supabase.storage.from("chat_images").upload(path, chatImage);
    if (upErr) { setChatUploading(false); return setMsg("Upload failed: " + upErr.message); }
    const { data: pub } = supabase.storage.from("chat_images").getPublicUrl(path);
    const { error: dbErr } = await supabase.from("messages").insert({
      sender: user.id, receiver: chatWith.id, body: "", image_url: pub.publicUrl
    });
    setChatUploading(false);
    if (dbErr) return setMsg(dbErr.message);
    setChatImage(null);
    loadChat(chatWith.id);
  };

  const setTypingStatus = async (isTyping) => {
    if (!chatWith) return;
    await supabase.from("typing_status").upsert({
      user_id: user.id, chat_with: chatWith.id, is_typing: isTyping, updated_at: new Date().toISOString()
    });
  };

  const loadUnreadCount = async () => {
    const { data: msgs } = await supabase.from("messages").select("id, sender, created_at").eq("receiver", user.id);
    if (!msgs) return;
    const { data: reads } = await supabase.from("message_reads").select("message_id").eq("reader_id", user.id);
    const readIds = (reads || []).map((r) => r.message_id);
    const unread = msgs.filter((m) => !readIds.includes(m.id));
    setUnreadCount(unread.length);
  };

  // ---------- Admin ----------
  const logAdminAction = async (action, targetType, targetId, details) => {
    await supabase.from("admin_audit_logs").insert({
      admin_id: user.id, action, target_type: targetType, target_id: String(targetId || ""), details
    });
  };

  const loadAdmin = async () => {
    setBusy(true); setMsg(""); setOkMsg("");
    const { data: adminData, error: adminError } = await supabase.rpc("is_admin");
    if (adminError || !adminData) { setBusy(false); setIsAdmin(false); return; }
    setIsAdmin(true);

    const { data: reps } = await supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(100);
    const { data: users } = await supabase.from("profiles").select("*").limit(200);
    const { data: logs } = await supabase.from("admin_audit_logs").select("*").order("created_at", { ascending: false }).limit(50);

    setAdminReports(reps || []);
    setAdminUsers(users || []);
    setAuditLogs(logs || []);

    const reportedIds = [...new Set((reps || []).map((r) => r.post_id).filter(Boolean))];
    if (reportedIds.length > 0) {
      const { data: rposts } = await supabase.from("posts")
        .select("id, caption, image_url, user_id, created_at").in("id", reportedIds);
      setReportedPosts(rposts || []);
    } else setReportedPosts([]);

    const { count: usersCount } = await supabase.from("profiles").select("*", { count: "exact", head: true });
    const { count: postsCount } = await supabase.from("posts").select("*", { count: "exact", head: true });
    const { count: reelsCount } = await supabase.from("reels").select("*", { count: "exact", head: true });
    const { count: reportsCount } = await supabase.from("reports").select("*", { count: "exact", head: true });
    const { count: bannedCount } = await supabase.from("profiles").select("*", { count: "exact", head: true }).eq("is_banned", true);

    setAdminStats({
      users: usersCount || 0, posts: postsCount || 0, reels: reelsCount || 0,
      reports: reportsCount || 0, banned: bannedCount || 0
    });
    setBusy(false);
  };

  const banUser = async (p) => {
    if (!window.confirm("Ban " + (p.name || "this user") + "?")) return;
    const { error } = await supabase.from("profiles").update({ is_banned: true }).eq("id", p.id);
    if (error) return setMsg(error.message);
    await logAdminAction("ban_user", "user", p.id, "Banned " + (p.name || p.id));
    setOkMsg("User banned. 🚫"); loadAdmin();
  };

  const unbanUser = async (p) => {
    const { error } = await supabase.from("profiles").update({ is_banned: false }).eq("id", p.id);
    if (error) return setMsg(error.message);
    await logAdminAction("unban_user", "user", p.id, "Unbanned " + (p.name || p.id));
    setOkMsg("User unbanned. ✅"); loadAdmin();
  };

  const deleteReportedPost = async (postId) => {
    if (!window.confirm("Delete this reported post?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", postId);
    if (error) return setMsg(error.message);
    await logAdminAction("delete_post", "post", postId, "Deleted reported post #" + postId);
    setOkMsg("Post deleted."); loadAdmin();
  };

  const loadOtherProfile = async (uid) => {
    setBusy(true); setMsg("");
    const { data: prof, error } = await supabase.from("profiles")
      .select("id, name, age, city, bio, gender, avatar_url").eq("id", uid).single();
    if (error || !prof) {
      setBusy(false); setViewProfile(null);
      return setMsg("Profile not found or not accessible.");
    }
    setViewProfile(prof);
    const { data: posts } = await supabase.from("posts").select("id, caption, image_url, location, created_at")
      .eq("user_id", uid).order("created_at", { ascending: false }).limit(30);
    setViewProfilePosts(posts || []);
    const { data: f1 } = await supabase.from("follows").select("following").eq("follower", uid);
    const { data: f2 } = await supabase.from("follows").select("follower").eq("following", uid);
    setViewProfileFollowing((f1 || []).map((r) => r.following));
    setViewProfileFollowers((f2 || []).map((r) => r.follower));
    setBusy(false);
  };

  const openUserProfile = (p) => { if (p && p.id) navigate("/user/" + p.id); };

  const loadPostView = async (pid) => {
    setBusy(true); setMsg("");
    const { data: p, error } = await supabase.from("posts")
      .select("id, user_id, caption, image_url, location, created_at").eq("id", pid).single();
    if (error || !p) { setBusy(false); setViewPost(null); return setMsg("Post not found."); }
    const { data: prof } = await supabase.from("profiles")
      .select("id, name, avatar_url").eq("id", p.user_id).single();
    setViewPost({ ...p, profile: prof || {} });
    const { data: likes } = await supabase.from("post_likes").select("user_id").eq("post_id", pid);
    setPostLikes((old) => ({ ...old, [pid]: (likes || []).length }));
    setBusy(false);
  };

  const openPostView = (postId) => navigate("/post/" + postId);

  // ---------- Stories / Reels ----------
  const loadStories = async () => {
    const { data, error } = await supabase.from("stories")
      .select("id, user_id, media_url, media_type, caption, created_at, expires_at")
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false });
    if (error) return;
    const groupMap = {};
    (data || []).forEach((s) => {
      if (!groupMap[s.user_id]) groupMap[s.user_id] = [];
      groupMap[s.user_id].push(s);
    });
    const userIds = Object.keys(groupMap);
    let profilesMap = {};
    if (userIds.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, avatar_url").in("id", userIds);
      (profs || []).forEach((pr) => { profilesMap[pr.id] = pr; });
    }
    const grouped = userIds.map((uid) => ({
      user: profilesMap[uid] || { id: uid, name: "Member" },
      items: groupMap[uid].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    }));
    grouped.sort((a, b) => (a.user.id === user.id ? -1 : b.user.id === user.id ? 1 : 0));
    setStories(grouped);
  };

  const uploadStory = async () => {
    if (!storyFile) return setMsg("Please select a photo or video.");
    setStoryUploading(true); setMsg(""); setOkMsg("");
    const mediaType = storyFile.type.startsWith("video/") ? "video" : "image";
    const ext = storyFile.name.split(".").pop();
    const path = user.id + "/story-" + Date.now() + "." + ext;
    const { error: upErr } = await supabase.storage.from("stories").upload(path, storyFile);
    if (upErr) { setStoryUploading(false); return setMsg("Upload failed: " + upErr.message); }
    const { data: pub } = supabase.storage.from("stories").getPublicUrl(path);
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const { error: dbErr } = await supabase.from("stories").insert({
      user_id: user.id, media_url: pub.publicUrl, media_type: mediaType, caption: "", expires_at: expires
    });
    setStoryUploading(false);
    if (dbErr) return setMsg(dbErr.message);
    setStoryFile(null); setOkMsg("Story shared! ✨"); loadStories();
  };

  const openStoryViewer = async (group, index = 0) => {
    setViewingStory({ user: group.user, items: group.items, index });
    setOpenMenu(null);
    recordStoryView(group.items[index].id);
    loadStoryExtras(group.items[index].id);
  };

  // ✅ Story Stats (Views + Likes + Replies)
  const loadStoryExtras = async (storyId) => {
    const { data: likes } = await supabase.from("story_likes").select("user_id").eq("story_id", storyId);
    const { data: replies } = await supabase.from("story_replies").select("id, user_id, body, created_at").eq("story_id", storyId);
    const { data: views } = await supabase.from("story_views").select("viewer_id").eq("story_id", storyId);
    setStoryLikes((likes || []).map((l) => l.user_id));
    setStoryReplies(replies || []);
    setStoryStats({
      views: [...new Set((views || []).map((v) => v.viewer_id))],
      likes: [...new Set((likes || []).map((l) => l.user_id))],
      replies: replies || []
    });
  };

  const likeStory = async (storyId) => {
    const already = storyLikes.includes(user.id);
    if (already) await supabase.from("story_likes").delete().eq("story_id", storyId).eq("user_id", user.id);
    else await supabase.from("story_likes").insert({ story_id: storyId, user_id: user.id });
    loadStoryExtras(storyId);
  };

  const replyToStory = async (storyId) => {
    if (!storyReplyText.trim()) return;
    const body = storyReplyText.trim();
    setStoryReplyText("");
    await supabase.from("story_replies").insert({ story_id: storyId, user_id: user.id, body });
    loadStoryExtras(storyId);
  };

  const recordStoryView = async (storyId) => {
    await supabase.from("story_views").insert({ story_id: storyId, viewer_id: user.id });
  };

  const nextStory = async () => {
    if (!viewingStory) return;
    const nextIndex = viewingStory.index + 1;
    if (nextIndex < viewingStory.items.length) {
      setViewingStory({ ...viewingStory, index: nextIndex });
      recordStoryView(viewingStory.items[nextIndex].id);
      loadStoryExtras(viewingStory.items[nextIndex].id);
    } else {
      const currentGroupIdx = stories.findIndex((g) => g.user.id === viewingStory.user.id);
      const nextGroup = stories[currentGroupIdx + 1];
      if (nextGroup) {
        setViewingStory({ user: nextGroup.user, items: nextGroup.items, index: 0 });
        recordStoryView(nextGroup.items[0].id);
        loadStoryExtras(nextGroup.items[0].id);
      } else setViewingStory(null);
    }
  };

  const prevStory = () => {
    if (!viewingStory) return;
    if (viewingStory.index > 0) {
      setViewingStory({ ...viewingStory, index: viewingStory.index - 1 });
      loadStoryExtras(viewingStory.items[viewingStory.index - 1].id);
    }
  };

  const deleteStory = async (storyId) => {
    if (!window.confirm("Delete this story? (It will disappear online)")) return;
    const { error } = await supabase.from("stories").delete().eq("id", storyId).eq("user_id", user.id);
    if (error) return setMsg(error.message);
    setViewingStory(null); loadStories();
  };

  // ✅ Reel views
  const loadReels = async () => {
    setBusy(true); setMsg("");
    const { data, error } = await supabase.from("reels")
      .select("id, user_id, video_url, caption, created_at")
      .order("created_at", { ascending: false }).limit(50);
    if (error) { setBusy(false); return setMsg(error.message); }
    const ids = [...new Set((data || []).map((r) => r.user_id))];
    let profilesMap = {};
    if (ids.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, avatar_url").in("id", ids);
      (profs || []).forEach((pr) => { profilesMap[pr.id] = pr; });
    }
    setReels((data || []).map((r) => ({ ...r, profile: profilesMap[r.user_id] || {} })));

    if ((data || []).length > 0) {
      const reelIds = data.map((r) => r.id);
      const { data: likes } = await supabase.from("reel_likes").select("reel_id, user_id").in("reel_id", reelIds);
      const counts = {}; const mine = [];
      (likes || []).forEach((l) => {
        counts[l.reel_id] = (counts[l.reel_id] || 0) + 1;
        if (l.user_id === user.id) mine.push(l.reel_id);
      });
      setReelLikes(counts); setReelLikedByMe(mine);
    }
    setBusy(false);
  };

  const uploadReel = async () => {
    if (!reelVideoFile) return setMsg("Select a video for your reel.");
    setReelUploading(true); setMsg(""); setOkMsg("");
    const ext = reelVideoFile.name.split(".").pop();
    const path = user.id + "/reel-" + Date.now() + "." + ext;
    const { error: upErr } = await supabase.storage.from("reels").upload(path, reelVideoFile);
    if (upErr) { setReelUploading(false); return setMsg("Upload failed: " + upErr.message); }
    const { data: pub } = supabase.storage.from("reels").getPublicUrl(path);
    const { error: dbErr } = await supabase.from("reels").insert({
      user_id: user.id, video_url: pub.publicUrl, caption: reelCaption.trim()
    });
    setReelUploading(false);
    if (dbErr) return setMsg(dbErr.message);
    setReelVideoFile(null); setReelCaption(""); setOkMsg("Reel posted! 🎬"); loadReels();
  };

  const deleteReel = async (reelId) => {
    if (!window.confirm("Delete this reel? (Video will stay in storage)")) return;
    const { error } = await supabase.from("reels").delete().eq("id", reelId).eq("user_id", user.id);
    if (error) return setMsg(error.message);
    setOkMsg("Reel deleted."); loadReels();
    if (page === "profile") loadMyReels();
  };

  const toggleReelLike = async (reelId) => {
    const already = reelLikedByMe.includes(reelId);
    if (already) await supabase.from("reel_likes").delete().eq("reel_id", reelId).eq("user_id", user.id);
    else await supabase.from("reel_likes").insert({ reel_id: reelId, user_id: user.id });
    loadReels();
  };

  const toggleSaveReel = async (reelId) => {
    const already = savedReelIds.includes(reelId);
    if (already) await supabase.from("saved_reels").delete().eq("reel_id", reelId).eq("user_id", user.id);
    else await supabase.from("saved_reels").insert({ reel_id: reelId, user_id: user.id });
    loadSavedReels();
  };

  const shareReel = async (r) => {
    const url = r.video_url;
    if (navigator.share) {
      try { await navigator.share({ title: "Love Junction", text: r.caption || "Check this reel!", url }); }
      catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(url);
      setOkMsg("Reel link copied to clipboard! 📋");
    }
  };

  const openReelComments = async (reelId) => {
    if (reelCommentsOpen === reelId) return setReelCommentsOpen(null);
    setReelCommentsOpen(reelId);
    const { data } = await supabase.from("reel_comments").select("id, user_id, body, created_at")
      .eq("reel_id", reelId).order("created_at", { ascending: true }).limit(50);
    const ids = [...new Set((data || []).map((c) => c.user_id))];
    let profilesMap = {};
    if (ids.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, avatar_url").in("id", ids);
      (profs || []).forEach((pr) => { profilesMap[pr.id] = pr; });
    }
    const withProfiles = (data || []).map((c) => ({ ...c, profile: profilesMap[c.user_id] || {} }));
    setReelCommentsMap((m) => ({ ...m, [reelId]: withProfiles }));
  };

  const addReelComment = async (reelId) => {
    if (!reelCommentText.trim()) return;
    const body = reelCommentText.trim(); setReelCommentText("");
    const { error } = await supabase.from("reel_comments").insert({ reel_id: reelId, user_id: user.id, body });
    if (error) return setMsg(error.message);
    openReelComments(reelId);
  };

  // ---------- Helpers ----------
  const message = msg ? (<p style={{ color: "#d6336c", fontWeight: 600, margin: "6px 0" }}>{msg}</p>) : null;
  const okMessage = okMsg ? (<p style={{ color: "#7c3aed", fontWeight: 700, margin: "6px 0" }}>{okMsg}</p>) : null;

  const Avatar = ({ url, size = 80 }) => (
    url ? (<img src={url} alt="avatar" style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", border: "3px solid #9c27b0", marginBottom: 8 }} />)
    : (<div style={{ width: size, height: size, borderRadius: "50%", background: "#f3e5f5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.5, marginBottom: 8 }}>💜</div>)
  );

  const bottomNavItems = [
    { key: "home", label: "Home", Icon: Home },
    { key: "discover", label: "Search", Icon: Search },
    { key: "reels", label: "Reels", Icon: Clapperboard },
    { key: "likes", label: "Likes", Icon: Heart },
    { key: "profile", label: "Profile", Icon: User },
  ];

  // ================= LOGIN / SIGNUP =================
  if (!user) {
    return (
      <div className="app">
        <main className="hero">
          <div className="heart">💗</div>
          <h1>Love Junction</h1>
          <p>{authMode === "login" ? "Welcome back ❤️" : "Create your account 💗"}</p>
          <div className="form">
            {authMode === "signup" && (
              <>
                <input type="text" placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} />
                <label style={{ textAlign: "left", fontSize: 14 }}>Date of Birth (18+ only)</label>
                <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
              </>
            )}
            <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            {message}
            <button className="start" disabled={busy} onClick={authMode === "login" ? handleLogin : handleSignup}>
              {busy ? "Please wait..." : (authMode === "login" ? "Login" : "Create Account")}
            </button>
            <p onClick={() => { setAuthMode(authMode === "login" ? "signup" : "login"); setMsg(""); }}>
              {authMode === "login" ? "New here? Create Account" : "Already registered? Login"}
            </p>
          </div>
        </main>
        <footer>© 2026 Love Junction</footer>
      </div>
    );
  }

  // ================= LOGGED IN =================
  return (
    <div className="app" style={{ paddingBottom: 70 }}>
      <aside className="ig-sidebar">
        <div className="ig-logo" style={{ paddingLeft: 10, marginBottom: 12 }} onClick={() => go("home")}>
          Love Junction 💗
        </div>
        <button className="ig-side-item" onClick={() => go("home")}><Home size={20} /> Home</button>
        <button className="ig-side-item" onClick={() => go("discover")}><Search size={20} /> Search</button>
        <button className="ig-side-item" onClick={() => go("reels")}><Clapperboard size={20} /> Reels</button>
        <button className="ig-side-item" onClick={() => go("likes")}><Heart size={20} /> Likes</button>
        <button className="ig-side-item" onClick={() => go("profile")}><User size={20} /> Profile</button>
        <button className="ig-side-item" onClick={() => go("matches")}><Send size={20} /> Messages</button>
        <button className="ig-side-item" onClick={() => go("notifications")}><Bell size={20} /> Notifications</button>
        {isAdmin && <button className="ig-side-item" onClick={() => go("admin")}><Shield size={20} /> Admin</button>}
        <button className="ig-side-item" onClick={handleLogout}><LogOut size={20} /> Logout</button>
      </aside>

      <div className="ig-content">
        <div className="ig-topbar">
          <div className="ig-logo" onClick={() => go("home")}>Love Junction 💗</div>
          {page === "home" && (
            <button className="ig-topbar-btn" onClick={() => go("matches")} title="Messages" style={{ position: "relative" }}>
              <Send size={22} />
              {unreadCount > 0 && (
                <span style={{
                  position: "absolute", top: -4, right: -6,
                  background: "#e91e63", color: "#fff",
                  fontSize: 10, padding: "1px 5px", borderRadius: 10, fontWeight: 700
                }}>{unreadCount}</span>
              )}
            </button>
          )}
        </div>

        {/* HOME */}
        {page === "home" && (
          <main className="hero">
            {message}{okMessage}

            <div style={{ position: "relative", maxWidth: 600, margin: "0 auto 12px" }}>
              <div id="stories-scroll" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "12px 8px" }}>
                <div style={{ textAlign: "center", minWidth: 72 }}>
                  <label style={{ cursor: "pointer" }}>
                    <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#f3e5f5",
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, border: "3px solid #9c27b0" }}>＋</div>
                    <input type="file" accept="image/*,video/*" style={{ display: "none" }}
                      onChange={(e) => setStoryFile(e.target.files[0])} />
                  </label>
                  <small>Your Story</small>
                </div>
                {storyFile && (
                  <div style={{ textAlign: "center", minWidth: 100 }}>
                    <div style={{ fontSize: 12 }}>{storyFile.name.slice(0, 12)}...</div>
                    <button onClick={uploadStory} disabled={storyUploading}>
                      {storyUploading ? "Uploading..." : "Post Story"}
                    </button>
                  </div>
                )}
                {stories.map((g) => (
                  <div key={g.user.id} style={{ textAlign: "center", cursor: "pointer", minWidth: 72 }}
                    onClick={() => openStoryViewer(g, 0)}>
                    <div style={{ width: 64, height: 64, borderRadius: "50%", padding: 3,
                      background: "linear-gradient(45deg,#e91e63,#9c27b0)" }}>
                      <Avatar url={g.user.avatar_url} size={58} />
                    </div>
                    <small>{g.user.id === user.id ? "You" : g.user.name?.split(" ")[0] || "User"}</small>
                  </div>
                ))}
              </div>
            </div>

            <div className="form">
              <h3>Create New Post</h3>
              <input type="text" placeholder="What's on your mind? Use #hashtags"
                value={postCaption} onChange={(e) => setPostCaption(e.target.value)} />
              {/* ✅ Location Input */}
              <input type="text" placeholder="📍 Add location (optional)"
                value={postLocation} onChange={(e) => setPostLocation(e.target.value)} />
              <label className="start" style={{ cursor: "pointer", display: "inline-block" }}>
                {uploadingPost ? "Posting..." : (postImage ? "📷 " + postImage.name : "📷 Add Photo (optional)")}
                <input type="file" accept="image/*" style={{ display: "none" }}
                  onChange={(e) => setPostImage(e.target.files[0])} disabled={uploadingPost} />
              </label>
              <button className="start" onClick={createPost} disabled={uploadingPost}>
                {uploadingPost ? "Please wait..." : "Share Post"}
              </button>
            </div>

            {busy && <p>Loading feed...</p>}
            {!busy && feedPosts.length === 0 && <p>No posts yet. Be the first to share! 💜</p>}

            {feedPosts.map((p) => {
              const liked = likedByMe.includes(p.id);
              const count = postLikes[p.id] || 0;
              const mine = p.user_id === user.id;
              return (
                <div key={p.id} className="post" style={{ maxWidth: 420, margin: "12px auto", position: "relative" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <div style={{ cursor: "pointer" }} onClick={() => openUserProfile(p.profile)}>
                      <Avatar url={p.profile?.avatar_url} size={42} />
                    </div>
                    <div style={{ textAlign: "left" }}>
                      <b style={{ cursor: "pointer", display: "block" }} onClick={() => openUserProfile(p.profile)}>
                        {p.profile?.name || "Member"}
                      </b>
                      {/* ✅ Location Display */}
                      {p.location && (
                        <small style={{ color: "#888", display: "flex", alignItems: "center", gap: 3 }}>
                          <MapPin size={12} /> {p.location}
                        </small>
                      )}
                    </div>
                    <button
                      onClick={() => setOpenMenu(openMenu === p.id ? null : p.id)}
                      style={{ marginLeft: "auto", background: "transparent", border: "none", cursor: "pointer", fontSize: 22 }}
                    >⋯</button>
                    {openMenu === p.id && (
                      <div style={{ position: "absolute", right: 10, top: 40, background: "#fff",
                        borderRadius: 10, boxShadow: "0 2px 10px rgba(0,0,0,0.15)", padding: 6, zIndex: 50 }}>
                        {mine ? (
                          <button onClick={() => { deletePost(p.id); setOpenMenu(null); }}
                            style={{ background: "transparent", border: "none", padding: "8px 14px", cursor: "pointer", color: "#d6336c", fontWeight: 600 }}>
                            🗑️ Delete Post
                          </button>
                        ) : (
                          <>
                            <button onClick={() => { reportUser(p.profile); setOpenMenu(null); }}
                              style={{ background: "transparent", border: "none", padding: "8px 14px", cursor: "pointer" }}>🚩 Report</button>
                            <button onClick={() => { blockUser(p.profile); setOpenMenu(null); }}
                              style={{ background: "transparent", border: "none", padding: "8px 14px", cursor: "pointer" }}>🚫 Block</button>
                          </>
                        )}
                        <button onClick={() => setOpenMenu(null)}
                          style={{ background: "transparent", border: "none", padding: "8px 14px", cursor: "pointer", color: "#888" }}>✖ Close</button>
                      </div>
                    )}
                  </div>
                  {p.caption && <p style={{ textAlign: "left" }}>{p.caption}</p>}
                  {p.image_url && (
                    <img src={p.image_url} alt="post" onClick={() => setFullImage(p.image_url)}
                      style={{ width: "100%", borderRadius: 12, marginTop: 8, cursor: "pointer" }} />
                  )}
                  <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                    <button onClick={() => toggleLike(p.id)}>{liked ? "❤️ Liked" : "🤍 Like"} {count > 0 ? count : ""}</button>
                    <button onClick={() => openCommentsFor(p.id)}>💬 Comment</button>
                  </div>
                  {openComments === p.id && (
                    <div style={{ marginTop: 8, textAlign: "left" }}>
                      {(commentsMap[p.id] || []).map((c) => (
                        <div key={c.id} style={{ padding: "4px 0" }}>
                          <b>{c.profile?.name || "User"}:</b> {c.body}
                        </div>
                      ))}
                      <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                        <input type="text" placeholder="Write a comment..."
                          value={commentText} onChange={(e) => setCommentText(e.target.value)} />
                        <button className="start" onClick={() => addComment(p.id)}>Send</button>
                      </div>
                    </div>
                  )}
                  <small style={{ color: "#888" }}>{new Date(p.created_at).toLocaleString()}</small>
                </div>
              );
            })}
          </main>
        )}

        {/* LIKES */}
        {page === "likes" && (
          <main className="hero">
            <h1>❤️ Likes</h1>
            {message}{okMessage}
            <p style={{ color: "#666" }}>Liked posts and likes you received will appear here.</p>
          </main>
        )}

        {/* REELS */}
        {page === "reels" && (
          <main className="hero">
            <h1>🎬 Reels</h1>
            {message}{okMessage}
            <div className="form">
              <label className="start" style={{ cursor: "pointer", display: "inline-block" }}>
                {reelUploading ? "Uploading..." : (reelVideoFile ? "🎬 " + reelVideoFile.name : "🎬 Choose Video")}
                <input type="file" accept="video/*" style={{ display: "none" }}
                  onChange={(e) => setReelVideoFile(e.target.files[0])} disabled={reelUploading} />
              </label>
              <input type="text" placeholder="Caption..." value={reelCaption}
                onChange={(e) => setReelCaption(e.target.value)} />
              <button className="start" onClick={uploadReel} disabled={reelUploading}>
                {reelUploading ? "Please wait..." : "Post Reel"}
              </button>
            </div>

            {busy && <p>Loading reels...</p>}
            {!busy && reels.length === 0 && <p>No reels yet. Be the first to post one! 🎬</p>}

            {reels.map((r) => {
              const liked = reelLikedByMe.includes(r.id);
              const count = reelLikes[r.id] || 0;
              const mine = r.user_id === user.id;
              const saved = savedReelIds.includes(r.id);
              return (
                <div key={r.id} className="post" style={{ maxWidth: 420, margin: "12px auto", position: "relative" }}>
                  <div style={{ position: "relative" }}>
                    <video src={r.video_url} controls autoPlay muted loop playsInline
                      onClick={() => setFullReel(r)}
                      style={{ width: "100%", borderRadius: 12, maxHeight: 520, background: "#000", cursor: "pointer" }} />

                    <div style={{
                      position: "absolute", right: 8, bottom: 10,
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 12, color: "#fff",
                      textShadow: "0 1px 4px rgba(0,0,0,0.6)"
                    }}>
                      <button onClick={() => toggleReelLike(r.id)}
                        style={{ background: "transparent", border: "none", color: liked ? "#ff4081" : "#fff", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <Heart size={26} fill={liked ? "#ff4081" : "none"} />
                        <span style={{ fontSize: 11 }}>{count}</span>
                      </button>
                      <button onClick={() => openReelComments(r.id)}
                        style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <MessageCircle size={26} />
                        <span style={{ fontSize: 11 }}>{(reelCommentsMap[r.id] || []).length}</span>
                      </button>
                      <button onClick={() => shareReel(r)}
                        style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}>
                        <Share2 size={26} />
                      </button>
                      <button onClick={() => toggleSaveReel(r.id)}
                        style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}>
                        <Bookmark size={26} fill={saved ? "#fff" : "none"} />
                      </button>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
                    <div style={{ cursor: "pointer" }} onClick={() => openUserProfile(r.profile)}>
                      <Avatar url={r.profile?.avatar_url} size={42} />
                    </div>
                    <b style={{ cursor: "pointer" }} onClick={() => openUserProfile(r.profile)}>
                      {r.profile?.name || "Member"}
                    </b>
                    {r.user_id !== user.id && (
                      !following.includes(r.user_id) ? (
                        <button className="ig-edit-btn" style={{ padding: "4px 10px", fontSize: 12 }}
                          onClick={() => followUser(r.user_id)}>+ Follow</button>
                      ) : (
                        <button className="ig-edit-btn" style={{ padding: "4px 10px", fontSize: 12 }}
                          onClick={() => unfollowUser(r.user_id)}>Following</button>
                      )
                    )}
                    <button
                      onClick={() => setOpenMenu(openMenu === "reel-" + r.id ? null : "reel-" + r.id)}
                      style={{ marginLeft: "auto", background: "transparent", border: "none", cursor: "pointer", fontSize: 22 }}
                    >⋯</button>
                    {openMenu === "reel-" + r.id && (
                      <div style={{ position: "absolute", right: 10, top: 40, background: "#fff",
                        borderRadius: 10, boxShadow: "0 2px 10px rgba(0,0,0,0.15)", padding: 6, zIndex: 50 }}>
                        {mine && (
                          <button onClick={() => { deleteReel(r.id); setOpenMenu(null); }}
                            style={{ background: "transparent", border: "none", padding: "8px 14px", cursor: "pointer", color: "#d6336c", fontWeight: 600 }}>
                            🗑️ Delete Reel
                          </button>
                        )}
                        {!mine && (
                          <button onClick={() => { reportUser(r.profile); setOpenMenu(null); }}
                            style={{ background: "transparent", border: "none", padding: "8px 14px", cursor: "pointer" }}>🚩 Report</button>
                        )}
                        <button onClick={() => setOpenMenu(null)}
                          style={{ background: "transparent", border: "none", padding: "8px 14px", cursor: "pointer", color: "#888" }}>✖ Close</button>
                      </div>
                    )}
                  </div>
                  {r.caption && <p style={{ textAlign: "left" }}>{r.caption}</p>}

                  {reelCommentsOpen === r.id && (
                    <div style={{ marginTop: 8, textAlign: "left" }}>
                      {(reelCommentsMap[r.id] || []).map((c) => (
                        <div key={c.id} style={{ padding: "4px 0" }}>
                          <b>{c.profile?.name || "User"}:</b> {c.body}
                        </div>
                      ))}
                      <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                        <input type="text" placeholder="Write a comment..."
                          value={reelCommentText} onChange={(e) => setReelCommentText(e.target.value)} />
                        <button className="start" onClick={() => addReelComment(r.id)}>Send</button>
                      </div>
                    </div>
                  )}
                  <small style={{ color: "#888" }}>{new Date(r.created_at).toLocaleString()}</small>
                </div>
              );
            })}
          </main>
        )}

        {/* FULL SCREEN IMAGE VIEWER */}
        {fullImage && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
            background: "rgba(0,0,0,0.95)", zIndex: 2000,
            display: "flex", alignItems: "center", justifyContent: "center" }}>
            <button onClick={() => setFullImage(null)}
              style={{ position: "absolute", top: 16, right: 20, background: "transparent", border: "none", color: "#fff", fontSize: 28, cursor: "pointer" }}>✖</button>
            <img src={fullImage} alt="full" style={{ maxWidth: "95vw", maxHeight: "95vh", objectFit: "contain" }} />
          </div>
        )}

        {/* FULL SCREEN REEL VIEWER */}
        {fullReel && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
            background: "#000", zIndex: 2000,
            display: "flex", alignItems: "center", justifyContent: "center" }}>
            <button onClick={() => setFullReel(null)}
              style={{ position: "absolute", top: 16, right: 20, background: "transparent", border: "none", color: "#fff", fontSize: 28, cursor: "pointer", zIndex: 2010 }}>✖</button>
            <video src={fullReel.video_url} controls autoPlay loop playsInline
              style={{ maxWidth: "100vw", maxHeight: "100vh", width: "100%", height: "100%", objectFit: "contain", background: "#000" }} />
          </div>
        )}

        {/* STORY VIEWER with Stats */}
        {viewingStory && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
            background: "rgba(0,0,0,0.92)", zIndex: 1000,
            display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            <div style={{ display: "flex", gap: 4, width: "90%", maxWidth: 420, marginBottom: 10 }}>
              {viewingStory.items.map((_, i) => (
                <div key={i} style={{ flex: 1, height: 4, borderRadius: 2,
                  background: i <= viewingStory.index ? "#fff" : "rgba(255,255,255,0.3)" }} />
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#fff", width: "90%", maxWidth: 420, marginBottom: 8 }}>
              <Avatar url={viewingStory.user.avatar_url} size={38} />
              <b>{viewingStory.user.name || "Member"}</b>
              {viewingStory.user.id === user.id && (
                <span style={{ fontSize: 12, color: "#ddd", marginLeft: 6 }}>
                  👁️ {storyStats.views.length} | ❤️ {storyStats.likes.length}
                </span>
              )}
              <span style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
                {viewingStory.user.id === user.id && (
                  <>
                    <button onClick={() => setOpenMenu(openMenu === "story" ? null : "story")}
                      style={{ background: "transparent", border: "none", color: "#fff", fontSize: 22, cursor: "pointer" }}>⋯</button>
                    {openMenu === "story" && (
                      <div style={{ position: "absolute", top: 60, right: 20, background: "#fff",
                        borderRadius: 10, boxShadow: "0 2px 10px rgba(0,0,0,0.15)", padding: 6, zIndex: 60 }}>
                        <button onClick={() => { deleteStory(viewingStory.items[viewingStory.index].id); setOpenMenu(null); }}
                          style={{ background: "transparent", border: "none", padding: "8px 14px", cursor: "pointer", color: "#d6336c", fontWeight: 600 }}>
                          🗑️ Delete Story
                        </button>
                        <button onClick={() => setOpenMenu(null)}
                          style={{ background: "transparent", border: "none", padding: "8px 14px", cursor: "pointer", color: "#888" }}>✖ Close</button>
                      </div>
                    )}
                  </>
                )}
                <button onClick={() => setViewingStory(null)}
                  style={{ background: "transparent", border: "none", color: "#fff", fontSize: 20, cursor: "pointer" }}>✖</button>
              </span>
            </div>
            <div style={{ width: "90%", maxWidth: 420, flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {viewingStory.items[viewingStory.index].media_type === "video" ? (
                <video src={viewingStory.items[viewingStory.index].media_url} controls autoPlay
                  style={{ maxWidth: "100%", maxHeight: "65vh", borderRadius: 12 }} />
              ) : (
                <img src={viewingStory.items[viewingStory.index].media_url} alt="story"
                  style={{ maxWidth: "100%", maxHeight: "65vh", borderRadius: 12 }} />
              )}
            </div>

            <div style={{ width: "90%", maxWidth: 420, marginTop: 10 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <button onClick={() => likeStory(viewingStory.items[viewingStory.index].id)}
                  style={{ background: "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                  <Heart size={24} fill={storyLikes.includes(user.id) ? "#ff4081" : "none"} color={storyLikes.includes(user.id) ? "#ff4081" : "#fff"} />
                  <span style={{ color: "#fff", fontSize: 13 }}>{storyLikes.length}</span>
                </button>
                <div style={{ flex: 1, display: "flex", gap: 6 }}>
                  <input type="text" placeholder="Reply to story..."
                    value={storyReplyText} onChange={(e) => setStoryReplyText(e.target.value)}
                    style={{ flex: 1, padding: "8px 14px", borderRadius: 20, border: "none", fontSize: 14 }} />
                  <button onClick={() => replyToStory(viewingStory.items[viewingStory.index].id)}
                    style={{ background: "#9c27b0", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 20, cursor: "pointer" }}>
                    Send
                  </button>
                </div>
              </div>
              {storyReplies.length > 0 && (
                <div style={{ marginTop: 8, maxHeight: 70, overflowY: "auto", color: "#fff", fontSize: 13 }}>
                  {storyReplies.map((r) => (
                    <div key={r.id} style={{ padding: "2px 0" }}><b>Reply:</b> {r.body}</div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: 20, marginTop: 10 }}>
              <button onClick={prevStory} disabled={viewingStory.index === 0}>⬅️ Prev</button>
              <button onClick={nextStory}>Next ➡️</button>
            </div>
          </div>
        )}

        {/* DISCOVER / SEARCH */}
        {page === "discover" && (
          <main className="hero">
            <h1>💞 Search & Explore</h1>
            {message}{okMessage}

            <div className="form" style={{ marginBottom: 10 }}>
              <input
                type="text"
                placeholder="Search name or #hashtag..."
                value={searchQuery}
                onChange={(e) => searchProfiles(e.target.value)}
              />
            </div>

            {trendingTags.length > 0 && (
              <div style={{ maxWidth: 500, margin: "0 auto 12px", textAlign: "left" }}>
                <h4>🔥 Trending</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {trendingTags.map((t) => (
                    <button key={t.id} onClick={() => searchProfiles("#" + t.tag)}
                      style={{ padding: "6px 12px", borderRadius: 20, background: "#f3e5f5", border: "none", cursor: "pointer" }}>
                      #{t.tag} ({t.count})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {hashtagPosts.length > 0 && (
              <div className="form">
                <h3>Posts for {searchQuery}</h3>
                {hashtagPosts.map((p) => (
                  <div key={p.id} className="post" style={{ cursor: "pointer" }} onClick={() => openPostView(p.id)}>
                    {p.caption && <p>{p.caption}</p>}
                    {p.image_url && <img src={p.image_url} alt="post" style={{ width: "100%", borderRadius: 12 }} />}
                  </div>
                ))}
              </div>
            )}

            <div className="form">
              {searchQuery.trim() === "" && (
                <p style={{ color: "#666" }}>Type a name or #hashtag above to explore.</p>
              )}
              {searchQuery.trim() !== "" && !searchQuery.startsWith("#") && searchResults.length === 0 && (
                <p>No profiles found. 🌸</p>
              )}
              {searchResults.map((c) => (
                <div key={c.id} className="post" style={{ cursor: "pointer" }} onClick={() => openUserProfile(c)}>
                  <div style={{ textAlign: "center" }}><Avatar url={c.avatar_url} size={120} /></div>
                  <h3>{c.name || "New member"}{c.age ? ", " + c.age : ""}</h3>
                  <p>📍 {c.city || "City not added"}</p>
                  <p>{c.bio || "No bio yet."}</p>
                </div>
              ))}
            </div>
          </main>
        )}

        {/* MESSAGES / MATCHES */}
        {page === "matches" && (
          <main className="hero">
            <h1>💬 Messages</h1>
            {message}{okMessage}
            <div className="form">
              {busy && <p>Loading...</p>}
              {!busy && matchList.length === 0 && <p>No matches yet. Like some profiles in Discover! 💜</p>}
              {matchList.map((m) => {
                const meta = chatMeta[m.id] || {};
                return (
                  <div key={m.id} className="post"
                    style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}
                    onClick={() => openChat(m)}>
                    <Avatar url={m.avatar_url} size={54} />
                    <div style={{ flex: 1, textAlign: "left", minWidth: 0 }}>
                      <b>{m.name || "Member"}{m.age ? ", " + m.age : ""}</b>
                      <div style={{ fontSize: 12, color: "#888", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {meta.lastMsg || ("📍 " + (m.city || "Say Hi 👋"))}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      {meta.time && <div style={{ fontSize: 10, color: "#aaa" }}>{meta.time}</div>}
                      <span style={{ color: "#9c27b0", fontWeight: 700 }}>Chat ›</span>
                      {meta.unread > 0 && (
                        <div style={{
                          background: "#e91e63", color: "#fff", fontSize: 10,
                          borderRadius: 10, padding: "1px 6px", fontWeight: 700, marginTop: 4
                        }}>{meta.unread}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </main>
        )}

        {/* ===== CHAT (FULL SCREEN + FIXED BUBBLE) ===== */}
        {page === "chat" && (
          <main className="hero" style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
            background: "#fff", zIndex: 999,
            display: "flex", flexDirection: "column", padding: 0, maxWidth: "100%"
          }}>
            {chatWith && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderBottom: "1px solid #eee", background: "#fff" }}>
                <button onClick={() => go("matches")} style={{ background: "transparent", border: "none", fontSize: 22, cursor: "pointer" }}>⬅️</button>
                <Avatar url={chatWith.avatar_url} size={40} />
                <b style={{ fontSize: 16 }}>{chatWith.name || "Chat"}</b>
                {typing && <span style={{ fontSize: 12, color: "#9c27b0", marginLeft: 6 }}>typing...</span>}
                <button
                  onClick={() => setOpenMenu(openMenu === "chat" ? null : "chat")}
                  style={{ marginLeft: "auto", background: "transparent", border: "none", fontSize: 24, cursor: "pointer" }}
                >⋯</button>
                {openMenu === "chat" && (
                  <div style={{ position: "absolute", right: 16, top: 60, background: "#fff",
                    borderRadius: 10, boxShadow: "0 2px 10px rgba(0,0,0,0.15)", padding: 6, zIndex: 1000 }}>
                    <button onClick={() => { reportUser(chatWith); setOpenMenu(null); }}
                      style={{ background: "transparent", border: "none", padding: "8px 14px", cursor: "pointer", display: "block" }}>🚩 Report</button>
                    <button onClick={() => { blockUser(chatWith); setOpenMenu(null); }}
                      style={{ background: "transparent", border: "none", padding: "8px 14px", cursor: "pointer", display: "block" }}>🚫 Block</button>
                  </div>
                )}
              </div>
            )}

            {message && <div style={{ padding: "0 16px" }}>{message}</div>}

            {chatWith && (
              <>
                <div style={{ flex: 1, overflowY: "auto", padding: "16px", background: "#fafafa" }}>
                  {chatMsgs.length === 0 && <p style={{ textAlign: "center", color: "#888" }}>Say hi! 👋</p>}
                  {chatMsgs.map((m) => (
                    <div key={m.id} style={{ display: "flex", justifyContent: m.sender === user.id ? "flex-end" : "flex-start", margin: "8px 0" }}>
                      {m.image_url ? (
                        <div style={{ textAlign: m.sender === user.id ? "right" : "left", maxWidth: "75%" }}>
                          <img src={m.image_url} alt="chat" style={{ width: "100%", borderRadius: 12 }} />
                          <div style={{ fontSize: 10, color: "#aaa", marginTop: 2 }}>
                            {new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </div>
                      ) : (
                        <div style={{
                          textAlign: m.sender === user.id ? "right" : "left",
                          maxWidth: "78%"
                        }}>
                          <span style={{
                            display: "inline-block",
                            background: m.sender === user.id ? "#9c27b0" : "#eee",
                            color: m.sender === user.id ? "#fff" : "#333",
                            padding: "10px 14px", borderRadius: 18,
                            fontSize: 15, lineHeight: 1.4,
                            wordBreak: "normal",
                            whiteSpace: "pre-wrap",
                            textAlign: "left"
                          }}>
                            {m.body}
                          </span>
                          <div style={{ fontSize: 10, color: "#aaa", marginTop: 2 }}>
                            {new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={endRef} />
                </div>

                <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "10px 12px", borderTop: "1px solid #eee", background: "#fff" }}>
                  <label style={{ cursor: "pointer" }}>
                    <span style={{ fontSize: 24 }}>📷</span>
                    <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => setChatImage(e.target.files[0])} />
                  </label>
                  {chatImage && (
                    <span style={{ fontSize: 12 }}>
                      <button onClick={sendImage} disabled={chatUploading}>
                        {chatUploading ? "..." : "Send 📤"}
                      </button>
                    </span>
                  )}
                  <input type="text" placeholder="Type a message..." value={chatText}
                    style={{ flex: 1, padding: "12px 14px", borderRadius: 22, border: "1px solid #ddd", fontSize: 15, outline: "none" }}
                    onChange={(e) => {
                      setChatText(e.target.value);
                      setTypingStatus(e.target.value.trim() !== "");
                    }}
                    onKeyDown={(e) => { if (e.key === "Enter") { sendMsg(); setTypingStatus(false); } }} />
                  <button className="start" style={{ padding: "10px 18px", borderRadius: 22 }}
                    onClick={() => { sendMsg(); setTypingStatus(false); }}>Send</button>
                </div>
              </>
            )}
          </main>
        )}

        {/* PROFILE */}
        {page === "profile" && (
          <main className="hero" style={{ position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "flex-end", maxWidth: 500, margin: "0 auto", position: "relative" }}>
              <button
                onClick={() => setOpenMenu(openMenu === "profile" ? null : "profile")}
                style={{
                  background: "transparent", border: "none", fontSize: 30,
                  cursor: "pointer", color: "#333", padding: "4px 10px", fontWeight: 700
                }}
              >⋯</button>
              {openMenu === "profile" && (
                <div style={{
                  position: "absolute", right: 0, top: 40, background: "#fff",
                  borderRadius: 12, boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
                  padding: 6, zIndex: 100, minWidth: 180
                }}>
                  <button onClick={() => { setOpenMenu(null); go("settings"); }}
                    style={{ background: "transparent", border: "none", padding: "10px 16px", cursor: "pointer", display: "block", width: "100%", textAlign: "left", fontSize: 15 }}>
                    ⚙️ Settings
                  </button>
                  <button onClick={() => { setOpenMenu(null); go("privacy"); }}
                    style={{ background: "transparent", border: "none", padding: "10px 16px", cursor: "pointer", display: "block", width: "100%", textAlign: "left", fontSize: 15 }}>
                    🔒 Privacy Policy
                  </button>
                  <button onClick={() => { setOpenMenu(null); go("terms"); }}
                    style={{ background: "transparent", border: "none", padding: "10px 16px", cursor: "pointer", display: "block", width: "100%", textAlign: "left", fontSize: 15 }}>
                    📜 Terms of Use
                  </button>
                  <button onClick={() => { setOpenMenu(null); handleLogout(); }}
                    style={{ background: "transparent", border: "none", padding: "10px 16px", cursor: "pointer", display: "block", width: "100%", textAlign: "left", color: "#d6336c", fontSize: 15 }}>
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 18, maxWidth: 500, margin: "0 auto" }}>
              <div style={{ position: "relative" }}>
                <div className="ig-profile-ring">
                  {me.avatar_url ? <img src={me.avatar_url} alt="avatar" /> : <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#f3e5f5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>💜</div>}
                </div>
                <label style={{ position: "absolute", bottom: 4, right: 4, cursor: "pointer" }}>
                  <div style={{ width: 26, height: 26, borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #e91e63", color: "#e91e63", fontWeight: 700 }}>+</div>
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => uploadAvatar(e.target.files[0])} disabled={uploading} />
                </label>
              </div>

              <div style={{ flex: 1 }}>
                <h2 style={{ margin: 0, fontSize: 20 }}>
                  @{me.name || (user.user_metadata && user.user_metadata.name) || "user"}
                  <span className="ig-verified">✔</span>
                </h2>
                <p style={{ margin: "2px 0", fontSize: 13, color: "#555" }}>Connect • Chat • Match 💗</p>
                <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
                  <div style={{ textAlign: "center" }}><b>{myPosts.length}</b><br /><small>Posts</small></div>
                  <div style={{ textAlign: "center" }}><b>{followers.length}</b><br /><small>Followers</small></div>
                  <div style={{ textAlign: "center" }}><b>{following.length}</b><br /><small>Following</small></div>
                </div>
              </div>
            </div>

            <p style={{ textAlign: "left", maxWidth: 500, margin: "10px auto" }}>
              👑 {me.bio || "Dream Big • Love More • Be Happy ❤️"}
            </p>

            <div style={{ maxWidth: 500, margin: "0 auto", display: "flex", gap: 8 }}>
              <button className="ig-edit-btn" style={{ flex: 1 }} onClick={() => setEditProfile(!editProfile)}>✏️ Edit Profile</button>
              <button className="ig-edit-btn" onClick={() => go("discover")} title="Find people"><UserPlus size={18} /></button>
            </div>

            {editProfile && (
              <div className="form" style={{ maxWidth: 500, margin: "10px auto" }}>
                {message}{okMessage}
                <input type="text" placeholder="Your Name" value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} />
                <input type="text" placeholder="Your City" value={me.city} onChange={(e) => setMe({ ...me, city: e.target.value })} />
                <select value={me.gender} onChange={(e) => setMe({ ...me, gender: e.target.value })} style={{ padding: 12, borderRadius: 12 }}>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                <input type="text" placeholder="Short bio" value={me.bio} onChange={(e) => setMe({ ...me, bio: e.target.value })} />
                <button className="start" onClick={saveProfile} disabled={busy}>{busy ? "Saving..." : "Save Profile"}</button>
              </div>
            )}

            <div className="ig-tabs">
              <button className={profileTab === "grid" ? "active" : ""} onClick={() => setProfileTab("grid")}><Grid3x3 size={22} /></button>
              <button className={profileTab === "reels" ? "active" : ""} onClick={() => setProfileTab("reels")}><Clapperboard size={22} /></button>
              <button className={profileTab === "saved" ? "active" : ""} onClick={() => setProfileTab("saved")}><Bookmark size={22} /></button>
            </div>

            {profileTab === "grid" && (
              <div style={{ maxWidth: 500, margin: "16px auto" }}>
                {myPosts.length === 0 ? (
                  <div className="ig-empty">
                    <div style={{ fontSize: 60 }}>🖼️💕</div>
                    <h3>No Posts Yet</h3>
                    <p>Share your moments with the world ❤️</p>
                    <button className="ig-create-btn" onClick={() => go("home")}>+ Create Post</button>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                    {myPosts.map((p) => (
                      <div key={p.id} onClick={() => openPostView(p.id)}
                        style={{ cursor: "pointer", position: "relative", borderRadius: 8, overflow: "hidden", background: "#f3e5f5", minHeight: 100 }}>
                        {p.image_url ? (
                          <img src={p.image_url} alt="post" style={{ width: "100%", height: 120, objectFit: "cover" }} />
                        ) : (
                          <p style={{ padding: 8, fontSize: 12 }}>{p.caption || "Text post"}</p>
                        )}
                        <button onClick={(e) => { e.stopPropagation(); deletePost(p.id); }}
                          style={{ position: "absolute", top: 4, right: 4, background: "rgba(255,255,255,0.8)", border: "none", borderRadius: "50%", cursor: "pointer" }}
                          title="Delete post"><Trash2 size={16} color="#d6336c" /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {profileTab === "reels" && (
              <div style={{ maxWidth: 500, margin: "16px auto" }}>
                {myReels.length === 0 ? (
                  <div className="ig-empty"><h3>No Reels Yet</h3><button className="ig-create-btn" onClick={() => go("reels")}>+ Create Reel</button></div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                    {myReels.map((r) => (
                      <div key={r.id} style={{ borderRadius: 8, overflow: "hidden", background: "#000" }}>
                        <video src={r.video_url} style={{ width: "100%", height: 120, objectFit: "cover" }} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {profileTab === "saved" && (
              <div style={{ maxWidth: 500, margin: "16px auto" }}>
                {savedReels.length === 0 ? (
                  <div className="ig-empty"><h3>No Saved Reels Yet</h3></div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                    {savedReels.map((r) => (
                      <div key={r.id} style={{ borderRadius: 8, overflow: "hidden", background: "#000" }}>
                        <video src={r.video_url} style={{ width: "100%", height: 120, objectFit: "cover" }} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        )}

        {/* NOTIFICATIONS */}
        {page === "notifications" && (
          <main className="hero">
            <h1>🔔 Notifications</h1>
            {message}{okMessage}
            <button className="start" onClick={markAllRead}>Mark all as read</button>
            {busy && <p>Loading...</p>}
            {!busy && notifs.length === 0 && <p>No notifications yet.</p>}
            <div className="form">
              {notifs.map((n) => (
                <div key={n.id} className="post" style={{ opacity: n.is_read ? 0.6 : 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Avatar url={n.actor?.avatar_url} size={42} />
                    <b>{n.actor?.name || "Someone"}</b> {n.body}
                  </div>
                  <small style={{ color: "#888" }}>{new Date(n.created_at).toLocaleString()}</small>
                </div>
              ))}
            </div>
          </main>
        )}

        {/* USER PROFILE PAGE */}
        {page === "userprofile" && (
          <main className="hero">
            <button className="start" onClick={() => navigate(-1)}>⬅️ Back</button>
            {busy && <p>Loading profile...</p>}
            {message}
            {!busy && !viewProfile && (
              <p style={{ color: "#666" }}>Profile not found or access denied.</p>
            )}
            {viewProfile && (
              <>
                <h1>@{viewProfile.name || "user"}</h1>
                <div style={{ textAlign: "center" }}><Avatar url={viewProfile.avatar_url} size={120} /></div>
                <div style={{ display: "flex", justifyContent: "center", gap: 24, margin: "10px 0" }}>
                  <div><b>{viewProfilePosts.length}</b><br /><small>Posts</small></div>
                  <div><b>{viewProfileFollowers.length}</b><br /><small>Followers</small></div>
                  <div><b>{viewProfileFollowing.length}</b><br /><small>Following</small></div>
                </div>
                <p>{viewProfile.bio || "No bio yet."}</p>
                {viewProfile.id !== user.id && (
                  <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                    {!following.includes(viewProfile.id) ? (
                      <button className="start" onClick={() => { followUser(viewProfile.id); setViewProfileFollowers([...viewProfileFollowers, user.id]); }}>+ Follow</button>
                    ) : (
                      <button className="start" onClick={() => { unfollowUser(viewProfile.id); setViewProfileFollowers(viewProfileFollowers.filter((id) => id !== user.id)); }}>Unfollow</button>
                    )}
                    {/* ✅ Chat button fixed */}
                    <button className="start" onClick={() => openChat(viewProfile)}>💬 Chat</button>
                  </div>
                )}
                <h3 style={{ marginTop: 20 }}>Posts</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                  {viewProfilePosts.map((p) => (
                    <div key={p.id} onClick={() => openPostView(p.id)}
                      style={{ cursor: "pointer", borderRadius: 8, overflow: "hidden", background: "#f3e5f5", minHeight: 80 }}>
                      {p.image_url ? (
                        <img src={p.image_url} alt="post" style={{ width: "100%", height: 100, objectFit: "cover" }} />
                      ) : (
                        <p style={{ padding: 8, fontSize: 12 }}>{p.caption || "Text post"}</p>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </main>
        )}

        {/* POST VIEW PAGE */}
        {page === "postview" && (
          <main className="hero">
            <button className="start" onClick={() => navigate(-1)}>⬅️ Back</button>
            {busy && <p>Loading post...</p>}
            {message}
            {viewPost && (
              <div className="post" style={{ maxWidth: 420, margin: "12px auto" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <Avatar url={viewPost.profile?.avatar_url} size={42} />
                  <b>{viewPost.profile?.name || "Member"}</b>
                </div>
                {viewPost.caption && <p style={{ textAlign: "left" }}>{viewPost.caption}</p>}
                {viewPost.image_url && (
                  <img src={viewPost.image_url} alt="post" onClick={() => setFullImage(viewPost.image_url)}
                    style={{ width: "100%", borderRadius: 12, marginTop: 8, cursor: "pointer" }} />
                )}
                <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                  <span>❤️ {postLikes[viewPost.id] || 0}</span>
                </div>
                <small style={{ color: "#888" }}>{new Date(viewPost.created_at).toLocaleString()}</small>
              </div>
            )}
          </main>
        )}

        {/* SETTINGS */}
        {page === "settings" && (
          <main className="hero">
            <button className="start" onClick={() => navigate(-1)}>⬅️ Back</button>
            <h1>⚙️ Settings</h1>
            <div className="form" style={{ maxWidth: 500, margin: "0 auto" }}>
              <button className="start" onClick={() => go("privacy")}>🔒 Privacy Policy</button>
              <button className="start" onClick={() => go("terms")}>📜 Terms of Use</button>
              <button className="start" onClick={handleLogout}>🚪 Logout</button>
            </div>
          </main>
        )}

        {/* PRIVACY POLICY */}
        {page === "privacy" && (
          <main className="hero">
            <button className="start" onClick={() => navigate(-1)}>⬅️ Back</button>
            <h1>🔒 Privacy Policy</h1>
            <div style={{ maxWidth: 600, margin: "0 auto", textAlign: "left", lineHeight: 1.6 }}>
              <p><b>Last updated:</b> December 2026</p>
              <h3>1. Information We Collect</h3>
              <p>We collect your name, email, date of birth (to verify 18+), city, bio, profile photo, and content you post (posts, stories, reels, messages).</p>
              <h3>2. How We Use Your Data</h3>
              <p>Your data is used to operate Love Junction—matching, chatting, showing profiles, and improving safety. We do not sell your personal data.</p>
              <h3>3. Data Storage</h3>
              <p>Your data is securely stored on Supabase (PostgreSQL) with Row Level Security enabled. Only authorized users can access their own data.</p>
              <h3>4. Your Rights (DPDP Act)</h3>
              <p>You can view, edit, or delete your data anytime. To delete your account, contact us.</p>
              <h3>5. Safety</h3>
              <p>You must be 18+ to use Love Junction. Report or block any user who violates our rules.</p>
              <h3>6. Contact</h3>
              <p>For any privacy concerns, email us at support@lovejunction.app</p>
            </div>
          </main>
        )}

        {/* TERMS OF USE */}
        {page === "terms" && (
          <main className="hero">
            <button className="start" onClick={() => navigate(-1)}>⬅️ Back</button>
            <h1>📜 Terms of Use</h1>
            <div style={{ maxWidth: 600, margin: "0 auto", textAlign: "left", lineHeight: 1.6 }}>
              <p><b>Last updated:</b> December 2026</p>
              <h3>1. Eligibility</h3>
              <p>You must be 18 years or older to use Love Junction.</p>
              <h3>2. Acceptable Use</h3>
              <p>No harassment, hate speech, fake profiles, or explicit content. Violators will be banned.</p>
              <h3>3. Content</h3>
              <p>You own the content you post. By posting, you grant Love Junction a license to display it to other users.</p>
              <h3>4. Safety</h3>
              <p>Report inappropriate behavior. We reserve the right to remove content and suspend accounts.</p>
              <h3>5. Limitation of Liability</h3>
              <p>Love Junction is provided "as is". We are not responsible for interactions between users.</p>
              <h3>6. Contact</h3>
              <p>For questions, email support@lovejunction.app</p>
            </div>
          </main>
        )}

        {/* ADMIN */}
        {page === "admin" && isAdmin && (
          <main className="hero">
            <h1>🛡️ Admin Dashboard</h1>
            {message}{okMessage}

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", margin: "12px 0" }}>
              {[
                { label: "👥 Users", value: adminStats.users },
                { label: "📸 Posts", value: adminStats.posts },
                { label: "🎬 Reels", value: adminStats.reels },
                { label: "🚩 Reports", value: adminStats.reports },
                { label: "🚫 Banned", value: adminStats.banned },
              ].map((s) => (
                <div key={s.label} style={{ background: "#fff", borderRadius: 12, padding: "12px 18px", minWidth: 110, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
                  <div style={{ fontSize: 12, color: "#888" }}>{s.label}</div>
                  <div style={{ fontSize: 24, fontWeight: 700 }}>{s.value}</div>
                </div>
              ))}
            </div>

            {busy && <p>Loading...</p>}

            {!busy && (
              <div className="form">
                <h2>🚩 Reports</h2>
                {adminReports.length === 0 && <p>No reports yet.</p>}
                {adminReports.map((r) => (
                  <div key={r.id} className="post">
                    <p><b>Reporter:</b> {r.reporter}</p>
                    <p><b>Reported:</b> {r.reported}</p>
                    {r.post_id && <p><b>Post ID:</b> {r.post_id}</p>}
                    <p><b>Reason:</b> {r.reason || "(none)"}</p>
                  </div>
                ))}

                <h2>📸 Reported Posts</h2>
                {reportedPosts.length === 0 && <p>No reported posts.</p>}
                {reportedPosts.map((p) => (
                  <div key={p.id} className="post" style={{ position: "relative" }}>
                    {p.caption && <p style={{ textAlign: "left" }}>{p.caption}</p>}
                    {p.image_url && <img src={p.image_url} alt="post" style={{ width: "100%", borderRadius: 12 }} />}
                    <button onClick={() => deleteReportedPost(p.id)}
                      style={{ background: "#d6336c", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 8, cursor: "pointer", marginTop: 8 }}>
                      🗑️ Delete Post
                    </button>
                  </div>
                ))}

                <h2>👥 Users</h2>
                {adminUsers.map((u) => (
                  <div key={u.id} className="post">
                    <div style={{ textAlign: "center" }}><Avatar url={u.avatar_url} size={70} /></div>
                    <p><b>{u.name || "No name"}</b>{u.age ? ", " + u.age : ""} {u.is_banned && <span style={{ color: "red" }}>🚫 BANNED</span>}</p>
                    <p>📍 {u.city || "City not added"}</p>
                    <p>{u.bio || "No bio"}</p>
                    {!u.is_banned ? (
                      <button onClick={() => banUser(u)}>🚫 Ban</button>
                    ) : (
                      <button onClick={() => unbanUser(u)}>✅ Unban</button>
                    )}
                  </div>
                ))}

                <h2>📜 Audit Log</h2>
                {auditLogs.length === 0 && <p>No actions yet.</p>}
                {auditLogs.map((l) => (
                  <div key={l.id} className="post">
                    <p><b>{l.action}</b> — {l.details}</p>
                    <small style={{ color: "#888" }}>{new Date(l.created_at).toLocaleString()}</small>
                  </div>
                ))}
              </div>
            )}
          </main>
        )}
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="ig-bottom-nav">
        {bottomNavItems.map(({ key, label, Icon }) => (
          <button key={key} className={page === key ? "active" : ""} onClick={() => go(key)}>
            <Icon size={22} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default App;