import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home, Search, Clapperboard, Heart, User, Bell, Send, Shield, LogOut,
  Grid3x3, Trash2, UserPlus, Bookmark, MessageCircle, Share2, ArrowLeft, MapPin, Play,
  Settings, Lock, FileText, Flag, Ban, X, Camera, Video, MoreHorizontal, Plus,
  Pencil, Check, Eye, Repeat, ChevronDown, ChevronRight, Menu, Clock, Activity,
  Globe, Users, Star, Sliders, Volume2, VolumeX, Unlock, Mail, Key, UserCheck, ShieldCheck, Copy
} from "lucide-react";
import "./index.css";
import { supabase } from "./supabaseClient";

function formatViews(num) {
  if (!num || num < 1) return "0";
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return String(num);
}

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return "now";
  if (diff < 3600) return Math.floor(diff / 60) + "m";
  if (diff < 86400) return Math.floor(diff / 3600) + "h";
  if (diff < 604800) return Math.floor(diff / 86400) + "d";
  return new Date(dateStr).toLocaleDateString();
}

function Avatar({ url, size = 80, ring = false, onClick }) {
  const inner = url ? (
    <img src={url} alt="avatar" style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", display: "block" }} />
  ) : (
    <div style={{ width: size, height: size, borderRadius: "50%", background: "#efefef", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.45, color: "#737373", fontWeight: 700 }}>
      {(url === "" ? "LJ" : "👤")}
    </div>
  );
  const wrapped = ring ? (
    <div style={{ width: size + 8, height: size + 8, borderRadius: "50%", padding: 3, background: "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      {inner}
    </div>
  ) : inner;
  return (
    <span onClick={onClick} style={{ cursor: onClick ? "pointer" : "default", display: "inline-flex" }}>
      {wrapped}
    </span>
  );
}

const menuBtnStyle = { background: "transparent", border: "none", padding: "10px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left", fontSize: 14, color: "#111", whiteSpace: "nowrap", borderRadius: 8 };
const backBtnStyle = { background: "transparent", border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 8, color: "#111", padding: 4 };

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

  const [matchList, setMatchList] = useState([]);
  const [me, setMe] = useState({ name: "", username: "", display_name: "", city: "", bio: "", gender: "", avatar_url: "", is_banned: false, is_private: false });
  const [uploading, setUploading] = useState(false);
  const [editProfile, setEditProfile] = useState(false);
  const [profileTab, setProfileTab] = useState("grid");

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [hashtagPosts, setHashtagPosts] = useState([]);
  const [trendingTags, setTrendingTags] = useState([]);

  const [chatWith, setChatWith] = useState(null);
  const [chatMsgs, setChatMsgs] = useState([]);
  const [chatText, setChatText] = useState("");
  const endRef = useRef(null);
  const [chatImage, setChatImage] = useState(null);
  const [chatUploading, setChatUploading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [chatMeta, setChatMeta] = useState({});
  const [onlineIds, setOnlineIds] = useState([]);

  const [isAdmin, setIsAdmin] = useState(false);
  const [adminReports, setAdminReports] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminStats, setAdminStats] = useState({ users: 0, posts: 0, reels: 0, reports: 0, banned: 0 });
  const [auditLogs, setAuditLogs] = useState([]);
  const [reportedPosts, setReportedPosts] = useState([]);

  const [feedPosts, setFeedPosts] = useState([]);
  const [feedFilter, setFeedFilter] = useState("all");
  const [feedLoadingMore, setFeedLoadingMore] = useState(false);
  const [feedHasMore, setFeedHasMore] = useState(true);
  const [postCaption, setPostCaption] = useState("");
  const [postImage, setPostImage] = useState(null);
  const [postVideo, setPostVideo] = useState(null);
  const [postLocation, setPostLocation] = useState("");
  const [uploadingPost, setUploadingPost] = useState(false);
  const [following, setFollowing] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [myPosts, setMyPosts] = useState([]);
  const [myReels, setMyReels] = useState([]);
  const [savedReels, setSavedReels] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);

  const [postLikes, setPostLikes] = useState({});
  const [likedByMe, setLikedByMe] = useState([]);
  const [openComments, setOpenComments] = useState(null);
  const [commentsMap, setCommentsMap] = useState({});
  const [commentText, setCommentText] = useState("");
  const [doubleTapHeart, setDoubleTapHeart] = useState(null);

  const [notifs, setNotifs] = useState([]);
  const [viewProfile, setViewProfile] = useState(null);
  const [viewProfilePosts, setViewProfilePosts] = useState([]);
  const [viewProfileFollowers, setViewProfileFollowers] = useState([]);
  const [viewProfileFollowing, setViewProfileFollowing] = useState([]);
  const [viewProfilePrivateLocked, setViewProfilePrivateLocked] = useState(false);
  const [viewPost, setViewPost] = useState(null);
  const [followListOpen, setFollowListOpen] = useState(null);
  const [followListData, setFollowListData] = useState([]);

  const [stories, setStories] = useState([]);
  const [viewingStory, setViewingStory] = useState(null);
  const [storyUploading, setStoryUploading] = useState(false);
  const [storyFile, setStoryFile] = useState(null);
  const [storyLikes, setStoryLikes] = useState([]);
  const [storyReplies, setStoryReplies] = useState([]);
  const [storyReplyText, setStoryReplyText] = useState("");
  const [storyStats, setStoryStats] = useState({ views: [], likes: [], replies: [] });

  const [reels, setReels] = useState([]);
  const [reelVideoFile, setReelVideoFile] = useState(null);
  const [reelCaption, setReelCaption] = useState("");
  const [reelUploading, setReelUploading] = useState(false);
  const [reelLikes, setReelLikes] = useState({});
  const [reelLikedByMe, setReelLikedByMe] = useState([]);
  const [reelCommentsMap, setReelCommentsMap] = useState({});
  const [reelCommentText, setReelCommentText] = useState("");
  const [savedReelIds, setSavedReelIds] = useState([]);

  // Settings sub-page state
  const [settingsSub, setSettingsSub] = useState(null); // null = main settings
  const [blockedUsersList, setBlockedUsersList] = useState([]);
  const [notifPrefs, setNotifPrefs] = useState({ likes: true, comments: true, follows: true, stories: true });

  const [openMenu, setOpenMenu] = useState(null);
  const [fullImage, setFullImage] = useState(null);
  const lastTapRef = useRef({});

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
    loadUnreadNotifs();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    if (page === "discover") { loadTrending(); loadSuggested(); }
    if (page === "matches") loadMatches();
    if (page === "profile") { loadProfile(); loadMyPosts(); loadMyReels(); loadSavedReels(); loadSavedPosts(); loadFollowing(); }
    if (page === "admin") loadAdmin();
    if (page === "home" || page === "likes") { loadFeed(true); if (page === "home") loadStories(); }
    if (page === "notifications") loadNotifs();
    if (page === "reels") loadReels();
    if (page === "userprofile" && urlUserId) loadOtherProfile(urlUserId);
    if (page === "postview" && urlPostId) loadPostView(urlPostId);
    if (page === "privacy_security") { loadProfile(); loadBlockedUsers(); }
    // eslint-disable-next-line
  }, [page, user, urlUserId, urlPostId, feedFilter]);

  useEffect(() => {
    if (page !== "home") return;
    const onScroll = () => {
      if (feedLoadingMore || !feedHasMore) return;
      if (window.innerHeight + document.documentElement.scrollTop >= document.documentElement.offsetHeight - 400) {
        loadFeed(false);
      }
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line
  }, [page, feedLoadingMore, feedHasMore, feedPosts.length]);

  useEffect(() => {
    if (!user) return;
    const ping = async () => {
      await supabase.from("typing_status").upsert({
        user_id: user.id, chat_with: "online", is_typing: false, updated_at: new Date().toISOString()
      }, { onConflict: "user_id,chat_with" });
    };
    ping();
    const t = setInterval(ping, 60000);
    return () => clearInterval(t);
  }, [user]);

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

  const go = (p) => {
    setMsg(""); setOkMsg(""); setOpenMenu(null); setViewProfile(null); setViewPost(null);
    setFullImage(null); setFollowListOpen(null); setSettingsSub(null);
    navigate("/" + p);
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
    setBusy(true); setMsg("");
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(), password, options: { data: { name: name.trim(), dob } }
    });
    setBusy(false);
    if (error) return setMsg(error.message);
    if (data.session) { setPassword(""); go("profile"); }
    else setMsg("Account created! Please login.");
  };

  const handleLogin = async () => {
    if (!email.trim() || !password) return setMsg("Please enter email and password.");
    setBusy(true); setMsg("");
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return setMsg(error.message);
    const { data: prof } = await supabase.from("profiles").select("*").eq("id", data.user.id).single();
    if (prof && prof.is_banned) { await supabase.auth.signOut(); return setMsg("Account suspended."); }
    setPassword(""); go("home");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMatchList([]); setChatWith(null); setChatMsgs([]); setIsAdmin(false);
    go("auth");
  };

  // ---------- Profile ----------
  const loadProfile = async () => {
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    if (data) setMe({
      name: data.name || "", username: data.username || "", display_name: data.display_name || "",
      age: data.age || "", city: data.city || "", bio: data.bio || "",
      gender: data.gender || "", avatar_url: data.avatar_url || "",
      is_banned: data.is_banned || false, is_private: data.is_private || false
    });
  };

  const saveProfile = async () => {
    setBusy(true); setMsg(""); setOkMsg("");
    const uname = me.username.trim().toLowerCase().replace(/\s+/g, "");
    if (uname && !/^[a-z0-9._]+$/.test(uname)) {
      setBusy(false); return setMsg("Username can use only letters, numbers, dot or underscore.");
    }
    const payload = {
      name: me.name.trim(), display_name: me.display_name.trim(),
      username: uname, city: me.city.trim(), bio: me.bio.trim(), gender: me.gender,
      is_private: !!me.is_private
    };
    let { error } = await supabase.from("profiles").update(payload).eq("id", user.id);
    if (error && error.message.includes("is_private")) {
      delete payload.is_private;
      const retry = await supabase.from("profiles").update(payload).eq("id", user.id);
      error = retry.error;
      if (!error) setOkMsg("Profile saved! (Run SQL for Private toggle)");
    }
    setBusy(false);
    if (error) return setMsg(error.message);
    if (!okMsg) setOkMsg("Profile saved!");
    setEditProfile(false); loadProfile();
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
    setOkMsg("Profile photo updated!");
  };

  const togglePrivateAccount = async (val) => {
    setMe((m) => ({ ...m, is_private: val }));
    const { error } = await supabase.from("profiles").update({ is_private: val }).eq("id", user.id);
    if (error) return setMsg("Run SQL to enable Private account feature.");
    setOkMsg(val ? "Account is now Private 🔒" : "Account is now Public 🌐");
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
      if (hashtagId) await supabase.from("post_hashtags").insert({ post_id: postId, hashtag_id: hashtagId });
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
    setTrendingTags((tags || []).map((t) => ({ ...t, count: counts[t.id] || 0 })));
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

  // ---------- Suggested accounts ----------
  const loadSuggested = async () => {
    if (!user) return;
    const { data: f1 } = await supabase.from("follows").select("following").eq("follower", user.id);
    const already = new Set([user.id, ...(f1 || []).map((r) => r.following)]);
    const { data } = await supabase.from("profiles").select("id, username, name, display_name, city, avatar_url").limit(20);
    setSuggestedUsers((data || []).filter((p) => !already.has(p.id)).slice(0, 8));
  };

  // ---------- Saved Posts ----------
  const loadSavedPosts = async () => {
    try {
      const { data: links, error } = await supabase.from("saved_posts").select("post_id").eq("user_id", user.id);
      if (error) {
        // fallback localStorage
        const local = JSON.parse(localStorage.getItem("lj_saved_posts_" + user.id) || "[]");
        if (local.length === 0) { setSavedPosts([]); return; }
        const { data: posts } = await supabase.from("posts").select("id, caption, image_url, created_at, views, post_type").in("id", local);
        setSavedPosts(posts || []);
        return;
      }
      const ids = (links || []).map((l) => l.post_id);
      if (ids.length === 0) { setSavedPosts([]); return; }
      const { data: posts } = await supabase.from("posts").select("id, caption, image_url, created_at, views, post_type").in("id", ids);
      setSavedPosts(posts || []);
    } catch {
      setSavedPosts([]);
    }
  };

  const toggleSavePost = async (postId) => {
    try {
      const { data: existing } = await supabase.from("saved_posts").select("post_id").eq("post_id", postId).eq("user_id", user.id).maybeSingle();
      if (existing) await supabase.from("saved_posts").delete().eq("post_id", postId).eq("user_id", user.id);
      else await supabase.from("saved_posts").insert({ post_id: postId, user_id: user.id });
      setOkMsg(existing ? "Removed from saved" : "Post saved! 🔖");
      loadSavedPosts();
    } catch {
      let local = JSON.parse(localStorage.getItem("lj_saved_posts_" + user.id) || "[]");
      if (local.includes(postId)) local = local.filter((id) => id !== postId);
      else local.push(postId);
      localStorage.setItem("lj_saved_posts_" + user.id, JSON.stringify(local));
      setOkMsg("Saved locally! 🔖");
    }
  };

  // ---------- Feed / Post ----------
  const trackPostView = async (postId) => {
    if (!user) return;
    const { data } = await supabase.from("post_views").select("post_id").eq("post_id", postId).eq("user_id", user.id).maybeSingle();
    if (!data) {
      await supabase.from("post_views").insert({ post_id: postId, user_id: user.id });
      await supabase.rpc("increment_post_views", { p_id: postId });
    }
  };

  const loadFeed = async (reset = false) => {
    if (reset) { setBusy(true); setFeedHasMore(true); }
    else setFeedLoadingMore(true);
    setMsg("");
    let query = supabase.from("posts")
      .select("id, user_id, caption, image_url, location, created_at, views, post_type")
      .order("created_at", { ascending: false });

    if (feedFilter === "following" && following.length > 0) {
      query = query.in("user_id", [...following, user.id]);
    }

    const from = reset ? 0 : feedPosts.length;
    const { data, error } = await query.range(from, from + 19);
    if (error) { setBusy(false); setFeedLoadingMore(false); return setMsg(error.message); }

    if (reset) setFeedPosts(data || []);
    else setFeedPosts((old) => [...old, ...(data || [])]);
    setFeedHasMore((data || []).length === 20);

    const ids = [...new Set((data || []).map((p) => p.user_id))];
    let profilesMap = {};
    if (ids.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url").in("id", ids);
      (profs || []).forEach((pr) => { profilesMap[pr.id] = pr; });
    }
    if (reset) {
      setFeedPosts((data || []).map((p) => ({ ...p, profile: profilesMap[p.user_id] || {} })));
      if ((data || []).length > 0) {
        const postIds = data.map((p) => p.id);
        const { data: likes } = await supabase.from("post_likes").select("post_id, user_id").in("post_id", postIds);
        const counts = {}; const mine = [];
        (likes || []).forEach((l) => {
          counts[l.post_id] = (counts[l.post_id] || 0) + 1;
          if (l.user_id === user.id) mine.push(l.post_id);
        });
        setPostLikes(counts); setLikedByMe(mine);
      }
    }
    setBusy(false); setFeedLoadingMore(false);
  };

  const createPost = async () => {
    if (!postCaption.trim() && !postImage && !postVideo) return setMsg("Write something or add a photo/video.");
    setUploadingPost(true); setMsg(""); setOkMsg("");
    let imageUrl = null;
    let mediaType = "photo";

    if (postVideo) {
      const path = user.id + "/post-video-" + Date.now() + "." + postVideo.name.split(".").pop();
      const { error: upErr } = await supabase.storage.from("posts").upload(path, postVideo);
      if (upErr) { setUploadingPost(false); return setMsg("Upload failed: " + upErr.message); }
      const { data: pub } = supabase.storage.from("posts").getPublicUrl(path);
      imageUrl = pub.publicUrl;
      mediaType = "video";
    } else if (postImage) {
      const path = user.id + "/post-" + Date.now() + "." + postImage.name.split(".").pop();
      const { error: upErr } = await supabase.storage.from("posts").upload(path, postImage);
      if (upErr) { setUploadingPost(false); return setMsg("Upload failed: " + upErr.message); }
      const { data: pub } = supabase.storage.from("posts").getPublicUrl(path);
      imageUrl = pub.publicUrl;
    }

    const { data: inserted, error } = await supabase.from("posts").insert({
      user_id: user.id, caption: postCaption.trim(), image_url: imageUrl, location: postLocation.trim(),
      post_type: mediaType, views: 0
    }).select("id").single();
    if (error) { setUploadingPost(false); return setMsg(error.message); }
    if (inserted && inserted.id) await savePostHashtags(inserted.id, postCaption);
    setUploadingPost(false);
    setPostCaption(""); setPostImage(null); setPostVideo(null); setPostLocation("");
    setOkMsg("Post shared!"); loadFeed(true);
  };

  const deletePost = async (postId) => {
    if (!window.confirm("Delete this post?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", postId).eq("user_id", user.id);
    if (error) return setMsg(error.message);
    setOkMsg("Post deleted."); loadFeed(true);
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
    loadFeed(true);
  };

  const handleDoubleTap = (postId) => {
    const now = Date.now();
    const last = lastTapRef.current[postId] || 0;
    if (now - last < 300) {
      if (!likedByMe.includes(postId)) toggleLike(postId);
      setDoubleTapHeart(postId);
      setTimeout(() => setDoubleTapHeart(null), 900);
    }
    lastTapRef.current[postId] = now;
  };

  const openCommentsFor = async (postId) => {
    if (openComments === postId) return setOpenComments(null);
    setOpenComments(postId);
    const { data } = await supabase.from("comments").select("id, user_id, body, created_at")
      .eq("post_id", postId).order("created_at", { ascending: true }).limit(50);
    const ids = [...new Set((data || []).map((c) => c.user_id))];
    let profilesMap = {};
    if (ids.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url").in("id", ids);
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
    const { data } = await supabase.from("posts").select("id, caption, image_url, location, created_at, views, post_type")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(30);
    setMyPosts(data || []);
  };

  const loadMyReels = async () => {
    const { data } = await supabase.from("reels").select("id, video_url, caption, created_at, views")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(30);
    setMyReels(data || []);
  };

  const loadSavedReels = async () => {
    const { data: links } = await supabase.from("saved_reels").select("reel_id").eq("user_id", user.id);
    const ids = (links || []).map((l) => l.reel_id);
    setSavedReelIds(ids);
    if (ids.length === 0) { setSavedReels([]); return; }
    const { data: rs } = await supabase.from("reels").select("id, video_url, caption, created_at, views").in("id", ids);
    setSavedReels(rs || []);
  };

  // ---------- Follow / Online ----------
  const computeOnline = async (ids) => {
    if (!ids || ids.length === 0) { setOnlineIds([]); return; }
    const { data } = await supabase.from("typing_status")
      .select("user_id, updated_at").in("user_id", ids).eq("chat_with", "online");
    const now = Date.now();
    setOnlineIds((data || []).filter((r) => now - new Date(r.updated_at).getTime() < 120000).map((r) => r.user_id));
  };

  const loadFollowing = async () => {
    const { data: f1 } = await supabase.from("follows").select("following").eq("follower", user.id);
    const { data: f2 } = await supabase.from("follows").select("follower").eq("following", user.id);
    const fOut = (f1 || []).map((r) => r.following);
    const fIn = (f2 || []).map((r) => r.follower);
    setFollowing(fOut); setFollowers(fIn);
    await computeOnline([...new Set([...fOut, ...fIn])]);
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

  const openFollowList = async (type) => {
    setFollowListOpen(type);
    const ids = type === "followers" ? followers : following;
    if (ids.length === 0) { setFollowListData([]); return; }
    const { data } = await supabase.from("profiles")
      .select("id, name, username, display_name, avatar_url, city").in("id", ids);
    setFollowListData(data || []);
  };

  const shareProfileLink = async (uid) => {
    const url = window.location.origin + "/user/" + uid;
    try { await navigator.clipboard.writeText(url); setOkMsg("Profile link copied! 📋"); } catch { setOkMsg(url); }
  };

  // ---------- Notifications ----------
  const loadNotifs = async () => {
    setBusy(true);
    const { data } = await supabase.from("notifications").select("id, actor_id, type, post_id, body, is_read, created_at")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(50);
    const ids = [...new Set((data || []).map((n) => n.actor_id))];
    let profilesMap = {};
    if (ids.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url").in("id", ids);
      (profs || []).forEach((pr) => { profilesMap[pr.id] = pr; });
    }
    const mapped = (data || []).map((n) => ({ ...n, actor: profilesMap[n.actor_id] || {} }));
    setNotifs(mapped);
    setUnreadNotifs(mapped.filter((n) => !n.is_read).length);
    setBusy(false);
  };

  const loadUnreadNotifs = async () => {
    if (!user) return;
    const { count } = await supabase.from("notifications").select("*", { count: "exact", head: true }).eq("user_id", user.id).eq("is_read", false);
    setUnreadNotifs(count || 0);
  };

  const markAllRead = async () => {
    await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false);
    loadNotifs();
    setUnreadNotifs(0);
  };

  // ---------- Report / Block ----------
  const reportUser = async (p) => {
    if (!p || !p.id) return;
    const reason = window.prompt("Why are you reporting?");
    if (reason === null) return;
    const { error } = await supabase.from("reports").insert({ reporter: user.id, reported: p.id, reason: reason.trim() });
    if (error) return setMsg(error.message);
    setOkMsg("Report submitted. Our team will review it.");
  };

  const blockUser = async (p) => {
    if (!p || !p.id) return;
    if (!window.confirm("Block this user?")) return;
    const { error } = await supabase.from("blocks").insert({ blocker: user.id, blocked: p.id });
    if (error && error.code !== "23505") return setMsg(error.message);
    setMatchList((l) => l.filter((x) => x.id !== p.id));
    setChatWith(null); go("matches");
  };

  const loadBlockedUsers = async () => {
    if (!user) return;
    const { data: blocks } = await supabase.from("blocks").select("blocked").eq("blocker", user.id);
    const ids = (blocks || []).map((b) => b.blocked);
    if (ids.length === 0) { setBlockedUsersList([]); return; }
    const { data: profs } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url").in("id", ids);
    setBlockedUsersList(profs || []);
  };

  const unblockUser = async (uid) => {
    await supabase.from("blocks").delete().eq("blocker", user.id).eq("blocked", uid);
    setOkMsg("User unblocked.");
    loadBlockedUsers();
  };

  const getBlockedIds = async () => {
    const { data } = await supabase.from("blocks").select("blocked").eq("blocker", user.id);
    return (data || []).map((r) => r.blocked);
  };

  // ---------- Search ----------
  const searchProfiles = async (q) => {
    setSearchQuery(q);
    const query = q.trim().toLowerCase();
    if (!query) { setSearchResults([]); setHashtagPosts([]); return; }
    if (query.startsWith("#")) { await searchByHashtag(query); setSearchResults([]); return; }
    setHashtagPosts([]);
    const { data } = await supabase.from("profiles")
      .select("id, name, username, display_name, age, city, bio, gender, avatar_url")
      .neq("id", user.id)
      .or(`name.ilike.%${query}%,username.ilike.%${query}%,display_name.ilike.%${query}%`)
      .limit(30);
    setSearchResults(data || []);
  };

  // ---------- Messages ----------
  const loadMatches = async () => {
    setBusy(true);
    await loadFollowing();
    await loadSuggested();

    const { data: f1 } = await supabase.from("follows").select("following").eq("follower", user.id);
    const { data: f2 } = await supabase.from("follows").select("follower").eq("following", user.id);
    const fOut = (f1 || []).map((r) => r.following);
    const fIn = (f2 || []).map((r) => r.follower);

    const { data: msgs } = await supabase.from("messages")
      .select("sender, receiver").or(`sender.eq.${user.id},receiver.eq.${user.id}`);
    const chatIds = new Set();
    (msgs || []).forEach((m) => {
      if (m.sender !== user.id) chatIds.add(m.sender);
      if (m.receiver !== user.id) chatIds.add(m.receiver);
    });

    const blockedIds = await getBlockedIds();
    const ids = [...new Set([...fOut, ...fIn, ...chatIds])].filter((id) => id !== user.id && !blockedIds.includes(id));

    if (ids.length === 0) { setBusy(false); setMatchList([]); return; }

    const { data } = await supabase.from("profiles")
      .select("id, name, username, display_name, age, city, avatar_url").in("id", ids);
    const list = data || [];
    setMatchList(list);
    await computeOnline(ids);

    const meta = {};
    for (const u of list) {
      const { data: ms } = await supabase.from("messages")
        .select("id, sender, body, image_url, created_at")
        .or(`and(sender.eq.${user.id},receiver.eq.${u.id}),and(sender.eq.${u.id},receiver.eq.${user.id})`)
        .order("created_at", { ascending: false }).limit(10);
      const last = ms && ms.length > 0 ? ms[0] : null;

      let unread = 0;
      if (ms && ms.length > 0) {
        const fromOther = ms.filter((m) => m.sender === u.id);
        if (fromOther.length > 0) {
          const { data: reads } = await supabase.from("message_reads")
            .select("message_id").eq("reader_id", user.id)
            .in("message_id", fromOther.map((m) => m.id));
          const readIds = (reads || []).map((r) => r.message_id);
          unread = fromOther.filter((m) => !readIds.includes(m.id)).length;
        }
      }
      meta[u.id] = {
        lastMsg: last ? (last.body || "📷 Photo") : "",
        time: last ? timeAgo(last.created_at) : "",
        unread,
      };
    }
    setChatMeta(meta);
    setBusy(false);
  };

  const openChat = (p) => { setChatWith(p); setChatMsgs([]); setChatText(""); setChatImage(null); setOpenMenu(null); go("chat"); };

  const loadChat = async (otherId) => {
    const { data } = await supabase.from("messages").select("id, sender, body, image_url, created_at")
      .or(`and(sender.eq.${user.id},receiver.eq.${otherId}),and(sender.eq.${otherId},receiver.eq.${user.id})`)
      .order("created_at", { ascending: true }).limit(200);
    const msgs = data || [];
    setChatMsgs(msgs);
    const toMark = msgs.filter((m) => m.sender === otherId).map((m) => m.id);
    for (const id of toMark) await supabase.from("message_reads").insert({ message_id: id, reader_id: user.id });
    loadUnreadCount();
  };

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
    const { error: dbErr } = await supabase.from("messages").insert({ sender: user.id, receiver: chatWith.id, body: "", image_url: pub.publicUrl });
    setChatUploading(false);
    if (dbErr) return setMsg(dbErr.message);
    setChatImage(null); loadChat(chatWith.id);
  };

  const setTypingStatus = async (isTyping) => {
    if (!chatWith) return;
    await supabase.from("typing_status").upsert({
      user_id: user.id, chat_with: chatWith.id, is_typing: isTyping, updated_at: new Date().toISOString()
    }, { onConflict: "user_id,chat_with" });
  };

  const loadUnreadCount = async () => {
    const { data: msgs } = await supabase.from("messages").select("id, sender").eq("receiver", user.id);
    if (!msgs) return;
    const { data: reads } = await supabase.from("message_reads").select("message_id").eq("reader_id", user.id);
    const readIds = (reads || []).map((r) => r.message_id);
    setUnreadCount(msgs.filter((m) => !readIds.includes(m.id)).length);
  };

  // ---------- Admin ----------
  const logAdminAction = async (action, targetType, targetId, details) => {
    await supabase.from("admin_audit_logs").insert({ admin_id: user.id, action, target_type: targetType, target_id: String(targetId || ""), details });
  };

  const loadAdmin = async () => {
    setBusy(true); setMsg(""); setOkMsg("");
    const { data: adminData, error: adminError } = await supabase.rpc("is_admin");
    if (adminError || !adminData) { setBusy(false); setIsAdmin(false); return; }
    setIsAdmin(true);
    const { data: reps } = await supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(100);
    const { data: users } = await supabase.from("profiles").select("*").limit(200);
    const { data: logs } = await supabase.from("admin_audit_logs").select("*").order("created_at", { ascending: false }).limit(50);
    setAdminReports(reps || []); setAdminUsers(users || []); setAuditLogs(logs || []);

    const reportedIds = [...new Set((reps || []).map((r) => r.post_id).filter(Boolean))];
    if (reportedIds.length > 0) {
      const { data: rposts } = await supabase.from("posts").select("id, caption, image_url, user_id, created_at").in("id", reportedIds);
      setReportedPosts(rposts || []);
    } else setReportedPosts([]);

    const { count: usersCount } = await supabase.from("profiles").select("*", { count: "exact", head: true });
    const { count: postsCount } = await supabase.from("posts").select("*", { count: "exact", head: true });
    const { count: reelsCount } = await supabase.from("reels").select("*", { count: "exact", head: true });
    const { count: reportsCount } = await supabase.from("reports").select("*", { count: "exact", head: true });
    const { count: bannedCount } = await supabase.from("profiles").select("*", { count: "exact", head: true }).eq("is_banned", true);
    setAdminStats({ users: usersCount || 0, posts: postsCount || 0, reels: reelsCount || 0, reports: reportsCount || 0, banned: bannedCount || 0 });
    setBusy(false);
  };

  const banUser = async (p) => {
    if (!window.confirm("Ban this user?")) return;
    const { error } = await supabase.from("profiles").update({ is_banned: true }).eq("id", p.id);
    if (error) return setMsg(error.message);
    await logAdminAction("ban_user", "user", p.id, "Banned " + (p.name || p.id));
    setOkMsg("User banned."); loadAdmin();
  };

  const unbanUser = async (p) => {
    const { error } = await supabase.from("profiles").update({ is_banned: false }).eq("id", p.id);
    if (error) return setMsg(error.message);
    await logAdminAction("unban_user", "user", p.id, "Unbanned " + (p.name || p.id));
    setOkMsg("User unbanned."); loadAdmin();
  };

  const loadOtherProfile = async (uid) => {
    setBusy(true); setMsg(""); setViewProfilePrivateLocked(false);
    const { data: prof, error } = await supabase.from("profiles").select("*").eq("id", uid).single();
    if (error || !prof) { setBusy(false); setViewProfile(null); return setMsg("Profile not found."); }
    setViewProfile(prof);

    const { data: f1 } = await supabase.from("follows").select("following").eq("follower", uid);
    const { data: f2 } = await supabase.from("follows").select("follower").eq("following", uid);
    setViewProfileFollowing((f1 || []).map((r) => r.following));
    setViewProfileFollowers((f2 || []).map((r) => r.follower));

    const { data: myFollow } = await supabase.from("follows").select("following").eq("follower", user.id).eq("following", uid).maybeSingle();
    const isFollowingThis = !!myFollow;
    const isPrivate = prof.is_private === true;
    const canView = !isPrivate || uid === user.id || isFollowingThis;

    if (!canView) {
      setViewProfilePrivateLocked(true);
      setViewProfilePosts([]);
    } else {
      const { data: posts } = await supabase.from("posts").select("id, caption, image_url, location, created_at, views, post_type")
        .eq("user_id", uid).order("created_at", { ascending: false }).limit(30);
      setViewProfilePosts(posts || []);
    }
    setBusy(false);
  };

  const openUserProfile = (p) => { if (p && p.id) navigate("/user/" + p.id); };

  const loadPostView = async (pid) => {
    setBusy(true); setMsg("");
    const { data: p, error } = await supabase.from("posts")
      .select("id, user_id, caption, image_url, location, created_at, views, post_type").eq("id", pid).single();
    if (error || !p) { setBusy(false); setViewPost(null); return setMsg("Post not found."); }
    const { data: prof } = await supabase.from("profiles")
      .select("id, name, username, display_name, avatar_url").eq("id", p.user_id).single();
    setViewPost({ ...p, profile: prof || {} });
    const { data: likes } = await supabase.from("post_likes").select("user_id").eq("post_id", pid);
    setPostLikes((old) => ({ ...old, [pid]: (likes || []).length }));
    trackPostView(pid);
    setBusy(false);
  };

  const openPostView = (postId) => navigate("/post/" + postId);

  // ---------- Stories ----------
  const loadStories = async () => {
    const { data, error } = await supabase.from("stories")
      .select("id, user_id, media_url, media_type, caption, created_at, expires_at")
      .gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false });
    if (error) return;
    const groupMap = {};
    (data || []).forEach((s) => {
      if (!groupMap[s.user_id]) groupMap[s.user_id] = [];
      groupMap[s.user_id].push(s);
    });
    const userIds = Object.keys(groupMap);
    let profilesMap = {};
    if (userIds.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url").in("id", userIds);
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
    const body = storyReplyText.trim(); setStoryReplyText("");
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
      const idx = stories.findIndex((g) => g.user.id === viewingStory.user.id);
      const nextGroup = stories[idx + 1];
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
    if (!window.confirm("Delete this story?")) return;
    const { error } = await supabase.from("stories").delete().eq("id", storyId).eq("user_id", user.id);
    if (error) return setMsg(error.message);
    setViewingStory(null); loadStories();
  };

  // ---------- Reels ----------
  const loadReels = async () => {
    setBusy(true); setMsg("");
    const { data, error } = await supabase.from("reels")
      .select("id, user_id, video_url, caption, created_at, views")
      .order("created_at", { ascending: false }).limit(50);
    if (error) { setBusy(false); return setMsg(error.message); }
    const ids = [...new Set((data || []).map((r) => r.user_id))];
    let profilesMap = {};
    if (ids.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url").in("id", ids);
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
      user_id: user.id, video_url: pub.publicUrl, caption: reelCaption.trim(), views: 0
    });
    setReelUploading(false);
    if (dbErr) return setMsg(dbErr.message);
    setReelVideoFile(null); setReelCaption(""); setOkMsg("Reel posted! 🎬"); loadReels();
  };

  const deleteReel = async (reelId) => {
    if (!window.confirm("Delete this reel?")) return;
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
      setOkMsg("Link copied! 📋");
    }
  };

  const openReelComments = async (reelId) => {
    const { data } = await supabase.from("reel_comments").select("id, user_id, body, created_at")
      .eq("reel_id", reelId).order("created_at", { ascending: true }).limit(50);
    const ids = [...new Set((data || []).map((c) => c.user_id))];
    let profilesMap = {};
    if (ids.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url").in("id", ids);
      (profs || []).forEach((pr) => { profilesMap[pr.id] = pr; });
    }
    setReelCommentsMap((m) => ({ ...m, [reelId]: (data || []).map((c) => ({ ...c, profile: profilesMap[c.user_id] || {} })) }));
  };

  const addReelComment = async (reelId) => {
    if (!reelCommentText.trim()) return;
    const body = reelCommentText.trim(); setReelCommentText("");
    const { error } = await supabase.from("reel_comments").insert({ reel_id: reelId, user_id: user.id, body });
    if (error) return setMsg(error.message);
    openReelComments(reelId);
  };

  const trackReelView = async (reelId) => {
    if (!user) return;
    const { data } = await supabase.from("reel_views").select("reel_id").eq("reel_id", reelId).eq("user_id", user.id).maybeSingle();
    if (!data) {
      await supabase.from("reel_views").insert({ reel_id: reelId, user_id: user.id });
      await supabase.rpc("increment_reel_views", { r_id: reelId });
    }
  };

  const message = msg ? (<p style={{ color: "#ed4956", fontWeight: 600, margin: "6px 0", fontSize: 13 }}>{msg}</p>) : null;
  const okMessage = okMsg ? (<p style={{ color: "#0095f6", fontWeight: 600, margin: "6px 0", fontSize: 13 }}>{okMsg}</p>) : null;

  const bottomNavItems = [
    { key: "home", label: "Home", Icon: Home },
    { key: "discover", label: "Search", Icon: Search },
    { key: "reels", label: "Reels", Icon: Clapperboard },
    { key: "likes", label: "Activity", Icon: Heart },
    { key: "profile", label: "Profile", Icon: User },
  ];

  if (!user) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#fafafa", padding: 16 }}>
        <div style={{ background: "#fff", border: "1px solid #dbdbdb", borderRadius: 12, padding: 28, width: "100%", maxWidth: 350, textAlign: "center" }}>
          <div style={{ fontSize: 44, marginBottom: 8 }}>💗</div>
          <h1 style={{ margin: "0 0 6px", fontSize: 26, fontWeight: 800 }}>Love Junction</h1>
          <p style={{ color: "#737373", fontSize: 14, marginBottom: 18 }}>{authMode === "login" ? "Log in to your account" : "Sign up to see photos & reels (18+ only)"}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {authMode === "signup" && (
              <>
                <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
                <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} title="Date of Birth (18+)" />
              </>
            )}
            <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            {message}
            <button className="start" disabled={busy} onClick={authMode === "login" ? handleLogin : handleSignup}>
              {busy ? "Please wait..." : (authMode === "login" ? "Log in" : "Sign up")}
            </button>
          </div>
          <div style={{ marginTop: 16, fontSize: 13, color: "#737373" }}>
            {authMode === "login" ? (
              <>Don't have an account? <span style={{ color: "#0095f6", fontWeight: 600, cursor: "pointer" }} onClick={() => { setAuthMode("signup"); setMsg(""); }}>Sign up</span></>
            ) : (
              <>Have an account? <span style={{ color: "#0095f6", fontWeight: 600, cursor: "pointer" }} onClick={() => { setAuthMode("login"); setMsg(""); }}>Log in</span></>
            )}
          </div>
        </div>
        <p style={{ fontSize: 12, color: "#8e8e8e", marginTop: 16 }}>18+ Public Social Media Platform • © 2026 Love Junction</p>
      </div>
    );
  }

  const hideChrome = page === "reels" || page === "chat";

  return (
    <div className="app" style={{ paddingBottom: hideChrome ? 0 : 0 }}>
      {!hideChrome && (
        <aside className="ig-sidebar">
          <div className="ig-logo" onClick={() => go("home")}>Love Junction</div>
          <button className="ig-side-item" onClick={() => go("home")}><Home size={22} /> Home</button>
          <button className="ig-side-item" onClick={() => go("discover")}><Search size={22} /> Search</button>
          <button className="ig-side-item" onClick={() => go("reels")}><Clapperboard size={22} /> Reels</button>
          <button className="ig-side-item" onClick={() => go("likes")}><Heart size={22} /> Notifications & Likes</button>
          <button className="ig-side-item" onClick={() => go("matches")}><Send size={22} /> Messages {unreadCount > 0 && <span style={{ background: "#ed4956", color: "#fff", fontSize: 11, padding: "1px 6px", borderRadius: 10 }}>{unreadCount}</span>}</button>
          <button className="ig-side-item" onClick={() => go("profile")}><User size={22} /> Profile</button>
          {isAdmin && <button className="ig-side-item" onClick={() => go("admin")}><Shield size={22} /> Admin</button>}
          <button className="ig-side-item" onClick={handleLogout}><LogOut size={22} /> Log out</button>
        </aside>
      )}

      <div className="ig-content">
        {!hideChrome && (
          <div className="ig-topbar">
            <div className="ig-logo" style={{ padding: 0 }} onClick={() => go("home")}>Love Junction</div>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <button className="ig-topbar-btn" onClick={() => go("matches")} style={{ position: "relative" }} title="Messages">
                <Send size={22} />
                {unreadCount > 0 && (
                  <span style={{ position: "absolute", top: 0, right: 0, background: "#ed4956", color: "#fff",
                    fontSize: 10, padding: "1px 5px", borderRadius: 10, fontWeight: 700 }}>{unreadCount}</span>
                )}
              </button>
              <button className="ig-topbar-btn" onClick={() => go("privacy_security")} title="Privacy & Security">
                <ShieldCheck size={22} />
              </button>
            </div>
          </div>
        )}

        {/* HOME */}
        {page === "home" && (
          <main className="hero">
            {message}{okMessage}
            {/* Stories */}
            <div style={{ display: "flex", gap: 14, overflowX: "auto", padding: "8px 4px 14px", borderBottom: "1px solid #efefef", marginBottom: 14 }}>
              <div style={{ textAlign: "center", minWidth: 68 }}>
                <label style={{ cursor: "pointer" }}>
                  <div style={{ width: 62, height: 62, borderRadius: "50%", background: "#efefef", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                    {me.avatar_url ? <img src={me.avatar_url} alt="" style={{ width: 60, height: 60, borderRadius: "50%", objectFit: "cover" }} /> : <User size={26} color="#737373" />}
                    <span style={{ position: "absolute", bottom: 0, right: 0, width: 20, height: 20, borderRadius: "50%", background: "#0095f6", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #fff" }}><Plus size={12} /></span>
                  </div>
                  <input type="file" accept="image/*,video/*" style={{ display: "none" }} onChange={(e) => setStoryFile(e.target.files[0])} />
                </label>
                <div style={{ fontSize: 11, marginTop: 4, color: "#111" }}>Your story</div>
              </div>
              {storyFile && (
                <div style={{ textAlign: "center", minWidth: 110 }}>
                  <div style={{ fontSize: 11, color: "#111" }}>{storyFile.name.slice(0, 10)}...</div>
                  <button className="start" style={{ padding: "4px 10px", fontSize: 11, marginTop: 4 }} onClick={uploadStory} disabled={storyUploading}>
                    {storyUploading ? "..." : "Post"}
                  </button>
                </div>
              )}
              {stories.map((g) => (
                <div key={g.user.id} style={{ textAlign: "center", cursor: "pointer", minWidth: 68 }} onClick={() => openStoryViewer(g, 0)}>
                  <Avatar url={g.user.avatar_url} size={58} ring />
                  <div style={{ fontSize: 11, marginTop: 4, color: "#111", maxWidth: 68, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {g.user.id === user.id ? "You" : (g.user.username || g.user.name?.split(" ")[0] || "User")}
                  </div>
                </div>
              ))}
            </div>

            {/* Create Post */}
            <div className="post" style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <Avatar url={me.avatar_url} size={38} />
                <b>@{me.username || me.name || "user"}</b>
              </div>
              <input type="text" placeholder="What's on your mind? Use #hashtags" value={postCaption} onChange={(e) => setPostCaption(e.target.value)} style={{ marginBottom: 8 }} />
              <input type="text" placeholder="Add location (optional)" value={postLocation} onChange={(e) => setPostLocation(e.target.value)} style={{ marginBottom: 8 }} />
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <label className="ig-edit-btn" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, flex: 1 }}>
                  <Camera size={16} /> {postImage ? postImage.name.slice(0, 14) : "Photo"}
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => { setPostImage(e.target.files[0]); setPostVideo(null); }} disabled={uploadingPost} />
                </label>
                <label className="ig-edit-btn" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, flex: 1 }}>
                  <Video size={16} /> {postVideo ? postVideo.name.slice(0, 14) : "Video"}
                  <input type="file" accept="video/*" style={{ display: "none" }} onChange={(e) => { setPostVideo(e.target.files[0]); setPostImage(null); }} disabled={uploadingPost} />
                </label>
                <button className="start" onClick={createPost} disabled={uploadingPost} style={{ padding: "8px 16px" }}>
                  {uploadingPost ? "..." : "Share"}
                </button>
              </div>
            </div>

            <div className="ig-tabs" style={{ marginBottom: 14, border: "none" }}>
              <button className={feedFilter === "all" ? "active" : ""} onClick={() => { setFeedFilter("all"); loadFeed(true); }}>For You</button>
              <button className={feedFilter === "following" ? "active" : ""} onClick={() => { setFeedFilter("following"); loadFeed(true); }}>Following</button>
            </div>

            {busy && feedPosts.length === 0 && <p style={{ textAlign: "center", color: "#737373" }}>Loading feed...</p>}
            {!busy && feedPosts.length === 0 && <p style={{ textAlign: "center", color: "#737373" }}>No posts yet. Share your first moment!</p>}

            {feedPosts.map((p) => {
              const liked = likedByMe.includes(p.id);
              const count = postLikes[p.id] || 0;
              const mine = p.user_id === user.id;
              return (
                <div key={p.id} className="post" style={{ maxWidth: 470, margin: "0 auto 18px", padding: 0, overflow: "hidden", position: "relative" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px" }}>
                    <Avatar url={p.profile?.avatar_url} size={36} ring onClick={() => openUserProfile(p.profile)} />
                    <div style={{ textAlign: "left" }}>
                      <b style={{ cursor: "pointer", fontSize: 14 }} onClick={() => openUserProfile(p.profile)}>
                        {p.profile?.username || p.profile?.name || "member"}
                      </b>
                      {p.location && <div style={{ color: "#737373", fontSize: 11, display: "flex", alignItems: "center", gap: 2 }}><MapPin size={11} /> {p.location}</div>}
                    </div>
                    <button onClick={() => setOpenMenu(openMenu === p.id ? null : p.id)}
                      style={{ marginLeft: "auto", background: "transparent", border: "none", padding: 4, color: "#111" }}>
                      <MoreHorizontal size={20} />
                    </button>
                    {openMenu === p.id && (
                      <div style={{ position: "absolute", right: 10, top: 44, background: "#fff", borderRadius: 10, boxShadow: "0 2px 12px rgba(0,0,0,0.18)", padding: 6, zIndex: 50, minWidth: 150 }}>
                        {mine ? (
                          <button onClick={() => { deletePost(p.id); setOpenMenu(null); }} style={{ ...menuBtnStyle, color: "#ed4956" }}>
                            <Trash2 size={16} /> Delete
                          </button>
                        ) : (
                          <>
                            <button onClick={() => { reportUser(p.profile); setOpenMenu(null); }} style={menuBtnStyle}>
                              <Flag size={16} /> Report
                            </button>
                            <button onClick={() => { blockUser(p.profile); setOpenMenu(null); }} style={menuBtnStyle}>
                              <Ban size={16} /> Block
                            </button>
                          </>
                        )}
                        <button onClick={() => setOpenMenu(null)} style={menuBtnStyle}><X size={16} /> Cancel</button>
                      </div>
                    )}
                  </div>

                  {p.image_url && p.post_type === "video" ? (
                    <video src={p.image_url} controls playsInline onClick={() => trackPostView(p.id)} style={{ width: "100%", maxHeight: 520, background: "#000", display: "block" }} />
                  ) : p.image_url ? (
                    <div style={{ position: "relative" }} onClick={() => handleDoubleTap(p.id)}>
                      <img src={p.image_url} alt="post" onClick={() => { trackPostView(p.id); setFullImage(p.image_url); }} style={{ width: "100%", display: "block", cursor: "pointer" }} />
                      {doubleTapHeart === p.id && (
                        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontSize: 84, pointerEvents: "none", animation: "pop 0.8s ease" }}>❤️</div>
                      )}
                    </div>
                  ) : null}

                  <div style={{ padding: "8px 12px 12px" }}>
                    <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 6 }}>
                      <button onClick={() => toggleLike(p.id)} style={{ background: "transparent", border: "none", padding: 0, display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Heart size={22} fill={liked ? "#ed4956" : "none"} color={liked ? "#ed4956" : "#111"} />
                      </button>
                      <button onClick={() => openCommentsFor(p.id)} style={{ background: "transparent", border: "none", padding: 0 }}>
                        <MessageCircle size={22} />
                      </button>
                      <button onClick={() => { setOkMsg("Post link copied!"); navigator.clipboard?.writeText(window.location.origin + "/post/" + p.id); }} style={{ background: "transparent", border: "none", padding: 0 }}>
                        <Share2 size={22} />
                      </button>
                      <button onClick={() => toggleSavePost(p.id)} style={{ marginLeft: "auto", background: "transparent", border: "none", padding: 0 }}>
                        <Bookmark size={22} />
                      </button>
                    </div>
                    {count > 0 && <div style={{ fontWeight: 700, fontSize: 14, textAlign: "left" }}>{count} likes</div>}
                    {p.caption && (
                      <div style={{ textAlign: "left", fontSize: 14, marginTop: 4 }}>
                        <b>{p.profile?.username || "user"}</b> {p.caption}
                      </div>
                    )}
                    {openComments === p.id ? (
                      <div style={{ marginTop: 8, textAlign: "left" }}>
                        {(commentsMap[p.id] || []).map((c) => (
                          <div key={c.id} style={{ padding: "4px 0", fontSize: 13 }}>
                            <b>{c.profile?.username ? "@" + c.profile.username : (c.profile?.name || "User")}:</b> {c.body}
                          </div>
                        ))}
                        <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                          <input type="text" placeholder="Add a comment..." value={commentText} onChange={(e) => setCommentText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addComment(p.id)} />
                          <button className="start" style={{ padding: "6px 12px" }} onClick={() => addComment(p.id)}>Post</button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={() => openCommentsFor(p.id)} style={{ background: "transparent", border: "none", padding: 0, color: "#737373", fontSize: 13, marginTop: 4 }}>
                        View comments
                      </button>
                    )}
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, color: "#8e8e8e", fontSize: 11 }}>
                      <span>{timeAgo(p.created_at)}</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><Play size={10} /> {formatViews(p.views || 0)} views</span>
                    </div>
                  </div>
                </div>
              );
            })}
            {feedLoadingMore && <p style={{ textAlign: "center", color: "#737373" }}>Loading more...</p>}
            {!feedHasMore && feedPosts.length > 0 && <p style={{ textAlign: "center", color: "#aaa", fontSize: 12 }}>You're all caught up</p>}
          </main>
        )}

        {/* ACTIVITY / LIKES & NOTIFICATIONS MERGED */}
        {page === "likes" && (
          <main className="hero" style={{ maxWidth: 600 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>Notifications</h2>
              <button className="ig-edit-btn" style={{ padding: "6px 12px", fontSize: 13 }} onClick={markAllRead}>Mark all as read</button>
            </div>
            {message}{okMessage}
            <div className="ig-tabs" style={{ marginBottom: 12, border: "none" }}>
              <button className="active">All Activity & Likes</button>
            </div>
            {busy && <p>Loading...</p>}
            {!busy && notifs.length === 0 && <p style={{ color: "#737373", textAlign: "center", padding: 20 }}>No activity yet.</p>}
            <div>
              {notifs.map((n) => (
                <div key={n.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 6px", borderBottom: "1px solid #efefef", background: n.is_read ? "#fff" : "#f0f8ff", cursor: "pointer" }}
                  onClick={() => n.actor && openUserProfile(n.actor)}>
                  <Avatar url={n.actor?.avatar_url} size={42} />
                  <div style={{ flex: 1, textAlign: "left", fontSize: 14 }}>
                    <b>@{n.actor?.username || n.actor?.name || "user"}</b> {n.body}
                    <div style={{ fontSize: 11, color: "#8e8e8e" }}>{timeAgo(n.created_at)}</div>
                  </div>
                  {!n.is_read && <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#0095f6" }} />}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 20 }}>
              <LikesPanel user={user} onOpenProfile={openUserProfile} />
            </div>
          </main>
        )}

        {/* REELS FULL SCREEN */}
        {page === "reels" && (
          <div style={{ position: "fixed", inset: 0, background: "#000", zIndex: 500 }}>
            <ReelsFullScreen
              reels={reels} user={user} me={me} reelLikes={reelLikes} reelLikedByMe={reelLikedByMe}
              savedReelIds={savedReelIds} following={following}
              onLike={toggleReelLike} onSave={toggleSaveReel} onShare={shareReel} onComment={openReelComments}
              reelCommentsMap={reelCommentsMap}
              reelCommentText={reelCommentText} setReelCommentText={setReelCommentText} addReelComment={addReelComment}
              onFollow={followUser} onUnfollow={unfollowUser} onOpenProfile={openUserProfile}
              onDelete={deleteReel} onReport={reportUser} onBlock={blockUser}
              openMenu={openMenu} setOpenMenu={setOpenMenu} busy={busy}
              reelVideoFile={reelVideoFile} setReelVideoFile={setReelVideoFile}
              reelCaption={reelCaption} setReelCaption={setReelCaption}
              reelUploading={reelUploading} uploadReel={uploadReel}
              onTrackView={trackReelView} onBack={() => go("home")}
              onOpenImage={setFullImage}
            />
          </div>
        )}

        {/* FULL IMAGE VIEWER */}
        {fullImage && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.95)", zIndex: 3000, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setFullImage(null)}>
            <button onClick={() => setFullImage(null)} style={{ position: "absolute", top: 16, right: 20, background: "transparent", border: "none", color: "#fff", cursor: "pointer", zIndex: 10 }}>
              <X size={30} />
            </button>
            <img src={fullImage} alt="full" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "96vw", maxHeight: "92vh", objectFit: "contain", borderRadius: 8 }} />
          </div>
        )}

        {/* STORY VIEWER */}
        {viewingStory && (
          <StoryViewer
            viewingStory={viewingStory} user={user} storyStats={storyStats}
            storyLikes={storyLikes} storyReplies={storyReplies}
            storyReplyText={storyReplyText} setStoryReplyText={setStoryReplyText}
            onLike={likeStory} onReply={replyToStory} onNext={nextStory} onPrev={prevStory}
            onClose={() => setViewingStory(null)} onDelete={deleteStory}
            openMenu={openMenu} setOpenMenu={setOpenMenu}
          />
        )}

        {/* DISCOVER / SEARCH */}
        {page === "discover" && (
          <main className="hero">
            <h2 style={{ margin: "0 0 10px", fontSize: 20 }}>Search & Explore</h2>
            {message}{okMessage}
            <input type="text" placeholder="Search username, name or #hashtag..." value={searchQuery} onChange={(e) => searchProfiles(e.target.value)} style={{ marginBottom: 14 }} />
            {trendingTags.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <h4 style={{ margin: "0 0 8px" }}>Trending Hashtags</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {trendingTags.map((t) => (
                    <button key={t.id} onClick={() => searchProfiles("#" + t.tag)} style={{ padding: "6px 12px", borderRadius: 20, background: "#efefef", border: "none", fontSize: 13 }}>
                      #{t.tag} ({t.count})
                    </button>
                  ))}
                </div>
              </div>
            )}
            {hashtagPosts.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <h4 style={{ margin: "0 0 8px" }}>Posts for {searchQuery}</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
                  {hashtagPosts.map((p) => (
                    <div key={p.id} style={{ cursor: "pointer", aspectRatio: "1/1", overflow: "hidden", background: "#f2f2f2" }} onClick={() => openPostView(p.id)}>
                      {p.image_url ? <img src={p.image_url} alt="post" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ padding: 8, fontSize: 12 }}>{p.caption}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {searchQuery.trim() !== "" && !searchQuery.startsWith("#") && (
              <div style={{ marginBottom: 16 }}>
                {searchResults.length === 0 && <p style={{ color: "#737373" }}>No accounts found.</p>}
                {searchResults.map((c) => (
                  <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: "1px solid #efefef", cursor: "pointer" }} onClick={() => openUserProfile(c)}>
                    <Avatar url={c.avatar_url} size={48} />
                    <div style={{ textAlign: "left", flex: 1 }}>
                      <b style={{ fontSize: 14 }}>{c.username || c.name}</b>
                      <div style={{ fontSize: 12, color: "#737373" }}>{c.display_name || c.name} {c.city ? "• " + c.city : ""}</div>
                    </div>
                    <ChevronRight size={18} color="#8e8e8e" />
                  </div>
                ))}
              </div>
            )}
            {suggestedUsers.length > 0 && (
              <div>
                <h4 style={{ margin: "0 0 8px" }}>Suggested for you</h4>
                {suggestedUsers.map((s) => (
                  <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: "1px solid #efefef" }}>
                    <Avatar url={s.avatar_url} size={44} onClick={() => openUserProfile(s)} />
                    <div style={{ flex: 1, textAlign: "left" }}>
                      <b style={{ fontSize: 14, cursor: "pointer" }} onClick={() => openUserProfile(s)}>{s.username || s.name}</b>
                      <div style={{ fontSize: 12, color: "#737373" }}>{s.display_name || s.name}</div>
                    </div>
                    <button className="start" style={{ padding: "6px 14px", fontSize: 13 }} onClick={() => followUser(s.id)}>Follow</button>
                  </div>
                ))}
              </div>
            )}
          </main>
        )}

        {/* MESSAGES INBOX */}
        {page === "matches" && (
          <main className="hero" style={{ maxWidth: 600, paddingTop: 8 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 700, fontSize: 18 }}>
                {me.username || "user"} <ChevronDown size={18} />
              </div>
              <button style={{ background: "transparent", border: "none" }} onClick={() => go("discover")}><Pencil size={22} /></button>
            </div>
            <input type="text" placeholder="Search messages" style={{ marginBottom: 14 }} />
            {message}{okMessage}
            <div style={{ display: "flex", gap: 14, overflowX: "auto", padding: "4px 0 14px" }}>
              <div style={{ textAlign: "center", minWidth: 74 }}>
                <div style={{ width: 62, height: 62, borderRadius: "50%", background: "#efefef", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto", position: "relative" }}>
                  <Plus size={24} />
                </div>
                <div style={{ fontSize: 12, marginTop: 4 }}>Your note</div>
              </div>
              <div style={{ textAlign: "center", minWidth: 74 }}>
                <div style={{ width: 62, height: 62, borderRadius: "50%", background: "#e0f2fe", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto" }}>
                  <MapPin size={24} color="#0095f6" />
                </div>
                <div style={{ fontSize: 12, marginTop: 4 }}>Map</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>Messages</h3>
              <span style={{ color: "#0095f6", fontWeight: 600, fontSize: 14 }}>Requests</span>
            </div>
            {busy && <p>Loading...</p>}
            {!busy && matchList.length === 0 && <p style={{ color: "#737373", fontSize: 14 }}>No messages yet.</p>}
            <div>
              {matchList.map((m) => {
                const meta = chatMeta[m.id] || {};
                const online = onlineIds.includes(m.id);
                return (
                  <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", cursor: "pointer" }} onClick={() => openChat(m)}>
                    <div style={{ position: "relative" }}>
                      <Avatar url={m.avatar_url} size={54} ring />
                      {online && <span style={{ position: "absolute", bottom: 6, right: 4, width: 12, height: 12, borderRadius: "50%", background: "#22c55e", border: "2px solid #fff" }} />}
                    </div>
                    <div style={{ flex: 1, textAlign: "left", minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{m.username || m.name || "user"}</div>
                      <div style={{ fontSize: 13, color: meta.unread > 0 ? "#111" : "#737373", fontWeight: meta.unread > 0 ? 600 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {meta.lastMsg || "Start chatting"}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 11, color: "#8e8e8e" }}>{meta.time}</div>
                      {meta.unread > 0 && (
                        <span style={{ display: "inline-block", background: "#0095f6", color: "#fff", fontSize: 11, borderRadius: 10, padding: "1px 6px", fontWeight: 700, marginTop: 4 }}>{meta.unread}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {suggestedUsers.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <h4 style={{ margin: "0 0 8px" }}>Accounts to follow</h4>
                {suggestedUsers.map((s) => (
                  <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0" }}>
                    <Avatar url={s.avatar_url} size={44} onClick={() => openUserProfile(s)} />
                    <div style={{ flex: 1, textAlign: "left" }}>
                      <b style={{ fontSize: 14 }}>{s.username || s.name}</b>
                      <div style={{ fontSize: 12, color: "#737373" }}>Suggested for you</div>
                    </div>
                    <button className="start" style={{ padding: "6px 14px", fontSize: 13 }} onClick={() => followUser(s.id)}>Follow</button>
                  </div>
                ))}
              </div>
            )}
          </main>
        )}

        {/* CHAT FULL SCREEN */}
        {page === "chat" && chatWith && (
          <main style={{ position: "fixed", inset: 0, background: "#fff", zIndex: 600, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderBottom: "1px solid #efefef" }}>
              <button onClick={() => go("matches")} style={{ background: "transparent", border: "none", color: "#111" }}><ArrowLeft size={24} /></button>
              <Avatar url={chatWith.avatar_url} size={38} ring onClick={() => chatWith.avatar_url && setFullImage(chatWith.avatar_url)} />
              <div style={{ textAlign: "left" }}>
                <b style={{ fontSize: 15, display: "flex", alignItems: "center", gap: 4 }}>{chatWith.username || chatWith.name || "chat"}</b>
                <div style={{ fontSize: 11, color: "#737373" }}>
                  {typing ? <span style={{ color: "#0095f6" }}>typing...</span> : (onlineIds.includes(chatWith.id) ? "Active now" : "Offline")}
                </div>
              </div>
              <button onClick={() => setOpenMenu(openMenu === "chat" ? null : "chat")} style={{ marginLeft: "auto", background: "transparent", border: "none", color: "#111" }}>
                <MoreHorizontal size={22} />
              </button>
              {openMenu === "chat" && (
                <div style={{ position: "absolute", right: 14, top: 54, background: "#fff", borderRadius: 10, boxShadow: "0 2px 12px rgba(0,0,0,0.18)", padding: 6, zIndex: 700 }}>
                  <button onClick={() => { reportUser(chatWith); setOpenMenu(null); }} style={menuBtnStyle}><Flag size={16} /> Report</button>
                  <button onClick={() => { blockUser(chatWith); setOpenMenu(null); }} style={menuBtnStyle}><Ban size={16} /> Block</button>
                </div>
              )}
            </div>
            {message && <div style={{ padding: "6px 14px" }}>{message}</div>}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px 14px", background: "#fff" }}>
              <div style={{ textAlign: "center", marginBottom: 18 }}>
                <Avatar url={chatWith.avatar_url} size={84} onClick={() => chatWith.avatar_url && setFullImage(chatWith.avatar_url)} />
                <div style={{ fontWeight: 700, marginTop: 8, fontSize: 16 }}>{chatWith.username || chatWith.name}</div>
                <div style={{ color: "#737373", fontSize: 13, marginBottom: 10 }}>@{chatWith.username || "user"}</div>
                <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                  <button className="ig-edit-btn" onClick={() => openUserProfile(chatWith)}>View profile</button>
                  {chatWith.id !== user.id && (
                    !following.includes(chatWith.id) ? (
                      <button className="start" onClick={() => followUser(chatWith.id)}>Follow</button>
                    ) : (
                      <button className="ig-edit-btn" onClick={() => unfollowUser(chatWith.id)}>Following</button>
                    )
                  )}
                </div>
              </div>
              {chatMsgs.map((m) => (
                <div key={m.id} style={{ display: "flex", justifyContent: m.sender === user.id ? "flex-end" : "flex-start", margin: "6px 0" }}>
                  {m.image_url ? (
                    <div style={{ textAlign: m.sender === user.id ? "right" : "left", maxWidth: "72%" }}>
                      <img src={m.image_url} alt="chat" onClick={() => setFullImage(m.image_url)} style={{ width: "100%", borderRadius: 14, cursor: "pointer" }} />
                      <div style={{ fontSize: 10, color: "#8e8e8e" }}>{timeAgo(m.created_at)}</div>
                    </div>
                  ) : (
                    <div style={{ maxWidth: "78%" }}>
                      <span style={{ display: "inline-block", background: m.sender === user.id ? "#0095f6" : "#efefef", color: m.sender === user.id ? "#fff" : "#111", padding: "10px 14px", borderRadius: 20, fontSize: 15, textAlign: "left" }}>{m.body}</span>
                      <div style={{ fontSize: 10, color: "#8e8e8e" }}>{timeAgo(m.created_at)}</div>
                    </div>
                  )}
                </div>
              ))}
              <div ref={endRef} />
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "10px 12px", borderTop: "1px solid #efefef" }}>
              <label style={{ cursor: "pointer", display: "flex", alignItems: "center", color: "#111" }}>
                <Camera size={24} />
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => setChatImage(e.target.files[0])} />
              </label>
              {chatImage && <button className="start" style={{ padding: "4px 10px" }} onClick={sendImage} disabled={chatUploading}>{chatUploading ? "..." : "Send Photo"}</button>}
              <div style={{ flex: 1, display: "flex", alignItems: "center", background: "#efefef", borderRadius: 22, padding: "4px 12px" }}>
                <input type="text" placeholder="Message..." value={chatText}
                  style={{ flex: 1, border: "none", background: "transparent", padding: "8px 0", outline: "none" }}
                  onChange={(e) => { setChatText(e.target.value); setTypingStatus(e.target.value.trim() !== ""); }}
                  onKeyDown={(e) => { if (e.key === "Enter") { sendMsg(); setTypingStatus(false); } }} />
                <button style={{ background: "transparent", border: "none", color: "#0095f6", fontWeight: 700 }} onClick={() => { sendMsg(); setTypingStatus(false); }}>
                  Send
                </button>
              </div>
            </div>
          </main>
        )}

        {/* PROFILE */}
        {page === "profile" && (
          <main className="hero" style={{ maxWidth: 935, position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 700, fontSize: 18 }}>
                {me.username || "user"} {me.is_private && <Lock size={15} />}
              </div>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <button onClick={() => shareProfileLink(user.id)} style={{ background: "transparent", border: "none" }} title="Share profile"><Share2 size={22} /></button>
                <button onClick={() => setOpenMenu(openMenu === "profile" ? null : "profile")} style={{ background: "transparent", border: "none" }}>
                  <Menu size={26} />
                </button>
              </div>
              {openMenu === "profile" && (
                <div style={{ position: "absolute", right: 10, top: 36, background: "#fff", borderRadius: 12, boxShadow: "0 4px 16px rgba(0,0,0,0.2)", padding: 6, zIndex: 100, minWidth: 210 }}>
                  <button onClick={() => { setOpenMenu(null); go("settings"); }} style={menuBtnStyle}><Settings size={18} /> Settings and activity</button>
                  <button onClick={() => { setOpenMenu(null); go("privacy_security"); }} style={menuBtnStyle}><ShieldCheck size={18} /> Privacy & Security</button>
                  <button onClick={() => { setOpenMenu(null); go("privacy"); }} style={menuBtnStyle}><Lock size={18} /> Privacy Policy</button>
                  <button onClick={() => { setOpenMenu(null); go("terms"); }} style={menuBtnStyle}><FileText size={18} /> Terms of Use</button>
                  <button onClick={() => { setOpenMenu(null); handleLogout(); }} style={{ ...menuBtnStyle, color: "#ed4956" }}><LogOut size={18} /> Log out</button>
                </div>
              )}
            </div>

            {message}{okMessage}

            <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 14 }}>
              <div style={{ position: "relative" }}>
                <Avatar url={me.avatar_url} size={86} ring onClick={() => me.avatar_url && setFullImage(me.avatar_url)} />
                <label style={{ position: "absolute", bottom: 0, right: 0, cursor: "pointer" }}>
                  <div style={{ width: 26, height: 26, borderRadius: "50%", background: "#0095f6", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", border: "2px solid #fff" }}>
                    <Plus size={14} />
                  </div>
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => uploadAvatar(e.target.files[0])} disabled={uploading} />
                </label>
              </div>
              <div style={{ flex: 1, textAlign: "left" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <h2 style={{ margin: 0, fontSize: 20 }}>{me.display_name || me.name || "User"}</h2>
                  {me.is_private && <span style={{ background: "#efefef", padding: "2px 8px", borderRadius: 8, fontSize: 11, fontWeight: 600 }}>Private</span>}
                </div>
                <div style={{ fontSize: 13, color: "#737373", marginBottom: 8 }}>@{me.username || "user"}</div>
                <div style={{ display: "flex", gap: 20 }}>
                  <div><b>{myPosts.length}</b> <span style={{ color: "#737373", fontSize: 14 }}>posts</span></div>
                  <div style={{ cursor: "pointer" }} onClick={() => openFollowList("followers")}><b>{followers.length}</b> <span style={{ color: "#737373", fontSize: 14 }}>followers</span></div>
                  <div style={{ cursor: "pointer" }} onClick={() => openFollowList("following")}><b>{following.length}</b> <span style={{ color: "#737373", fontSize: 14 }}>following</span></div>
                </div>
              </div>
            </div>

            <div style={{ textAlign: "left", marginBottom: 12, fontSize: 14 }}>
              {me.bio ? <div>{me.bio}</div> : <span style={{ color: "#0095f6", fontWeight: 600, cursor: "pointer" }} onClick={() => setEditProfile(true)}>Add your bio</span>}
              {me.city && <div style={{ color: "#737373", fontSize: 13 }}>📍 {me.city}</div>}
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <button className="ig-edit-btn" style={{ flex: 1 }} onClick={() => setEditProfile(!editProfile)}>
                {editProfile ? "Close Edit" : "Edit profile"}
              </button>
              <button className="ig-edit-btn" style={{ flex: 1 }} onClick={() => shareProfileLink(user.id)}>Share profile</button>
              <button className="ig-edit-btn" onClick={() => go("discover")}><UserPlus size={18} /></button>
            </div>

            {editProfile && (
              <div className="post" style={{ marginBottom: 16, textAlign: "left" }}>
                <h3 style={{ margin: "0 0 10px", fontSize: 16 }}>Edit Profile</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <label style={{ fontSize: 12, color: "#737373" }}>Display Name</label>
                  <input type="text" value={me.display_name} onChange={(e) => setMe({ ...me, display_name: e.target.value })} placeholder="Display Name" />
                  <label style={{ fontSize: 12, color: "#737373" }}>Username</label>
                  <input type="text" value={me.username} onChange={(e) => setMe({ ...me, username: e.target.value })} placeholder="username" />
                  <label style={{ fontSize: 12, color: "#737373" }}>City</label>
                  <input type="text" value={me.city} onChange={(e) => setMe({ ...me, city: e.target.value })} placeholder="City" />
                  <label style={{ fontSize: 12, color: "#737373" }}>Gender</label>
                  <select value={me.gender} onChange={(e) => setMe({ ...me, gender: e.target.value })}>
                    <option value="">Select Gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                  </select>
                  <label style={{ fontSize: 12, color: "#737373" }}>Bio</label>
                  <input type="text" value={me.bio} onChange={(e) => setMe({ ...me, bio: e.target.value })} placeholder="Write your bio..." />
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid #efefef", marginTop: 4 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>Private Account</div>
                      <div style={{ fontSize: 12, color: "#737373" }}>Only approved followers can see your photos, reels & stories.</div>
                    </div>
                    <input type="checkbox" checked={!!me.is_private} onChange={(e) => setMe({ ...me, is_private: e.target.checked })} style={{ width: 20, height: 20 }} />
                  </div>
                  <button className="start" onClick={saveProfile} disabled={busy}>{busy ? "Saving..." : "Save Changes"}</button>
                </div>
              </div>
            )}

            <div className="ig-tabs" style={{ marginBottom: 12 }}>
              <button className={profileTab === "grid" ? "active" : ""} onClick={() => setProfileTab("grid")}><Grid3x3 size={22} /></button>
              <button className={profileTab === "reels" ? "active" : ""} onClick={() => setProfileTab("reels")}><Clapperboard size={22} /></button>
              <button className={profileTab === "saved" ? "active" : ""} onClick={() => setProfileTab("saved")}><Bookmark size={22} /></button>
            </div>

            {profileTab === "grid" && (
              myPosts.length === 0 ? (
                <div className="ig-empty">
                  <div style={{ fontSize: 40, marginBottom: 8 }}>📷</div>
                  <h3 style={{ margin: "0 0 6px", color: "#111" }}>Share your first photo</h3>
                  <p style={{ fontSize: 13, marginBottom: 14 }}>When you share photos, they will appear on your profile.</p>
                  <button className="ig-create-btn" onClick={() => go("home")}>Share your first photo</button>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
                  {myPosts.map((p) => (
                    <div key={p.id} onClick={() => openPostView(p.id)} style={{ cursor: "pointer", position: "relative", aspectRatio: "1/1", background: "#f2f2f2", overflow: "hidden" }}>
                      {p.image_url && p.post_type === "video" ? (
                        <video src={p.image_url} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : p.image_url ? (
                        <img src={p.image_url} alt="post" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <div style={{ padding: 8, fontSize: 12 }}>{p.caption || "Post"}</div>
                      )}
                      <span style={{ position: "absolute", bottom: 6, left: 6, display: "flex", alignItems: "center", gap: 3, color: "#fff", fontSize: 11, fontWeight: 700, textShadow: "0 1px 3px rgba(0,0,0,0.8)" }}>
                        <Play size={11} fill="#fff" /> {formatViews(p.views || 0)}
                      </span>
                    </div>
                  ))}
                </div>
              )
            )}

            {profileTab === "reels" && (
              myReels.length === 0 ? (
                <div className="ig-empty"><h3>No Reels yet</h3><button className="ig-create-btn" onClick={() => go("reels")}>Create Reel</button></div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
                  {myReels.map((r) => (
                    <div key={r.id} style={{ position: "relative", aspectRatio: "9/16", background: "#000", overflow: "hidden" }}>
                      <video src={r.video_url} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <span style={{ position: "absolute", bottom: 6, left: 6, color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", gap: 3 }}>
                        <Play size={10} fill="#fff" /> {formatViews(r.views || 0)}
                      </span>
                    </div>
                  ))}
                </div>
              )
            )}

            {profileTab === "saved" && (
              <div>
                <h4 style={{ textAlign: "left", margin: "0 0 8px" }}>Saved Posts ({savedPosts.length})</h4>
                {savedPosts.length === 0 ? <p style={{ color: "#737373", fontSize: 13, textAlign: "left" }}>No saved posts.</p> : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4, marginBottom: 18 }}>
                    {savedPosts.map((p) => (
                      <div key={p.id} onClick={() => openPostView(p.id)} style={{ aspectRatio: "1/1", background: "#f2f2f2", overflow: "hidden", cursor: "pointer" }}>
                        {p.image_url ? <img src={p.image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ padding: 8, fontSize: 12 }}>{p.caption}</div>}
                      </div>
                    ))}
                  </div>
                )}
                <h4 style={{ textAlign: "left", margin: "0 0 8px" }}>Saved Reels ({savedReels.length})</h4>
                {savedReels.length === 0 ? <p style={{ color: "#737373", fontSize: 13, textAlign: "left" }}>No saved reels.</p> : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
                    {savedReels.map((r) => (
                      <div key={r.id} style={{ aspectRatio: "9/16", background: "#000", overflow: "hidden" }}>
                        <video src={r.video_url} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        )}

        {/* OTHER USER PROFILE */}
        {page === "userprofile" && (
          <main className="hero" style={{ maxWidth: 935 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <button onClick={() => navigate(-1)} style={backBtnStyle}><ArrowLeft size={22} /></button>
              <b style={{ fontSize: 18 }}>{viewProfile?.username || "Profile"}</b>
            </div>
            {busy && <p>Loading...</p>}
            {message}
            {viewProfile && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 14 }}>
                  <Avatar url={viewProfile.avatar_url} size={86} ring onClick={() => viewProfile.avatar_url && setFullImage(viewProfile.avatar_url)} />
                  <div style={{ flex: 1, textAlign: "left" }}>
                    <h2 style={{ margin: "0 0 4px", fontSize: 19 }}>{viewProfile.display_name || viewProfile.name || "User"}</h2>
                    <div style={{ fontSize: 13, color: "#737373", marginBottom: 8 }}>@{viewProfile.username || "user"}</div>
                    <div style={{ display: "flex", gap: 20 }}>
                      <div><b>{viewProfilePosts.length}</b> <span style={{ color: "#737373", fontSize: 14 }}>posts</span></div>
                      <div><b>{viewProfileFollowers.length}</b> <span style={{ color: "#737373", fontSize: 14 }}>followers</span></div>
                      <div><b>{viewProfileFollowing.length}</b> <span style={{ color: "#737373", fontSize: 14 }}>following</span></div>
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: "left", marginBottom: 14, fontSize: 14 }}>
                  {viewProfile.bio && <div>{viewProfile.bio}</div>}
                  {viewProfile.city && <div style={{ color: "#737373", fontSize: 13 }}>📍 {viewProfile.city}</div>}
                </div>

                {viewProfile.id !== user.id && (
                  <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                    {!following.includes(viewProfile.id) ? (
                      <button className="start" style={{ flex: 1 }} onClick={async () => {
                        await followUser(viewProfile.id);
                        setViewProfileFollowers([...viewProfileFollowers, user.id]);
                        if (viewProfilePrivateLocked) loadOtherProfile(viewProfile.id);
                      }}>Follow</button>
                    ) : (
                      <button className="ig-edit-btn" style={{ flex: 1 }} onClick={() => { unfollowUser(viewProfile.id); setViewProfileFollowers(viewProfileFollowers.filter((id) => id !== user.id)); }}>Following</button>
                    )}
                    <button className="ig-edit-btn" style={{ flex: 1 }} onClick={() => openChat(viewProfile)}>Message</button>
                  </div>
                )}

                {viewProfilePrivateLocked ? (
                  <div style={{ textAlign: "center", padding: "40px 16px" }}>
                    <div style={{ width: 84, height: 84, borderRadius: "50%", border: "2px solid #111", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                      <Lock size={36} color="#111" />
                    </div>
                    <h2 style={{ margin: "0 0 8px", fontSize: 22 }}>This profile is private</h2>
                    <p style={{ color: "#737373", fontSize: 14 }}>Follow this account to see their photos, reels and stories.</p>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
                    {viewProfilePosts.map((p) => (
                      <div key={p.id} onClick={() => openPostView(p.id)} style={{ cursor: "pointer", position: "relative", aspectRatio: "1/1", background: "#f2f2f2", overflow: "hidden" }}>
                        {p.image_url && p.post_type === "video" ? (
                          <video src={p.image_url} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : p.image_url ? (
                          <img src={p.image_url} alt="post" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <div style={{ padding: 8, fontSize: 12 }}>{p.caption || "Post"}</div>
                        )}
                        <span style={{ position: "absolute", bottom: 6, left: 6, color: "#fff", fontSize: 11, fontWeight: 700, textShadow: "0 1px 3px rgba(0,0,0,0.8)" }}>
                          ▶ {formatViews(p.views || 0)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        )}

        {/* POST VIEW */}
        {page === "postview" && (
          <main className="hero" style={{ maxWidth: 600 }}>
            <button onClick={() => navigate(-1)} style={backBtnStyle}><ArrowLeft size={22} /> Back</button>
            {busy && <p>Loading...</p>}
            {message}
            {viewPost && (
              <div className="post" style={{ padding: 0, overflow: "hidden" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 12 }}>
                  <Avatar url={viewPost.profile?.avatar_url} size={38} ring onClick={() => openUserProfile(viewPost.profile)} />
                  <b style={{ cursor: "pointer" }} onClick={() => openUserProfile(viewPost.profile)}>{viewPost.profile?.username || "member"}</b>
                </div>
                {viewPost.image_url && viewPost.post_type === "video" ? (
                  <video src={viewPost.image_url} controls playsInline style={{ width: "100%", background: "#000" }} />
                ) : viewPost.image_url ? (
                  <img src={viewPost.image_url} alt="post" onClick={() => setFullImage(viewPost.image_url)} style={{ width: "100%", cursor: "pointer" }} />
                ) : null}
                <div style={{ padding: 12, textAlign: "left" }}>
                  {viewPost.caption && <p style={{ margin: "0 0 8px", fontSize: 14 }}>{viewPost.caption}</p>}
                  {viewPost.location && <div style={{ fontSize: 12, color: "#737373" }}>📍 {viewPost.location}</div>}
                  <div style={{ display: "flex", gap: 12, marginTop: 8, alignItems: "center", fontSize: 13, color: "#737373" }}>
                    <span>❤️ {postLikes[viewPost.id] || 0} likes</span>
                    <span>▶ {formatViews(viewPost.views || 0)} views</span>
                    <span>{timeAgo(viewPost.created_at)}</span>
                  </div>
                </div>
              </div>
            )}
          </main>
        )}

        {/* SETTINGS & ACTIVITY (Working Subpages) */}
        {page === "settings" && (
          <main className="hero" style={{ maxWidth: 650, textAlign: "left" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <button onClick={() => settingsSub ? setSettingsSub(null) : navigate(-1)} style={backBtnStyle}>
                <ArrowLeft size={22} />
              </button>
              <h2 style={{ margin: 0, fontSize: 18 }}>
                {settingsSub ? settingsSub : "Settings and activity"}
              </h2>
            </div>
            {message}{okMessage}

            {!settingsSub && (
              <div>
                <input type="text" placeholder="Search settings" style={{ marginBottom: 16 }} />
                <div style={{ fontSize: 12, color: "#737373", fontWeight: 700, marginBottom: 6 }}>Your account</div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #efefef", cursor: "pointer" }} onClick={() => setSettingsSub("account")}>
                  <Settings size={22} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Account Center</div>
                    <div style={{ fontSize: 12, color: "#737373" }}>Password, security, personal details</div>
                  </div>
                  <ChevronRight size={18} color="#737373" />
                </div>

                <div style={{ fontSize: 12, color: "#737373", fontWeight: 700, margin: "16px 0 6px" }}>How you use Love Junction</div>
                {[
                  { key: "saved", icon: Bookmark, label: "Saved", desc: "Saved posts, reels and collections" },
                  { key: "archive", icon: Clock, label: "Archive", desc: "Posts and stories you've archived" },
                  { key: "activity", icon: Activity, label: "Your activity", desc: "Likes, comments and interactions" },
                  { key: "notifications", icon: Bell, label: "Notifications", desc: "Push, likes, comments, follows" },
                  { key: "time", icon: Clock, label: "Time management", desc: "Daily limit and reminders" },
                ].map((it) => (
                  <div key={it.key} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #efefef", cursor: "pointer" }} onClick={() => setSettingsSub(it.key)}>
                    <it.icon size={22} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{it.label}</div>
                      <div style={{ fontSize: 12, color: "#737373" }}>{it.desc}</div>
                    </div>
                    <ChevronRight size={18} color="#737373" />
                  </div>
                ))}

                <div style={{ fontSize: 12, color: "#737373", fontWeight: 700, margin: "16px 0 6px" }}>Who can see your content & Security</div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #efefef", cursor: "pointer" }} onClick={() => go("privacy_security")}>
                  <ShieldCheck size={22} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Privacy & Security</div>
                    <div style={{ fontSize: 12, color: "#737373" }}>Private account, blocked users, 18+ safety</div>
                  </div>
                  <ChevronRight size={18} color="#737373" />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #efefef", cursor: "pointer" }} onClick={() => togglePrivateAccount(!me.is_private)}>
                  <Lock size={22} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Account Privacy</div>
                    <div style={{ fontSize: 12, color: "#737373" }}>Currently: {me.is_private ? "Private 🔒" : "Public 🌐"}</div>
                  </div>
                  <span style={{ fontSize: 12, color: "#0095f6", fontWeight: 600 }}>{me.is_private ? "Public बनाएँ" : "Private बनाएँ"}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #efefef", cursor: "pointer" }} onClick={() => go("privacy")}>
                  <Lock size={22} />
                  <div style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>Privacy Policy</div>
                  <ChevronRight size={18} color="#737373" />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #efefef", cursor: "pointer" }} onClick={() => go("terms")}>
                  <FileText size={22} />
                  <div style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>Terms of Use</div>
                  <ChevronRight size={18} color="#737373" />
                </div>
                <div style={{ marginTop: 18 }}>
                  <button className="start" onClick={handleLogout} style={{ width: "100%", background: "#ed4956" }}>Log out</button>
                </div>
              </div>
            )}

            {settingsSub === "account" && (
              <div className="post">
                <h3 style={{ marginTop: 0 }}>Account Center</h3>
                <p style={{ color: "#737373", fontSize: 13 }}>Logged in as: <b>{user.email}</b></p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <button className="ig-edit-btn" onClick={() => { setSettingsSub(null); go("profile"); setEditProfile(true); }}>Edit Profile Details</button>
                  <button className="ig-edit-btn" onClick={async () => {
                    const { error } = await supabase.auth.resetPasswordForEmail(user.email);
                    if (error) setMsg(error.message); else setOkMsg("Password reset link sent to your email!");
                  }}>Send Password Reset Email</button>
                  <button className="ig-edit-btn" onClick={handleLogout}>Log Out</button>
                </div>
              </div>
            )}

            {settingsSub === "saved" && (
              <div className="post">
                <h3 style={{ marginTop: 0 }}>Saved</h3>
                <p style={{ fontSize: 13, color: "#737373" }}>आपकी सेव की हुई पोस्ट्स ({savedPosts.length}) और रील्स ({savedReels.length}) प्रोफाइल के Saved टैब में देखें।</p>
                <button className="start" onClick={() => { setSettingsSub(null); go("profile"); setProfileTab("saved"); }}>Open Saved in Profile</button>
              </div>
            )}

            {settingsSub === "archive" && (
              <div className="post">
                <h3 style={{ marginTop: 0 }}>Archive</h3>
                <p style={{ fontSize: 13, color: "#737373" }}>Deleted या पुरानी पोस्ट्स यहाँ नहीं हैं। भविष्य में Archive किए गए पोस्ट्स यहाँ दिखेंगे।</p>
                <div style={{ fontSize: 13 }}>Total Posts: <b>{myPosts.length}</b> | Total Reels: <b>{myReels.length}</b></div>
              </div>
            )}

            {settingsSub === "activity" && (
              <div className="post">
                <h3 style={{ marginTop: 0 }}>Your Activity</h3>
                <div style={{ fontSize: 14, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div>कुल पोस्ट्स: <b>{myPosts.length}</b></div>
                  <div>कुल रील्स: <b>{myReels.length}</b></div>
                  <div>फॉलोअर्स: <b>{followers.length}</b></div>
                  <div>फॉलोइंग: <b>{following.length}</b></div>
                  <div>सेव्ड पोस्ट्स: <b>{savedPosts.length}</b></div>
                </div>
              </div>
            )}

            {settingsSub === "notifications" && (
              <div className="post">
                <h3 style={{ marginTop: 0 }}>Notification Preferences</h3>
                {[
                  { key: "likes", label: "Likes" },
                  { key: "comments", label: "Comments" },
                  { key: "follows", label: "New Followers" },
                  { key: "stories", label: "Story Replies" },
                ].map((it) => (
                  <div key={it.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #efefef" }}>
                    <span>{it.label}</span>
                    <input type="checkbox" checked={notifPrefs[it.key]} onChange={(e) => setNotifPrefs({ ...notifPrefs, [it.key]: e.target.checked })} style={{ width: 18, height: 18 }} />
                  </div>
                ))}
                <button className="start" style={{ marginTop: 12 }} onClick={() => setOkMsg("Notification settings saved!")}>Save Preferences</button>
              </div>
            )}

            {settingsSub === "time" && (
              <div className="post">
                <h3 style={{ marginTop: 0 }}>Time Management</h3>
                <p style={{ fontSize: 13, color: "#737373" }}>Love Junction को संतुलित तरीके से इस्तेमाल करें। दैनिक रिमाइंडर सेट करें:</p>
                <select defaultValue="60" style={{ marginBottom: 10 }}>
                  <option value="30">30 minutes / day</option>
                  <option value="60">1 hour / day</option>
                  <option value="120">2 hours / day</option>
                  <option value="0">No limit</option>
                </select>
                <button className="start" onClick={() => setOkMsg("Daily reminder set!")}>Set Reminder</button>
              </div>
            )}
          </main>
        )}

        {/* PRIVACY & SECURITY DEDICATED PAGE (18+ Public Social App) */}
        {page === "privacy_security" && (
          <main className="hero" style={{ maxWidth: 650, textAlign: "left" }}>
            <button onClick={() => navigate(-1)} style={backBtnStyle}><ArrowLeft size={22} /> Back</button>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <ShieldCheck size={26} />
              <h2 style={{ margin: 0 }}>Privacy & Security</h2>
            </div>
            {message}{okMessage}

            <div className="post" style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <b style={{ fontSize: 15 }}>Private Account 🔒</b>
                  <div style={{ fontSize: 12, color: "#737373" }}>
                    {me.is_private
                      ? "आपका अकाउंट Private है। सिर्फ आपके followers आपकी posts/reels/stories देख सकते हैं।"
                      : "आपका अकाउंट Public है। कोई भी आपकी पोस्ट्स और रील्स देख सकता है।"}
                  </div>
                </div>
                <input type="checkbox" checked={!!me.is_private} onChange={(e) => togglePrivateAccount(e.target.checked)} style={{ width: 22, height: 22 }} />
              </div>
            </div>

            <div className="post" style={{ marginBottom: 14 }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>Blocked Accounts ({blockedUsersList.length})</h3>
              {blockedUsersList.length === 0 ? (
                <p style={{ fontSize: 13, color: "#737373" }}>कोई भी ब्लॉक किया हुआ यूज़र नहीं है।</p>
              ) : (
                blockedUsersList.map((b) => (
                  <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #efefef" }}>
                    <Avatar url={b.avatar_url} size={40} />
                    <div style={{ flex: 1 }}>
                      <b style={{ fontSize: 14 }}>{b.username || b.name}</b>
                      <div style={{ fontSize: 12, color: "#737373" }}>@{b.username}</div>
                    </div>
                    <button className="ig-edit-btn" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => unblockUser(b.id)}>
                      <Unlock size={14} /> Unblock
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="post" style={{ marginBottom: 14 }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>Login & Security</h3>
              <div style={{ fontSize: 13, color: "#737373", marginBottom: 8 }}>Email: <b>{user.email}</b></div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="ig-edit-btn" onClick={async () => {
                  const { error } = await supabase.auth.resetPasswordForEmail(user.email);
                  if (error) setMsg(error.message); else setOkMsg("Password reset link भेज दिया गया है!");
                }}><Key size={15} /> Change Password</button>
                <button className="ig-edit-btn" onClick={handleLogout}><LogOut size={15} /> Logout All</button>
              </div>
            </div>

            <div className="post">
              <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>18+ Safety & Public Community Guidelines</h3>
              <ul style={{ paddingLeft: 18, fontSize: 13, color: "#333", lineHeight: 1.6 }}>
                <li>Love Junction एक <b>18+ Public Social Media Platform</b> है। नाबालिग अकाउंट प्रतिबंधित हैं।</li>
                <li>किसी भी प्रकार की हेरेसमेंट, धमकी, अश्लील सामग्री या फेक प्रोफाइल की अनुमति नहीं है।</li>
                <li>अपनी निजी जानकारी (OTP, पासवर्ड, बैंक डिटेल) किसी से साझा न करें।</li>
                <li>किसी भी गलत यूज़र को <b>Report</b> या <b>Block</b> करें — Admin टीम 24 घंटे में कार्रवाई करेगी।</li>
                <li>आपका डेटा Supabase RLS सुरक्षा के साथ सुरक्षित रहता है और आप कभी भी अपनी प्रोफाइल/पोस्ट डिलीट कर सकते हैं।</li>
              </ul>
            </div>
          </main>
        )}

        {/* PRIVACY POLICY */}
        {page === "privacy" && (
          <main className="hero" style={{ maxWidth: 650, textAlign: "left" }}>
            <button onClick={() => navigate(-1)} style={backBtnStyle}><ArrowLeft size={22} /> Back</button>
            <h2>Privacy Policy</h2>
            <p style={{ color: "#737373", fontSize: 13 }}>Last updated: December 2026</p>
            <p style={{ fontSize: 14, lineHeight: 1.6 }}><b>Love Junction</b> एक 18+ Public Social Media Platform है। हम आपका नाम, ईमेल, जन्मतिथि (18+ वेरिफिकेशन हेतु), शहर, बायो और अपलोड किया गया कंटेंट (फोटो/वीडियो/रील्स) सुरक्षित Supabase डेटाबेस में RLS (Row Level Security) के साथ स्टोर करते हैं। आपका डेटा किसी तीसरे पक्ष को नहीं बेचा जाता। आप कभी भी अपनी प्रोफाइल एडिट या डिलीट कर सकते हैं।</p>
          </main>
        )}

        {/* TERMS OF USE */}
        {page === "terms" && (
          <main className="hero" style={{ maxWidth: 650, textAlign: "left" }}>
            <button onClick={() => navigate(-1)} style={backBtnStyle}><ArrowLeft size={22} /> Back</button>
            <h2>Terms of Use</h2>
            <p style={{ color: "#737373", fontSize: 13 }}>Last updated: December 2026</p>
            <p style={{ fontSize: 14, lineHeight: 1.6 }}>1. प्लेटफ़ॉर्म का उपयोग केवल 18 वर्ष या उससे अधिक आयु के यूज़र्स के लिए है। 2. किसी भी प्रकार की अश्लील सामग्री, बुलिंग, हैट स्पीच या फेक प्रोफाइल पर अकाउंट बैन किया जाएगा। 3. प्लेटफ़ॉर्म "as is" उपलब्ध है। 4. नियम तोड़ने पर Admin बिना पूर्व सूचना के कंटेंट हटा सकता है।</p>
          </main>
        )}

        {/* ADMIN */}
        {page === "admin" && isAdmin && (
          <main className="hero" style={{ maxWidth: 700 }}>
            <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}><Shield size={24} /> Admin Dashboard</h2>
            {message}{okMessage}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", margin: "12px 0" }}>
              {[
                { label: "Users", value: adminStats.users },
                { label: "Posts", value: adminStats.posts },
                { label: "Reels", value: adminStats.reels },
                { label: "Reports", value: adminStats.reports },
                { label: "Banned", value: adminStats.banned },
              ].map((s) => (
                <div key={s.label} style={{ background: "#fafafa", border: "1px solid #efefef", borderRadius: 12, padding: "12px 18px", minWidth: 100 }}>
                  <div style={{ fontSize: 12, color: "#737373" }}>{s.label}</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>{s.value}</div>
                </div>
              ))}
            </div>
            {!busy && (
              <div style={{ textAlign: "left" }}>
                <h3>Reports</h3>
                {adminReports.length === 0 && <p style={{ color: "#737373", fontSize: 13 }}>No reports.</p>}
                {adminReports.map((r) => (
                  <div key={r.id} className="post" style={{ marginBottom: 8 }}>
                    <div style={{ fontSize: 13 }}><b>Reporter:</b> {r.reporter} → <b>Reported:</b> {r.reported}</div>
                    {r.reason && <div style={{ fontSize: 13 }}><b>Reason:</b> {r.reason}</div>}
                    {r.post_id && <button className="start" style={{ marginTop: 6, background: "#ed4956", padding: "5px 10px", fontSize: 12 }} onClick={() => deleteReportedPost(r.post_id)}>Delete Post</button>}
                  </div>
                ))}
                <h3 style={{ marginTop: 18 }}>Users</h3>
                {adminUsers.map((u) => (
                  <div key={u.id} className="post" style={{ marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ textAlign: "left" }}>
                      <b>{u.display_name || u.name || "No name"}</b> {u.is_banned && <span style={{ color: "#ed4956", fontSize: 11 }}>BANNED</span>}
                      <div style={{ fontSize: 12, color: "#737373" }}>@{u.username || "user"} • {u.city || "-"}</div>
                    </div>
                    {!u.is_banned ? (
                      <button className="ig-edit-btn" style={{ background: "#ed4956", color: "#fff", padding: "5px 10px", fontSize: 12 }} onClick={() => banUser(u)}>Ban</button>
                    ) : (
                      <button className="ig-edit-btn" style={{ padding: "5px 10px", fontSize: 12 }} onClick={() => unbanUser(u)}>Unban</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </main>
        )}
      </div>

      {/* Followers/Following Modal */}
      {followListOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 2500, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
          onClick={() => setFollowListOpen(null)}>
          <div style={{ background: "#fff", borderRadius: 16, maxWidth: 400, width: "100%", maxHeight: "80vh", overflowY: "auto", padding: 16 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <button onClick={() => setFollowListOpen(null)} style={{ background: "transparent", border: "none" }}><ArrowLeft size={22} /></button>
              <h3 style={{ margin: 0 }}>{followListOpen === "followers" ? "Followers" : "Following"}</h3>
            </div>
            {followListData.length === 0 && <p style={{ color: "#737373" }}>No one here yet.</p>}
            {followListData.map((u) => (
              <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #efefef", cursor: "pointer" }}
                onClick={() => { setFollowListOpen(null); openUserProfile(u); }}>
                <Avatar url={u.avatar_url} size={44} />
                <div style={{ textAlign: "left" }}>
                  <b>@{u.username || u.name || "user"}</b>
                  <div style={{ fontSize: 12, color: "#737373" }}>{u.display_name || ""} {u.city ? "• " + u.city : ""}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Nav (hidden on Reels & Chat) */}
      {!hideChrome && (
        <nav className="ig-bottom-nav">
          {bottomNavItems.map(({ key, label, Icon }) => (
            <button key={key} className={page === key ? "active" : ""} onClick={() => go(key)}>
              <div style={{ position: "relative" }}>
                <Icon size={22} />
                {key === "likes" && unreadNotifs > 0 && (
                  <span style={{ position: "absolute", top: -3, right: -6, width: 8, height: 8, borderRadius: "50%", background: "#ed4956" }} />
                )}
                {key === "profile" && me.avatar_url && (
                  <img src={me.avatar_url} alt="" style={{ position: "absolute", inset: -2, width: 26, height: 26, borderRadius: "50%", objectFit: "cover", border: "1px solid #111" }} />
                )}
              </div>
              <span>{label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

// ===== Likes Panel =====
function LikesPanel({ user, onOpenProfile }) {
  const [received, setReceived] = useState([]);
  const [given, setGiven] = useState([]);
  const [tab, setTab] = useState("received");

  useEffect(() => {
    (async () => {
      const { data: myPosts } = await supabase.from("posts").select("id").eq("user_id", user.id);
      const myPostIds = (myPosts || []).map((p) => p.id);
      if (myPostIds.length > 0) {
        const { data: likes } = await supabase.from("post_likes").select("user_id, post_id, created_at")
          .in("post_id", myPostIds).order("created_at", { ascending: false });
        const uids = [...new Set((likes || []).map((l) => l.user_id))];
        let map = {};
        if (uids.length > 0) {
          const { data: profs } = await supabase.from("profiles").select("id, username, display_name, name, avatar_url").in("id", uids);
          (profs || []).forEach((p) => { map[p.id] = p; });
        }
        setReceived((likes || []).map((l) => ({ ...l, profile: map[l.user_id] || {} })));
      }
    })();
  }, [user]);

  return (
    <div>
      <div className="ig-tabs" style={{ marginBottom: 10, border: "none" }}>
        <button className={tab === "received" ? "active" : ""} onClick={() => setTab("received")}>Likes Received</button>
        <button className={tab === "given" ? "active" : ""} onClick={() => setTab("given")}>Likes Given</button>
      </div>
      {tab === "received" && (
        <div>
          {received.length === 0 && <p style={{ color: "#737373", fontSize: 13 }}>No likes yet.</p>}
          {received.map((l, idx) => (
            <div key={idx} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #efefef", cursor: "pointer" }}
              onClick={() => onOpenProfile(l.profile)}>
              <Avatar url={l.profile?.avatar_url} size={40} />
              <div style={{ textAlign: "left", fontSize: 13 }}>
                <b>@{l.profile?.username || l.profile?.name || "user"}</b> liked your post ❤️
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === "given" && (
        <p style={{ color: "#737373", fontSize: 13 }}>आपने जिन पोस्ट्स को लाइक किया है वो फीड में दिखते हैं।</p>
      )}
    </div>
  );
}

// ===== Story Viewer =====
function StoryViewer({
  viewingStory, user, storyStats, storyLikes, storyReplies,
  storyReplyText, setStoryReplyText, onLike, onReply, onNext, onPrev, onClose, onDelete,
  openMenu, setOpenMenu
}) {
  const touchStartX = useRef(0);
  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (dx < -60) onNext();
    if (dx > 60) onPrev();
  };

  return (
    <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.94)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div style={{ display: "flex", gap: 4, width: "92%", maxWidth: 420, marginBottom: 10 }}>
        {viewingStory.items.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= viewingStory.index ? "#fff" : "rgba(255,255,255,0.3)" }} />
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#fff", width: "92%", maxWidth: 420, marginBottom: 8 }}>
        <Avatar url={viewingStory.user.avatar_url} size={36} />
        <b>@{viewingStory.user.username || viewingStory.user.name || "member"}</b>
        {viewingStory.user.id === user.id && (
          <span style={{ fontSize: 11, color: "#ddd", marginLeft: 6, display: "flex", alignItems: "center", gap: 6 }}>
            <span><Eye size={11} /> {storyStats.views.length}</span>
            <span><Heart size={11} /> {storyStats.likes.length}</span>
            <span><MessageCircle size={11} /> {storyStats.replies.length}</span>
          </span>
        )}
        <span style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          {viewingStory.user.id === user.id && (
            <button onClick={() => setOpenMenu(openMenu === "story" ? null : "story")} style={{ background: "transparent", border: "none", color: "#fff" }}>
              <MoreHorizontal size={20} />
            </button>
          )}
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#fff" }}>
            <X size={22} />
          </button>
        </span>
      </div>
      <div style={{ width: "92%", maxWidth: 420, flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {viewingStory.items[viewingStory.index].media_type === "video" ? (
          <video src={viewingStory.items[viewingStory.index].media_url} controls autoPlay style={{ maxWidth: "100%", maxHeight: "68vh", borderRadius: 12 }} />
        ) : (
          <img src={viewingStory.items[viewingStory.index].media_url} alt="story" style={{ maxWidth: "100%", maxHeight: "68vh", borderRadius: 12 }} />
        )}
      </div>
      <div style={{ width: "92%", maxWidth: 420, display: "flex", gap: 8, padding: "10px 0" }}>
        <input type="text" placeholder="Reply to story..." value={storyReplyText} onChange={(e) => setStoryReplyText(e.target.value)}
          style={{ flex: 1, padding: "10px 14px", borderRadius: 22, border: "1px solid rgba(255,255,255,0.4)", background: "transparent", color: "#fff", fontSize: 14 }} />
        <button onClick={() => onReply(viewingStory.items[viewingStory.index].id)} style={{ background: "#0095f6", color: "#fff", border: "none", borderRadius: 22, padding: "10px 16px", fontWeight: 600 }}>Send</button>
        <button onClick={() => onLike(viewingStory.items[viewingStory.index].id)} style={{ background: "transparent", border: "none" }}>
          <Heart size={26} fill={storyLikes.includes(user.id) ? "#ed4956" : "none"} color={storyLikes.includes(user.id) ? "#ed4956" : "#fff"} />
        </button>
      </div>
    </div>
  );
}

// ===== Reels Full Screen with Scroll Snap =====
function ReelsFullScreen({
  reels, user, me, reelLikes, reelLikedByMe, savedReelIds, following,
  onLike, onSave, onShare, onComment, reelCommentsMap,
  reelCommentText, setReelCommentText, addReelComment, onFollow, onUnfollow,
  onOpenProfile, onDelete, onReport, onBlock, openMenu, setOpenMenu, busy,
  reelVideoFile, setReelVideoFile, reelCaption, setReelCaption,
  reelUploading, uploadReel, onTrackView, onBack, onOpenImage
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (reels.length > 0) onTrackView(reels[activeIndex].id);
    // eslint-disable-next-line
  }, [activeIndex, reels.length]);

  const handleScroll = (e) => {
    const h = e.currentTarget.clientHeight;
    const idx = Math.round(e.currentTarget.scrollTop / h);
    if (idx !== activeIndex && idx >= 0 && idx < reels.length) {
      setActiveIndex(idx);
    }
  };

  return (
    <div className="reels-scroll" ref={containerRef} onScroll={handleScroll}>
      {/* Top Overlay */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 20, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", background: "linear-gradient(to bottom, rgba(0,0,0,0.65), transparent)" }}>
        <button onClick={onBack} style={{ background: "transparent", border: "none", color: "#fff" }}><ArrowLeft size={24} /></button>
        <div style={{ display: "flex", alignItems: "center", gap: 14, color: "#fff", fontWeight: 700, fontSize: 17 }}>
          <span>Reels</span>
          <span style={{ opacity: 0.7, fontWeight: 500 }}>Friends</span>
          <Avatar url={me?.avatar_url} size={28} />
        </div>
        <button onClick={() => setShowUpload(!showUpload)} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", borderRadius: 16, padding: "6px 10px" }}>
          <Plus size={18} />
        </button>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div style={{ position: "fixed", top: 58, left: 16, right: 16, zIndex: 30, background: "#fff", borderRadius: 14, padding: 14, color: "#111", textAlign: "left", boxShadow: "0 6px 24px rgba(0,0,0,0.4)" }}>
          <h4 style={{ margin: "0 0 8px" }}>Upload Reel</h4>
          <input type="file" accept="video/*" onChange={(e) => setReelVideoFile(e.target.files[0])} style={{ marginBottom: 8 }} />
          <input type="text" placeholder="Write a caption..." value={reelCaption} onChange={(e) => setReelCaption(e.target.value)} style={{ marginBottom: 8 }} />
          <div style={{ display: "flex", gap: 8 }}>
            <button className="start" style={{ flex: 1 }} onClick={async () => { await uploadReel(); setShowUpload(false); }} disabled={reelUploading}>
              {reelUploading ? "Uploading..." : "Post Reel"}
            </button>
            <button className="ig-edit-btn" onClick={() => setShowUpload(false)}>Cancel</button>
          </div>
        </div>
      )}

      {busy && <div style={{ height: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>Loading reels...</div>}
      {!busy && reels.length === 0 && (
        <div style={{ height: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff", gap: 12 }}>
          <Clapperboard size={48} />
          <div>No reels yet</div>
          <button className="start" onClick={() => setShowUpload(true)}>Upload First Reel</button>
        </div>
      )}

      {reels.map((r, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div key={r.id} className="reel-slide">
            <video
              src={r.video_url}
              loop
              playsInline
              autoPlay={isActive}
              muted={muted}
              onClick={(e) => { if (e.target.paused) e.target.play(); else e.target.pause(); }}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />

            {/* Right action bar */}
            <div style={{ position: "absolute", right: 12, bottom: 95, display: "flex", flexDirection: "column", gap: 18, alignItems: "center", color: "#fff", zIndex: 15 }}>
              <button onClick={() => onLike(r.id)} style={{ background: "transparent", border: "none", color: "#fff", textAlign: "center" }}>
                <Heart size={30} fill={reelLikedByMe.includes(r.id) ? "#ed4956" : "none"} color={reelLikedByMe.includes(r.id) ? "#ed4956" : "#fff"} />
                <div style={{ fontSize: 11, fontWeight: 600 }}>{reelLikes[r.id] || 0}</div>
              </button>
              <button onClick={() => onComment(r.id)} style={{ background: "transparent", border: "none", color: "#fff", textAlign: "center" }}>
                <MessageCircle size={28} />
                <div style={{ fontSize: 11, fontWeight: 600 }}>{(reelCommentsMap[r.id] || []).length || 0}</div>
              </button>
              <button onClick={() => onShare(r)} style={{ background: "transparent", border: "none", color: "#fff", textAlign: "center" }}>
                <Repeat size={28} />
                <div style={{ fontSize: 11, fontWeight: 600 }}>Repost</div>
              </button>
              <button onClick={() => onShare(r)} style={{ background: "transparent", border: "none", color: "#fff", textAlign: "center" }}>
                <Send size={26} />
                <div style={{ fontSize: 11, fontWeight: 600 }}>Share</div>
              </button>
              <button onClick={() => onSave(r.id)} style={{ background: "transparent", border: "none", color: "#fff", textAlign: "center" }}>
                <Bookmark size={26} fill={savedReelIds.includes(r.id) ? "#fff" : "none"} />
              </button>
              <button onClick={() => setMuted(!muted)} style={{ background: "rgba(0,0,0,0.4)", border: "none", color: "#fff", borderRadius: "50%", padding: 6 }}>
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <button onClick={() => setOpenMenu(openMenu === "reel-" + r.id ? null : "reel-" + r.id)} style={{ background: "transparent", border: "none", color: "#fff" }}>
                <MoreHorizontal size={24} />
              </button>
              {openMenu === "reel-" + r.id && (
                <div style={{ position: "absolute", right: 40, bottom: 40, background: "#fff", borderRadius: 10, padding: 6, zIndex: 60, minWidth: 140 }}>
                  {r.user_id === user.id ? (
                    <button onClick={() => { onDelete(r.id); setOpenMenu(null); }} style={{ ...menuBtnStyle, color: "#ed4956" }}><Trash2 size={15} /> Delete</button>
                  ) : (
                    <>
                      <button onClick={() => { onReport(r.profile); setOpenMenu(null); }} style={menuBtnStyle}><Flag size={15} /> Report</button>
                      <button onClick={() => { onBlock(r.profile); setOpenMenu(null); }} style={menuBtnStyle}><Ban size={15} /> Block</button>
                    </>
                  )}
                  <button onClick={() => setOpenMenu(null)} style={menuBtnStyle}><X size={15} /> Cancel</button>
                </div>
              )}
            </div>

            {/* Bottom-left info */}
            <div style={{ position: "absolute", bottom: 64, left: 14, right: 76, color: "#fff", textShadow: "0 1px 4px rgba(0,0,0,0.8)", textAlign: "left", zIndex: 15 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <Avatar url={r.profile?.avatar_url} size={38} ring onClick={() => onOpenProfile(r.profile)} />
                <b style={{ cursor: "pointer" }} onClick={() => onOpenProfile(r.profile)}>@{r.profile?.username || r.profile?.name || "user"}</b>
                {r.user_id !== user.id && (
                  !following.includes(r.user_id) ? (
                    <button onClick={() => onFollow(r.user_id)} style={{ background: "transparent", color: "#fff", border: "1px solid #fff", borderRadius: 8, padding: "3px 10px", fontSize: 12, fontWeight: 600 }}>Follow</button>
                  ) : (
                    <button onClick={() => onUnfollow(r.user_id)} style={{ background: "rgba(255,255,255,0.25)", color: "#fff", border: "none", borderRadius: 8, padding: "3px 10px", fontSize: 12, fontWeight: 600 }}>Following</button>
                  )
                )}
              </div>
              {r.caption && <div style={{ fontSize: 13, marginBottom: 4 }}>{r.caption}</div>}
              <div style={{ fontSize: 11, opacity: 0.85, display: "flex", alignItems: "center", gap: 6 }}>
                <Play size={11} /> {formatViews(r.views || 0)} views
              </div>
            </div>

            {/* Bottom comment bar */}
            <div style={{ position: "absolute", bottom: 10, left: 14, right: 14, display: "flex", alignItems: "center", background: "rgba(0,0,0,0.55)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 24, padding: "8px 14px", zIndex: 15 }}>
              <input
                type="text"
                placeholder="Add a comment..."
                value={reelCommentText}
                onChange={(e) => setReelCommentText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") addReelComment(r.id); }}
                style={{ flex: 1, background: "transparent", border: "none", color: "#fff", outline: "none", fontSize: 14 }}
              />
              <button onClick={() => addReelComment(r.id)} style={{ background: "transparent", border: "none", color: "#0095f6", fontWeight: 700 }}>Post</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default App;