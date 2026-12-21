import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home, Search, Clapperboard, Heart, User, Bell, Send, Shield, LogOut,
  Grid3x3, Trash2, UserPlus, Bookmark, MessageCircle, Share2, ArrowLeft, MapPin, Play,
  Settings, Lock, FileText, Flag, Ban, X, Camera, Video, MoreHorizontal, Plus,
  Pencil, Check, Eye, Smile, Repeat, ChevronRight, Menu, MapPin as MapIcon,
  Clock, Activity, Globe, Users, Star, Sliders
} from "lucide-react";
import "./index.css";
import { supabase } from "./supabaseClient";

function formatViews(num) {
  if (!num || num < 1) return "0";
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return String(num);
}

function Avatar({ url, size = 80, ring = false }) {
  const inner = url ? (
    <img src={url} alt="avatar" style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover" }} />
  ) : (
    <div style={{ width: size, height: size, borderRadius: "50%", background: "#f3e5f5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.5 }}>💜</div>
  );
  if (ring) {
    return (
      <div style={{ width: size + 8, height: size + 8, borderRadius: "50%", padding: 3, background: "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {inner}
      </div>
    );
  }
  return inner;
}

const menuBtnStyle = { background: "transparent", border: "none", padding: "10px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left", fontSize: 15, color: "#111", whiteSpace: "nowrap" };
const backBtnStyle = { background: "transparent", border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", marginBottom: 10, color: "#111" };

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
  const [me, setMe] = useState({ name: "", username: "", display_name: "", city: "", bio: "", gender: "", avatar_url: "", is_banned: false });
  const [uploading, setUploading] = useState(false);
  const [editProfile, setEditProfile] = useState(false);
  const [profileTab, setProfileTab] = useState("grid");

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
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
  const [reelCommentsOpen, setReelCommentsOpen] = useState(null);
  const [reelCommentsMap, setReelCommentsMap] = useState({});
  const [reelCommentText, setReelCommentText] = useState("");
  const [savedReelIds, setSavedReelIds] = useState([]);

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
  }, [user]);

  useEffect(() => {
    if (!user) return;
    if (page === "discover") { loadTrending(); }
    if (page === "matches") loadMatches();
    if (page === "profile") { loadProfile(); loadMyPosts(); loadMyReels(); loadSavedReels(); loadFollowing(); }
    if (page === "admin") loadAdmin();
    if (page === "home" || page === "likes") { loadFeed(true); if (page === "home") loadStories(); }
    if (page === "notifications") loadNotifs();
    if (page === "reels") loadReels();
    if (page === "userprofile" && urlUserId) loadOtherProfile(urlUserId);
    if (page === "postview" && urlPostId) loadPostView(urlPostId);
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

  const go = (p) => { setMsg(""); setOkMsg(""); setOpenMenu(null); setViewProfile(null); setViewPost(null); setFullImage(null); setFollowListOpen(null); navigate("/" + p); };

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
    const { data: prof } = await supabase.from("profiles").select("is_banned").eq("id", data.user.id).single();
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
    const { data } = await supabase.from("profiles")
      .select("name, username, display_name, age, city, bio, gender, avatar_url, is_banned")
      .eq("id", user.id).single();
    if (data) setMe({
      name: data.name || "", username: data.username || "", display_name: data.display_name || "",
      age: data.age || "", city: data.city || "", bio: data.bio || "",
      gender: data.gender || "", avatar_url: data.avatar_url || "", is_banned: data.is_banned || false
    });
  };

  const saveProfile = async () => {
    setBusy(true); setMsg(""); setOkMsg("");
    const uname = me.username.trim().toLowerCase().replace(/\s+/g, "");
    if (uname && !/^[a-z0-9._]+$/.test(uname)) {
      setBusy(false); return setMsg("Username can use only letters, numbers, dot or underscore.");
    }
    const { error } = await supabase.from("profiles").update({
      name: me.name.trim(), display_name: me.display_name.trim(),
      username: uname, city: me.city.trim(), bio: me.bio.trim(), gender: me.gender
    }).eq("id", user.id);
    setBusy(false);
    if (error) return setMsg(error.message);
    setOkMsg("Profile saved!"); setEditProfile(false); loadProfile();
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
    setOkMsg("Photo uploaded!");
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
    setNotifs((data || []).map((n) => ({ ...n, actor: profilesMap[n.actor_id] || {} })));
    setBusy(false);
  };

  const markAllRead = async () => {
    await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false);
    loadNotifs();
  };

  const reportUser = async (p) => {
    const reason = window.prompt("Why are you reporting?");
    if (reason === null) return;
    const { error } = await supabase.from("reports").insert({ reporter: user.id, reported: p.id, reason: reason.trim() });
    if (error) return setMsg(error.message);
    setOkMsg("Report submitted.");
  };

  const blockUser = async (p) => {
    if (!window.confirm("Block this user?")) return;
    const { error } = await supabase.from("blocks").insert({ blocker: user.id, blocked: p.id });
    if (error && error.code !== "23505") return setMsg(error.message);
    setMatchList((l) => l.filter((x) => x.id !== p.id));
    setChatWith(null); go("matches");
  };

  const getBlockedIds = async () => {
    const { data } = await supabase.from("blocks").select("blocked").eq("blocker", user.id);
    return (data || []).map((r) => r.blocked);
  };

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
        .select("id, sender, body, created_at")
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
        lastMsg: last ? (last.body || "Photo") : "",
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

  const deleteReportedPost = async (postId) => {
    if (!window.confirm("Delete this reported post?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", postId);
    if (error) return setMsg(error.message);
    await logAdminAction("delete_post", "post", postId, "Deleted reported post");
    setOkMsg("Post deleted."); loadAdmin();
  };

  const loadOtherProfile = async (uid) => {
    setBusy(true); setMsg("");
    const { data: prof, error } = await supabase.from("profiles")
      .select("id, name, username, display_name, age, city, bio, gender, avatar_url").eq("id", uid).single();
    if (error || !prof) { setBusy(false); setViewProfile(null); return setMsg("Profile not found."); }
    setViewProfile(prof);
    const { data: posts } = await supabase.from("posts").select("id, caption, image_url, location, created_at, views, post_type")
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
    setStoryFile(null); setOkMsg("Story shared!"); loadStories();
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
    setReelVideoFile(null); setReelCaption(""); setOkMsg("Reel posted!"); loadReels();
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
      setOkMsg("Reel link copied!");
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

  const message = msg ? (<p style={{ color: "#d6336c", fontWeight: 600, margin: "6px 0" }}>{msg}</p>) : null;
  const okMessage = okMsg ? (<p style={{ color: "#7c3aed", fontWeight: 700, margin: "6px 0" }}>{okMsg}</p>) : null;

  const bottomNavItems = [
    { key: "home", label: "Home", Icon: Home },
    { key: "discover", label: "Search", Icon: Search },
    { key: "reels", label: "Reels", Icon: Clapperboard },
    { key: "likes", label: "Likes", Icon: Heart },
    { key: "profile", label: "Profile", Icon: User },
  ];

  if (!user) {
    return (
      <div className="app">
        <main className="hero">
          <div className="heart">💗</div>
          <h1>Love Junction</h1>
          <p>{authMode === "login" ? "Welcome back" : "Create your account"}</p>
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

  return (
    <div className="app" style={{ paddingBottom: 70 }}>
      <aside className="ig-sidebar">
        <div className="ig-logo" style={{ paddingLeft: 10, marginBottom: 12 }} onClick={() => go("home")}>Love Junction 💗</div>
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
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button className="ig-topbar-btn" onClick={() => go("matches")} style={{ position: "relative", color: "#111" }}>
              <Send size={22} />
              {unreadCount > 0 && (
                <span style={{ position: "absolute", top: -4, right: -6, background: "#e91e63", color: "#fff",
                  fontSize: 10, padding: "1px 5px", borderRadius: 10, fontWeight: 700 }}>{unreadCount}</span>
              )}
            </button>
            <button className="ig-topbar-btn" onClick={() => go("notifications")} style={{ color: "#111" }}><Bell size={22} /></button>
          </div>
        </div>

        {/* HOME */}
        {page === "home" && (
          <main className="hero" onTouchStart={(e) => { window.__swipeX = e.touches[0].clientX; }}
            onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - window.__swipeX; if (dx < -80) go("matches"); }}>
            {message}{okMessage}
            <div style={{ maxWidth: 600, margin: "0 auto 12px" }}>
              <div style={{ display: "flex", gap: 12, overflowX: "auto", padding: "12px 8px" }}>
                <div style={{ textAlign: "center", minWidth: 72 }}>
                  <label style={{ cursor: "pointer" }}>
                    <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#f3e5f5",
                      display: "flex", alignItems: "center", justifyContent: "center", border: "3px solid #9c27b0" }}>
                      <Plus size={28} color="#9c27b0" />
                    </div>
                    <input type="file" accept="image/*,video/*" style={{ display: "none" }} onChange={(e) => setStoryFile(e.target.files[0])} />
                  </label>
                  <small>Your Story</small>
                </div>
                {storyFile && (
                  <div style={{ textAlign: "center", minWidth: 100 }}>
                    <div style={{ fontSize: 12 }}>{storyFile.name.slice(0, 12)}...</div>
                    <button onClick={uploadStory} disabled={storyUploading}>{storyUploading ? "Uploading..." : "Post Story"}</button>
                  </div>
                )}
                {stories.map((g) => (
                  <div key={g.user.id} style={{ textAlign: "center", cursor: "pointer", minWidth: 72 }} onClick={() => openStoryViewer(g, 0)}>
                    <div style={{ display: "inline-block" }}>
                      <Avatar url={g.user.avatar_url} size={58} ring />
                    </div>
                    <small>{g.user.id === user.id ? "You" : (g.user.username || g.user.name?.split(" ")[0] || "User")}</small>
                  </div>
                ))}
              </div>
            </div>

            <div className="form">
              <h3>Create New Post</h3>
              <input type="text" placeholder="What's on your mind? Use #hashtags" value={postCaption} onChange={(e) => setPostCaption(e.target.value)} />
              <input type="text" placeholder="Add location (optional)" value={postLocation} onChange={(e) => setPostLocation(e.target.value)} />
              <div style={{ display: "flex", gap: 8 }}>
                <label className="start" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, flex: 1 }}>
                  <Camera size={18} /> {postImage ? postImage.name : "Add Photo"}
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => { setPostImage(e.target.files[0]); setPostVideo(null); }} disabled={uploadingPost} />
                </label>
                <label className="start" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, flex: 1 }}>
                  <Video size={18} /> {postVideo ? postVideo.name : "Add Video"}
                  <input type="file" accept="video/*" style={{ display: "none" }} onChange={(e) => { setPostVideo(e.target.files[0]); setPostImage(null); }} disabled={uploadingPost} />
                </label>
              </div>
              <button className="start" onClick={createPost} disabled={uploadingPost}>{uploadingPost ? "Please wait..." : "Share Post"}</button>
            </div>

            <div className="ig-tabs" style={{ maxWidth: 420, margin: "10px auto" }}>
              <button className={feedFilter === "all" ? "active" : ""} onClick={() => { setFeedFilter("all"); loadFeed(true); }}>For You</button>
              <button className={feedFilter === "following" ? "active" : ""} onClick={() => { setFeedFilter("following"); loadFeed(true); }}>Following</button>
            </div>

            {busy && feedPosts.length === 0 && <p>Loading feed...</p>}
            {!busy && feedPosts.length === 0 && <p>No posts yet. Be the first to share!</p>}

            {feedPosts.map((p) => {
              const liked = likedByMe.includes(p.id);
              const count = postLikes[p.id] || 0;
              const mine = p.user_id === user.id;
              return (
                <div key={p.id} className="post" style={{ maxWidth: 420, margin: "12px auto", position: "relative" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <div style={{ cursor: "pointer" }} onClick={() => openUserProfile(p.profile)}><Avatar url={p.profile?.avatar_url} size={42} /></div>
                    <div style={{ textAlign: "left" }}>
                      <b style={{ cursor: "pointer", display: "block" }} onClick={() => openUserProfile(p.profile)}>
                        {p.profile?.username ? "@" + p.profile.username : (p.profile?.name || "Member")}
                      </b>
                      {p.location && <small style={{ color: "#888", display: "flex", alignItems: "center", gap: 3 }}><MapPin size={12} /> {p.location}</small>}
                    </div>
                    <button onClick={() => setOpenMenu(openMenu === p.id ? null : p.id)}
                      style={{ marginLeft: "auto", background: "transparent", border: "none", cursor: "pointer", padding: 4, color: "#111" }}>
                      <MoreHorizontal size={22} />
                    </button>
                    {openMenu === p.id && (
                      <div style={{ position: "absolute", right: 10, top: 40, background: "#fff", borderRadius: 10, boxShadow: "0 2px 10px rgba(0,0,0,0.15)", padding: 6, zIndex: 50 }}>
                        {mine ? (
                          <button onClick={() => { deletePost(p.id); setOpenMenu(null); }} style={{ ...menuBtnStyle, color: "#d6336c" }}>
                            <Trash2 size={16} /> Delete Post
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
                        <button onClick={() => setOpenMenu(null)} style={{ ...menuBtnStyle, color: "#888" }}>
                          <X size={16} /> Close
                        </button>
                      </div>
                    )}
                  </div>
                  {p.caption && <p style={{ textAlign: "left" }}>{p.caption}</p>}
                  {p.image_url && p.post_type === "video" ? (
                    <video src={p.image_url} controls playsInline onClick={() => trackPostView(p.id)} style={{ width: "100%", borderRadius: 12, marginTop: 8 }} />
                  ) : p.image_url ? (
                    <div style={{ position: "relative" }} onClick={() => handleDoubleTap(p.id)} onDoubleClick={() => handleDoubleTap(p.id)}>
                      <img src={p.image_url} alt="post" onClick={() => setFullImage(p.image_url)} style={{ width: "100%", borderRadius: 12, marginTop: 8, cursor: "pointer" }} />
                      {doubleTapHeart === p.id && (
                        <div style={{ position: "absolute", top: "40%", left: "50%", transform: "translate(-50%,-50%)", fontSize: 80, pointerEvents: "none", animation: "pop 0.8s ease" }}>❤️</div>
                      )}
                    </div>
                  ) : null}
                  <div style={{ display: "flex", gap: 12, marginTop: 8, alignItems: "center" }}>
                    <button onClick={() => toggleLike(p.id)} style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "transparent", border: "none", cursor: "pointer", color: "#111" }}>
                      <Heart size={18} fill={liked ? "#e91e63" : "none"} color={liked ? "#e91e63" : "#111"} /> {count > 0 ? count : ""}
                    </button>
                    <button onClick={() => openCommentsFor(p.id)} style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "transparent", border: "none", cursor: "pointer", color: "#111" }}>
                      <MessageCircle size={18} /> Comment
                    </button>
                    <span style={{ fontSize: 12, color: "#888", marginLeft: "auto", display: "flex", alignItems: "center", gap: 3 }}>
                      <Play size={12} /> {formatViews(p.views || 0)}
                    </span>
                  </div>
                  {openComments === p.id && (
                    <div style={{ marginTop: 8, textAlign: "left" }}>
                      {(commentsMap[p.id] || []).map((c) => (
                        <div key={c.id} style={{ padding: "4px 0" }}>
                          <b>{c.profile?.username ? "@" + c.profile.username : (c.profile?.name || "User")}:</b> {c.body}
                        </div>
                      ))}
                      <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                        <input type="text" placeholder="Write a comment..." value={commentText} onChange={(e) => setCommentText(e.target.value)} />
                        <button className="start" onClick={() => addComment(p.id)}>Send</button>
                      </div>
                    </div>
                  )}
                  <small style={{ color: "#888" }}>{new Date(p.created_at).toLocaleString()}</small>
                </div>
              );
            })}
            {feedLoadingMore && <p>Loading more...</p>}
            {!feedHasMore && feedPosts.length > 0 && <p style={{ color: "#aaa", fontSize: 12 }}>— You've reached the end —</p>}
          </main>
        )}

        {/* LIKES */}
        {page === "likes" && (
          <main className="hero">
            <h1 style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}><Heart size={28} /> Likes</h1>
            {message}{okMessage}
            <LikesPanel user={user} onOpenProfile={openUserProfile} />
          </main>
        )}

        {/* REELS */}
        {page === "reels" && (
          <main className="hero" style={{ padding: 0 }}>
            <ReelsFullScreen
              reels={reels} user={user} reelLikes={reelLikes} reelLikedByMe={reelLikedByMe}
              savedReelIds={savedReelIds} following={following}
              onLike={toggleReelLike} onSave={toggleSaveReel} onShare={shareReel} onComment={openReelComments}
              reelCommentsOpen={reelCommentsOpen} reelCommentsMap={reelCommentsMap}
              reelCommentText={reelCommentText} setReelCommentText={setReelCommentText} addReelComment={addReelComment}
              onFollow={followUser} onUnfollow={unfollowUser} onOpenProfile={openUserProfile}
              onDelete={deleteReel} onReport={reportUser}
              openMenu={openMenu} setOpenMenu={setOpenMenu} busy={busy}
              reelVideoFile={reelVideoFile} setReelVideoFile={setReelVideoFile}
              reelCaption={reelCaption} setReelCaption={setReelCaption}
              reelUploading={reelUploading} uploadReel={uploadReel}
              onTrackView={trackReelView}
            />
          </main>
        )}

        {fullImage && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.95)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <button onClick={() => setFullImage(null)} style={{ position: "absolute", top: 16, right: 20, background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}>
              <X size={28} />
            </button>
            <img src={fullImage} alt="full" style={{ maxWidth: "95vw", maxHeight: "95vh", objectFit: "contain" }} />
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

        {/* DISCOVER */}
        {page === "discover" && (
          <main className="hero">
            <h1>Search & Explore</h1>
            {message}{okMessage}
            <div className="form" style={{ marginBottom: 10 }}>
              <input type="text" placeholder="Search name, @username or #hashtag..." value={searchQuery} onChange={(e) => searchProfiles(e.target.value)} />
            </div>
            {trendingTags.length > 0 && (
              <div style={{ maxWidth: 500, margin: "0 auto 12px", textAlign: "left" }}>
                <h4>Trending</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {trendingTags.map((t) => (
                    <button key={t.id} onClick={() => searchProfiles("#" + t.tag)} style={{ padding: "6px 12px", borderRadius: 20, background: "#f3e5f5", border: "none", cursor: "pointer" }}>
                      #{t.tag} ({t.count})
                    </button>
                  ))}
                </div>
              </div>
            )}
            {hashtagPosts.length > 0 && (
              <div className="form">
                <h3>Posts for {searchQuery}</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                  {hashtagPosts.map((p) => (
                    <div key={p.id} style={{ cursor: "pointer", borderRadius: 8, overflow: "hidden", background: "#f3e5f5", minHeight: 100 }}
                      onClick={() => openPostView(p.id)}>
                      {p.image_url ? <img src={p.image_url} alt="post" style={{ width: "100%", height: 120, objectFit: "cover" }} /> : <p style={{ padding: 8, fontSize: 12 }}>{p.caption}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="form">
              {searchQuery.trim() === "" && <p style={{ color: "#666" }}>Type a name, @username or #hashtag above to explore.</p>}
              {searchQuery.trim() !== "" && !searchQuery.startsWith("#") && searchResults.length === 0 && <p>No profiles found.</p>}
              {searchResults.map((c) => (
                <div key={c.id} className="post" style={{ cursor: "pointer" }} onClick={() => openUserProfile(c)}>
                  <div style={{ textAlign: "center" }}><Avatar url={c.avatar_url} size={120} /></div>
                  <h3>{c.display_name || c.name || "New member"}</h3>
                  <p>@{c.username || "user"}</p>
                  <p><MapPin size={12} /> {c.city || "City not added"}</p>
                  <p>{c.bio || "No bio yet."}</p>
                </div>
              ))}
            </div>
          </main>
        )}

        {/* MESSAGES */}
        {page === "matches" && (
          <main className="hero" style={{ background: "#fff" }} onTouchStart={(e) => { window.__swipeX2 = e.touches[0].clientX; }}
            onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - window.__swipeX2; if (dx > 80) go("home"); }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", maxWidth: 600, margin: "0 auto" }}>
              <h1 style={{ margin: 0, color: "#111", display: "flex", alignItems: "center", gap: 6 }}>{me.username || "user"} <ChevronRight size={20} /></h1>
              <button style={{ background: "transparent", border: "none", cursor: "pointer", color: "#111" }} onClick={() => go("discover")}><Pencil size={22} /></button>
            </div>
            <div style={{ maxWidth: 600, margin: "10px auto" }}>
              <input type="text" placeholder="Search" style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "none", background: "#efefef", fontSize: 15, outline: "none" }} />
            </div>
            {message}{okMessage}
            <div style={{ display: "flex", gap: 12, overflowX: "auto", padding: "6px 0", maxWidth: 600, margin: "0 auto" }}>
              <div style={{ textAlign: "center", minWidth: 78 }}>
                <div style={{ width: 66, height: 66, borderRadius: "50%", background: "#efefef", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto" }}>
                  <Plus size={26} color="#111" />
                </div>
                <small style={{ color: "#111" }}>Your note</small>
              </div>
              <div style={{ textAlign: "center", minWidth: 78 }}>
                <div style={{ width: 66, height: 66, borderRadius: "50%", background: "#dbeafe", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto" }}>
                  <MapIcon size={26} color="#2563eb" />
                </div>
                <small style={{ color: "#111" }}>Map</small>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: 600, margin: "14px auto 6px" }}>
              <h3 style={{ margin: 0, color: "#111" }}>Messages</h3>
              <span style={{ color: "#3b82f6", fontWeight: 600 }}>Requests</span>
            </div>
            <div className="form" style={{ maxWidth: 600 }}>
              {busy && <p>Loading...</p>}
              {!busy && matchList.length === 0 && <p style={{ color: "#111" }}>No conversations yet.</p>}
              {matchList.map((m) => {
                const meta = chatMeta[m.id] || {};
                const online = onlineIds.includes(m.id);
                return (
                  <div key={m.id} className="post" style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer", color: "#111", background: "#fff" }} onClick={() => openChat(m)}>
                    <div style={{ position: "relative" }}>
                      <Avatar url={m.avatar_url} size={54} ring />
                      {online && <span style={{ position: "absolute", bottom: 8, right: 2, width: 12, height: 12, borderRadius: "50%", background: "#22c55e", border: "2px solid #fff" }} />}
                    </div>
                    <div style={{ flex: 1, textAlign: "left", minWidth: 0 }}>
                      <b>{m.username || m.name || "user"}</b>
                      <div style={{ fontSize: 12, color: "#666", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {meta.lastMsg || "Say Hi"}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      {meta.time && <div style={{ fontSize: 10, color: "#aaa" }}>{meta.time}</div>}
                      {meta.unread > 0 && (
                        <div style={{ background: "#3b82f6", color: "#fff", fontSize: 10, borderRadius: 10, padding: "1px 6px", fontWeight: 700, marginTop: 4 }}>{meta.unread}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </main>
        )}

        {/* CHAT */}
        {page === "chat" && (
          <main className="hero" style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "#fff", zIndex: 999, display: "flex", flexDirection: "column", padding: 0, maxWidth: "100%" }}>
            {chatWith && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderBottom: "1px solid #eee", background: "#fff" }}>
                <button onClick={() => go("matches")} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#111" }}><ArrowLeft size={22} /></button>
                <Avatar url={chatWith.avatar_url} size={40} ring />
                <div style={{ textAlign: "left" }}>
                  <b style={{ fontSize: 16, color: "#111" }}>{chatWith.username || chatWith.name || "chat"}</b>
                  <div style={{ fontSize: 11, color: "#666" }}>@{chatWith.username || "user"}</div>
                </div>
                {typing && <span style={{ fontSize: 12, color: "#3b82f6", marginLeft: 6 }}>typing...</span>}
                <button onClick={() => setOpenMenu(openMenu === "chat" ? null : "chat")} style={{ marginLeft: "auto", background: "transparent", border: "none", cursor: "pointer", padding: 4, color: "#111" }}>
                  <MoreHorizontal size={22} />
                </button>
                {openMenu === "chat" && (
                  <div style={{ position: "absolute", right: 16, top: 60, background: "#fff", borderRadius: 10, boxShadow: "0 2px 10px rgba(0,0,0,0.15)", padding: 6, zIndex: 1000 }}>
                    <button onClick={() => { reportUser(chatWith); setOpenMenu(null); }} style={menuBtnStyle}>
                      <Flag size={16} /> Report
                    </button>
                    <button onClick={() => { blockUser(chatWith); setOpenMenu(null); }} style={menuBtnStyle}>
                      <Ban size={16} /> Block
                    </button>
                  </div>
                )}
              </div>
            )}
            {message && <div style={{ padding: "0 16px" }}>{message}</div>}
            {chatWith && (
              <>
                <div style={{ flex: 1, overflowY: "auto", padding: "16px", background: "#fff" }}>
                  <div style={{ textAlign: "center", margin: "10px 0" }}>
                    <Avatar url={chatWith.avatar_url} size={90} ring />
                    <h3 style={{ margin: "8px 0 2px", color: "#111" }}>{chatWith.username || chatWith.name || "User"}</h3>
                    <div style={{ color: "#666", fontSize: 13 }}>@{chatWith.username || "user"}</div>
                    <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 10 }}>
                      <button style={{ padding: "8px 14px", borderRadius: 10, background: "#efefef", border: "none", color: "#111", fontWeight: 600 }} onClick={() => openUserProfile(chatWith)}>View profile</button>
                      <button style={{ padding: "8px 14px", borderRadius: 10, background: "#efefef", border: "none", color: "#111", fontWeight: 600 }}>View community</button>
                      <button style={{ padding: "8px 14px", borderRadius: 10, background: "#efefef", border: "none", color: "#111", fontWeight: 600 }}>Follow</button>
                    </div>
                  </div>
                  {chatMsgs.length === 0 && <p style={{ textAlign: "center", color: "#888" }}>Say hi!</p>}
                  {chatMsgs.map((m) => (
                    <div key={m.id} style={{ display: "flex", justifyContent: m.sender === user.id ? "flex-end" : "flex-start", margin: "8px 0" }}>
                      {m.image_url ? (
                        <div style={{ textAlign: m.sender === user.id ? "right" : "left", maxWidth: "75%" }}>
                          <img src={m.image_url} alt="chat" style={{ width: "100%", borderRadius: 12 }} />
                          <div style={{ fontSize: 10, color: "#aaa", marginTop: 2 }}>{new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                        </div>
                      ) : (
                        <div style={{ textAlign: m.sender === user.id ? "right" : "left", maxWidth: "78%" }}>
                          <span style={{ display: "inline-block", background: m.sender === user.id ? "#7c3aed" : "#efefef", color: m.sender === user.id ? "#fff" : "#111", padding: "10px 14px", borderRadius: 18, fontSize: 15, lineHeight: 1.4, whiteSpace: "pre-wrap", textAlign: "left" }}>{m.body}</span>
                          <div style={{ fontSize: 10, color: "#aaa", marginTop: 2 }}>{new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={endRef} />
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "10px 12px", borderTop: "1px solid #eee", background: "#fff" }}>
                  <label style={{ cursor: "pointer", display: "flex", alignItems: "center" }}>
                    <Camera size={24} color="#111" />
                    <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => setChatImage(e.target.files[0])} />
                  </label>
                  {chatImage && <span style={{ fontSize: 12 }}><button onClick={sendImage} disabled={chatUploading}>{chatUploading ? "..." : "Send"}</button></span>}
                  <input type="text" placeholder="Message..." value={chatText} style={{ flex: 1, padding: "12px 14px", borderRadius: 22, border: "1px solid #ddd", fontSize: 15, outline: "none", color: "#111" }}
                    onChange={(e) => { setChatText(e.target.value); setTypingStatus(e.target.value.trim() !== ""); }}
                    onKeyDown={(e) => { if (e.key === "Enter") { sendMsg(); setTypingStatus(false); } }} />
                  <button style={{ background: "#7c3aed", color: "#fff", border: "none", borderRadius: 22, padding: "10px 16px", cursor: "pointer", fontWeight: 600 }} onClick={() => { sendMsg(); setTypingStatus(false); }}>
                    <Send size={18} />
                  </button>
                </div>
              </>
            )}
          </main>
        )}

        {/* PROFILE */}
        {page === "profile" && (
          <main className="hero" style={{ position: "relative", paddingTop: 0, background: "#fff" }}>
            <div style={{ maxWidth: 500, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <button style={{ background: "transparent", border: "none", cursor: "pointer", color: "#111" }}><Plus size={26} /></button>
              <div style={{ fontWeight: 700, fontSize: 18, color: "#111" }}>{me.username || "user"} <ChevronRight size={16} /></div>
              <div style={{ display: "flex", gap: 8 }}>
                <button style={{ background: "transparent", border: "none", cursor: "pointer", color: "#111" }}><Globe size={22} /></button>
                <button onClick={() => setOpenMenu(openMenu === "profile" ? null : "profile")} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#111" }}>
                  <Menu size={26} />
                </button>
              </div>
              {openMenu === "profile" && (
                <div style={{ position: "absolute", right: 10, top: 50, background: "#fff", borderRadius: 12, boxShadow: "0 4px 16px rgba(0,0,0,0.2)", padding: 6, zIndex: 100, minWidth: 210 }}>
                  <button onClick={() => { setOpenMenu(null); go("settings"); }} style={menuBtnStyle}>
                    <Settings size={18} color="#111" /> <span>Settings and activity</span>
                  </button>
                  <button onClick={() => { setOpenMenu(null); go("privacy"); }} style={menuBtnStyle}>
                    <Lock size={18} color="#111" /> <span>Privacy Policy</span>
                  </button>
                  <button onClick={() => { setOpenMenu(null); go("terms"); }} style={menuBtnStyle}>
                    <FileText size={18} color="#111" /> <span>Terms of Use</span>
                  </button>
                  <button onClick={() => { setOpenMenu(null); handleLogout(); }} style={{ ...menuBtnStyle, color: "#d6336c" }}>
                    <LogOut size={18} color="#d6336c" /> <span>Logout</span>
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 18, maxWidth: 500, margin: "12px auto 0" }}>
              <div style={{ position: "relative" }}>
                <Avatar url={me.avatar_url} size={90} ring />
                <label style={{ position: "absolute", bottom: 0, right: 0, cursor: "pointer" }}>
                  <div style={{ width: 26, height: 26, borderRadius: "50%", background: "#111", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                    <Plus size={16} />
                  </div>
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => uploadAvatar(e.target.files[0])} disabled={uploading} />
                </label>
              </div>
              <div style={{ flex: 1, textAlign: "left" }}>
                <h2 style={{ margin: 0, fontSize: 20, color: "#111" }}>{me.display_name || me.name || "User"}</h2>
                <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
                  <div style={{ textAlign: "center" }}><b style={{ color: "#111" }}>{myPosts.length}</b><br /><small style={{ color: "#666" }}>posts</small></div>
                  <div style={{ textAlign: "center", cursor: "pointer" }} onClick={() => openFollowList("followers")}><b style={{ color: "#111" }}>{followers.length}</b><br /><small style={{ color: "#666" }}>followers</small></div>
                  <div style={{ textAlign: "center", cursor: "pointer" }} onClick={() => openFollowList("following")}><b style={{ color: "#111" }}>{following.length}</b><br /><small style={{ color: "#666" }}>following</small></div>
                </div>
              </div>
            </div>

            <p style={{ textAlign: "left", maxWidth: 500, margin: "10px auto", color: me.bio ? "#111" : "#3b82f6", fontWeight: me.bio ? 500 : 600 }}>{me.bio || "Add your bio"}</p>

            <div style={{ maxWidth: 500, margin: "0 auto", display: "flex", gap: 8 }}>
              <button className="ig-edit-btn" style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, color: "#111", fontWeight: 600 }} onClick={() => setEditProfile(!editProfile)}>
                <Pencil size={16} color="#111" /> Edit profile
              </button>
              <button className="ig-edit-btn" style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#111", fontWeight: 600 }}>
                Share profile
              </button>
              <button className="ig-edit-btn" onClick={() => go("discover")} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#111" }}>
                <UserPlus size={18} color="#111" />
              </button>
            </div>

            {editProfile && (
              <div className="form" style={{ maxWidth: 500, margin: "10px auto" }}>
                {message}{okMessage}
                <input type="text" placeholder="Display Name" value={me.display_name} onChange={(e) => setMe({ ...me, display_name: e.target.value })} />
                <input type="text" placeholder="Username (without @)" value={me.username} onChange={(e) => setMe({ ...me, username: e.target.value })} />
                <input type="text" placeholder="Your City" value={me.city} onChange={(e) => setMe({ ...me, city: e.target.value })} />
                <select value={me.gender} onChange={(e) => setMe({ ...me, gender: e.target.value })} style={{ padding: 12, borderRadius: 12 }}>
                  <option value="">Select Gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                </select>
                <input type="text" placeholder="Short bio" value={me.bio} onChange={(e) => setMe({ ...me, bio: e.target.value })} />
                <button className="start" onClick={saveProfile} disabled={busy}>{busy ? "Saving..." : "Save Profile"}</button>
              </div>
            )}

            <div className="ig-tabs">
              <button className={profileTab === "grid" ? "active" : ""} onClick={() => setProfileTab("grid")} style={{ color: profileTab === "grid" ? "#111" : "#888" }}><Grid3x3 size={22} /></button>
              <button className={profileTab === "reels" ? "active" : ""} onClick={() => setProfileTab("reels")} style={{ color: profileTab === "reels" ? "#111" : "#888" }}><Clapperboard size={22} /></button>
              <button className={profileTab === "saved" ? "active" : ""} onClick={() => setProfileTab("saved")} style={{ color: profileTab === "saved" ? "#111" : "#888" }}><Bookmark size={22} /></button>
            </div>

            {profileTab === "grid" && (
              <div style={{ maxWidth: 500, margin: "16px auto" }}>
                {myPosts.length === 0 ? (
                  <div className="ig-empty" style={{ textAlign: "center", padding: 20 }}>
                    <h3 style={{ color: "#111" }}>Create your first post</h3>
                    <p style={{ color: "#666" }}>Make this space your own.</p>
                    <button className="ig-create-btn" onClick={() => go("home")} style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 10, padding: "10px 20px", fontWeight: 600, cursor: "pointer" }}>Create</button>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                    {myPosts.map((p) => (
                      <div key={p.id} onClick={() => openPostView(p.id)} style={{ cursor: "pointer", position: "relative", borderRadius: 8, overflow: "hidden", background: "#f3e5f5", minHeight: 100 }}>
                        {p.image_url && p.post_type === "video" ? (
                          <video src={p.image_url} style={{ width: "100%", height: 120, objectFit: "cover" }} />
                        ) : p.image_url ? (
                          <img src={p.image_url} alt="post" style={{ width: "100%", height: 120, objectFit: "cover" }} />
                        ) : (
                          <p style={{ padding: 8, fontSize: 12 }}>{p.caption || "Text post"}</p>
                        )}
                        <span style={{ position: "absolute", bottom: 4, left: 4, display: "flex", alignItems: "center", gap: 3,
                          background: "rgba(0,0,0,0.65)", color: "#fff", fontSize: 11, fontWeight: 600, padding: "2px 6px", borderRadius: 10 }}>
                          <Play size={10} fill="#fff" /> {formatViews(p.views || 0)}
                        </span>
                        <button onClick={(e) => { e.stopPropagation(); deletePost(p.id); }} style={{ position: "absolute", top: 4, right: 4, background: "rgba(255,255,255,0.8)", border: "none", borderRadius: "50%", cursor: "pointer" }}><Trash2 size={16} color="#d6336c" /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {profileTab === "reels" && (
              <div style={{ maxWidth: 500, margin: "16px auto" }}>
                {myReels.length === 0 ? <div className="ig-empty" style={{ textAlign: "center", padding: 20 }}><h3 style={{ color: "#111" }}>No Reels Yet</h3><button className="ig-create-btn" onClick={() => go("reels")} style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 10, padding: "10px 20px", fontWeight: 600, cursor: "pointer" }}>+ Create Reel</button></div>
                  : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                      {myReels.map((r) => (
                        <div key={r.id} style={{ position: "relative", borderRadius: 8, overflow: "hidden", background: "#000" }}>
                          <video src={r.video_url} style={{ width: "100%", height: 120, objectFit: "cover" }} />
                          <span style={{ position: "absolute", bottom: 4, left: 4, display: "flex", alignItems: "center", gap: 3,
                            background: "rgba(0,0,0,0.65)", color: "#fff", fontSize: 11, fontWeight: 600, padding: "2px 6px", borderRadius: 10 }}>
                            <Play size={10} fill="#fff" /> {formatViews(r.views || 0)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            )}

            {profileTab === "saved" && (
              <div style={{ maxWidth: 500, margin: "16px auto" }}>
                {savedReels.length === 0 ? <div className="ig-empty" style={{ textAlign: "center", padding: 20 }}><h3 style={{ color: "#111" }}>No Saved Reels Yet</h3></div>
                  : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                      {savedReels.map((r) => (
                        <div key={r.id} style={{ position: "relative", borderRadius: 8, overflow: "hidden", background: "#000" }}>
                          <video src={r.video_url} style={{ width: "100%", height: 120, objectFit: "cover" }} />
                          <span style={{ position: "absolute", bottom: 4, left: 4, display: "flex", alignItems: "center", gap: 3,
                            background: "rgba(0,0,0,0.65)", color: "#fff", fontSize: 11, fontWeight: 600, padding: "2px 6px", borderRadius: 10 }}>
                            <Play size={10} fill="#fff" /> {formatViews(r.views || 0)}
                          </span>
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
            <h1 style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", color: "#111" }}><Bell size={28} /> Notifications</h1>
            {message}{okMessage}
            <button className="start" onClick={markAllRead}>Mark all as read</button>
            {busy && <p>Loading...</p>}
            {!busy && notifs.length === 0 && <p>No notifications yet.</p>}
            <div className="form">
              {notifs.map((n) => (
                <div key={n.id} className="post" style={{ opacity: n.is_read ? 0.6 : 1, cursor: "pointer", color: "#111" }} onClick={() => n.actor && openUserProfile(n.actor)}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Avatar url={n.actor?.avatar_url} size={42} />
                    <div style={{ textAlign: "left" }}><b>@{n.actor?.username || n.actor?.name || "someone"}</b> {n.body}</div>
                  </div>
                  <small style={{ color: "#888" }}>{new Date(n.created_at).toLocaleString()}</small>
                </div>
              ))}
            </div>
          </main>
        )}

        {/* USER PROFILE */}
        {page === "userprofile" && (
          <main className="hero" style={{ background: "#fff" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, maxWidth: 500, margin: "0 auto 10px" }}>
              <button onClick={() => navigate(-1)} style={backBtnStyle}><ArrowLeft size={22} color="#111" /></button>
              <h3 style={{ margin: 0, color: "#111" }}>Profile</h3>
            </div>
            {busy && <p>Loading profile...</p>}
            {message}
            {!busy && !viewProfile && <p style={{ color: "#666" }}>Profile not found.</p>}
            {viewProfile && (
              <div style={{ maxWidth: 500, margin: "0 auto" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <Avatar url={viewProfile.avatar_url} size={110} ring />
                  <div style={{ flex: 1, textAlign: "left" }}>
                    <h2 style={{ margin: 0, color: "#111" }}>{viewProfile.display_name || viewProfile.name || "User"}</h2>
                    <p style={{ margin: "2px 0", color: "#666" }}>@{viewProfile.username || "user"}</p>
                    <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
                      <div style={{ textAlign: "center" }}><b style={{ color: "#111" }}>{viewProfilePosts.length}</b><br /><small style={{ color: "#666" }}>posts</small></div>
                      <div style={{ textAlign: "center" }}><b style={{ color: "#111" }}>{viewProfileFollowers.length}</b><br /><small style={{ color: "#666" }}>followers</small></div>
                      <div style={{ textAlign: "center" }}><b style={{ color: "#111" }}>{viewProfileFollowing.length}</b><br /><small style={{ color: "#666" }}>following</small></div>
                    </div>
                  </div>
                </div>
                <p style={{ textAlign: "left", margin: "10px 0", color: "#111" }}>{viewProfile.bio || "No bio yet."}</p>
                {viewProfile.id !== user.id && (
                  <div style={{ display: "flex", gap: 8, justifyContent: "flex-start" }}>
                    {!following.includes(viewProfile.id) ? (
                      <button className="start" style={{ background: "#3b82f6", color: "#fff" }} onClick={() => { followUser(viewProfile.id); setViewProfileFollowers([...viewProfileFollowers, user.id]); }}>+ Follow</button>
                    ) : (
                      <button className="start" onClick={() => { unfollowUser(viewProfile.id); setViewProfileFollowers(viewProfileFollowers.filter((id) => id !== user.id)); }}>Unfollow</button>
                    )}
                    <button className="start" onClick={() => openChat(viewProfile)} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <MessageCircle size={16} /> Chat
                    </button>
                  </div>
                )}
                <h3 style={{ marginTop: 20, color: "#111" }}>Posts</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                  {viewProfilePosts.map((p) => (
                    <div key={p.id} onClick={() => openPostView(p.id)} style={{ cursor: "pointer", position: "relative", borderRadius: 8, overflow: "hidden", background: "#f3e5f5", minHeight: 80 }}>
                      {p.image_url && p.post_type === "video" ? (
                        <video src={p.image_url} style={{ width: "100%", height: 100, objectFit: "cover" }} />
                      ) : p.image_url ? (
                        <img src={p.image_url} alt="post" style={{ width: "100%", height: 100, objectFit: "cover" }} />
                      ) : (
                        <p style={{ padding: 8, fontSize: 12 }}>{p.caption || "Text post"}</p>
                      )}
                      <span style={{ position: "absolute", bottom: 4, left: 4, display: "flex", alignItems: "center", gap: 3,
                        background: "rgba(0,0,0,0.65)", color: "#fff", fontSize: 10, fontWeight: 600, padding: "1px 5px", borderRadius: 10 }}>
                        <Play size={9} fill="#fff" /> {formatViews(p.views || 0)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>
        )}

        {/* POST VIEW */}
        {page === "postview" && (
          <main className="hero" style={{ background: "#fff" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button onClick={() => navigate(-1)} style={backBtnStyle}><ArrowLeft size={22} color="#111" /></button>
              <h3 style={{ margin: 0, color: "#111" }}>Post</h3>
            </div>
            {busy && <p>Loading post...</p>}
            {message}
            {viewPost && (
              <div className="post" style={{ maxWidth: 420, margin: "12px auto", color: "#111" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <Avatar url={viewPost.profile?.avatar_url} size={42} />
                  <b>@{viewPost.profile?.username || viewPost.profile?.name || "member"}</b>
                </div>
                {viewPost.caption && <p style={{ textAlign: "left" }}>{viewPost.caption}</p>}
                {viewPost.location && <p style={{ textAlign: "left", fontSize: 12, color: "#888", display: "flex", alignItems: "center", gap: 3 }}><MapPin size={12} /> {viewPost.location}</p>}
                {viewPost.image_url && viewPost.post_type === "video" ? (
                  <video src={viewPost.image_url} controls playsInline style={{ width: "100%", borderRadius: 12, marginTop: 8 }} />
                ) : viewPost.image_url ? (
                  <img src={viewPost.image_url} alt="post" onClick={() => setFullImage(viewPost.image_url)} style={{ width: "100%", borderRadius: 12, marginTop: 8, cursor: "pointer" }} />
                ) : null}
                <div style={{ display: "flex", gap: 12, marginTop: 8, alignItems: "center" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Heart size={18} /> {postLikes[viewPost.id] || 0}</span>
                  <span style={{ fontSize: 12, color: "#888", display: "flex", alignItems: "center", gap: 3 }}>
                    <Play size={12} /> {formatViews(viewPost.views || 0)} views
                  </span>
                </div>
                <small style={{ color: "#888" }}>{new Date(viewPost.created_at).toLocaleString()}</small>
              </div>
            )}
          </main>
        )}

        {/* SETTINGS PAGE (Instagram जैसा) */}
        {page === "settings" && (
          <main className="hero" style={{ background: "#fff", textAlign: "left" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, maxWidth: 600, margin: "0 auto 10px" }}>
              <button onClick={() => navigate(-1)} style={backBtnStyle}><ArrowLeft size={22} color="#111" /></button>
              <h2 style={{ margin: 0, color: "#111" }}>Settings and activity</h2>
            </div>
            <div style={{ maxWidth: 600, margin: "0 auto" }}>
              <input type="text" placeholder="Search" style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "none", background: "#efefef", fontSize: 15, outline: "none", marginBottom: 12 }} />
              <h4 style={{ color: "#666", margin: "16px 0 8px" }}>Your account</h4>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #eee", cursor: "pointer" }}>
                <Globe size={22} color="#111" />
                <div style={{ flex: 1 }}>
                  <b style={{ color: "#111" }}>Account Center</b>
                  <div style={{ fontSize: 12, color: "#666" }}>Password, security, personal details, ad preferences</div>
                </div>
                <ChevronRight size={18} color="#666" />
              </div>

              <h4 style={{ color: "#666", margin: "16px 0 8px" }}>How you use Love Junction</h4>
              {[
                { icon: Bookmark, label: "Saved" },
                { icon: Clock, label: "Archive" },
                { icon: Activity, label: "Your activity" },
                { icon: Bell, label: "Notifications" },
                { icon: Clock, label: "Time management" },
              ].map((it) => (
                <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #eee", cursor: "pointer" }}>
                  <it.icon size={22} color="#111" />
                  <div style={{ flex: 1, color: "#111" }}>{it.label}</div>
                  <ChevronRight size={18} color="#666" />
                </div>
              ))}

              <h4 style={{ color: "#666", margin: "16px 0 8px" }}>Subscriptions</h4>
              {[
                { icon: Star, label: "Love Junction Plus", right: "Not subscribed" },
                { icon: Check, label: "Verified", right: "Not subscribed" },
              ].map((it) => (
                <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #eee", cursor: "pointer" }}>
                  <it.icon size={22} color="#111" />
                  <div style={{ flex: 1, color: "#111" }}>{it.label}</div>
                  <span style={{ fontSize: 12, color: "#666" }}>{it.right}</span>
                  <ChevronRight size={18} color="#666" />
                </div>
              ))}

              <h4 style={{ color: "#666", margin: "16px 0 8px" }}>Who can see your content</h4>
              {[
                { icon: Lock, label: "Profile privacy", right: "Public" },
                { icon: Users, label: "Close Friends", right: "0" },
                { icon: Sliders, label: "Crossposting", right: "" },
              ].map((it) => (
                <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #eee", cursor: "pointer" }}>
                  <it.icon size={22} color="#111" />
                  <div style={{ flex: 1, color: "#111" }}>{it.label}</div>
                  {it.right && <span style={{ fontSize: 12, color: "#666" }}>{it.right}</span>}
                  <ChevronRight size={18} color="#666" />
                </div>
              ))}

              <div style={{ marginTop: 20 }}>
                <button className="start" onClick={() => go("privacy")} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Lock size={18} /> Privacy Policy</button>
                <button className="start" onClick={() => go("terms")} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><FileText size={18} /> Terms of Use</button>
                <button className="start" onClick={handleLogout} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><LogOut size={18} /> Logout</button>
              </div>
            </div>
          </main>
        )}

        {page === "privacy" && (
          <main className="hero" style={{ background: "#fff", textAlign: "left" }}>
            <button onClick={() => navigate(-1)} style={backBtnStyle}><ArrowLeft size={22} color="#111" /></button>
            <h1 style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", color: "#111" }}><Lock size={28} /> Privacy Policy</h1>
            <div style={{ maxWidth: 600, margin: "0 auto", textAlign: "left", lineHeight: 1.6, color: "#111" }}>
              <p><b>Last updated:</b> December 2026</p>
              <p>We collect your name, email, DOB, city, bio, photo and content you post. Data is stored on Supabase with RLS. You can edit or delete data anytime. 18+ only.</p>
            </div>
          </main>
        )}

        {page === "terms" && (
          <main className="hero" style={{ background: "#fff", textAlign: "left" }}>
            <button onClick={() => navigate(-1)} style={backBtnStyle}><ArrowLeft size={22} color="#111" /></button>
            <h1 style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", color: "#111" }}><FileText size={28} /> Terms of Use</h1>
            <div style={{ maxWidth: 600, margin: "0 auto", textAlign: "left", lineHeight: 1.6, color: "#111" }}>
              <p><b>Last updated:</b> December 2026</p>
              <p>18+ only. No harassment or fake profiles. Violators will be banned. Love Junction is provided "as is".</p>
            </div>
          </main>
        )}

        {/* ADMIN */}
        {page === "admin" && isAdmin && (
          <main className="hero" style={{ background: "#fff" }}>
            <h1 style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", color: "#111" }}><Shield size={28} /> Admin Dashboard</h1>
            {message}{okMessage}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", margin: "12px 0" }}>
              {[
                { label: "Users", value: adminStats.users, Icon: User },
                { label: "Posts", value: adminStats.posts, Icon: Grid3x3 },
                { label: "Reels", value: adminStats.reels, Icon: Clapperboard },
                { label: "Reports", value: adminStats.reports, Icon: Flag },
                { label: "Banned", value: adminStats.banned, Icon: Ban },
              ].map((s) => (
                <div key={s.label} style={{ background: "#fff", borderRadius: 12, padding: "12px 18px", minWidth: 110, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
                  <div style={{ fontSize: 12, color: "#888", display: "flex", alignItems: "center", gap: 5 }}><s.Icon size={14} /> {s.label}</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: "#111" }}>{s.value}</div>
                </div>
              ))}
            </div>
            {busy && <p>Loading...</p>}
            {!busy && (
              <div className="form">
                <h2 style={{ color: "#111" }}>Reports</h2>
                {adminReports.map((r) => (
                  <div key={r.id} className="post" style={{ color: "#111" }}>
                    <p><b>Reporter:</b> {r.reporter}</p>
                    <p><b>Reported:</b> {r.reported}</p>
                    {r.reason && <p><b>Reason:</b> {r.reason}</p>}
                  </div>
                ))}
                <h2 style={{ color: "#111" }}>Users</h2>
                {adminUsers.map((u) => (
                  <div key={u.id} className="post" style={{ color: "#111" }}>
                    <b>{u.display_name || u.name || "No name"}</b> {u.is_banned && <span style={{ color: "red" }}>BANNED</span>}
                    <p>@{u.username || "user"} • {u.city || "-"}</p>
                    {!u.is_banned ? <button onClick={() => banUser(u)}>Ban</button> : <button onClick={() => unbanUser(u)}>Unban</button>}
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
          <div style={{ background: "#fff", borderRadius: 16, maxWidth: 420, width: "100%", maxHeight: "80vh", overflowY: "auto", padding: 16 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <button onClick={() => setFollowListOpen(null)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#111" }}><ArrowLeft size={22} /></button>
              <h3 style={{ margin: 0, color: "#111" }}>{followListOpen === "followers" ? "Followers" : "Following"}</h3>
            </div>
            {followListData.length === 0 && <p style={{ color: "#888" }}>No one here yet.</p>}
            {followListData.map((u) => (
              <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #f0f0f0", cursor: "pointer" }}
                onClick={() => { setFollowListOpen(null); openUserProfile(u); }}>
                <div style={{ position: "relative" }}>
                  <Avatar url={u.avatar_url} size={44} />
                  {onlineIds.includes(u.id) && <span style={{ position: "absolute", bottom: 6, right: 0, width: 10, height: 10, borderRadius: "50%", background: "#22c55e", border: "2px solid #fff" }} />}
                </div>
                <div style={{ textAlign: "left" }}>
                  <b style={{ color: "#111" }}>@{u.username || u.name || "user"}</b>
                  <div style={{ fontSize: 12, color: "#888" }}>{u.display_name || ""} {u.city ? u.city : ""}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <nav className="ig-bottom-nav">
        {bottomNavItems.map(({ key, label, Icon }) => (
          <button key={key} className={page === key ? "active" : ""} onClick={() => go(key)}>
            <Icon size={22} /><span>{label}</span>
          </button>
        ))}
      </nav>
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
      const { data: givenLikes } = await supabase.from("post_likes").select("post_id, created_at").eq("user_id", user.id).order("created_at", { ascending: false });
      if (givenLikes && givenLikes.length > 0) {
        const pids = givenLikes.map((g) => g.post_id);
        const { data: posts } = await supabase.from("posts").select("id, caption, image_url, user_id").in("id", pids);
        setGiven(posts || []);
      }
    })();
  }, [user]);

  return (
    <div style={{ maxWidth: 500, margin: "0 auto" }}>
      <div className="ig-tabs">
        <button className={tab === "received" ? "active" : ""} onClick={() => setTab("received")}>Received</button>
        <button className={tab === "given" ? "active" : ""} onClick={() => setTab("given")}>Given</button>
      </div>
      {tab === "received" && (
        <div className="form">
          {received.length === 0 && <p style={{ color: "#888" }}>No likes yet.</p>}
          {received.map((l) => (
            <div key={l.user_id + l.post_id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #f0f0f0", cursor: "pointer" }}
              onClick={() => onOpenProfile(l.profile)}>
              <Avatar url={l.profile?.avatar_url} size={42} />
              <div style={{ textAlign: "left", display: "flex", alignItems: "center", gap: 5, color: "#111" }}>
                <b>@{l.profile?.username || l.profile?.name || "user"}</b> liked your post <Heart size={14} fill="#e91e63" color="#e91e63" />
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === "given" && (
        <div className="form">
          {given.length === 0 && <p style={{ color: "#888" }}>You haven't liked any posts yet.</p>}
          {given.map((p) => (
            <div key={p.id} style={{ display: "flex", gap: 10, padding: "8px 0", borderBottom: "1px solid #f0f0f0", alignItems: "center" }}>
              {p.image_url && <img src={p.image_url} alt="" style={{ width: 54, height: 54, objectFit: "cover", borderRadius: 8 }} />}
              <div style={{ textAlign: "left", flex: 1, color: "#111" }}>
                <small style={{ color: "#888" }}>Post</small>
                <p style={{ margin: 0 }}>{p.caption || "(no caption)"}</p>
              </div>
            </div>
          ))}
        </div>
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
    <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.92)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div style={{ display: "flex", gap: 4, width: "90%", maxWidth: 420, marginBottom: 10 }}>
        {viewingStory.items.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= viewingStory.index ? "#fff" : "rgba(255,255,255,0.3)" }} />
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#fff", width: "90%", maxWidth: 420, marginBottom: 8 }}>
        <Avatar url={viewingStory.user.avatar_url} size={38} />
        <b>@{viewingStory.user.username || viewingStory.user.name || "member"}</b>
        {viewingStory.user.id === user.id && (
          <span style={{ fontSize: 12, color: "#ddd", marginLeft: 6, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><Eye size={12} /> {storyStats.views.length}</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><Heart size={12} /> {storyStats.likes.length}</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><MessageCircle size={12} /> {storyStats.replies.length}</span>
          </span>
        )}
        <span style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
          {viewingStory.user.id === user.id && (
            <>
              <button onClick={() => setOpenMenu(openMenu === "story" ? null : "story")} style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}>
                <MoreHorizontal size={22} />
              </button>
              {openMenu === "story" && (
                <div style={{ position: "absolute", top: 60, right: 20, background: "#fff", borderRadius: 10, boxShadow: "0 2px 10px rgba(0,0,0,0.15)", padding: 6, zIndex: 60 }}>
                  <button onClick={() => { onDelete(viewingStory.items[viewingStory.index].id); setOpenMenu(null); }} style={{ ...menuBtnStyle, color: "#d6336c", fontWeight: 600 }}>
                    <Trash2 size={16} /> Delete Story
                  </button>
                  <button onClick={() => setOpenMenu(null)} style={{ ...menuBtnStyle, color: "#888" }}>
                    <X size={16} /> Close
                  </button>
                </div>
              )}
            </>
          )}
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}>
            <X size={20} />
          </button>
        </span>
      </div>
      <div style={{ width: "90%", maxWidth: 420, flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {viewingStory.items[viewingStory.index].media_type === "video" ? (
          <video src={viewingStory.items[viewingStory.index].media_url} controls autoPlay style={{ maxWidth: "100%", maxHeight: "65vh", borderRadius: 12 }} />
        ) : (
          <img src={viewingStory.items[viewingStory.index].media_url} alt="story" style={{ maxWidth: "100%", maxHeight: "65vh", borderRadius: 12 }} />
        )}
      </div>
      <div style={{ width: "90%", maxWidth: 420, display: "flex", gap: 8, padding: "10px 0" }}>
        <input type="text" placeholder="Reply to story..." value={storyReplyText} onChange={(e) => setStoryReplyText(e.target.value)}
          style={{ flex: 1, padding: "10px 14px", borderRadius: 22, border: "none", fontSize: 14, outline: "none", color: "#111" }} />
        <button onClick={() => onReply(viewingStory.items[viewingStory.index].id)} style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 22, padding: "10px 16px", cursor: "pointer", fontWeight: 600 }}>Send</button>
        <button onClick={() => onLike(viewingStory.items[viewingStory.index].id)} style={{ background: "transparent", border: "none", cursor: "pointer" }}>
          <Heart size={26} fill={storyLikes.includes(user.id) ? "#e91e63" : "none"} color={storyLikes.includes(user.id) ? "#e91e63" : "#fff"} />
        </button>
      </div>
    </div>
  );
}

// ===== Reels Full Screen (Instagram जैसा) =====
function ReelsFullScreen({
  reels, user, reelLikes, reelLikedByMe, savedReelIds, following,
  onLike, onSave, onShare, onComment, reelCommentsOpen, reelCommentsMap,
  reelCommentText, setReelCommentText, addReelComment, onFollow, onUnfollow,
  onOpenProfile, onDelete, onReport, openMenu, setOpenMenu, busy,
  reelVideoFile, setReelVideoFile, reelCaption, setReelCaption,
  reelUploading, uploadReel, onTrackView
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartY = useRef(0);

  const current = reels[currentIndex];

  const onTouchStart = (e) => { touchStartY.current = e.touches[0].clientY; };
  const onTouchEnd = (e) => {
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (dy < -80 && currentIndex < reels.length - 1) setCurrentIndex(currentIndex + 1);
    if (dy > 80 && currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  useEffect(() => {
    if (current) onTrackView(current.id);
    // eslint-disable-next-line
  }, [currentIndex, current]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100vh", background: "#000", overflow: "hidden" }}
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div style={{ position: "absolute", top: 16, left: 0, right: 0, zIndex: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, color: "#fff" }}>
        <ArrowLeft size={22} color="#fff" style={{ position: "absolute", left: 16 }} />
        <b style={{ fontSize: 18 }}>Reels</b>
        <span style={{ fontSize: 16, opacity: 0.7 }}>Friends</span>
        <div style={{ display: "flex", gap: -6 }}>
          <Avatar url={user?.avatar_url} size={26} />
        </div>
      </div>

      <div style={{ position: "absolute", top: 60, left: 16, zIndex: 10, display: "flex", gap: 10 }}>
        <label style={{ background: "rgba(255,255,255,0.9)", padding: "8px 14px", borderRadius: 22, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontWeight: 600, color: "#111" }}>
          <Video size={16} /> {reelVideoFile ? reelVideoFile.name.slice(0, 12) : "Upload Reel"}
          <input type="file" accept="video/*" style={{ display: "none" }} onChange={(e) => setReelVideoFile(e.target.files[0])} disabled={reelUploading} />
        </label>
        {reelVideoFile && (
          <>
            <input type="text" placeholder="Caption..." value={reelCaption} onChange={(e) => setReelCaption(e.target.value)}
              style={{ padding: "8px 12px", borderRadius: 22, border: "none", outline: "none", fontSize: 14, color: "#111" }} />
            <button onClick={uploadReel} disabled={reelUploading} style={{ background: "#3b82f6", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 22, cursor: "pointer", fontWeight: 600 }}>
              {reelUploading ? "Uploading..." : "Post"}
            </button>
          </>
        )}
      </div>

      {busy && <p style={{ color: "#fff", textAlign: "center", paddingTop: 100 }}>Loading reels...</p>}
      {!busy && reels.length === 0 && <p style={{ color: "#fff", textAlign: "center", paddingTop: 100 }}>No reels yet. Upload the first one!</p>}

      {current && (
        <>
          <video key={current.id} src={current.video_url} autoPlay loop playsInline controls
            style={{ width: "100%", height: "100%", objectFit: "contain" }} />

          <div style={{ position: "absolute", bottom: 90, left: 16, right: 80, color: "#fff", textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <div onClick={() => onOpenProfile(current.profile)} style={{ cursor: "pointer" }}>
                <Avatar url={current.profile?.avatar_url} size={40} ring />
              </div>
              <b style={{ cursor: "pointer" }} onClick={() => onOpenProfile(current.profile)}>@{current.profile?.username || current.profile?.name || "user"}</b>
              {current.user_id !== user.id && (
                !following.includes(current.user_id) ? (
                  <button onClick={() => onFollow(current.user_id)} style={{ background: "transparent", color: "#fff", border: "1px solid #fff", padding: "4px 12px", borderRadius: 10, cursor: "pointer", fontWeight: 600 }}>Follow</button>
                ) : (
                  <button onClick={() => onUnfollow(current.user_id)} style={{ background: "rgba(255,255,255,0.3)", color: "#fff", border: "none", padding: "4px 12px", borderRadius: 10, cursor: "pointer", fontWeight: 600 }}>Following</button>
                )
              )}
            </div>
            {current.caption && <p style={{ textAlign: "left", margin: "4px 0" }}>{current.caption}</p>}
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#eee" }}>
              <Play size={12} /> {formatViews(current.views || 0)} views
            </div>
          </div>

          {/* Right vertical icons - Instagram style */}
          <div style={{ position: "absolute", right: 12, bottom: 90, display: "flex", flexDirection: "column", gap: 18, alignItems: "center", color: "#fff" }}>
            <button onClick={() => onLike(current.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#fff", textAlign: "center" }}>
              <Heart size={30} fill={reelLikedByMe.includes(current.id) ? "#e91e63" : "none"} color={reelLikedByMe.includes(current.id) ? "#e91e63" : "#fff"} />
              <div style={{ fontSize: 11 }}>{reelLikes[current.id] || 0}</div>
            </button>
            <button onClick={() => onComment(current.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#fff", textAlign: "center" }}>
              <MessageCircle size={28} />
              <div style={{ fontSize: 11 }}>{(reelCommentsMap[current.id] || []).length || 0}</div>
            </button>
            <button onClick={() => onShare(current)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#fff", textAlign: "center" }}>
              <Repeat size={28} />
              <div style={{ fontSize: 11 }}>0</div>
            </button>
            <button onClick={() => onShare(current)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#fff", textAlign: "center" }}>
              <Send size={28} />
              <div style={{ fontSize: 11 }}>0</div>
            </button>
            <button onClick={() => onSave(current.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#fff", textAlign: "center" }}>
              <Bookmark size={28} fill={savedReelIds.includes(current.id) ? "#fff" : "none"} />
            </button>
            <button onClick={() => setOpenMenu(openMenu === "reel-" + current.id ? null : "reel-" + current.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#fff" }}>
              <MoreHorizontal size={26} />
            </button>
            {openMenu === "reel-" + current.id && (
              <div style={{ position: "absolute", right: 40, bottom: 0, background: "#fff", borderRadius: 10, boxShadow: "0 2px 10px rgba(0,0,0,0.3)", padding: 6, zIndex: 60 }}>
                {current.user_id === user.id ? (
                  <button onClick={() => { onDelete(current.id); setOpenMenu(null); }} style={{ ...menuBtnStyle, color: "#d6336c" }}>
                    <Trash2 size={16} /> Delete
                  </button>
                ) : (
                  <>
                    <button onClick={() => { onReport(current.profile); setOpenMenu(null); }} style={menuBtnStyle}>
                      <Flag size={16} /> Report
                    </button>
                    <button onClick={() => { onReport(current.profile); setOpenMenu(null); }} style={menuBtnStyle}>
                      <Ban size={16} /> Block
                    </button>
                  </>
                )}
                <button onClick={() => setOpenMenu(null)} style={{ ...menuBtnStyle, color: "#888" }}>
                  <X size={16} /> Close
                </button>
              </div>
            )}
          </div>

          {/* Bottom comment bar */}
          <div style={{ position: "absolute", bottom: 20, left: 16, right: 16 }}>
            <input type="text" placeholder="Add comment..." value={reelCommentText} onChange={(e) => setReelCommentText(e.target.value)}
              style={{ width: "100%", padding: "12px 18px", borderRadius: 24, border: "1px solid rgba(255,255,255,0.3)", background: "rgba(0,0,0,0.4)", color: "#fff", outline: "none", fontSize: 14 }} />
          </div>

          {reelCommentsOpen === current.id && (
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "#fff", borderRadius: "16px 16px 0 0", padding: 16, maxHeight: "60vh", overflowY: "auto", zIndex: 50 }}>
              <h4 style={{ color: "#111" }}>Comments</h4>
              {(reelCommentsMap[current.id] || []).map((c) => (
                <div key={c.id} style={{ padding: "6px 0", textAlign: "left", borderBottom: "1px solid #f0f0f0", color: "#111" }}>
                  <b>@{c.profile?.username || c.profile?.name || "user"}:</b> {c.body}
                </div>
              ))}
              <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                <input type="text" placeholder="Add a comment..." value={reelCommentText} onChange={(e) => setReelCommentText(e.target.value)}
                  style={{ flex: 1, padding: "10px 14px", borderRadius: 22, border: "1px solid #ddd", outline: "none", color: "#111" }} />
                <button className="start" onClick={() => addReelComment(current.id)}>Send</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;