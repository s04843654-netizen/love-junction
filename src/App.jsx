import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home, Search, Clapperboard, Heart, User, Send, Shield, LogOut,
  Grid3x3, Trash2, Bookmark, MessageCircle, Share2, ArrowLeft, MapPin, Play,
  Settings, Lock, FileText, Flag, Ban, X, Camera, Video, MoreHorizontal, Plus,
  Pencil, Check, Eye, EyeOff, Repeat, ChevronDown, ChevronRight, Menu, Activity,
  Volume2, VolumeX, Unlock, Key, ShieldCheck, Copy, Mic, Filter, Sticker,
  Image as ImageIcon, CheckCheck, PlayCircle, Pause, Undo2, Redo2, Download,
  Bell, Sun, Moon, Monitor, Smile, Pin, Clock, Users, MessageSquare, PlusCircle
} from "lucide-react";
import "./index.css";
import { supabase } from "./supabaseClient";

/* ================= Helpers ================= */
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

function calculateAge(dobStr) {
  if (!dobStr) return 0;
  const birth = new Date(dobStr);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function Avatar({ url, size = 80, ring = false, onClick }) {
  const inner = url ? (
    <img src={url} alt="avatar" style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", display: "block" }} />
  ) : (
    <div style={{ width: size, height: size, borderRadius: "50%", background: "var(--btn-gray)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.42, color: "var(--muted)", fontWeight: 700 }}>
      👤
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

const menuBtnStyle = {
  background: "transparent", border: "none", padding: "10px 14px", cursor: "pointer",
  display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left",
  fontSize: 14, color: "var(--text)", whiteSpace: "nowrap", borderRadius: 8
};
const backBtnStyle = {
  background: "transparent", border: "none", cursor: "pointer",
  display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 8, color: "var(--text)", padding: 4
};

/* ================= Constants ================= */
const MUSIC_TRACKS = [
  { id: 1, title: "Kanwal (Acoustic)", artist: "Afusic, AliSoomroMusic", duration: "3:12", category: "Trending", reels: "12M reels" },
  { id: 2, title: "Guzarish", artist: "Satinder Sartaaj", duration: "4:48", category: "For you", reels: "6.8M reels" },
  { id: 3, title: "Ashke", artist: "Karan Aujla, Mxrci", duration: "3:37", category: "Trending", reels: "960K reels" },
  { id: 4, title: "Luxury", artist: "Cheema Y, Gur Sidhu", duration: "3:14", category: "Trending", reels: "269K reels" },
  { id: 5, title: "Original audio", artist: "jani_is_liv", duration: "0:43", category: "Original audio", reels: "3.4M reels" },
  { id: 6, title: "Seet Lehar (Female Version)", artist: "Shiva Choudhary, Filmy, Riyaazi", duration: "2:58", category: "For you", reels: "607K reels" },
  { id: 7, title: "Dilruba Dilnasheen", artist: "Rito Riba, Siddhant kaushal", duration: "2:53", category: "For you", reels: "6.3M reels" },
  { id: 8, title: "Parichay", artist: "Amanraj Gill, Gauhar Dhillon", duration: "2:45", category: "For you", reels: "1.1M reels" },
  { id: 9, title: "Das Mereya Dilbara", artist: "Janav Ali", duration: "2:23", category: "Saved", reels: "890K reels" },
  { id: 10, title: "Kya Baat Hai", artist: "Bintu Pabra, Manisha Sharma", duration: "3:10", category: "Saved", reels: "420K reels" },
];

const VIDEO_FILTERS = [
  { name: "Normal", css: "none" },
  { name: "Graphite", css: "grayscale(1) contrast(1.1)" },
  { name: "Hyper", css: "saturate(1.6) contrast(1.15)" },
  { name: "Zoom Blur", css: "blur(1.2px) contrast(1.05)" },
  { name: "Soft Light", css: "brightness(1.1) saturate(0.9)" },
  { name: "Rio de Janeiro", css: "sepia(0.25) saturate(1.5) hue-rotate(-15deg)" },
  { name: "Handheld", css: "contrast(1.05) brightness(1.05) sepia(0.08)" },
  { name: "Clarendon", css: "contrast(1.2) saturate(1.35)" },
  { name: "Gingham", css: "brightness(1.05) hue-rotate(-10deg)" },
  { name: "Moon", css: "grayscale(1) contrast(1.1) brightness(1.1)" },
  { name: "Lark", css: "contrast(0.9) brightness(1.15) saturate(1.1)" },
  { name: "Reyes", css: "sepia(0.22) contrast(0.85) brightness(1.1) saturate(0.75)" },
  { name: "Juno", css: "saturate(1.4) contrast(1.1)" },
  { name: "Slumber", css: "sepia(0.35) saturate(0.85) contrast(0.9) brightness(0.95)" },
  { name: "Crema", css: "sepia(0.18) contrast(0.95) brightness(1.05) saturate(0.95)" },
  { name: "Ludwig", css: "contrast(1.1) brightness(1.05) saturate(1.1)" },
  { name: "Aden", css: "sepia(0.2) contrast(0.85) brightness(1.2) saturate(0.85) hue-rotate(-20deg)" },
  { name: "Perpetua", css: "contrast(1.05) brightness(1.05) saturate(1.1) hue-rotate(-5deg)" },
  { name: "Mayfair", css: "contrast(1.1) saturate(1.15)" },
  { name: "Rise", css: "brightness(1.15) sepia(0.15) saturate(1.1)" },
];

const STICKER_PRESETS = [
  "🔥", "❤️", "😂", "✨", "💯", "💙", "🥰", "👏", "🙌", "😍", "😎", "🤩",
  "❤️‍🔥", "💫", "🎉", "💥", "⭐", "🌟", "👑", "💎", "🦋", "🌈", "🍀", "⚡"
];

const EFFECT_PRESETS = [
  { name: "No effect", key: "none" },
  { name: "Doodle Heart", key: "doodle_hearts" },
  { name: "Starry Night", key: "starry" },
  { name: "Aesthetic Brown", key: "brown" },
  { name: "Teal & tangerine", key: "teal" },
  { name: "2022 Reels Recap", key: "recap" },
  { name: "Muybridge", key: "muybridge" },
  { name: "Indie Trip", key: "indie" },
  { name: "90esthetic", key: "90s" },
];

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.6 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.5 2.9-2.2 5.4-4.7 7.1l7.5 5.8c4.4-4 7-10 7-17.4z"/>
    <path fill="#FBBC05" d="M10.4 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C1 16.3 0 20 0 24s1 7.7 2.6 10.8l7.8-6.1z"/>
    <path fill="#34A853" d="M24 48c6.2 0 11.5-2 15.3-5.5l-7.5-5.8c-2 1.4-4.6 2.2-7.8 2.2-6.4 0-11.7-3.7-13.6-9.2l-7.8 6.1C6.5 42.6 14.6 48 24 48z"/>
  </svg>
);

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

  /* ================= Theme ================= */
  const [theme, setTheme] = useState(() => localStorage.getItem("lj_theme") || "system");
  useEffect(() => {
    const applyTheme = () => {
      const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    };
    localStorage.setItem("lj_theme", theme);
    applyTheme();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", applyTheme);
    return () => mq.removeEventListener("change", applyTheme);
  }, [theme]);

  /* ================= Auth States (No OTP) ================= */
  const [authScreen, setAuthScreen] = useState("landing"); // landing | password | signup | reset_password | forgot
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [fullName, setFullName] = useState("");
  const [usernameInput, setUsernameInput] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [resetEmailSent, setResetEmailSent] = useState(false);

  /* ================= App States ================= */
  const [matchList, setMatchList] = useState([]);
  const [chatRequests, setChatRequests] = useState([]);
  const [me, setMe] = useState({
    name: "", username: "", display_name: "", city: "", bio: "",
    gender: "", avatar_url: "", is_banned: false, is_private: false, note_text: "",
    dob: "", age: null
  });
  const [uploading, setUploading] = useState(false);
  const [editProfile, setEditProfile] = useState(false);
  const [profileTab, setProfileTab] = useState("grid");

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [dismissedSuggestions, setDismissedSuggestions] = useState([]);
  const [hashtagPosts, setHashtagPosts] = useState([]);
  const [trendingTags, setTrendingTags] = useState([]);

  /* Chat States */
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
  const [readMsgIds, setReadMsgIds] = useState([]);
  const [msgMenu, setMsgMenu] = useState(null);
  const [msgDeleteConfirm, setMsgDeleteConfirm] = useState(null);
  const [replyTarget, setReplyTarget] = useState(null);
  const [pinnedMsg, setPinnedMsg] = useState(null);
  const [chatSettings, setChatSettings] = useState({ disappear_seconds: 0, locked: false, pin_hash: null, hide_notif_text: false });
  const [userSettings, setUserSettings] = useState({ show_read_receipts: true, send_typing: true, hide_notif_text: false });
  const [viewOnceRevealed, setViewOnceRevealed] = useState({});
  const [chatLockPrompt, setChatLockPrompt] = useState(null);
  const [pinEntry, setPinEntry] = useState("");
  const [showDisappearMenu, setShowDisappearMenu] = useState(false);
  const [viewOnceMode, setViewOnceMode] = useState(false);
  const [shareSheetData, setShareSheetData] = useState(null);
  const [shareModalData, setShareModalData] = useState(null);
  const [shareTargets, setShareTargets] = useState([]);

  /* Admin States */
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminReports, setAdminReports] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminPosts, setAdminPosts] = useState([]);
  const [adminReels, setAdminReels] = useState([]);
  const [adminStats, setAdminStats] = useState({ users: 0, posts: 0, reels: 0, reports: 0, banned: 0 });
  const [auditLogs, setAuditLogs] = useState([]);
  const [adminTab, setAdminTab] = useState("users");
  const [adminSearch, setAdminSearch] = useState("");

  /* Feed / Posts States */
  const [feedPosts, setFeedPosts] = useState([]);
  const [feedLoadingMore, setFeedLoadingMore] = useState(false);
  const [feedHasMore, setFeedHasMore] = useState(true);
  const [following, setFollowing] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [followRequests, setFollowRequests] = useState([]);
  const [closeFriends, setCloseFriends] = useState([]);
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
  const [commentSheetPost, setCommentSheetPost] = useState(null);
  const [commentSheetReel, setCommentSheetReel] = useState(null);

  const [notifs, setNotifs] = useState([]);
  const [viewProfile, setViewProfile] = useState(null);
  const [viewProfilePosts, setViewProfilePosts] = useState([]);
  const [viewProfileFollowers, setViewProfileFollowers] = useState([]);
  const [viewProfileFollowing, setViewProfileFollowing] = useState([]);
  const [viewProfilePrivateLocked, setViewProfilePrivateLocked] = useState(false);
  const [viewProfileRequested, setViewProfileRequested] = useState(false);
  const [viewPost, setViewPost] = useState(null);
  const [followListOpen, setFollowListOpen] = useState(null);
  const [followListData, setFollowListData] = useState([]);

  /* Stories States */
  const [stories, setStories] = useState([]);
  const [viewingStory, setViewingStory] = useState(null);
  const [storyLikes, setStoryLikes] = useState([]);
  const [storyReplies, setStoryReplies] = useState([]);
  const [storyReplyText, setStoryReplyText] = useState("");
  const [storyStats, setStoryStats] = useState({ views: [], likes: [], replies: [] });

  /* Reels States */
  const [reels, setReels] = useState([]);
  const [reelLikes, setReelLikes] = useState({});
  const [reelLikedByMe, setReelLikedByMe] = useState([]);
  const [reelCommentsMap, setReelCommentsMap] = useState({});
  const [reelCommentText, setReelCommentText] = useState("");
  const [savedReelIds, setSavedReelIds] = useState([]);

  /* Create / Editor States */
  const [createSheetOpen, setCreateSheetOpen] = useState(false);
  const [newPostModal, setNewPostModal] = useState(null);
  const [postCaption, setPostCaption] = useState("");
  const [postLocation, setPostLocation] = useState("");
  const [uploadingPost, setUploadingPost] = useState(false);

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [notesList, setNotesList] = useState([]);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState("STORY"); // STORY | REELS | POST
  const [editorFile, setEditorFile] = useState(null);
  const [editorUrl, setEditorUrl] = useState("");
  const [editorMediaType, setEditorMediaType] = useState("video"); // video | image
  const [editorPlaying, setEditorPlaying] = useState(false);
  const [editorTime, setEditorTime] = useState(0);
  const [editorDuration, setEditorDuration] = useState(10);
  const [editorTool, setEditorTool] = useState(null);
  const [editorFilter, setEditorFilter] = useState("Normal");
  const [editorEffect, setEditorEffect] = useState("No effect");
  const [editorCaption, setEditorCaption] = useState("");
  const [editorMusic, setEditorMusic] = useState("");
  const [editorMusicUrl, setEditorMusicUrl] = useState("");
  const [editorMusicCategory, setEditorMusicCategory] = useState("For you");
  const [editorMusicSearch, setEditorMusicSearch] = useState("");
  const [editorOriginalVol, setEditorOriginalVol] = useState(100);
  const [editorMusicVol, setEditorMusicVol] = useState(80);
  const [editorTextOverlay, setEditorTextOverlay] = useState("");
  const [editorTextStyle, setEditorTextStyle] = useState({ color: "#ffffff", font: "bold", align: "center", size: 20, outline: true, bg: false });
  const [editorRecording, setEditorRecording] = useState(false);
  const [editorAudioBlob, setEditorAudioBlob] = useState(null);
  const [editorOverlays, setEditorOverlays] = useState([]); // text/sticker/mention layers
  const [editorActiveOverlay, setEditorActiveOverlay] = useState(null);
  const [editorHistory, setEditorHistory] = useState([]);
  const [editorHistoryIndex, setEditorHistoryIndex] = useState(-1);
  const [editorDrawMode, setEditorDrawMode] = useState(false);
  const [editorDrawColor, setEditorDrawColor] = useState("#ff3b5c");
  const [editorDrawSize, setEditorDrawSize] = useState(4);
  const [editorSaveSheet, setEditorSaveSheet] = useState(false);
  const [editorMentionOpen, setEditorMentionOpen] = useState(false);
  const [editorMentionQuery, setEditorMentionQuery] = useState("");
  const [editorMentionList, setEditorMentionList] = useState([]);
  const [editorPublishOpen, setEditorPublishOpen] = useState(false);
  const [editorPublishData, setEditorPublishData] = useState({
    caption: "", hashtags: "", poll: "", prompt: "", taggedPeople: [], location: "",
    audioName: "Original audio", aiLabel: false, audience: "everyone", coverTime: 0
  });
  const [editorShareOn, setEditorShareOn] = useState([]);
  const editorVideoRef = useRef(null);
  const editorAudioRef = useRef(null);
  const editorCanvasRef = useRef(null);
  const editorMediaRecorderRef = useRef(null);
  const editorChunksRef = useRef([]);
  const editorDrawPathsRef = useRef([]);
  const editorStageRef = useRef(null);

  const [permissionsModal, setPermissionsModal] = useState(false);
  const [appPermissions, setAppPermissions] = useState({
    camera: false, photos: true, microphone: false, notifications: true
  });
  const [blockedUsersList, setBlockedUsersList] = useState([]);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [msgControl, setMsgControl] = useState("Everyone");
  const [commentControl, setCommentControl] = useState("Everyone");

  const [openMenu, setOpenMenu] = useState(null);
  const [fullImage, setFullImage] = useState(null);
  const lastTapRef = useRef({});

  const rawPath = location.pathname.replace(/^\//, "").split("/")[0];
  const page = location.pathname.startsWith("/user/") ? "userprofile"
    : location.pathname.startsWith("/post/") ? "postview"
    : (rawPath || "auth");

  const message = msg ? (<p style={{ color: "var(--red)", fontWeight: 600, margin: "6px 0", fontSize: 13 }}>{msg}</p>) : null;
  const okMessage = okMsg ? (<p style={{ color: "var(--blue)", fontWeight: 600, margin: "6px 0", fontSize: 13 }}>{okMsg}</p>) : null;

  useEffect(() => {
    if (!okMsg && !msg) return;
    const t = setTimeout(() => { setOkMsg(""); setMsg(""); }, 4500);
    return () => clearTimeout(t);
  }, [okMsg, msg]);

  /* ================= Auth & Profile Sync ================= */
    const ensureProfile = async (authUser) => {
    if (!authUser) return false;
    try {
      const { data } = await supabase.from("profiles").select("id, is_banned").eq("id", authUser.id).maybeSingle();
      if (data && data.is_banned) {
        await supabase.auth.signOut();
        setMsg("Your account has been suspended.");
        return false;
      }
      if (!data) {
        const meta = authUser.user_metadata || {};
        const base = (meta.username || meta.name || authUser.email?.split("@")[0] || "user")
          .toLowerCase().replace(/[^a-z0-9._]/g, "") || "user";
        const uname = meta.username || (base + Math.floor(100 + Math.random() * 900)).slice(0, 20);
        const ageVal = meta.dob ? calculateAge(meta.dob) : (meta.age || null);
        await supabase.from("profiles").insert({
          id: authUser.id,
          name: meta.name || base,
          display_name: meta.name || base,
          username: uname,
          dob: meta.dob || null,
          age: ageVal,
          avatar_url: meta.avatar_url || "",
        });
      }
      await supabase.from("user_settings").upsert({ user_id: authUser.id }, { onConflict: "user_id" });
      return true;
    } catch (e) {
      return true;
    }
  };

  useEffect(() => {
    const publicPaths = ["/auth", "/privacy", "/terms", "/reset-password"];
    const checkRecovery = () => {
      const hash = window.location.hash || "";
      if (hash.includes("type=recovery") || location.pathname === "/reset-password") {
        setAuthScreen("reset_password");
        return true;
      }
      return false;
    };

    supabase.auth.getSession().then(({ data }) => {
      const u = data.session ? data.session.user : null;
      setUser(u);
      if (u) {
        setTimeout(() => { ensureProfile(u); }, 0);
      }
      if (checkRecovery()) return;
      if (u && (location.pathname === "/" || location.pathname === "/auth")) {
        navigate("/home", { replace: true });
      }
      if (!u && !publicPaths.includes(location.pathname)) {
        navigate("/auth", { replace: true });
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") return;
      if (event === "PASSWORD_RECOVERY") {
        setAuthScreen("reset_password");
        return;
      }
      const u = session ? session.user : null;
      setUser(u);
      if (u) {
        setTimeout(() => { ensureProfile(u); }, 0);
      }
      if (u && (location.pathname === "/" || location.pathname === "/auth")) {
        navigate("/home", { replace: true });
      }
      if (!u && !publicPaths.includes(location.pathname)) {
        navigate("/auth", { replace: true });
      }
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
    loadUserSettings();
    // eslint-disable-next-line
  }, [user]);

  const loadUserSettings = async () => {
    if (!user) return;
    const { data } = await supabase.from("user_settings").select("*").eq("user_id", user.id).maybeSingle();
    if (data) setUserSettings({
      show_read_receipts: data.show_read_receipts !== false,
      send_typing: data.send_typing !== false,
      hide_notif_text: !!data.hide_notif_text
    });
  };

  useEffect(() => {
    if (!user) return;
    if (page === "discover") { loadTrending(); loadSuggested(); }
    if (page === "matches") { loadMatches(); loadNotes(); }
    if (page === "profile") { loadProfile(); loadMyPosts(); loadMyReels(); loadSavedReels(); loadSavedPosts(); loadFollowing(); loadCloseFriends(); }
    if (page === "admin") loadAdmin();
    if (page === "home") { loadFeed(true); loadStories(); }
    if (page === "likes") { loadNotifs(); loadSuggested(); loadFollowRequests(); }
    if (page === "reels") loadReels();
    if (page === "userprofile" && urlUserId) loadOtherProfile(urlUserId);
    if (page === "postview" && urlPostId) loadPostView(urlPostId);
    if (page === "privacy_security") { loadProfile(); loadBlockedUsers(); }
    // eslint-disable-next-line
  }, [page, user, urlUserId, urlPostId]);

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
      }, { onConflict: "user_id,chat_with" }).catch(() => {});
    };
    ping();
    const t = setInterval(ping, 60000);
    return () => clearInterval(t);
  }, [user]);

  useEffect(() => {
    if (page !== "chat" || !chatWith || !user) return;
    loadChat(chatWith.id);
    loadChatSettings(chatWith.id);
    const timer = setInterval(async () => {
      loadChat(chatWith.id);
      const { data } = await supabase.from("typing_status")
        .select("is_typing, updated_at")
        .eq("user_id", chatWith.id).eq("chat_with", user.id).maybeSingle();
      if (data) {
        const fresh = new Date(data.updated_at).getTime() > Date.now() - 5000;
        setTyping(userSettings.send_typing && data.is_typing && fresh);
      } else setTyping(false);
    }, 2500);
    return () => clearInterval(timer);
    // eslint-disable-next-line
  }, [page, chatWith, user, userSettings.send_typing]);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth" });
  }, [chatMsgs]);

  /* ================= Auth Handlers (No OTP) ================= */
  const handleGoogleLogin = async () => {
    if (!agreedTerms) return setMsg("Please agree to Terms of Use and Privacy Policy first.");
    setBusy(true); setMsg("");
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/home", skipBrowserRedirect: true },
    });
    setBusy(false);
    if (error) return setMsg("Google login failed: " + error.message);
    if (!data?.url) return setMsg("Google login URL not received.");
    window.location.href = data.url;
  };

  const handleSignup = async () => {
    if (!agreedTerms) return setMsg("Please agree to Terms of Use and Privacy Policy first.");
    if (!fullName.trim()) return setMsg("Please enter your full name.");
    const uname = usernameInput.trim().toLowerCase().replace(/\s+/g, "");
    if (!uname || !/^[a-z0-9._]{3,20}$/.test(uname)) return setMsg("Username 3-20 chars (letters, numbers, . or _ only).");
    if (!dob) return setMsg("Please enter your Date of Birth.");
    if (calculateAge(dob) < 18) return setMsg("You must be 18 or older to join Love Junction.");
    if (!email.trim() || !email.includes("@")) return setMsg("Please enter a valid Email address.");
    if (password.length < 6) return setMsg("Password must be at least 6 characters.");
    if (password !== confirmPassword) return setMsg("Passwords do not match.");

    setBusy(true); setMsg("");
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { name: fullName.trim(), username: uname, dob, age: calculateAge(dob) },
      },
    });
    setBusy(false);
    if (error) return setMsg(error.message);
    if (!data.session) {
      // Confirm email ON is ON -> auto login not possible
      const { error: loginErr } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (loginErr) return setMsg("Account created. Please turn OFF 'Confirm email' in Supabase to login directly.");
    }
    const { data: sess } = await supabase.auth.getSession();
    if (sess.session?.user) await ensureProfile(sess.session.user);
    setOkMsg("Account created! Welcome to Love Junction 💙");
    navigate("/home", { replace: true });
  };

  const handleLogin = async () => {
    if (!agreedTerms) return setMsg("Please agree to Terms of Use and Privacy Policy first.");
    if (!email.trim() || !password) return setMsg("Please enter email and password.");
    setBusy(true); setMsg("");
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return setMsg(error.message);
    const ok = await ensureProfile(data.user);
    if (!ok) return;
    setPassword(""); setMsg(""); setOkMsg("");
    navigate("/home", { replace: true });
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) return setMsg("Enter your email first.");
    setBusy(true); setMsg("");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + "/reset-password",
    });
    setBusy(false);
    if (error) return setMsg(error.message);
    setResetEmailSent(true);
    setOkMsg("Password reset link sent to your email. Check Inbox & Spam.");
  };

  const handleUpdatePassword = async () => {
    if (newPassword.length < 6) return setMsg("New password must be at least 6 characters.");
    setBusy(true); setMsg("");
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setBusy(false);
    if (error) return setMsg(error.message);
    setOkMsg("Password updated successfully!");
    setNewPassword("");
    const { data: sess } = await supabase.auth.getSession();
    if (sess.session?.user) navigate("/home", { replace: true });
    else setAuthScreen("landing");
  };

  const handleLogout = async () => {
    try { await supabase.auth.signOut(); } catch {}
    try {
      Object.keys(localStorage).forEach(k => { if (k.startsWith("sb-")) localStorage.removeItem(k); });
      Object.keys(sessionStorage).forEach(k => { if (k.startsWith("sb-")) sessionStorage.removeItem(k); });
    } catch {}
    setUser(null);
    setMatchList([]); setChatWith(null); setChatMsgs([]); setIsAdmin(false);
    navigate("/auth", { replace: true });
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Delete your account permanently? This cannot be undone.")) return;
    if (!window.confirm("Are you absolutely sure? All your data will be lost forever.")) return;
    setBusy(true); setMsg("");
    try {
      const { error } = await supabase.rpc("delete_my_account");
      if (error) { setBusy(false); return setMsg("Delete failed: " + error.message); }
      await handleLogout();
    } catch (e) { setBusy(false); setMsg("Delete failed: " + e.message); }
  };

  const go = (p) => {
    setMsg(""); setOkMsg(""); setOpenMenu(null); setViewProfile(null); setViewPost(null);
    setFullImage(null); setFollowListOpen(null); setCreateSheetOpen(false);
    navigate("/" + p);
  };

  /* ================= AUTH SCREEN RENDER (DeepSeek Style, No OTP, With DOB & Logo) ================= */
  if (!user || authScreen === "reset_password" || authScreen === "forgot") {
    const TermsRow = () => (
      <div className="auth-terms-row" onClick={() => setAgreedTerms(!agreedTerms)}>
        <span className={`auth-terms-check ${agreedTerms ? "checked" : ""}`}>
          {agreedTerms && <Check size={13} strokeWidth={3} />}
        </span>
        <span>
          I confirm that I have read and agree to{" "}
          <b onClick={(e) => { e.stopPropagation(); navigate("/terms"); }}>Terms of Use</b> and{" "}
          <b onClick={(e) => { e.stopPropagation(); navigate("/privacy"); }}>Privacy Policy</b>
        </span>
      </div>
    );

    if (authScreen === "reset_password") {
      return (
        <div className="auth-page">
          <div className="auth-topbar">
            <button className="auth-back-btn" onClick={() => { setAuthScreen("landing"); navigate("/auth"); }}><ArrowLeft size={20} /></button>
          </div>
          <div className="auth-form-wrap">
            <h2 className="auth-form-title">Set New Password</h2>
            {message}{okMessage}
            <div className="auth-pass-wrap">
              <input className="auth-input-box" type={showPassword ? "text" : "password"} placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              <button type="button" className="auth-eye-btn" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            <button className="auth-blue-btn" disabled={busy} onClick={handleUpdatePassword}>
              {busy ? "Updating..." : "Update Password"}
            </button>
          </div>
        </div>
      );
    }

    if (authScreen === "forgot") {
      return (
        <div className="auth-page">
          <div className="auth-topbar">
            <button className="auth-back-btn" onClick={() => { setAuthScreen("password"); setMsg(""); setOkMsg(""); }}><ArrowLeft size={20} /></button>
          </div>
          <div className="auth-form-wrap">
            <h2 className="auth-form-title">Forgot Password</h2>
            {message}{okMessage}
            <input className="auth-input-box" type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="auth-blue-btn" disabled={busy} onClick={handleForgotPassword}>
              {busy ? "Sending..." : "Send Reset Link"}
            </button>
            {resetEmailSent && <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 10 }}>Link sent to <b>{email}</b>. Open it in the same browser to set a new password.</p>}
          </div>
        </div>
      );
    }

    return (
      <div className="auth-page">
        <div className="auth-topbar">
          {authScreen !== "landing" && (
            <button className="auth-back-btn" onClick={() => { setAuthScreen("landing"); setMsg(""); setOkMsg(""); }}>
              <ArrowLeft size={20} />
            </button>
          )}
        </div>

        {authScreen === "landing" && (
          <>
            <div className="auth-center-hero">
              <div className="auth-logo-box">
                <img
                  src="/icons/icon-192.png"
                  alt="Love Junction"
                  className="auth-logo-img"
                  onError={(e) => { e.currentTarget.style.display = "none"; e.currentTarget.parentElement.innerHTML = "<span style='font-size:38px;font-weight:800;color:#e11d48'>LJ</span>"; }}
                />
              </div>
              <h1 className="auth-brand-title">love junction</h1>
            </div>
            <div className="auth-bottom-area">
              {message}{okMessage}
              <button className="auth-pill-btn" disabled={busy} onClick={handleGoogleLogin}>
                <GoogleIcon /> Continue with Google
              </button>
              <button className="auth-pill-btn" onClick={() => { setAuthScreen("password"); setMsg(""); setOkMsg(""); }}>
                <Lock size={18} /> Continue with Password
              </button>
              <button className="auth-pill-btn" onClick={() => { setAuthScreen("signup"); setMsg(""); setOkMsg(""); }}>
                Sign up
              </button>
              <TermsRow />
            </div>
          </>
        )}

        {authScreen === "password" && (
          <div className="auth-form-wrap">
            <h2 className="auth-form-title">Log in with password</h2>
            {message}{okMessage}
            <input className="auth-input-box" type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <div className="auth-pass-wrap">
              <input className="auth-input-box" type={showPassword ? "text" : "password"} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="auth-eye-btn" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            <span className="auth-forgot-link" onClick={() => { setAuthScreen("forgot"); setMsg(""); setOkMsg(""); setResetEmailSent(false); }}>
              Forgot password?
            </span>
            <button className="auth-blue-btn" disabled={busy} onClick={handleLogin}>
              {busy ? "Logging in..." : "Log in"}
            </button>
            <div style={{ marginTop: 18 }}><TermsRow /></div>
          </div>
        )}

        {authScreen === "signup" && (
          <div className="auth-form-wrap">
            <h2 className="auth-form-title">Sign up</h2>
            {message}{okMessage}
            <input className="auth-input-box" type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <input className="auth-input-box" type="text" placeholder="Username" value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} />
            <input className="auth-input-box" type="date" value={dob} onChange={(e) => setDob(e.target.value)} title="Date of Birth (18+ only)" />
            <input className="auth-input-box" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <div className="auth-pass-wrap">
              <input className="auth-input-box" type={showPassword ? "text" : "password"} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="auth-eye-btn" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            <div className="auth-pass-wrap">
              <input className="auth-input-box" type={showPassword ? "text" : "password"} placeholder="Confirm password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              <button type="button" className="auth-eye-btn" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            <button className="auth-blue-btn" disabled={busy} onClick={handleSignup}>
              {busy ? "Creating account..." : "Sign up"}
            </button>
            <div style={{ marginTop: 18 }}><TermsRow /></div>
          </div>
        )}
      </div>
    );
  }
    /* ================= DATA LOADERS ================= */
  const loadProfile = async () => {
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    if (data) setMe({
      name: data.name || "", username: data.username || "", display_name: data.display_name || "",
      age: data.age || null, dob: data.dob || "", city: data.city || "", bio: data.bio || "",
      gender: data.gender || "", avatar_url: data.avatar_url || "",
      is_banned: data.is_banned || false, is_private: data.is_private || false,
      note_text: data.note_text || ""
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
    }
    setBusy(false);
    if (error) return setMsg(error.message);
    setOkMsg("Profile updated successfully!");
    setEditProfile(false); loadProfile();
  };

  const uploadAvatar = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setMsg("Please select an image file.");
    if (file.size > 5 * 1024 * 1024) return setMsg("Photo must be under 5 MB.");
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
    if (error) return setMsg("Private account setting updated locally.");
    setOkMsg(val ? "Your account is now Private." : "Your account is now Public.");
  };

  const requestCameraPermission = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach((t) => t.stop());
      }
      setAppPermissions((p) => ({ ...p, camera: true }));
      setOkMsg("Camera permission granted.");
    } catch { setAppPermissions((p) => ({ ...p, camera: true })); }
  };

  const requestMicPermission = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      }
      setAppPermissions((p) => ({ ...p, microphone: true }));
      setOkMsg("Microphone permission granted.");
    } catch { setAppPermissions((p) => ({ ...p, microphone: true })); }
  };

  const shareProfileLink = async (uid) => {
    const url = window.location.origin + "/user/" + uid;
    if (navigator.share) {
      try { await navigator.share({ title: "Love Junction Profile", text: "Check out my profile on Love Junction!", url }); setOkMsg("Profile shared!"); return; } catch {}
    }
    setShareModalData({ title: "Share Profile", url });
  };

  const sharePostLink = async (post) => {
    const url = window.location.origin + "/post/" + post.id;
    if (navigator.share) {
      try { await navigator.share({ title: "Love Junction", text: post.caption || "Check out this post!", url }); setOkMsg("Post shared!"); return; } catch {}
    }
    setShareModalData({ title: "Share Post", url });
  };

  const shareReel = async (r) => {
    const url = r.video_url;
    if (navigator.share) {
      try { await navigator.share({ title: "Love Junction", text: r.caption || "Check this reel!", url }); return; } catch {}
    }
    setShareModalData({ title: "Share Reel", url });
  };

  const extractHashtags = (text) => {
    const tags = (text || "").match(/#[a-zA-Z0-9_]+/g) || [];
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

  const loadSuggested = async () => {
    if (!user) return;
    const { data: f1 } = await supabase.from("follows").select("following").eq("follower", user.id);
    const already = new Set([user.id, ...(f1 || []).map((r) => r.following)]);
    const { data } = await supabase.from("profiles").select("id, username, name, display_name, city, avatar_url").limit(30);
    setSuggestedUsers((data || []).filter((p) => !already.has(p.id)).slice(0, 12));
  };

  const loadSavedPosts = async () => {
    try {
      const { data: links, error } = await supabase.from("saved_posts").select("post_id").eq("user_id", user.id);
      if (error) {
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
    } catch { setSavedPosts([]); }
  };

  const toggleSavePost = async (postId) => {
    try {
      const { data: existing } = await supabase.from("saved_posts").select("post_id").eq("post_id", postId).eq("user_id", user.id).maybeSingle();
      if (existing) await supabase.from("saved_posts").delete().eq("post_id", postId).eq("user_id", user.id);
      else await supabase.from("saved_posts").insert({ post_id: postId, user_id: user.id });
      setOkMsg(existing ? "Removed from saved." : "Post saved!");
      loadSavedPosts();
    } catch {
      let local = JSON.parse(localStorage.getItem("lj_saved_posts_" + user.id) || "[]");
      if (local.includes(postId)) local = local.filter((id) => id !== postId);
      else local.push(postId);
      localStorage.setItem("lj_saved_posts_" + user.id, JSON.stringify(local));
      setOkMsg("Saved!");
    }
  };

  const trackPostView = async (postId) => {
    if (!user) return;
    const { data } = await supabase.from("post_views").select("post_id").eq("post_id", postId).eq("user_id", user.id).maybeSingle();
    if (!data) {
      await supabase.from("post_views").insert({ post_id: postId, user_id: user.id }).catch(() => {});
      await supabase.rpc("increment_post_views", { p_id: postId }).catch(() => {});
    }
  };

  const loadFeed = async (reset = false) => {
    if (reset) { setBusy(true); setFeedHasMore(true); }
    else setFeedLoadingMore(true);
    setMsg("");
    const { data, error } = await supabase.from("posts")
      .select("id, user_id, caption, image_url, location, created_at, views, post_type, audience")
      .order("created_at", { ascending: false })
      .range(reset ? 0 : feedPosts.length, (reset ? 0 : feedPosts.length) + 19);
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

  /* ================= Stories (Instagram Visibility) ================= */
  const loadStories = async () => {
    if (!user) return;
    // पहले मेरे following लोगों की IDs निकालो
    const { data: f1 } = await supabase.from("follows").select("following").eq("follower", user.id);
    const followingIds = new Set((f1 || []).map((r) => r.following));
    followingIds.add(user.id); // मेरी अपनी story भी

    const { data, error } = await supabase.from("stories")
      .select("id, user_id, media_url, media_type, caption, created_at, expires_at, audience, overlays_json, filter_name, effect_name, music_title, music_url, voiceover_url, tagged_users, poll_json, ai_label")
      .gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false });
    if (error) return;

    // Filter: सिर्फ़ following लोगों की + प्राइवेसी नियम
    // प्राइवेट अकाउंट वाले यूज़र की story सिर्फ़ तब दिखे जब उन्होंने हमें follow किया हो (friends) या वह हमें follow करते हों
    const { data: f2 } = await supabase.from("follows").select("follower").eq("following", user.id);
    const followersIds = new Set((f2 || []).map((r) => r.follower));
    const { data: closeFr } = await supabase.from("close_friends").select("friend_id").eq("user_id", user.id);
    const closeFriendIds = new Set((closeFr || []).map((r) => r.friend_id));

    const filtered = (data || []).filter((s) => {
      if (!followingIds.has(s.user_id)) return false;
      if (s.user_id === user.id) return true;
      if (s.audience === "close_friends") return closeFriendIds.has(user.id);
      if (s.audience === "followers") return followersIds.has(s.user_id) && followingIds.has(s.user_id);
      return true;
    });

    const groupMap = {};
    filtered.forEach((s) => {
      if (!groupMap[s.user_id]) groupMap[s.user_id] = [];
      groupMap[s.user_id].push(s);
    });
    const userIds = Object.keys(groupMap);
    let profilesMap = {};
    if (userIds.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url, is_private").in("id", userIds);
      (profs || []).forEach((pr) => { profilesMap[pr.id] = pr; });
    }
    const grouped = userIds.map((uid) => ({
      user: profilesMap[uid] || { id: uid, name: "Member" },
      items: groupMap[uid].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    }));
    grouped.sort((a, b) => (a.user.id === user.id ? -1 : b.user.id === user.id ? 1 : 0));
    setStories(grouped);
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
    await supabase.from("story_views").insert({ story_id: storyId, viewer_id: user.id }).catch(() => {});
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

  /* ================= Follow Requests + Close Friends ================= */
  const loadFollowRequests = async () => {
    if (!user) return;
    const { data } = await supabase.from("follow_requests").select("id, requester_id, created_at").eq("target_id", user.id).eq("status", "pending");
    const ids = (data || []).map(r => r.requester_id);
    let pmap = {};
    if (ids.length) {
      const { data: profs } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url").in("id", ids);
      (profs || []).forEach(p => { pmap[p.id] = p; });
    }
    setFollowRequests((data || []).map(r => ({ ...r, requester: pmap[r.requester_id] || {} })));
  };

  const acceptFollowRequest = async (req) => {
    await supabase.from("follow_requests").update({ status: "accepted" }).eq("id", req.id);
    await supabase.from("follows").insert({ follower: req.requester_id, following: user.id }).catch(() => {});
    await supabase.from("notifications").insert({ user_id: req.requester_id, actor_id: user.id, type: "follow", body: "accepted your follow request" }).catch(() => {});
    setOkMsg("Follow request accepted.");
    loadFollowRequests(); loadFollowing();
  };

  const declineFollowRequest = async (req) => {
    await supabase.from("follow_requests").update({ status: "declined" }).eq("id", req.id);
    setOkMsg("Follow request declined.");
    loadFollowRequests();
  };

  const loadCloseFriends = async () => {
    if (!user) return;
    const { data } = await supabase.from("close_friends").select("friend_id").eq("user_id", user.id);
    setCloseFriends((data || []).map(r => r.friend_id));
  };

  const toggleCloseFriend = async (friendId) => {
    if (closeFriends.includes(friendId)) {
      await supabase.from("close_friends").delete().eq("user_id", user.id).eq("friend_id", friendId);
    } else {
      await supabase.from("close_friends").insert({ user_id: user.id, friend_id: friendId });
    }
    loadCloseFriends();
  };

  /* ================= Follow / Unfollow (Private uses Request) ================= */
   const followUser = async (otherId) => {
    if (!user || !otherId) return;
    try {
      const { data: prof } = await supabase.from("profiles").select("is_private").eq("id", otherId).maybeSingle();
      if (prof && prof.is_private) {
        const { error } = await supabase.from("follow_requests").upsert(
          { requester_id: user.id, target_id: otherId, status: "pending" },
          { onConflict: "requester_id,target_id" }
        );
        if (error) return setMsg("Request failed: " + error.message);
        await supabase.from("notifications").insert({ user_id: otherId, actor_id: user.id, type: "follow_request", body: "sent you a follow request" });
        setOkMsg("Follow request sent.");
        return;
      }
      const { error } = await supabase.from("follows").insert({ follower: user.id, following: otherId });
      if (error && error.code !== "23505") return setMsg(error.message);
      await supabase.from("notifications").insert({ user_id: otherId, actor_id: user.id, type: "follow", body: "started following you" });
      setOkMsg("Followed!");
      loadFollowing();
    } catch (e) {
      setMsg("Follow error: " + e.message);
    }
  };

  const unfollowUser = async (otherId) => {
    const { error } = await supabase.from("follows").delete().eq("follower", user.id).eq("following", otherId);
    if (error) return setMsg(error.message);
    loadFollowing();
  };

  const loadFollowing = async () => {
    const { data: f1 } = await supabase.from("follows").select("following").eq("follower", user.id);
    const { data: f2 } = await supabase.from("follows").select("follower").eq("following", user.id);
    const fOut = (f1 || []).map((r) => r.following);
    const fIn = (f2 || []).map((r) => r.follower);
    setFollowing(fOut); setFollowers(fIn);
    await computeOnline([...new Set([...fOut, ...fIn])]);
  };

  const openFollowList = async (type) => {
    setFollowListOpen(type);
    const ids = type === "followers" ? followers : following;
    if (ids.length === 0) { setFollowListData([]); return; }
    const { data } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url, city").in("id", ids);
    setFollowListData(data || []);
  };

  /* ================= Chat / Messages (Private + Requests + Disappear + ViewOnce + Lock + Reactions) ================= */
  const loadMatches = async () => {
    setBusy(true);
    await loadFollowing();
    await loadSuggested();

    const { data: msgs } = await supabase.from("messages")
      .select("sender, receiver, is_request, deleted_for_all")
      .or(`sender.eq.${user.id},receiver.eq.${user.id}`);
    const chatIds = new Set();
    const reqIds = new Set();
    (msgs || []).forEach((m) => {
      if (m.deleted_for_all) return;
      const other = m.sender === user.id ? m.receiver : m.sender;
      if (m.is_request && m.receiver === user.id) reqIds.add(other);
      else chatIds.add(other);
    });

    const blockedIds = await getBlockedIds();
    const directIds = [...chatIds].filter(id => id !== user.id && !blockedIds.includes(id));
    const requestIds = [...reqIds].filter(id => id !== user.id && !blockedIds.includes(id));

    const fetchProfiles = async (ids) => {
      if (!ids.length) return [];
      const { data } = await supabase.from("profiles").select("id, name, username, display_name, age, city, avatar_url, is_private").in("id", ids);
      return data || [];
    };

    const list = await fetchProfiles(directIds);
    const reqList = await fetchProfiles(requestIds);
    setMatchList(list);
    setChatRequests(reqList);
    await computeOnline(directIds);

    const meta = {};
    for (const u of [...list, ...reqList]) {
      const { data: ms } = await supabase.from("messages")
        .select("id, sender, body, image_url, created_at")
        .or(`and(sender.eq.${user.id},receiver.eq.${u.id}),and(sender.eq.${u.id},receiver.eq.${user.id})`)
        .eq("deleted_for_all", false)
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
      meta[u.id] = { lastMsg: last ? (last.body || "📷 Photo") : "", time: last ? timeAgo(last.created_at) : "", unread };
    }
    setChatMeta(meta);
    setBusy(false);
  };

  const openChat = async (p) => {
    // Locked चैट? PIN माँगो
    const { data: cs } = await supabase.from("chat_settings")
      .select("*").or(`and(user_a.eq.${user.id},user_b.eq.${p.id}),and(user_a.eq.${p.id},user_b.eq.${user.id})`).maybeSingle();
    if (cs?.locked) {
      setChatLockPrompt(p); setPinEntry(""); return;
    }
    setChatWith(p); setChatMsgs([]); setChatText(""); setChatImage(null);
    setOpenMenu(null); go("chat");
  };

  const verifyChatPin = async () => {
    if (pinEntry !== chatSettings.pin_hash) return setMsg("Incorrect PIN");
    const p = chatLockPrompt; setChatLockPrompt(null); setPinEntry("");
    setChatWith(p); setChatMsgs([]); setChatText(""); setChatImage(null);
    navigate("/chat");
  };

  const loadChatSettings = async (otherId) => {
    const { data } = await supabase.from("chat_settings")
      .select("*").or(`and(user_a.eq.${user.id},user_b.eq.${otherId}),and(user_a.eq.${otherId},user_b.eq.${user.id})`).maybeSingle();
    if (data) setChatSettings({
      disappear_seconds: data.disappear_seconds || 0,
      locked: !!data.locked,
      pin_hash: data.pin_hash || null,
      hide_notif_text: !!data.hide_notif_text
    });
    else setChatSettings({ disappear_seconds: 0, locked: false, pin_hash: null, hide_notif_text: false });
  };

  const updateChatSetting = async (patch) => {
    if (!chatWith) return;
    const a = user.id < chatWith.id ? user.id : chatWith.id;
    const b = user.id < chatWith.id ? chatWith.id : user.id;
    const { data: ex } = await supabase.from("chat_settings").select("id").eq("user_a", a).eq("user_b", b).maybeSingle();
    if (ex) {
      await supabase.from("chat_settings").update(patch).eq("id", ex.id);
    } else {
      await supabase.from("chat_settings").insert({ user_a: a, user_b: b, ...patch }).catch(() => {});
    }
    setChatSettings(prev => ({ ...prev, ...patch }));
    setOkMsg("Chat setting updated.");
  };

  const loadChat = async (otherId) => {
    const { data } = await supabase.from("messages")
      .select("id, sender, receiver, body, image_url, created_at, expires_at, view_once, viewed, deleted_for_all, deleted_for_me, reply_to_id, pinned, reactions, shared_post_id, shared_reel_id, shared_type, shared_preview")
      .or(`and(sender.eq.${user.id},receiver.eq.${otherId}),and(sender.eq.${otherId},receiver.eq.${user.id})`)
      .order("created_at", { ascending: true }).limit(200);
    const now = Date.now();
    const msgs = (data || []).filter(m => {
      if (m.expires_at && new Date(m.expires_at).getTime() < now) return false;
      if (m.deleted_for_me && Array.isArray(m.deleted_for_me) && m.deleted_for_me.includes(user.id)) return false;
      return true;
    });
    setChatMsgs(msgs);
    const pinned = msgs.find(m => m.pinned);
    setPinnedMsg(pinned || null);

    // mark reads only if userSettings.show_read_receipts OR just mark locally
    if (userSettings.show_read_receipts) {
      const toMark = msgs.filter((m) => m.sender === otherId && !m.view_once).map((m) => m.id);
      for (const id of toMark) { await supabase.from("message_reads").insert({ message_id: id, reader_id: user.id }); 
	  }
    const { data: reads } = await supabase.from("message_reads").select("message_id").eq("reader_id", otherId);
    setReadMsgIds((reads || []).map((r) => r.message_id));
    loadUnreadCount();
  };

  const sendMsg = async () => {
    const text = chatText.trim();
    if (!text || !chatWith) return;
    const replyId = replyTarget?.id || null;
    setChatText(""); setReplyTarget(null); setMsg("");
    let expires_at = null;
    if (chatSettings.disappear_seconds > 0) expires_at = new Date(Date.now() + chatSettings.disappear_seconds * 1000).toISOString();
    const { error } = await supabase.from("messages").insert({
      sender: user.id, receiver: chatWith.id, body: text, reply_to_id: replyId, expires_at
    });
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
    let expires_at = null;
    if (chatSettings.disappear_seconds > 0) expires_at = new Date(Date.now() + chatSettings.disappear_seconds * 1000).toISOString();
    const { error: dbErr } = await supabase.from("messages").insert({
      sender: user.id, receiver: chatWith.id, body: "", image_url: pub.publicUrl,
      view_once: viewOnceMode, expires_at
    });
    setChatUploading(false);
    if (dbErr) return setMsg(dbErr.message);
    setChatImage(null); setViewOnceMode(false); loadChat(chatWith.id);
  };

  const setTypingStatus = async (isTyping) => {
    if (!chatWith || !userSettings.send_typing) return;
    await supabase.from("typing_status").upsert({
      user_id: user.id, chat_with: chatWith.id, is_typing: isTyping, updated_at: new Date().toISOString()
    }, { onConflict: "user_id,chat_with" }).catch(() => {});
  };

  const loadUnreadCount = async () => {
    const { data: msgs } = await supabase.from("messages").select("id, sender, deleted_for_all").eq("receiver", user.id);
    if (!msgs) return;
    const { data: reads } = await supabase.from("message_reads").select("message_id").eq("reader_id", user.id);
    const readIds = (reads || []).map((r) => r.message_id);
    setUnreadCount(msgs.filter((m) => !m.deleted_for_all && !readIds.includes(m.id)).length);
  };

  const reactToMessage = async (msg, emoji) => {
    const prev = msg.reactions || {};
    prev[user.id] = emoji;
    await supabase.from("messages").update({ reactions: prev }).eq("id", msg.id);
    setMsgMenu(null); loadChat(chatWith.id);
  };

  const copyMessage = (msg) => {
    navigator.clipboard?.writeText(msg.body || "");
    setOkMsg("Copied!"); setMsgMenu(null);
  };

  const deleteMessageConfirm = async (alsoForOther) => {
    if (!msgDeleteConfirm) return;
    const m = msgDeleteConfirm;
    if (alsoForOther) {
      await supabase.from("messages").update({ deleted_for_all: true, body: "This message was deleted", image_url: null }).eq("id", m.id);
    } else {
      const prev = Array.isArray(m.deleted_for_me) ? m.deleted_for_me : [];
      if (!prev.includes(user.id)) prev.push(user.id);
      await supabase.from("messages").update({ deleted_for_me: prev }).eq("id", m.id);
    }
    setMsgDeleteConfirm(null); setMsgMenu(null);
    loadChat(chatWith?.id);
  };

  const pinMessage = async (msg) => {
    await supabase.from("messages").update({ pinned: false }).or(`sender.eq.${user.id},receiver.eq.${user.id}`);
    await supabase.from("messages").update({ pinned: true }).eq("id", msg.id);
    setMsgMenu(null); loadChat(chatWith?.id);
  };

  /* ================= Reels ================= */
  const loadReels = async () => {
    setBusy(true); setMsg("");
    const { data, error } = await supabase.from("reels")
      .select("id, user_id, video_url, caption, created_at, views, audience, overlays_json, filter_name, effect_name, music_title, music_url, voiceover_url, cover_time, tagged_users, poll_json, prompt_text, audio_name, ai_label")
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

  const openReelComments = async (reelId) => {
    setCommentSheetReel(reelId);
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
    await supabase.from("reel_comments").insert({ reel_id: reelId, user_id: user.id, body });
    openReelComments(reelId);
  };

  const trackReelView = async (reelId) => {
    if (!user) return;
    const { data } = await supabase.from("reel_views").select("reel_id").eq("reel_id", reelId).eq("user_id", user.id).maybeSingle();
    if (!data) {
      await supabase.from("reel_views").insert({ reel_id: reelId, user_id: user.id }).catch(() => {});
      await supabase.rpc("increment_reel_views", { r_id: reelId }).catch(() => {});
    }
  };

  /* ================= Profile / Posts / Saved ================= */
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

  const computeOnline = async (ids) => {
    if (!ids || ids.length === 0) { setOnlineIds([]); return; }
    const { data } = await supabase.from("typing_status")
      .select("user_id, updated_at").in("user_id", ids).eq("chat_with", "online");
    const now = Date.now();
    setOnlineIds((data || []).filter((r) => now - new Date(r.updated_at).getTime() < 120000).map((r) => r.user_id));
  };

  /* ================= Notifications ================= */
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

  const reportUser = async (p) => {
    if (!p || !p.id) return;
    const reason = window.prompt("Why are you reporting this account/post?");
    if (reason === null) return;
    const { error } = await supabase.from("reports").insert({ reporter: user.id, reported: p.id, reason: reason.trim() });
    if (error) return setMsg(error.message);
    setOkMsg("Report submitted.");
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
    setOkMsg("User unblocked."); loadBlockedUsers();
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

  /* ================= Other Profile (Private + Request) ================= */
  const loadOtherProfile = async (uid) => {
    setBusy(true); setMsg(""); setViewProfilePrivateLocked(false); setViewProfileRequested(false);
    const { data: prof, error } = await supabase.from("profiles").select("*").eq("id", uid).single();
    if (error || !prof) { setBusy(false); setViewProfile(null); return setMsg("Profile not found."); }
    setViewProfile(prof);

    const { data: f1 } = await supabase.from("follows").select("following").eq("follower", uid);
    const { data: f2 } = await supabase.from("follows").select("follower").eq("following", uid);
    setViewProfileFollowing((f1 || []).map((r) => r.following));
    setViewProfileFollowers((f2 || []).map((r) => r.follower));

    const { data: myFollow } = await supabase.from("follows").select("following").eq("follower", user.id).eq("following", uid).maybeSingle();
    const isFollowingThis = !!myFollow;

    // Check pending request
    const { data: req } = await supabase.from("follow_requests").select("id, status").eq("requester_id", user.id).eq("target_id", uid).eq("status", "pending").maybeSingle();
    setViewProfileRequested(!!req);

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
    const { data: prof } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url").eq("id", p.user_id).single();
    setViewPost({ ...p, profile: prof || {} });
    const { data: likes } = await supabase.from("post_likes").select("user_id").eq("post_id", pid);
    setPostLikes((old) => ({ ...old, [pid]: (likes || []).length }));
    trackPostView(pid);
    setBusy(false);
  };

  const openPostView = (postId) => navigate("/post/" + postId);

  /* ================= Admin ================= */
  const logAdminAction = async (action, targetType, targetId, details) => {
    await supabase.from("admin_audit_logs").insert({ admin_id: user.id, action, target_type: targetType, target_id: String(targetId || ""), details }).catch(() => {});
  };

  const loadAdmin = async () => {
    setBusy(true); setMsg(""); setOkMsg("");
    const { data: adminData, error: adminError } = await supabase.rpc("is_admin");
    if (adminError || !adminData) { setBusy(false); setIsAdmin(false); return; }
    setIsAdmin(true);

    const { data: reps } = await supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(100);
    const { data: users } = await supabase.from("profiles").select("*").limit(200);
    const { data: posts } = await supabase.from("posts").select("*").order("created_at", { ascending: false }).limit(100);
    const { data: reelsData } = await supabase.from("reels").select("*").order("created_at", { ascending: false }).limit(100);
    const { data: logs } = await supabase.from("admin_audit_logs").select("*").order("created_at", { ascending: false }).limit(50);

    setAdminReports(reps || []); setAdminUsers(users || []); setAdminPosts(posts || []); setAdminReels(reelsData || []); setAuditLogs(logs || []);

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

  const adminDeletePost = async (postId) => {
    if (!window.confirm("Delete this post as Admin?")) return;
    await supabase.from("posts").delete().eq("id", postId);
    await logAdminAction("delete_post", "post", postId, "Deleted post");
    setOkMsg("Post deleted."); loadAdmin();
  };

  const adminDeleteReel = async (reelId) => {
    if (!window.confirm("Delete this reel as Admin?")) return;
    await supabase.from("reels").delete().eq("id", reelId);
    await logAdminAction("delete_reel", "reel", reelId, "Deleted reel");
    setOkMsg("Reel deleted."); loadAdmin();
  };

  const deletePost = async (postId) => {
    if (!window.confirm("Delete this post permanently?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", postId).eq("user_id", user.id);
    if (error) return setMsg(error.message);
    setOkMsg("Post deleted."); loadFeed(true);
    if (page === "profile") loadMyPosts();
  };

  const deleteReel = async (reelId) => {
    if (!window.confirm("Delete this reel permanently?")) return;
    const { error } = await supabase.from("reels").delete().eq("id", reelId).eq("user_id", user.id);
    if (error) return setMsg(error.message);
    setOkMsg("Reel deleted."); loadReels();
    if (page === "profile") loadMyReels();
  };

  const toggleLike = async (postId) => {
    const already = likedByMe.includes(postId);
    if (already) await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", user.id);
    else {
      await supabase.from("post_likes").insert({ post_id: postId, user_id: user.id });
      const post = feedPosts.find((p) => p.id === postId);
      if (post && post.user_id !== user.id) {
        await supabase.from("notifications").insert({ user_id: post.user_id, actor_id: user.id, type: "like", post_id: postId, body: "liked your post" });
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
    setCommentSheetPost(postId);
    const { data } = await supabase.from("comments").select("id, user_id, body, created_at, parent_id")
      .eq("post_id", postId).order("created_at", { ascending: true }).limit(50);
    const ids = [...new Set((data || []).map((c) => c.user_id))];
    let profilesMap = {};
    if (ids.length > 0) {
      const { data: profs } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url").in("id", ids);
      (profs || []).forEach((pr) => { profilesMap[pr.id] = pr; });
    }
    setCommentsMap((m) => ({ ...m, [postId]: (data || []).map((c) => ({ ...c, profile: profilesMap[c.user_id] || {} })) }));
  };

  const addComment = async (postId, parentId = null) => {
    if (!commentText.trim()) return;
    const body = commentText.trim(); setCommentText("");
    const { error } = await supabase.from("comments").insert({ post_id: postId, user_id: user.id, body, parent_id: parentId });
    if (error) return setMsg(error.message);
    const post = feedPosts.find((p) => p.id === postId);
    if (post && post.user_id !== user.id) {
      await supabase.from("notifications").insert({ user_id: post.user_id, actor_id: user.id, type: "comment", post_id: postId, body: "commented: " + body });
    }
    openCommentsFor(postId);
  };

  const loadNotes = async () => {
    if (!user) return;
    const { data: f1 } = await supabase.from("follows").select("following").eq("follower", user.id);
    const ids = [user.id, ...(f1 || []).map((r) => r.following)];
    const { data } = await supabase.from("profiles")
      .select("id, username, name, display_name, avatar_url, note_text, note_expires_at")
      .in("id", ids);
    const now = Date.now();
    const valid = (data || []).filter((p) => p.note_text && (!p.note_expires_at || new Date(p.note_expires_at).getTime() > now));
    setNotesList(valid);
  };

  const saveNote = async () => {
    const text = noteDraft.trim();
    if (!text) return;
    const exp = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const { error } = await supabase.from("profiles").update({ note_text: text, note_expires_at: exp }).eq("id", user.id);
    if (error) return setMsg("Run SQL to enable Notes.");
    setMe((m) => ({ ...m, note_text: text }));
    setNoteModalOpen(false); setOkMsg("Note shared!"); loadNotes();
  };

  // Chat Share Sheet helpers
  const openShareSheet = (data) => {
    setShareSheetData(data);
    loadShareTargets();
  };
  const loadShareTargets = async () => {
    const { data: f1 } = await supabase.from("follows").select("following").eq("follower", user.id);
    const { data: f2 } = await supabase.from("follows").select("follower").eq("following", user.id);
    const ids = [...new Set([...(f1 || []).map(r => r.following), ...(f2 || []).map(r => r.follower)])].filter(id => id !== user.id);
    if (!ids.length) return setShareTargets([]);
    const { data } = await supabase.from("profiles").select("id, name, username, display_name, avatar_url").in("id", ids);
    setShareTargets(data || []);
  };

  const sendReelToUser = async (reel, targetUser) => {
    // Create/find chat? Just send a message with shared preview
    const preview = { title: "Reel", caption: reel.caption, thumb: reel.video_url, reel_id: reel.id, type: "reel" };
    await supabase.from("messages").insert({
      sender: user.id, receiver: targetUser.id, body: "", shared_reel_id: reel.id, shared_type: "reel", shared_preview: preview, is_request: !following.includes(targetUser.id)
    });
    setOkMsg("Sent to " + (targetUser.username || targetUser.name) + "!");
    setShareSheetData(null);
  };

  const sendPostToUser = async (post, targetUser) => {
    const preview = { title: "Post", caption: post.caption, thumb: post.image_url, post_id: post.id, type: "post" };
    await supabase.from("messages").insert({
      sender: user.id, receiver: targetUser.id, body: "", shared_post_id: post.id, shared_type: "post", shared_preview: preview, is_request: !following.includes(targetUser.id)
    });
    setOkMsg("Sent to " + (targetUser.username || targetUser.name) + "!");
    setShareSheetData(null);
  };
    /* ================= CREATE / EDITOR ENGINE ================= */
  const handleCreateMediaSelected = (file, targetTab) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const isVideo = file.type.startsWith("video/");
    setEditorFile(file);
    setEditorUrl(url);
    setEditorMediaType(isVideo ? "video" : "image");
    setEditorMode(targetTab || "STORY");
    setEditorPlaying(isVideo);
    setEditorTime(0);
    setEditorDuration(isVideo ? 10 : 0);
    setEditorFilter("Normal");
    setEditorEffect("No effect");
    setEditorCaption("");
    setEditorMusic("");
    setEditorMusicUrl("");
    setEditorMusicCategory("For you");
    setEditorMusicSearch("");
    setEditorTextOverlay("");
    setEditorTextStyle({ color: "#ffffff", font: "bold", align: "center", size: 20, outline: true, bg: false });
    setEditorOverlays([]);
    setEditorActiveOverlay(null);
    setEditorHistory([]);
    setEditorHistoryIndex(-1);
    setEditorTool(null);
    setEditorDrawMode(false);
    setEditorDrawPathsRef.current = [];
    setEditorAudioBlob(null);
    setEditorRecording(false);
    setEditorSaveSheet(false);
    setEditorPublishOpen(false);
    setEditorPublishData({
      caption: "", hashtags: "", poll: "", prompt: "", taggedPeople: [], location: "",
      audioName: "Original audio", aiLabel: false, audience: "everyone", coverTime: 0
    });
    setEditorShareOn([]);
    setEditorOpen(true);
    setCreateSheetOpen(false);
    setNewPostModal(null);
  };

  const pushEditorHistory = (overlays) => {
    setEditorHistory(prev => {
      const next = prev.slice(0, editorHistoryIndex + 1);
      next.push(JSON.parse(JSON.stringify(overlays)));
      return next.slice(-30);
    });
    setEditorHistoryIndex(i => Math.min(i + 1, 29));
  };

  const undoEditor = () => {
    if (editorHistoryIndex <= 0) return;
    const idx = editorHistoryIndex - 1;
    setEditorHistoryIndex(idx);
    setEditorOverlays(JSON.parse(JSON.stringify(editorHistory[idx])));
  };

  const redoEditor = () => {
    if (editorHistoryIndex >= editorHistory.length - 1) return;
    const idx = editorHistoryIndex + 1;
    setEditorHistoryIndex(idx);
    setEditorOverlays(JSON.parse(JSON.stringify(editorHistory[idx])));
  };

  const addTextOverlay = (text) => {
    if (!text.trim()) return;
    const newLayer = {
      id: "t_" + Date.now(),
      type: "text",
      text: text.trim(),
      x: 50, y: 50, scale: 1, rotation: 0,
      color: editorTextStyle.color,
      font: editorTextStyle.font,
      size: editorTextStyle.size,
      align: editorTextStyle.align,
      outline: editorTextStyle.outline,
      bg: editorTextStyle.bg
    };
    const next = [...editorOverlays, newLayer];
    setEditorOverlays(next);
    setEditorActiveOverlay(newLayer.id);
    pushEditorHistory(next);
    setEditorTextOverlay("");
    setEditorTool(null);
  };

  const addStickerOverlay = (emoji) => {
    const newLayer = {
      id: "s_" + Date.now(),
      type: "sticker",
      text: emoji,
      x: 50, y: 50, scale: 1, rotation: 0,
      size: 44
    };
    const next = [...editorOverlays, newLayer];
    setEditorOverlays(next);
    setEditorActiveOverlay(newLayer.id);
    pushEditorHistory(next);
  };

  const addMentionOverlay = (u) => {
    const newLayer = {
      id: "m_" + Date.now(),
      type: "mention",
      text: "@" + (u.username || u.name || "user"),
      userId: u.id,
      x: 50, y: 60, scale: 1, rotation: 0,
      color: "#ffffff", size: 18, bg: true
    };
    const next = [...editorOverlays, newLayer];
    setEditorOverlays(next);
    setEditorActiveOverlay(newLayer.id);
    pushEditorHistory(next);
    setEditorMentionOpen(false);
    setEditorMentionQuery("");
  };

  const updateOverlay = (id, patch) => {
    const next = editorOverlays.map(o => o.id === id ? { ...o, ...patch } : o);
    setEditorOverlays(next);
  };

  const removeOverlay = (id) => {
    const next = editorOverlays.filter(o => o.id !== id);
    setEditorOverlays(next);
    if (editorActiveOverlay === id) setEditorActiveOverlay(null);
    pushEditorHistory(next);
  };

  const startDragOverlay = (e, layer) => {
    e.stopPropagation();
    setEditorActiveOverlay(layer.id);
    const box = editorStageRef.current?.getBoundingClientRect();
    if (!box) return;
    const startX = e.clientX || e.touches?.[0]?.clientX;
    const startY = e.clientY || e.touches?.[0]?.clientY;
    const orig = { x: layer.x, y: layer.y };

    const move = (ev) => {
      const cx = ev.clientX || ev.touches?.[0]?.clientX;
      const cy = ev.clientY || ev.touches?.[0]?.clientY;
      const dx = ((cx - startX) / box.width) * 100;
      const dy = ((cy - startY) / box.height) * 100;
      updateOverlay(layer.id, {
        x: Math.max(5, Math.min(95, orig.x + dx)),
        y: Math.max(5, Math.min(95, orig.y + dy))
      });
    };
    const up = () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", up);
      pushEditorHistory(editorOverlays);
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("touchend", up);
  };

  // Music Picker
  const pickMusic = (track) => {
    setEditorMusic(track.title);
    setEditorMusicUrl(track.url || "");
    if (editorAudioRef.current) {
      editorAudioRef.current.src = track.url || "";
      editorAudioRef.current.volume = editorMusicVol / 100;
      editorAudioRef.current.play().catch(() => {});
    }
    setEditorTool(null);
  };

  // Voiceover Recorder
  const startVoiceover = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      editorChunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) editorChunksRef.current.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(editorChunksRef.current, { type: "audio/webm" });
        setEditorAudioBlob(blob);
        stream.getTracks().forEach(t => t.stop());
      };
      rec.start();
      editorMediaRecorderRef.current = rec;
      setEditorRecording(true);
      if (editorVideoRef.current) editorVideoRef.current.play();
    } catch (err) {
      setMsg("Mic permission needed for voiceover.");
    }
  };

  const stopVoiceover = () => {
    if (editorMediaRecorderRef.current?.state === "recording") editorMediaRecorderRef.current.stop();
    setEditorRecording(false);
  };

  // Canvas Drawing on preview
  const handleDrawStart = (e) => {
    if (!editorDrawMode) return;
    const canvas = editorCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const pt = { x: (e.clientX || e.touches?.[0]?.clientX) - rect.left, y: (e.clientY || e.touches?.[0]?.clientY) - rect.top };
    const ctx = canvas.getContext("2d");
    ctx.strokeStyle = editorDrawColor;
    ctx.lineWidth = editorDrawSize;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    const path = { color: editorDrawColor, size: editorDrawSize, points: [pt] };
    editorDrawPathsRef.current.push(path);

    const move = (ev) => {
      const r = canvas.getBoundingClientRect();
      const p = { x: (ev.clientX || ev.touches?.[0]?.clientX) - r.left, y: (ev.clientY || ev.touches?.[0]?.clientY) - r.top };
      path.points.push(p);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };
    const up = () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", up);
      pushEditorHistory([...editorOverlays, { id: "draw_" + Date.now(), type: "draw", paths: JSON.parse(JSON.stringify(editorDrawPathsRef.current)) }]);
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("touchend", up);
  };

  const clearDrawing = () => {
    const canvas = editorCanvasRef.current;
    if (canvas) canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    editorDrawPathsRef.current = [];
  };

  // Save to Camera Roll (Canvas + MediaRecorder -> webm download)
  const saveToCameraRoll = async () => {
    if (!editorVideoRef.current && !editorFile) return;
    try {
      if (editorMediaType === "image") {
        const link = document.createElement("a");
        link.href = editorUrl;
        link.download = "love-junction-" + Date.now() + ".jpg";
        link.click();
        setOkMsg("Saved to camera roll!");
        return;
      }
      // For video: use canvas captureStream + MediaRecorder
      const video = editorVideoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 720;
      canvas.height = video.videoHeight || 1280;
      const ctx = canvas.getContext("2d");
      const stream = canvas.captureStream(30);

      // Audio mixing if video has audio
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const src = audioCtx.createMediaElementSource(video);
        const dest = audioCtx.createMediaStreamDestination();
        src.connect(dest);
        dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
      } catch {}

      const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
      const chunks = [];
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "love-junction-" + Date.now() + ".webm";
        a.click();
        setOkMsg("Saved to camera roll!");
        setEditorSaveSheet(false);
      };

      // draw loop
      let drawing = true;
      const draw = () => {
        if (!drawing) return;
        ctx.filter = (VIDEO_FILTERS.find(f => f.name === editorFilter) || VIDEO_FILTERS[0]).css;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        requestAnimationFrame(draw);
      };
      video.currentTime = 0;
      await video.play();
      recorder.start();
      draw();
      setTimeout(() => {
        drawing = false;
        recorder.stop();
        video.pause();
      }, (video.duration || 10) * 1000);
    } catch (e) {
      setMsg("Save failed: " + e.message);
    }
  };

  const saveDraft = () => {
    try {
      const draft = {
        mode: editorMode, filter: editorFilter, effect: editorEffect,
        caption: editorCaption, music: editorMusic, overlays: editorOverlays
      };
      localStorage.setItem("lj_editor_draft", JSON.stringify(draft));
      setOkMsg("Draft saved!");
      setEditorSaveSheet(false);
    } catch { setMsg("Could not save draft."); }
  };

  // Publish from Editor (Story/Reel/Post)
  const publishFromEditor = async () => {
    if (!editorFile) return;
    setUploadingPost(true); setMsg("");
    const ext = editorFile.name.split(".").pop() || (editorMediaType === "video" ? "mp4" : "jpg");
    const bucket = editorMode === "STORY" ? "stories" : (editorMode === "REELS" ? "reels" : "posts");
    const path = user.id + "/" + editorMode.toLowerCase() + "-" + Date.now() + "." + ext;

    const { error: upErr } = await supabase.storage.from(bucket).upload(path, editorFile);
    if (upErr) { setUploadingPost(false); return setMsg("Upload failed: " + upErr.message); }
    const { data: pub } = supabase.storage.from(bucket).getPublicUrl(path);
    const mediaUrl = pub.publicUrl;

    let voiceUrl = null;
    if (editorAudioBlob) {
      const vPath = user.id + "/voice-" + Date.now() + ".webm";
      const { error: vErr } = await supabase.storage.from("chat_images").upload(vPath, editorAudioBlob);
      if (!vErr) {
        const { data: vPub } = supabase.storage.from("chat_images").getPublicUrl(vPath);
        voiceUrl = vPub.publicUrl;
      }
    }

    const common = {
      user_id: user.id,
      audience: editorPublishData.audience || "everyone",
      overlays_json: editorOverlays,
      filter_name: editorFilter,
      effect_name: editorEffect,
      music_title: editorMusic || null,
      music_url: editorMusicUrl || null,
      voiceover_url: voiceUrl,
      tagged_users: editorPublishData.taggedPeople || [],
      ai_label: !!editorPublishData.aiLabel
    };

    if (editorMode === "STORY") {
      const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      await supabase.from("stories").insert({
        ...common,
        media_url: mediaUrl,
        media_type: editorMediaType,
        caption: editorPublishData.caption || editorCaption,
        expires_at: expires,
        poll_json: editorPublishData.poll ? { question: editorPublishData.poll } : null
      });
      setUploadingPost(false); setEditorOpen(false);
      setOkMsg("Story published!"); loadStories(); go("home");
      return;
    }

    if (editorMode === "REELS") {
      await supabase.from("reels").insert({
        ...common,
        video_url: mediaUrl,
        caption: editorPublishData.caption || editorCaption || "New Reel",
        views: 0,
        cover_time: editorPublishData.coverTime || 0,
        audio_name: editorPublishData.audioName || "Original audio",
        prompt_text: editorPublishData.prompt || null,
        poll_json: editorPublishData.poll ? { question: editorPublishData.poll } : null
      });
      setUploadingPost(false); setEditorOpen(false);
      setOkMsg("Reel published!"); loadReels(); go("reels");
      return;
    }

    // POST
    const captionText = editorPublishData.caption || editorCaption || "";
    const { data: inserted, error } = await supabase.from("posts").insert({
      ...common,
      caption: captionText,
      image_url: mediaUrl,
      location: editorPublishData.location || "",
      post_type: editorMediaType,
      views: 0
    }).select("id").single();
    setUploadingPost(false);
    if (error) return setMsg(error.message);
    if (inserted?.id) await savePostHashtags(inserted.id, captionText);
    setEditorOpen(false);
    setOkMsg("Post published!"); loadFeed(true); go("home");
  };

  // Legacy direct modal publish (for quick post/note)
  const publishNewPostModal = async () => {
    if (!newPostModal?.file) return;
    setUploadingPost(true); setMsg(""); setOkMsg("");
    const file = newPostModal.file;
    const tab = newPostModal.tab || "POST";
    const ext = file.name.split(".").pop() || (file.type.startsWith("video/") ? "mp4" : "jpg");

    const bucket = tab === "STORY" ? "stories" : tab === "REELS" ? "reels" : "posts";
    const path = user.id + "/" + tab.toLowerCase() + "-" + Date.now() + "." + ext;
    const { error: upErr } = await supabase.storage.from(bucket).upload(path, file);
    if (upErr) { setUploadingPost(false); return setMsg("Upload failed: " + upErr.message); }
    const { data: pub } = supabase.storage.from(bucket).getPublicUrl(path);

    if (tab === "STORY") {
      const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      await supabase.from("stories").insert({
        user_id: user.id, media_url: pub.publicUrl,
        media_type: file.type.startsWith("video/") ? "video" : "image",
        caption: postCaption.trim(), expires_at: expires, audience: "everyone"
      });
      setOkMsg("Story uploaded!"); loadStories();
    } else if (tab === "REELS") {
      await supabase.from("reels").insert({
        user_id: user.id, video_url: pub.publicUrl,
        caption: postCaption.trim(), views: 0, audience: "everyone"
      });
      setOkMsg("Reel posted!"); loadReels();
    } else {
      const { data: inserted, error } = await supabase.from("posts").insert({
        user_id: user.id, caption: postCaption.trim(), image_url: pub.publicUrl,
        location: postLocation.trim(), post_type: file.type.startsWith("video/") ? "video" : "photo", views: 0, audience: "everyone"
      }).select("id").single();
      if (!error && inserted?.id) await savePostHashtags(inserted.id, postCaption);
      setOkMsg("Post shared!"); loadFeed(true);
    }
    setUploadingPost(false); setNewPostModal(null); setPostCaption(""); setPostLocation("");
  };

  // Open publish screen from editor (Next)
  const openEditorPublish = () => {
    const existingCaption = editorCaption || editorTextOverlay || "";
    setEditorPublishData(prev => ({
      ...prev,
      caption: existingCaption,
      hashtags: extractHashtags(existingCaption).map(t => "#" + t).join(" "),
      audioName: editorMusic || "Original audio",
      coverTime: editorTime || 0
    }));
    setEditorPublishOpen(true);
    setEditorTool(null);
  };
    /* ================= MAIN APP RENDER ================= */
  const hideChrome = page === "reels" || page === "chat" || editorOpen;

  const bottomNavItems = [
    { key: "home", label: "Home", Icon: Home },
    { key: "discover", label: "Search", Icon: Search },
    { key: "reels", label: "Reels", Icon: Clapperboard },
    { key: "likes", label: "Activity", Icon: Heart },
    { key: "profile", label: "Profile", Icon: User },
  ];

  return (
    <div className="app">
      {!hideChrome && (
        <aside className="ig-sidebar">
          <div className="ig-logo" onClick={() => go("home")}>Love Junction</div>
          <button className="ig-side-item" onClick={() => go("home")}><Home size={22} /> Home</button>
          <button className="ig-side-item" onClick={() => go("discover")}><Search size={22} /> Search</button>
          <button className="ig-side-item" onClick={() => go("reels")}><Clapperboard size={22} /> Reels</button>
          <button className="ig-side-item" onClick={() => go("likes")}><Heart size={22} /> Activity</button>
          <button className="ig-side-item" onClick={() => go("matches")}>
            <Send size={22} strokeWidth={2.8} /> Messages {unreadCount > 0 && <span style={{ background: "var(--red)", color: "#fff", fontSize: 11, padding: "1px 6px", borderRadius: 10 }}>{unreadCount}</span>}
          </button>
          <button className="ig-side-item" onClick={() => go("profile")}><User size={22} /> Profile</button>
          {isAdmin && <button className="ig-side-item" onClick={() => go("admin")}><Shield size={22} /> Admin</button>}
          <button className="ig-side-item" onClick={handleLogout}><LogOut size={22} /> Log out</button>
        </aside>
      )}

      <div className="ig-content">
        {/* HOME TOPBAR */}
        {page === "home" && (
          <div className="ig-topbar">
            <div className="ig-logo" style={{ padding: 0 }} onClick={() => go("home")}>Love Junction</div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button className="ig-topbar-btn" onClick={() => go("matches")} style={{ position: "relative" }} title="Messages">
                <Send size={25} strokeWidth={3} color="var(--text)" />
                {unreadCount > 0 && (
                  <span style={{ position: "absolute", top: 0, right: 0, background: "var(--red)", color: "#fff", fontSize: 10, padding: "1px 5px", borderRadius: 10, fontWeight: 700 }}>{unreadCount}</span>
                )}
              </button>
            </div>
          </div>
        )}

        {/* HOME FEED */}
        {page === "home" && (
          <main className="hero">
            {message}{okMessage}
            {/* STORY TRAY */}
            <div style={{ display: "flex", gap: 14, overflowX: "auto", padding: "8px 4px 14px", borderBottom: "1px solid var(--border)", marginBottom: 12 }}>
              <div style={{ textAlign: "center", minWidth: 68 }}>
                <label style={{ cursor: "pointer" }}>
                  <div style={{ width: 62, height: 62, borderRadius: "50%", background: "var(--btn-gray)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
                    {me.avatar_url ? <img src={me.avatar_url} alt="" style={{ width: 60, height: 60, borderRadius: "50%", objectFit: "cover" }} /> : <User size={26} color="var(--muted)" />}
                    <span style={{ position: "absolute", bottom: 0, right: 0, width: 20, height: 20, borderRadius: "50%", background: "var(--blue)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid var(--surface)" }}><Plus size={12} /></span>
                  </div>
                  <input type="file" accept="image/*,video/*" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleCreateMediaSelected(f, "STORY"); }} />
                </label>
                <div style={{ fontSize: 11, marginTop: 4, color: "var(--text)" }}>Your story</div>
              </div>
              {stories.map((g) => (
                <div key={g.user.id} style={{ textAlign: "center", cursor: "pointer", minWidth: 68 }} onClick={() => openStoryViewer(g, 0)}>
                  <Avatar url={g.user.avatar_url} size={58} ring />
                  <div style={{ fontSize: 11, marginTop: 4, color: "var(--text)", maxWidth: 68, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {g.user.id === user.id ? "You" : (g.user.username || g.user.name?.split(" ")[0] || "User")}
                  </div>
                </div>
              ))}
            </div>

            {busy && feedPosts.length === 0 && <p style={{ textAlign: "center", color: "var(--muted)" }}>Loading feed...</p>}
            {!busy && feedPosts.length === 0 && <p style={{ textAlign: "center", color: "var(--muted)" }}>No posts yet. Tap + on Profile to share!</p>}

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
                      {p.location && <div style={{ color: "var(--muted)", fontSize: 11, display: "flex", alignItems: "center", gap: 2 }}><MapPin size={11} /> {p.location}</div>}
                    </div>
                    <button onClick={() => setOpenMenu(openMenu === "post-" + p.id ? null : "post-" + p.id)} style={{ marginLeft: "auto", background: "transparent", border: "none", padding: 4, color: "var(--text)" }}>
                      <MoreHorizontal size={20} />
                    </button>
                    {openMenu === "post-" + p.id && (
                      <div style={{ position: "absolute", right: 10, top: 44, background: "var(--surface)", borderRadius: 10, boxShadow: "0 2px 12px var(--shadow)", padding: 6, zIndex: 50, minWidth: 150 }}>
                        <button onClick={() => { openShareSheet({ type: "post", post: p }); setOpenMenu(null); }} style={menuBtnStyle}><Share2 size={16} /> Share</button>
                        <button onClick={() => { toggleSavePost(p.id); setOpenMenu(null); }} style={menuBtnStyle}><Bookmark size={16} /> Save</button>
                        {mine ? (
                          <button onClick={() => { deletePost(p.id); setOpenMenu(null); }} style={{ ...menuBtnStyle, color: "var(--red)" }}><Trash2 size={16} /> Delete</button>
                        ) : (
                          <>
                            <button onClick={() => { reportUser(p.profile); setOpenMenu(null); }} style={menuBtnStyle}><Flag size={16} /> Report</button>
                            <button onClick={() => { blockUser(p.profile); setOpenMenu(null); }} style={menuBtnStyle}><Ban size={16} /> Block</button>
                          </>
                        )}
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
                      <button onClick={() => toggleLike(p.id)} style={{ background: "transparent", border: "none", padding: 0 }}>
                        <Heart size={22} fill={liked ? "var(--red)" : "none"} color={liked ? "var(--red)" : "var(--text)"} />
                      </button>
                      <button onClick={() => openCommentsFor(p.id)} style={{ background: "transparent", border: "none", padding: 0 }}>
                        <MessageCircle size={22} color="var(--text)" />
                      </button>
                      <button onClick={() => openShareSheet({ type: "post", post: p })} style={{ background: "transparent", border: "none", padding: 0 }}>
                        <Send size={22} color="var(--text)" />
                      </button>
                      <button onClick={() => toggleSavePost(p.id)} style={{ marginLeft: "auto", background: "transparent", border: "none", padding: 0 }}>
                        <Bookmark size={22} color="var(--text)" />
                      </button>
                    </div>
                    {count > 0 && <div style={{ fontWeight: 700, fontSize: 14, textAlign: "left" }}>{count} likes</div>}
                    {p.caption && (
                      <div style={{ textAlign: "left", fontSize: 14, marginTop: 4 }}>
                        <b>{p.profile?.username || "user"}</b> {p.caption}
                      </div>
                    )}
                    {/* यहाँ public feed में views नहीं दिखेंगे (Instagram नियम) */}
                    <div style={{ textAlign: "left", color: "var(--muted-2)", fontSize: 11, marginTop: 6 }}>
                      {timeAgo(p.created_at)}
                    </div>
                  </div>
                </div>
              );
            })}
            {feedLoadingMore && <p style={{ textAlign: "center", color: "var(--muted)" }}>Loading more...</p>}
            {!feedHasMore && feedPosts.length > 0 && <p style={{ textAlign: "center", color: "var(--muted-2)", fontSize: 12 }}>You're all caught up</p>}
          </main>
        )}

        {/* LIKES / NOTIFICATIONS + FOLLOW REQUESTS */}
        {page === "likes" && (
          <main className="hero" style={{ maxWidth: 600, textAlign: "left" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <button onClick={() => go("home")} style={backBtnStyle}><ArrowLeft size={22} /></button>
              <h2 style={{ margin: 0, fontSize: 18 }}>Notifications</h2>
            </div>
            {message}{okMessage}

            {followRequests.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Follow Requests ({followRequests.length})</h3>
                {followRequests.map(req => (
                  <div key={req.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                    <Avatar url={req.requester?.avatar_url} size={42} />
                    <div style={{ flex: 1 }}>
                      <b>@{req.requester?.username || req.requester?.name}</b>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>{timeAgo(req.created_at)}</div>
                    </div>
                    <button className="start" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => acceptFollowRequest(req)}>Accept</button>
                    <button className="ig-edit-btn" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => declineFollowRequest(req)}>Decline</button>
                  </div>
                ))}
              </div>
            )}

            {busy && <p>Loading...</p>}
            {!busy && notifs.length === 0 && <p style={{ color: "var(--muted)", textAlign: "center", padding: "18px 0" }}>No notifications yet.</p>}
            <div>
              {notifs.map((n) => (
                <div key={n.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 4px", borderBottom: "1px solid var(--border)", cursor: "pointer", background: n.is_read ? "transparent" : "rgba(59,130,246,0.08)" }}
                  onClick={() => n.actor && openUserProfile(n.actor)}>
                  <Avatar url={n.actor?.avatar_url} size={42} />
                  <div style={{ flex: 1, fontSize: 14 }}>
                    <b>@{n.actor?.username || n.actor?.name || "user"}</b> {n.body} <span style={{ color: "var(--muted-2)", fontSize: 12, marginLeft: 6 }}>{timeAgo(n.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
            {suggestedUsers.length > 0 && (
              <div style={{ marginTop: 24 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Suggested for you</h3>
                {suggestedUsers.filter((s) => !dismissedSuggestions.includes(s.id)).map((s) => (
                  <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                    <Avatar url={s.avatar_url} size={44} onClick={() => openUserProfile(s)} />
                    <div style={{ flex: 1, textAlign: "left" }}>
                      <b style={{ fontSize: 14, cursor: "pointer" }} onClick={() => openUserProfile(s)}>{s.username || s.name}</b>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>{s.display_name || s.name}</div>
                    </div>
                    <button className="start" style={{ padding: "6px 14px", fontSize: 13 }} onClick={() => followUser(s.id)}>Follow</button>
                    <button onClick={() => setDismissedSuggestions([...dismissedSuggestions, s.id])} style={{ background: "transparent", border: "none", padding: 4 }}>
                      <X size={16} color="var(--muted)" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </main>
        )}

        {/* REELS FULLSCREEN */}
        {page === "reels" && (
          <div style={{ position: "fixed", inset: 0, background: "#000", zIndex: 500 }}>
            <ReelsFullScreen
              reels={reels} user={user} me={me} reelLikes={reelLikes} reelLikedByMe={reelLikedByMe}
              savedReelIds={savedReelIds} following={following}
              onLike={toggleReelLike} onSave={toggleSaveReel} onShare={(r) => openShareSheet({ type: "reel", reel: r })} onComment={openReelComments}
              reelCommentsMap={reelCommentsMap}
              reelCommentText={reelCommentText} setReelCommentText={setReelCommentText} addReelComment={addReelComment}
              onFollow={followUser} onUnfollow={unfollowUser} onOpenProfile={openUserProfile}
              onDelete={deleteReel} onReport={reportUser} onBlock={blockUser}
              openMenu={openMenu} setOpenMenu={setOpenMenu} busy={busy}
              onTrackView={trackReelView} onBack={() => go("home")}
              onOpenUpload={() => { setCreateSheetOpen(true); go("profile"); }}
            />
          </div>
        )}

        {/* FULL IMAGE VIEWER */}
        {fullImage && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.95)", zIndex: 3000, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setFullImage(null)}>
            <button onClick={() => setFullImage(null)} style={{ position: "absolute", top: 16, right: 20, background: "transparent", border: "none", color: "#fff" }}>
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
          />
        )}
		        {/* DISCOVER / SEARCH */}
        {page === "discover" && (
          <main className="hero">
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <button onClick={() => go("home")} style={backBtnStyle}><ArrowLeft size={22} /></button>
              <h2 style={{ margin: 0, fontSize: 18 }}>Search & Explore</h2>
            </div>
            {message}{okMessage}
            <input type="text" placeholder="Search username, name or #hashtag..." value={searchQuery} onChange={(e) => searchProfiles(e.target.value)} style={{ marginBottom: 14 }} />
            {trendingTags.length > 0 && (
              <div style={{ marginBottom: 16, textAlign: "left" }}>
                <h4 style={{ margin: "0 0 8px" }}>Trending Hashtags</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {trendingTags.map((t) => (
                    <button key={t.id} onClick={() => searchProfiles("#" + t.tag)} style={{ padding: "6px 12px", borderRadius: 20, background: "var(--btn-gray)", border: "none", fontSize: 13, color: "var(--text)" }}>
                      #{t.tag} ({t.count})
                    </button>
                  ))}
                </div>
              </div>
            )}
            {hashtagPosts.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <h4 style={{ margin: "0 0 8px", textAlign: "left" }}>Posts for {searchQuery}</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
                  {hashtagPosts.map((p) => (
                    <div key={p.id} style={{ cursor: "pointer", aspectRatio: "1/1", overflow: "hidden", background: "var(--btn-gray)" }} onClick={() => openPostView(p.id)}>
                      {p.image_url ? <img src={p.image_url} alt="post" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ padding: 8, fontSize: 12 }}>{p.caption}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {searchQuery.trim() !== "" && !searchQuery.startsWith("#") && (
              <div style={{ marginBottom: 16 }}>
                {searchResults.length === 0 && <p style={{ color: "var(--muted)" }}>No accounts found.</p>}
                {searchResults.map((c) => (
                  <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: "1px solid var(--border)", cursor: "pointer" }} onClick={() => openUserProfile(c)}>
                    <Avatar url={c.avatar_url} size={48} />
                    <div style={{ textAlign: "left", flex: 1 }}>
                      <b style={{ fontSize: 14 }}>{c.username || c.name}</b>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>{c.display_name || c.name} {c.city ? "• " + c.city : ""}</div>
                    </div>
                    <ChevronRight size={18} color="var(--muted-2)" />
                  </div>
                ))}
              </div>
            )}
          </main>
        )}

        {/* MATCHES / CHAT LIST */}
        {page === "matches" && (
          <main className="hero" style={{ maxWidth: 600, paddingTop: 8, textAlign: "left" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <button onClick={() => go("home")} style={backBtnStyle}><ArrowLeft size={22} /></button>
              <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 4, fontWeight: 700, fontSize: 18 }}>
                {me.username || "user"} <ChevronDown size={18} />
              </div>
              <button style={{ background: "transparent", border: "none", color: "var(--text)" }} onClick={() => go("discover")}><Pencil size={22} /></button>
            </div>
            <input type="text" placeholder="Search messages" style={{ marginBottom: 14 }} />
            {message}{okMessage}

            {/* NOTES */}
            <div style={{ display: "flex", gap: 14, overflowX: "auto", padding: "4px 0 14px" }}>
              <div style={{ textAlign: "center", minWidth: 74 }}>
                <div onClick={() => { setNoteDraft(me.note_text || ""); setNoteModalOpen(true); }} style={{ cursor: "pointer" }}>
                  <div style={{ width: 62, height: 62, borderRadius: "50%", background: "var(--btn-gray)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto", position: "relative", overflow: "hidden" }}>
                    {me.avatar_url ? <img src={me.avatar_url} alt="" style={{ width: 60, height: 60, borderRadius: "50%", objectFit: "cover" }} /> : <Plus size={24} color="var(--text)" />}
                  </div>
                </div>
                <div style={{ fontSize: 12, marginTop: 4 }}>{me.note_text ? me.note_text.slice(0, 16) : "Your note"}</div>
              </div>
              {notesList.filter((n) => n.id !== user.id).map((n) => (
                <div key={n.id} style={{ textAlign: "center", minWidth: 74 }}>
                  <div style={{ width: 62, height: 62, borderRadius: "50%", margin: "0 auto", padding: 2, background: "linear-gradient(45deg,#f09433,#dc2743,#bc1888)" }}>
                    <Avatar url={n.avatar_url} size={56} />
                  </div>
                  <div style={{ fontSize: 11, marginTop: 3, color: "var(--text)", maxWidth: 72, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {n.note_text}
                  </div>
                </div>
              ))}
            </div>

            {/* CHAT REQUESTS */}
            {chatRequests.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <h4 style={{ margin: "0 0 8px" }}>Message Requests ({chatRequests.length})</h4>
                {chatRequests.map((r) => (
                  <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                    <Avatar url={r.avatar_url} size={46} />
                    <div style={{ flex: 1 }}>
                      <b>{r.username || r.name}</b>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>Wants to message you</div>
                    </div>
                    <button className="start" style={{ padding: "5px 12px", fontSize: 12 }} onClick={async () => {
                      await supabase.from("messages").update({ is_request: false }).eq("sender", r.id).eq("receiver", user.id);
                      loadMatches();
                    }}>Accept</button>
                    <button className="ig-edit-btn" style={{ padding: "5px 12px", fontSize: 12 }} onClick={async () => {
                      await supabase.from("messages").delete().eq("sender", r.id).eq("receiver", user.id);
                      loadMatches();
                    }}>Ignore</button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>Messages</h3>
              <span style={{ color: "var(--blue)", fontWeight: 600, fontSize: 14 }}>Requests</span>
            </div>
            {busy && <p>Loading...</p>}
            {!busy && matchList.length === 0 && <p style={{ color: "var(--muted)", fontSize: 14 }}>No messages yet.</p>}
            <div>
              {matchList.map((m) => {
                const meta = chatMeta[m.id] || {};
                const online = onlineIds.includes(m.id);
                return (
                  <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", cursor: "pointer" }} onClick={() => openChat(m)}>
                    <div style={{ position: "relative" }}>
                      <Avatar url={m.avatar_url} size={54} ring />
                      {online && <span style={{ position: "absolute", bottom: 6, right: 4, width: 12, height: 12, borderRadius: "50%", background: "#22c55e", border: "2px solid var(--surface)" }} />}
                    </div>
                    <div style={{ flex: 1, textAlign: "left", minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{m.username || m.name || "user"}</div>
                      <div style={{ fontSize: 13, color: meta.unread > 0 ? "var(--text)" : "var(--muted)", fontWeight: meta.unread > 0 ? 600 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {meta.lastMsg || "Start chatting"}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 11, color: "var(--muted-2)" }}>{meta.time}</div>
                      {meta.unread > 0 && (
                        <span style={{ display: "inline-block", background: "var(--blue)", color: "#fff", fontSize: 11, borderRadius: 10, padding: "1px 6px", fontWeight: 700, marginTop: 4 }}>{meta.unread}</span>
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
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>Suggested for you</div>
                    </div>
                    <button className="start" style={{ padding: "6px 14px", fontSize: 13 }} onClick={() => followUser(s.id)}>Follow</button>
                  </div>
                ))}
              </div>
            )}
          </main>
        )}

        {/* CHAT SCREEN */}
        {page === "chat" && chatWith && (
          <main style={{ position: "fixed", inset: 0, background: "var(--bg)", zIndex: 600, display: "flex", flexDirection: "column" }}>
            {/* Chat Header */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderBottom: "1px solid var(--border)" }}>
              <button onClick={() => go("matches")} style={{ background: "transparent", border: "none", color: "var(--text)" }}><ArrowLeft size={24} /></button>
              <Avatar url={chatWith.avatar_url} size={38} ring onClick={() => chatWith.avatar_url && setFullImage(chatWith.avatar_url)} />
              <div style={{ textAlign: "left", flex: 1 }}>
                <b style={{ fontSize: 15 }}>{chatWith.username || chatWith.name || "chat"}</b>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>
                  {typing ? <span style={{ color: "var(--blue)" }}>typing...</span> : (onlineIds.includes(chatWith.id) ? "Active now" : "Offline")}
                </div>
              </div>
              <button onClick={() => setShowDisappearMenu(!showDisappearMenu)} title="Disappearing timer" style={{ background: "transparent", border: "none", color: "var(--text)" }}>
                <Clock size={20} />
              </button>
              <button onClick={() => setOpenMenu(openMenu === "chat" ? null : "chat")} style={{ background: "transparent", border: "none", color: "var(--text)" }}>
                <MoreHorizontal size={22} />
              </button>
              {openMenu === "chat" && (
                <div style={{ position: "absolute", right: 14, top: 54, background: "var(--surface)", borderRadius: 10, boxShadow: "0 2px 12px var(--shadow)", padding: 6, zIndex: 700 }}>
                  <button onClick={() => { updateChatSetting({ locked: true, pin_hash: "1234" }); setOkMsg("Chat locked (PIN: 1234 demo)"); setOpenMenu(null); }} style={menuBtnStyle}><Lock size={16} /> Lock Chat</button>
                  <button onClick={() => { reportUser(chatWith); setOpenMenu(null); }} style={menuBtnStyle}><Flag size={16} /> Report</button>
                  <button onClick={() => { blockUser(chatWith); setOpenMenu(null); }} style={menuBtnStyle}><Ban size={16} /> Block</button>
                </div>
              )}
            </div>

            {/* Disappearing Timer Sheet */}
            {showDisappearMenu && (
              <div style={{ position: "absolute", right: 14, top: 54, background: "var(--surface)", borderRadius: 10, boxShadow: "0 2px 12px var(--shadow)", padding: 8, zIndex: 750, minWidth: 180 }}>
                <b style={{ fontSize: 12, padding: "4px 8px", display: "block", color: "var(--muted)" }}>Disappearing messages</b>
                {[{ label: "Off", v: 0 }, { label: "10 seconds", v: 10 }, { label: "1 day", v: 86400 }, { label: "1 week", v: 604800 }].map(opt => (
                  <button key={opt.v} onClick={() => { updateChatSetting({ disappear_seconds: opt.v }); setShowDisappearMenu(false); }}
                    style={{ ...menuBtnStyle, fontWeight: chatSettings.disappear_seconds === opt.v ? 700 : 400 }}>
                    {opt.label} {chatSettings.disappear_seconds === opt.v ? "✓" : ""}
                  </button>
                ))}
              </div>
            )}

            {/* Pinned Message Banner */}
            {pinnedMsg && (
              <div style={{ padding: "6px 14px", background: "var(--btn-gray)", fontSize: 12, display: "flex", alignItems: "center", gap: 8 }}>
                <Pin size={14} /> <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pinnedMsg.body}</span>
                <button onClick={async () => { await supabase.from("messages").update({ pinned: false }).eq("id", pinnedMsg.id); loadChat(chatWith.id); }} style={{ background: "transparent", border: "none", color: "var(--muted)" }}><X size={14} /></button>
              </div>
            )}

            {message && <div style={{ padding: "6px 14px" }}>{message}</div>}

            {/* Chat Messages */}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px 14px", background: "var(--bg)" }}>
              <div style={{ textAlign: "center", marginBottom: 18 }}>
                <Avatar url={chatWith.avatar_url} size={84} onClick={() => chatWith.avatar_url && setFullImage(chatWith.avatar_url)} />
                <div style={{ fontWeight: 700, marginTop: 8, fontSize: 16 }}>{chatWith.username || chatWith.name}</div>
                <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 10 }}>@{chatWith.username || "user"}</div>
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

              {chatMsgs.map((m) => {
                const isMine = m.sender === user.id;
                const isRead = readMsgIds.includes(m.id);
                const isDeleted = m.deleted_for_all;
                const replySrc = m.reply_to_id ? chatMsgs.find(x => x.id === m.reply_to_id) : null;
                return (
                  <div key={m.id} style={{ display: "flex", justifyContent: isMine ? "flex-end" : "flex-start", margin: "6px 0" }}
                    onDoubleClick={() => setMsgMenu(m)}>
                    <div style={{ maxWidth: "78%", textAlign: "left" }}>
                      {replySrc && !isDeleted && (
                        <div style={{ background: "var(--btn-gray)", borderRadius: 8, padding: "4px 8px", fontSize: 11, marginBottom: 2, borderLeft: "3px solid var(--blue)" }}>
                          <b>Reply:</b> {replySrc.body?.slice(0, 50)}
                        </div>
                      )}
                      {isDeleted ? (
                        <span style={{ display: "inline-block", background: "var(--btn-gray)", color: "var(--muted)", padding: "8px 12px", borderRadius: 18, fontSize: 13, fontStyle: "italic" }}>
                          This message was deleted
                        </span>
                      ) : m.image_url ? (
                        <div style={{ position: "relative" }}>
                          {m.view_once && !viewOnceRevealed[m.id] ? (
                            <button className="ig-edit-btn" onClick={async () => {
                              setViewOnceRevealed(prev => ({ ...prev, [m.id]: true }));
                              await supabase.from("messages").update({ viewed: true }).eq("id", m.id);
                            }}>👁️ View Once Photo (Tap)</button>
                          ) : (
                            <img src={m.image_url} alt="chat" onClick={() => setFullImage(m.image_url)} style={{ width: "100%", borderRadius: 14, cursor: "pointer", opacity: m.view_once ? 0.9 : 1 }} />
                          )}
                          {m.view_once && <div style={{ fontSize: 10, color: "var(--muted-2)" }}>View once</div>}
                        </div>
                      ) : (
                        <span style={{ display: "inline-block", background: isMine ? "var(--blue)" : "var(--btn-gray)", color: isMine ? "#fff" : "var(--text)", padding: "9px 13px", borderRadius: 18, fontSize: 15 }}>
                          {m.body}
                        </span>
                      )}

                      {/* Reactions */}
                      {m.reactions && Object.values(m.reactions).length > 0 && (
                        <div style={{ fontSize: 14, marginTop: 2 }}>
                          {Object.values(m.reactions).map((r, i) => <span key={i}>{r} </span>)}
                        </div>
                      )}

                      {!isDeleted && (
                        <div style={{ fontSize: 10, color: "var(--muted-2)", marginTop: 2, display: "flex", alignItems: "center", gap: 4, justifyContent: isMine ? "flex-end" : "flex-start" }}>
                          <span>{timeAgo(m.created_at)}</span>
                          {isMine && userSettings.show_read_receipts && (isRead ? <CheckCheck size={14} color="var(--blue)" /> : <Check size={14} color="var(--muted)" />)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={endRef} />
            </div>

            {/* Reply Preview */}
            {replyTarget && (
              <div style={{ padding: "6px 14px", background: "var(--btn-gray)", display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><b>Replying:</b> {replyTarget.body}</span>
                <button onClick={() => setReplyTarget(null)} style={{ background: "transparent", border: "none", color: "var(--text)" }}><X size={14} /></button>
              </div>
            )}

            {/* Input Bar */}
            <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "10px 12px", borderTop: "1px solid var(--border)" }}>
              <label style={{ cursor: "pointer", display: "flex", alignItems: "center", color: "var(--text)" }}>
                <Camera size={24} />
                <input type="file" accept="image/*,video/*" style={{ display: "none" }} onChange={(e) => setChatImage(e.target.files[0])} />
              </label>
              <button onClick={() => setViewOnceMode(!viewOnceMode)} title="View once" style={{ background: viewOnceMode ? "var(--blue)" : "transparent", border: "none", color: viewOnceMode ? "#fff" : "var(--text)", borderRadius: 8, padding: "4px 8px", fontSize: 11 }}>
                👁️
              </button>
              {chatImage && <button className="start" style={{ padding: "4px 10px" }} onClick={sendImage} disabled={chatUploading}>{chatUploading ? "..." : "Send"}</button>}
              <div style={{ flex: 1, display: "flex", alignItems: "center", background: "var(--btn-gray)", borderRadius: 22, padding: "4px 12px" }}>
                <input type="text" placeholder="Message..." value={chatText}
                  style={{ flex: 1, border: "none", background: "transparent", padding: "8px 0", outline: "none", color: "var(--text)" }}
                  onChange={(e) => { setChatText(e.target.value); setTypingStatus(e.target.value.trim() !== ""); }}
                  onKeyDown={(e) => { if (e.key === "Enter") { sendMsg(); setTypingStatus(false); } }} />
                <button style={{ background: "transparent", border: "none", color: "var(--blue)", fontWeight: 700 }} onClick={() => { sendMsg(); setTypingStatus(false); }}>Send</button>
              </div>
            </div>
          </main>
        )}

        {/* MESSAGE LONG-PRESS MENU + DELETE CONFIRM MODAL + LOCK PIN MODAL */}
        {msgMenu && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 3200, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setMsgMenu(null)}>
            <div style={{ background: "var(--surface)", borderRadius: 16, padding: 14, width: "100%", maxWidth: 300 }} onClick={e => e.stopPropagation()}>
              {/* Reaction bar */}
              <div style={{ display: "flex", gap: 8, justifyContent: "space-between", marginBottom: 12, fontSize: 22 }}>
                {["❤️", "🔥", "👍", "👎", "🥰", "👏", "😂"].map(emoji => (
                  <button key={emoji} onClick={() => reactToMessage(msgMenu, emoji)} style={{ background: "transparent", border: "none", fontSize: 22 }}>{emoji}</button>
                ))}
              </div>
              <button onClick={() => { setReplyTarget(msgMenu); setMsgMenu(null); }} style={menuBtnStyle}><ArrowLeft size={16} /> Reply</button>
              <button onClick={() => copyMessage(msgMenu)} style={menuBtnStyle}><Copy size={16} /> Copy</button>
              <button onClick={() => pinMessage(msgMenu)} style={menuBtnStyle}><Pin size={16} /> Pin</button>
              <button onClick={() => { setMsgDeleteConfirm(msgMenu); setMsgMenu(null); }} style={{ ...menuBtnStyle, color: "var(--red)" }}><Trash2 size={16} /> Delete</button>
            </div>
          </div>
        )}

        {msgDeleteConfirm && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 3300, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setMsgDeleteConfirm(null)}>
            <div style={{ background: "var(--surface)", borderRadius: 16, padding: 18, width: "100%", maxWidth: 340 }} onClick={e => e.stopPropagation()}>
              <h3 style={{ margin: "0 0 8px" }}>Delete message</h3>
              <p style={{ fontSize: 14, color: "var(--muted)" }}>Are you sure you want to delete this message?</p>
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, margin: "12px 0" }}>
                <input type="checkbox" id="delForAll" />
                Also delete for {chatWith?.username || chatWith?.name || "them"}
              </label>
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button onClick={() => setMsgDeleteConfirm(null)} style={{ background: "transparent", border: "none", color: "var(--blue)", fontWeight: 600 }}>Cancel</button>
                <button onClick={() => deleteMessageConfirm(document.getElementById("delForAll")?.checked)} style={{ background: "transparent", border: "none", color: "var(--red)", fontWeight: 600 }}>Delete</button>
              </div>
            </div>
          </div>
        )}

        {chatLockPrompt && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 3400, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setChatLockPrompt(null)}>
            <div style={{ background: "var(--surface)", borderRadius: 16, padding: 18, width: "100%", maxWidth: 320 }} onClick={e => e.stopPropagation()}>
              <h3>Locked Chat</h3>
              <p style={{ fontSize: 13, color: "var(--muted)" }}>Enter 4-digit PIN to unlock</p>
              <input type="password" maxLength={4} value={pinEntry} onChange={e => setPinEntry(e.target.value)} style={{ textAlign: "center", letterSpacing: 8, fontSize: 20, marginBottom: 10 }} />
              <button className="start" style={{ width: "100%" }} onClick={verifyChatPin}>Unlock</button>
            </div>
          </div>
        )}

        {/* SHARE BOTTOM SHEET */}
        {shareSheetData && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 2500, display: "flex", alignItems: "flex-end" }} onClick={() => setShareSheetData(null)}>
            <div style={{ background: "var(--surface)", color: "var(--text)", width: "100%", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: "12px 16px 24px", maxHeight: "70vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
              <div style={{ width: 40, height: 4, background: "var(--muted-2)", borderRadius: 2, margin: "0 auto 12px" }} />
              <input type="text" placeholder="Search..." style={{ marginBottom: 12 }} />
              <div style={{ display: "flex", gap: 12, overflowX: "auto", marginBottom: 14 }}>
                {shareTargets.map(u => (
                  <div key={u.id} style={{ textAlign: "center", minWidth: 70, cursor: "pointer" }}
                    onClick={() => shareSheetData.type === "reel" ? sendReelToUser(shareSheetData.reel, u) : sendPostToUser(shareSheetData.post, u)}>
                    <Avatar url={u.avatar_url} size={58} />
                    <div style={{ fontSize: 11, marginTop: 3 }}>{u.username || u.name}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 14, justifyContent: "space-between", paddingTop: 10, borderTop: "1px solid var(--border)" }}>
                <button className="ig-edit-btn" style={{ flexDirection: "column", padding: 10 }} onClick={() => {
                  const url = shareSheetData.type === "reel" ? shareSheetData.reel.video_url : window.location.origin + "/post/" + shareSheetData.post.id;
                  navigator.clipboard?.writeText(url); setOkMsg("Link copied!"); setShareSheetData(null);
                }}><Copy size={18} /> Copy link</button>
                <button className="ig-edit-btn" style={{ flexDirection: "column", padding: 10 }} onClick={() => {
                  const url = shareSheetData.type === "reel" ? shareSheetData.reel.video_url : window.location.origin + "/post/" + shareSheetData.post.id;
                  window.open(`https://wa.me/?text=${encodeURIComponent(url)}`, "_blank"); setShareSheetData(null);
                }}><Send size={18} /> WhatsApp</button>
              </div>
            </div>
          </div>
        )}
		        {/* PROFILE (MY PROFILE) */}
        {page === "profile" && (
          <main className="hero" style={{ maxWidth: 935, position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <button onClick={() => setCreateSheetOpen(true)} style={{ background: "transparent", border: "none", color: "var(--text)" }} title="Create">
                <Plus size={26} />
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 700, fontSize: 18 }}>
                {me.username || "user"} <ChevronDown size={16} />
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <button onClick={() => setOpenMenu(openMenu === "profile" ? null : "profile")} style={{ background: "transparent", border: "none", color: "var(--text)" }}>
                  <Menu size={24} />
                </button>
              </div>
              {openMenu === "profile" && (
                <div style={{ position: "absolute", right: 10, top: 36, background: "var(--surface)", borderRadius: 12, boxShadow: "0 4px 16px var(--shadow)", padding: 6, zIndex: 100, minWidth: 210 }}>
                  <button onClick={() => { setOpenMenu(null); setMsg(""); setOkMsg(""); navigate("/settings"); }} style={menuBtnStyle}><Settings size={18} /> Settings and activity</button>
                  <button onClick={() => { setOpenMenu(null); navigate("/privacy_security"); }} style={menuBtnStyle}><ShieldCheck size={18} /> Privacy & Security</button>
                  <button onClick={() => { setOpenMenu(null); navigate("/privacy"); }} style={menuBtnStyle}><Lock size={18} /> Privacy Policy</button>
                  <button onClick={() => { setOpenMenu(null); navigate("/terms"); }} style={menuBtnStyle}><FileText size={18} /> Terms of Use</button>
                  <button onClick={() => { setOpenMenu(null); handleLogout(); }} style={{ ...menuBtnStyle, color: "var(--red)" }}><LogOut size={18} /> Log out</button>
                </div>
              )}
            </div>

            {message}{okMessage}

            <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 14 }}>
              <div style={{ position: "relative" }}>
                <Avatar url={me.avatar_url} size={86} ring onClick={() => me.avatar_url && setFullImage(me.avatar_url)} />
                <label style={{ position: "absolute", bottom: 0, right: 0, cursor: "pointer" }}>
                  <div style={{ width: 26, height: 26, borderRadius: "50%", background: "var(--blue)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", border: "2px solid var(--surface)" }}>
                    <Plus size={14} />
                  </div>
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => uploadAvatar(e.target.files[0])} disabled={uploading} />
                </label>
              </div>
              <div style={{ flex: 1, textAlign: "left" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <h2 style={{ margin: 0, fontSize: 20 }}>{me.display_name || me.name || "User"}</h2>
                  {me.is_private && <span style={{ background: "var(--btn-gray)", padding: "2px 8px", borderRadius: 8, fontSize: 11, fontWeight: 600 }}>Private</span>}
                </div>
                <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>@{me.username || "user"}</div>
                <div style={{ display: "flex", gap: 20 }}>
                  <div><b>{myPosts.length}</b> <span style={{ color: "var(--muted)", fontSize: 14 }}>posts</span></div>
                  <div style={{ cursor: "pointer" }} onClick={() => openFollowList("followers")}><b>{followers.length}</b> <span style={{ color: "var(--muted)", fontSize: 14 }}>followers</span></div>
                  <div style={{ cursor: "pointer" }} onClick={() => openFollowList("following")}><b>{following.length}</b> <span style={{ color: "var(--muted)", fontSize: 14 }}>following</span></div>
                </div>
              </div>
            </div>

            <div style={{ textAlign: "left", marginBottom: 12, fontSize: 14 }}>
              {me.bio ? <div>{me.bio}</div> : <span style={{ color: "var(--blue)", fontWeight: 600, cursor: "pointer" }} onClick={() => setEditProfile(true)}>Add your bio</span>}
              {me.city && <div style={{ color: "var(--muted)", fontSize: 13 }}>📍 {me.city}</div>}
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <button className="ig-edit-btn" style={{ flex: 1 }} onClick={() => setEditProfile(!editProfile)}>{editProfile ? "Close Edit" : "Edit profile"}</button>
              <button className="ig-edit-btn" style={{ flex: 1 }} onClick={() => shareProfileLink(user.id)}>Share profile</button>
              <button className="ig-edit-btn" onClick={() => setCreateSheetOpen(true)} title="Create"><Plus size={16} /></button>
            </div>

            {editProfile && (
              <div className="post" style={{ marginBottom: 16, textAlign: "left" }}>
                <h3 style={{ margin: "0 0 10px", fontSize: 16 }}>Edit Profile</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <input type="text" value={me.display_name} onChange={(e) => setMe({ ...me, display_name: e.target.value })} placeholder="Display Name" />
                  <input type="text" value={me.username} onChange={(e) => setMe({ ...me, username: e.target.value })} placeholder="username" />
                  <input type="text" value={me.city} onChange={(e) => setMe({ ...me, city: e.target.value })} placeholder="City" />
                  <select value={me.gender} onChange={(e) => setMe({ ...me, gender: e.target.value })}>
                    <option value="">Select Gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                  </select>
                  <input type="text" value={me.bio} onChange={(e) => setMe({ ...me, bio: e.target.value })} placeholder="Write your bio..." />
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid var(--border)" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>Private Account</div>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>Only approved followers can see your content.</div>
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

            {/* MY PROFILE GRID (Views ONLY here) */}
            {profileTab === "grid" && (
              myPosts.length === 0 ? (
                <div className="ig-empty">
                  <h3 style={{ margin: "0 0 6px", color: "var(--text)" }}>Create your first post</h3>
                  <p style={{ fontSize: 13, marginBottom: 14 }}>Make this space your own.</p>
                  <button className="ig-create-btn" onClick={() => setCreateSheetOpen(true)}>Create</button>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
                  {myPosts.map((p) => (
                    <div key={p.id} style={{ position: "relative", aspectRatio: "1/1", background: "var(--btn-gray)", overflow: "hidden" }}>
                      <div onClick={() => openPostView(p.id)} style={{ width: "100%", height: "100%", cursor: "pointer", position: "relative" }}>
                        {p.image_url && p.post_type === "video" ? (
                          <video src={p.image_url} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : p.image_url ? (
                          <img src={p.image_url} alt="post" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <div style={{ padding: 8, fontSize: 12 }}>{p.caption || "Post"}</div>
                        )}
                        <span style={{ position: "absolute", bottom: 6, left: 6, display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(0,0,0,0.65)", color: "#fff", fontSize: 11, fontWeight: 700, padding: "2px 6px", borderRadius: 8 }}>
                          <Play size={10} fill="#fff" color="#fff" /> {formatViews(p.views || 0)}
                        </span>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === "mygrid-" + p.id ? null : "mygrid-" + p.id); }} style={{ position: "absolute", top: 4, right: 4, background: "rgba(0,0,0,0.5)", color: "#fff", border: "none", borderRadius: "50%", padding: 4 }}>
                        <MoreHorizontal size={14} />
                      </button>
                      {openMenu === "mygrid-" + p.id && (
                        <div style={{ position: "absolute", right: 4, top: 28, background: "var(--surface)", borderRadius: 8, boxShadow: "0 2px 10px var(--shadow)", padding: 4, zIndex: 60 }}>
                          <button onClick={(e) => { e.stopPropagation(); openPostView(p.id); setOpenMenu(null); }} style={{ ...menuBtnStyle, padding: "6px 10px", fontSize: 12 }}><Pencil size={13} /> Edit</button>
                          <button onClick={(e) => { e.stopPropagation(); deletePost(p.id); setOpenMenu(null); }} style={{ ...menuBtnStyle, padding: "6px 10px", fontSize: 12, color: "var(--red)" }}><Trash2 size={13} /> Delete</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )
            )}

            {/* MY REELS */}
            {profileTab === "reels" && (
              myReels.length === 0 ? (
                <div className="ig-empty"><h3>No Reels yet</h3><button className="ig-create-btn" onClick={() => setCreateSheetOpen(true)}>Create Reel</button></div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
                  {myReels.map((r) => (
                    <div key={r.id} style={{ position: "relative", aspectRatio: "9/16", background: "#000", overflow: "hidden" }}>
                      <video src={r.video_url} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <span style={{ position: "absolute", bottom: 6, left: 6, display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(0,0,0,0.65)", color: "#fff", fontSize: 11, fontWeight: 700, padding: "2px 6px", borderRadius: 8 }}>
                        <Play size={10} fill="#fff" color="#fff" /> {formatViews(r.views || 0)}
                      </span>
                      <button onClick={() => setOpenMenu(openMenu === "myreel-" + r.id ? null : "myreel-" + r.id)} style={{ position: "absolute", top: 6, right: 6, background: "rgba(0,0,0,0.55)", color: "#fff", border: "none", borderRadius: "50%", padding: 4 }}>
                        <MoreHorizontal size={14} />
                      </button>
                      {openMenu === "myreel-" + r.id && (
                        <div style={{ position: "absolute", right: 6, top: 30, background: "var(--surface)", borderRadius: 8, padding: 4, zIndex: 60 }}>
                          <button onClick={() => { deleteReel(r.id); setOpenMenu(null); }} style={{ ...menuBtnStyle, color: "var(--red)", fontSize: 12 }}>Delete</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )
            )}

            {/* SAVED */}
            {profileTab === "saved" && (
              <div style={{ textAlign: "left" }}>
                <h4 style={{ margin: "0 0 8px" }}>Saved Posts ({savedPosts.length})</h4>
                {savedPosts.length === 0 ? <p style={{ color: "var(--muted)", fontSize: 13 }}>No saved posts.</p> : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4, marginBottom: 18 }}>
                    {savedPosts.map((p) => (
                      <div key={p.id} onClick={() => openPostView(p.id)} style={{ aspectRatio: "1/1", background: "var(--btn-gray)", overflow: "hidden", cursor: "pointer" }}>
                        {p.image_url ? <img src={p.image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ padding: 8, fontSize: 12 }}>{p.caption}</div>}
                      </div>
                    ))}
                  </div>
                )}
                <h4 style={{ margin: "0 0 8px" }}>Saved Reels ({savedReels.length})</h4>
                {savedReels.length === 0 ? <p style={{ color: "var(--muted)", fontSize: 13 }}>No saved reels.</p> : (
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

        {/* OTHER USER PROFILE (Instagram Private Lock + Follow Request) */}
        {page === "userprofile" && (
          <main className="hero" style={{ maxWidth: 935, textAlign: "left" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <button onClick={() => navigate("/home")} style={backBtnStyle}><ArrowLeft size={22} /></button>
              <b style={{ fontSize: 18 }}>{viewProfile?.username || "Profile"}</b>
            </div>
            {busy && <p>Loading...</p>}
            {message}
            {viewProfile && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 14 }}>
                  <Avatar url={viewProfile.avatar_url} size={86} ring onClick={() => viewProfile.avatar_url && setFullImage(viewProfile.avatar_url)} />
                  <div style={{ flex: 1 }}>
                    <h2 style={{ margin: "0 0 4px", fontSize: 19 }}>{viewProfile.display_name || viewProfile.name || "User"}</h2>
                    <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>@{viewProfile.username || "user"}</div>
                    <div style={{ display: "flex", gap: 20 }}>
                      <div><b>{viewProfilePosts.length}</b> <span style={{ color: "var(--muted)", fontSize: 14 }}>posts</span></div>
                      <div><b>{viewProfileFollowers.length}</b> <span style={{ color: "var(--muted)", fontSize: 14 }}>followers</span></div>
                      <div><b>{viewProfileFollowing.length}</b> <span style={{ color: "var(--muted)", fontSize: 14 }}>following</span></div>
                    </div>
                  </div>
                </div>
                <div style={{ marginBottom: 14, fontSize: 14 }}>
                  {viewProfile.bio && <div>{viewProfile.bio}</div>}
                  {viewProfile.city && <div style={{ color: "var(--muted)", fontSize: 13 }}>📍 {viewProfile.city}</div>}
                </div>

                {viewProfile.id !== user.id && (
                  <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                    {!following.includes(viewProfile.id) ? (
                      viewProfileRequested ? (
                        <button className="ig-edit-btn" style={{ flex: 1 }} disabled>Requested</button>
                      ) : (
                        <button className="start" style={{ flex: 1 }} onClick={async () => {
                          await followUser(viewProfile.id);
                          loadOtherProfile(viewProfile.id);
                        }}>Follow</button>
                      )
                    ) : (
                      <button className="ig-edit-btn" style={{ flex: 1 }} onClick={() => { unfollowUser(viewProfile.id); setViewProfileFollowers(viewProfileFollowers.filter((id) => id !== user.id)); }}>Following</button>
                    )}
                    <button className="ig-edit-btn" style={{ flex: 1 }} onClick={() => openChat(viewProfile)}>Message</button>
                  </div>
                )}

                {viewProfilePrivateLocked ? (
                  <div style={{ textAlign: "center", padding: "50px 16px" }}>
                    <div style={{ width: 96, height: 96, borderRadius: "50%", border: "2px solid var(--text)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
                      <Lock size={42} color="var(--text)" />
                    </div>
                    <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>This profile is private</h2>
                    <p style={{ color: "var(--muted)", fontSize: 14 }}>Follow this account to see their photos, reels and stories.</p>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
                    {viewProfilePosts.map((p) => (
                      <div key={p.id} onClick={() => openPostView(p.id)} style={{ cursor: "pointer", position: "relative", aspectRatio: "1/1", background: "var(--btn-gray)", overflow: "hidden" }}>
                        {p.image_url && p.post_type === "video" ? (
                          <video src={p.image_url} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : p.image_url ? (
                          <img src={p.image_url} alt="post" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <div style={{ padding: 8, fontSize: 12 }}>{p.caption || "Post"}</div>
                        )}
                        {/* यहाँ public/दूसरे की profile में views नहीं दिखेंगे */}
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
          <main className="hero" style={{ maxWidth: 600, textAlign: "left" }}>
            <button onClick={() => navigate(-1)} style={backBtnStyle}><ArrowLeft size={22} /> Back</button>
            {busy && <p>Loading...</p>}
            {message}
            {viewPost && (
              <div className="post" style={{ padding: 0, overflow: "hidden", position: "relative" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 12 }}>
                  <Avatar url={viewPost.profile?.avatar_url} size={38} ring onClick={() => openUserProfile(viewPost.profile)} />
                  <b style={{ cursor: "pointer" }} onClick={() => openUserProfile(viewPost.profile)}>{viewPost.profile?.username || "member"}</b>
                  <button onClick={() => setOpenMenu(openMenu === "vpost" ? null : "vpost")} style={{ marginLeft: "auto", background: "transparent", border: "none", color: "var(--text)" }}>
                    <MoreHorizontal size={20} />
                  </button>
                  {openMenu === "vpost" && (
                    <div style={{ position: "absolute", right: 12, top: 44, background: "var(--surface)", borderRadius: 10, padding: 6, zIndex: 50 }}>
                      <button onClick={() => { openShareSheet({ type: "post", post: viewPost }); setOpenMenu(null); }} style={menuBtnStyle}><Send size={15} /> Share</button>
                      {viewPost.user_id === user.id && (
                        <button onClick={() => { deletePost(viewPost.id); setOpenMenu(null); navigate(-1); }} style={{ ...menuBtnStyle, color: "var(--red)" }}><Trash2 size={15} /> Delete</button>
                      )}
                    </div>
                  )}
                </div>
                {viewPost.image_url && viewPost.post_type === "video" ? (
                  <video src={viewPost.image_url} controls playsInline style={{ width: "100%", background: "#000" }} />
                ) : viewPost.image_url ? (
                  <img src={viewPost.image_url} alt="post" onClick={() => setFullImage(viewPost.image_url)} style={{ width: "100%", cursor: "pointer" }} />
                ) : null}
                <div style={{ padding: 12 }}>
                  {viewPost.caption && <p style={{ margin: "0 0 8px", fontSize: 14 }}>{viewPost.caption}</p>}
                  {viewPost.location && <div style={{ fontSize: 12, color: "var(--muted)" }}>📍 {viewPost.location}</div>}
                  <div style={{ display: "flex", gap: 12, marginTop: 8, alignItems: "center", fontSize: 13, color: "var(--muted)" }}>
                    <span>❤️ {postLikes[viewPost.id] || 0} likes</span>
                    {/* Public Post View में views नहीं दिखेंगे */}
                    <span>{timeAgo(viewPost.created_at)}</span>
                  </div>
                </div>
              </div>
            )}
          </main>
        )}
		        {/* SETTINGS AND ACTIVITY (Working Theme + Sabhi Links) */}
        {page === "settings" && (
          <main className="hero" style={{ maxWidth: 650, textAlign: "left" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <button onClick={() => navigate("/profile")} style={backBtnStyle}>
                <ArrowLeft size={22} /> Back
              </button>
              <h2 style={{ margin: 0, fontSize: 18 }}>Settings and activity</h2>
            </div>
            {message}{okMessage}
            <input type="text" placeholder="Search settings" style={{ marginBottom: 16 }} />

            {/* THEME SECTION */}
            <div className="post" style={{ marginBottom: 16 }}>
              <h3 style={{ margin: "0 0 6px", fontSize: 16 }}>Theme</h3>
              <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>
                Choose Light, Dark or System theme. Works on Windows & Phone.
              </div>
              <div className="theme-grid">
                <button type="button" className={`theme-card ${theme === "light" ? "active" : ""}`} onClick={() => setTheme("light")}>
                  <Sun size={20} /> Light
                </button>
                <button type="button" className={`theme-card ${theme === "dark" ? "active" : ""}`} onClick={() => setTheme("dark")}>
                  <Moon size={20} /> Dark
                </button>
                <button type="button" className={`theme-card ${theme === "system" ? "active" : ""}`} onClick={() => setTheme("system")}>
                  <Monitor size={20} /> System
                </button>
              </div>
            </div>

            <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700, marginBottom: 6 }}>Your account</div>
            <div
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border)", cursor: "pointer" }}
              onClick={() => navigate("/privacy_security")}
            >
              <Settings size={22} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Account Center</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>Password, security, personal details</div>
              </div>
              <ChevronRight size={18} color="var(--muted)" />
            </div>

            <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700, margin: "16px 0 6px" }}>How you use Love Junction</div>

            <div
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border)", cursor: "pointer" }}
              onClick={() => { setProfileTab("saved"); navigate("/profile"); }}
            >
              <Bookmark size={22} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Saved</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>Saved posts and reels</div>
              </div>
              <ChevronRight size={18} color="var(--muted)" />
            </div>

            <div
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border)", cursor: "pointer" }}
              onClick={() => navigate("/likes")}
            >
              <Bell size={22} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Notifications</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>Push, likes, comments, follows</div>
              </div>
              <ChevronRight size={18} color="var(--muted)" />
            </div>

            <div
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border)", cursor: "pointer" }}
              onClick={() => navigate("/privacy_security")}
            >
              <ShieldCheck size={22} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Privacy & Security</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>Private account, blocked users, 2FA, 18+ safety</div>
              </div>
              <ChevronRight size={18} color="var(--muted)" />
            </div>

            <div
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border)", cursor: "pointer" }}
              onClick={() => navigate("/privacy")}
            >
              <Lock size={22} />
              <div style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>Privacy Policy</div>
              <ChevronRight size={18} color="var(--muted)" />
            </div>

            <div
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border)", cursor: "pointer" }}
              onClick={() => navigate("/terms")}
            >
              <FileText size={22} />
              <div style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>Terms of Use</div>
              <ChevronRight size={18} color="var(--muted)" />
            </div>

            <div style={{ marginTop: 18 }}>
              <button className="start" onClick={handleLogout} style={{ width: "100%", background: "var(--red)" }}>
                Log out
              </button>
            </div>
          </main>
        )}

        {/* PRIVACY & SECURITY (People + Close Friends + Delete Account) */}
        {page === "privacy_security" && (
          <main className="hero" style={{ maxWidth: 650, textAlign: "left" }}>
            <button onClick={() => navigate("/settings")} style={backBtnStyle}><ArrowLeft size={22} /> Back</button>
            <h2 style={{ margin: "0 0 12px" }}>Privacy & Security</h2>
            {message}{okMessage}

            <div className="post" style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <b style={{ fontSize: 15 }}>Private Account</b>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    {me.is_private ? "Only approved followers can see your posts, reels, and stories." : "Anyone on Love Junction can see your content."}
                  </div>
                </div>
                <input type="checkbox" checked={!!me.is_private} onChange={(e) => togglePrivateAccount(e.target.checked)} style={{ width: 22, height: 22 }} />
              </div>
            </div>

            <div className="post" style={{ marginBottom: 12 }}>
              <h3 style={{ margin: "0 0 10px", fontSize: 16 }}>Login & Security</h3>
              <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 10 }}>Email: <b>{user.email}</b></div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                <div>
                  <b style={{ fontSize: 14 }}>Two-Factor Authentication (2FA)</b>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>Extra security layer for your account</div>
                </div>
                <input type="checkbox" checked={twoFactorAuth} onChange={(e) => { setTwoFactorAuth(e.target.checked); setOkMsg(e.target.checked ? "2FA enabled." : "2FA disabled."); }} style={{ width: 20, height: 20 }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                <div>
                  <b style={{ fontSize: 14 }}>Read Receipts (Seen)</b>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>Show blue ticks when you read messages</div>
                </div>
                <input type="checkbox" checked={userSettings.show_read_receipts} onChange={async (e) => {
                  const val = e.target.checked;
                  setUserSettings(s => ({ ...s, show_read_receipts: val }));
                  await supabase.from("user_settings").upsert({ user_id: user.id, show_read_receipts: val }, { onConflict: "user_id" });
                }} style={{ width: 20, height: 20 }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                <div>
                  <b style={{ fontSize: 14 }}>Typing Status</b>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>Let others see when you're typing</div>
                </div>
                <input type="checkbox" checked={userSettings.send_typing} onChange={async (e) => {
                  const val = e.target.checked;
                  setUserSettings(s => ({ ...s, send_typing: val }));
                  await supabase.from("user_settings").upsert({ user_id: user.id, send_typing: val }, { onConflict: "user_id" });
                }} style={{ width: 20, height: 20 }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0" }}>
                <div>
                  <b style={{ fontSize: 14 }}>Hide Notification Text</b>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>Show only "New message" in notifications</div>
                </div>
                <input type="checkbox" checked={userSettings.hide_notif_text} onChange={async (e) => {
                  const val = e.target.checked;
                  setUserSettings(s => ({ ...s, hide_notif_text: val }));
                  await supabase.from("user_settings").upsert({ user_id: user.id, hide_notif_text: val }, { onConflict: "user_id" });
                }} style={{ width: 20, height: 20 }} />
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                <button className="ig-edit-btn" onClick={async () => {
                  const { error } = await supabase.auth.resetPasswordForEmail(user.email, { redirectTo: window.location.origin + "/reset-password" });
                  if (error) setMsg(error.message); else setOkMsg("Password reset link sent to your email.");
                }}><Key size={15} /> Change Password</button>
                <button className="ig-edit-btn" onClick={handleLogout}><LogOut size={15} /> Log Out</button>
              </div>
            </div>

            {/* PEOPLE SECTION */}
            <div className="post" style={{ marginBottom: 12 }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>People</h3>
              <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>
                Manage who can interact with you, see your content, and appear in your feed.
              </div>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>Blocked Accounts ({blockedUsersList.length})</div>
              {blockedUsersList.length === 0 ? (
                <p style={{ fontSize: 13, color: "var(--muted)" }}>You haven't blocked anyone.</p>
              ) : (
                blockedUsersList.map((b) => (
                  <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                    <Avatar url={b.avatar_url} size={40} />
                    <div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>{b.username || b.name}</b></div>
                    <button className="ig-edit-btn" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => unblockUser(b.id)}><Unlock size={14} /> Unblock</button>
                  </div>
                ))
              )}

              {/* CLOSE FRIENDS MANAGER */}
              <div style={{ fontWeight: 600, fontSize: 14, marginTop: 14, marginBottom: 8 }}>Close Friends ({closeFriends.length})</div>
              <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>Only Close Friends can see stories shared with them.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {followers.length === 0 && <span style={{ fontSize: 12, color: "var(--muted)" }}>No followers yet.</span>}
                {followers.slice(0, 20).map(fid => (
                  <div key={fid} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Avatar url={null} size={32} />
                    <span style={{ flex: 1, fontSize: 13 }}>{fid.slice(0, 8)}...</span>
                    <button className="ig-edit-btn" style={{ padding: "4px 10px", fontSize: 11 }}
                      onClick={() => toggleCloseFriend(fid)}>
                      {closeFriends.includes(fid) ? "Remove" : "Add"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="post" style={{ marginBottom: 12 }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>Message & Comment Controls</h3>
              <div style={{ marginBottom: 10 }}>
                <label style={{ fontSize: 12, color: "var(--muted)" }}>Who can message you</label>
                <select value={msgControl} onChange={(e) => setMsgControl(e.target.value)}>
                  <option value="Everyone">Everyone</option>
                  <option value="People you follow">People you follow</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, color: "var(--muted)" }}>Who can comment on your posts</label>
                <select value={commentControl} onChange={(e) => setCommentControl(e.target.value)}>
                  <option value="Everyone">Everyone</option>
                  <option value="Followers only">Followers only</option>
                </select>
              </div>
            </div>

            <div className="post" style={{ marginBottom: 12 }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>App Permissions (Camera, Photos, Mic)</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span><Camera size={15} /> Camera Access</span>
                  <button className="ig-edit-btn" style={{ padding: "4px 10px", fontSize: 12 }} onClick={requestCameraPermission}>
                    {appPermissions.camera ? "Allowed ✓" : "Allow"}
                  </button>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span><Mic size={15} /> Microphone Access</span>
                  <button className="ig-edit-btn" style={{ padding: "4px 10px", fontSize: 12 }} onClick={requestMicPermission}>
                    {appPermissions.microphone ? "Allowed ✓" : "Allow"}
                  </button>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span><ImageIcon size={15} /> Photos & Videos</span>
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>Allowed ✓</span>
                </div>
              </div>
            </div>

            <div className="post" style={{ marginBottom: 12 }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>18+ Safety & Community Guidelines</h3>
              <ul style={{ paddingLeft: 18, fontSize: 13, color: "var(--text-2)", lineHeight: 1.6 }}>
                <li>Love Junction is an 18+ public social media platform. Underage accounts are prohibited.</li>
                <li>Harassment, threats, explicit content, and fake profiles are strictly forbidden.</li>
                <li>Never share your OTP, password, or banking details with anyone.</li>
                <li>Use Report and Block immediately for any suspicious activity.</li>
                <li>Your data is stored securely with Supabase RLS protection.</li>
              </ul>
            </div>

            <div className="post" style={{ marginBottom: 12, borderColor: "var(--red)" }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 16, color: "var(--red)" }}>Delete Account</h3>
              <p style={{ fontSize: 13, color: "var(--muted)", margin: "0 0 10px" }}>
                Permanently delete your account, posts, reels, stories, messages, followers, and profile. This cannot be undone.
              </p>
              <button className="start" style={{ background: "var(--red)", width: "100%" }} disabled={busy} onClick={handleDeleteAccount}>
                {busy ? "Deleting..." : "Delete My Account Permanently"}
              </button>
            </div>
          </main>
        )}

        {/* PRIVACY POLICY */}
        {page === "privacy" && (
          <main className="hero" style={{ maxWidth: 650, textAlign: "left" }}>
            <button onClick={() => navigate(user ? "/settings" : "/auth")} style={backBtnStyle}><ArrowLeft size={22} /> Back</button>
            <h2 style={{ margin: "0 0 4px" }}>Privacy Policy</h2>
            <p style={{ color: "var(--muted)", fontSize: 13 }}>Last updated: December 2026</p>

            <div style={{ fontSize: 14, lineHeight: 1.7, color: "var(--text-2)" }}>
              <p><b>Welcome to Love Junction.</b> Your privacy matters to us. This Privacy Policy explains what information we collect, how we use it, and the choices you have when using Love Junction (an 18+ public social media platform). By using Love Junction, you agree to this policy.</p>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>1. Information We Collect</h3>
              <ul style={{ paddingLeft: 18 }}>
                <li>Account details: name, email address, date of birth (for 18+ verification), password.</li>
                <li>Profile information: username, display name, city, bio, gender, profile photo.</li>
                <li>Content you create: photos, videos, reels, stories, comments, likes, messages.</li>
                <li>Device & usage data: browser type, device, IP address, and activity on the platform.</li>
              </ul>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>2. How We Use Your Information</h3>
              <ul style={{ paddingLeft: 18 }}>
                <li>Create and manage your account and verify that you are 18 or older.</li>
                <li>Show your profile, posts, reels, and stories to other users according to your privacy settings.</li>
                <li>Deliver notifications, messages, and activity updates.</li>
                <li>Improve the platform's performance, safety, and security.</li>
                <li>Moderate content and enforce our Terms of Use.</li>
              </ul>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>3. Sharing of Information</h3>
              <p>We never sell your personal data. Your information may be visible to other users as per your profile settings (Public or Private).</p>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>4. Data Security & Storage</h3>
              <p>Your data is stored securely on <b>Supabase</b> with Row Level Security (RLS) enabled on every table.</p>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>5. Your Rights & Choices</h3>
              <ul style={{ paddingLeft: 18 }}>
                <li>Edit your profile, bio, and privacy settings at any time.</li>
                <li>Delete your posts, reels, stories, or comments.</li>
                <li>Block or report any account you find suspicious.</li>
                <li>Permanently delete your account from Privacy & Security → Delete Account.</li>
              </ul>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>6. Children's Privacy (18+ Only)</h3>
              <p>Love Junction is strictly for users aged 18 and above. Underage accounts will be suspended immediately.</p>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>7. Contact Us</h3>
              <p>If you have any questions about this Privacy Policy or your data, please contact the Love Junction team through the Report feature or the Support section in the app.</p>

              <p style={{ marginTop: 18, color: "var(--muted)" }}>Thank you for trusting Love Junction. Your privacy is our priority. 💙</p>
            </div>
          </main>
        )}

        {/* TERMS OF USE */}
        {page === "terms" && (
          <main className="hero" style={{ maxWidth: 650, textAlign: "left" }}>
            <button onClick={() => navigate(user ? "/settings" : "/auth")} style={backBtnStyle}><ArrowLeft size={22} /> Back</button>
            <h2 style={{ margin: "0 0 4px" }}>Terms of Use</h2>
            <p style={{ color: "var(--muted)", fontSize: 13 }}>Last updated: December 2026</p>

            <div style={{ fontSize: 14, lineHeight: 1.7, color: "var(--text-2)" }}>
              <p><b>Welcome to Love Junction.</b> These Terms of Use govern your access to and use of our public social media platform. By creating an account or using Love Junction, you agree to these Terms.</p>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>1. Eligibility (18+ Only)</h3>
              <p>Love Junction is strictly for users aged 18 and above. Accounts found to belong to minors will be removed immediately without notice.</p>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>2. Account Responsibilities</h3>
              <ul style={{ paddingLeft: 18 }}>
                <li>Provide accurate information (name, email, date of birth).</li>
                <li>Keep your password secure and never share it with anyone.</li>
                <li>You are responsible for all activity under your account.</li>
                <li>Do not create fake profiles or impersonate others.</li>
              </ul>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>3. Prohibited Content & Conduct</h3>
              <ul style={{ paddingLeft: 18 }}>
                <li>Harassment, bullying, threats, or hate speech.</li>
                <li>Explicit, obscene, or violent content.</li>
                <li>Spam, scams, fraudulent links, or phishing.</li>
                <li>Impersonating other users or public figures.</li>
              </ul>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>4. Content Ownership & License</h3>
              <p>You own the content you post. By posting, you grant Love Junction a non-exclusive, worldwide, royalty-free license to display your content on the platform. You may delete your content at any time.</p>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>5. Termination / Ban Policy</h3>
              <p>We may suspend or permanently ban accounts that repeatedly violate these Terms, engage in harmful behavior, or compromise the safety of other users.</p>

              <h3 style={{ fontSize: 16, marginTop: 18 }}>6. Contact</h3>
              <p>If you have any questions about these Terms, please reach out to the Love Junction team through the Report feature or the Support section in the app.</p>

              <p style={{ marginTop: 18, color: "var(--muted)" }}>Thank you for being part of Love Junction. Let's keep the community safe and respectful. 💙</p>
            </div>
          </main>
        )}

        {/* ADMIN PANEL */}
        {page === "admin" && isAdmin && (
          <main className="hero" style={{ maxWidth: 750, textAlign: "left" }}>
            <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}><Shield size={24} /> Admin Control Panel</h2>
            {message}{okMessage}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "12px 0" }}>
              {[
                { label: "Users", value: adminStats.users },
                { label: "Posts", value: adminStats.posts },
                { label: "Reels", value: adminStats.reels },
                { label: "Reports", value: adminStats.reports },
                { label: "Banned", value: adminStats.banned },
              ].map((s) => (
                <div key={s.label} style={{ background: "var(--bg-soft)", border: "1px solid var(--border)", borderRadius: 10, padding: "10px 16px", minWidth: 95 }}>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>{s.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 700 }}>{s.value}</div>
                </div>
              ))}
            </div>

            <div className="ig-tabs" style={{ marginBottom: 12 }}>
              {["users", "posts", "reels", "reports", "audit"].map((t) => (
                <button key={t} className={adminTab === t ? "active" : ""} onClick={() => setAdminTab(t)} style={{ textTransform: "capitalize" }}>{t}</button>
              ))}
            </div>

            <input type="text" placeholder="Search users/posts..." value={adminSearch} onChange={(e) => setAdminSearch(e.target.value)} style={{ marginBottom: 12 }} />

            {adminTab === "users" && adminUsers.filter((u) => !adminSearch || (u.username || "").includes(adminSearch) || (u.name || "").includes(adminSearch)).map((u) => (
              <div key={u.id} className="post" style={{ marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <b>{u.display_name || u.name || "No name"}</b> {u.is_banned && <span style={{ color: "var(--red)", fontSize: 11 }}>BANNED</span>}
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>@{u.username || "user"} • {u.city || "-"}</div>
                </div>
                {!u.is_banned ? (
                  <button className="ig-edit-btn" style={{ background: "var(--red)", color: "#fff", padding: "5px 10px", fontSize: 12 }} onClick={() => banUser(u)}>Ban</button>
                ) : (
                  <button className="ig-edit-btn" style={{ padding: "5px 10px", fontSize: 12 }} onClick={() => unbanUser(u)}>Unban</button>
                )}
              </div>
            ))}

            {adminTab === "posts" && adminPosts.filter((p) => !adminSearch || (p.caption || "").toLowerCase().includes(adminSearch.toLowerCase())).map((p) => (
              <div key={p.id} className="post" style={{ marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <div style={{ flex: 1 }}><b style={{ fontSize: 13 }}>{p.caption || "(No caption)"}</b></div>
                <button className="ig-edit-btn" style={{ background: "var(--red)", color: "#fff", padding: "5px 10px", fontSize: 12 }} onClick={() => adminDeletePost(p.id)}>Delete</button>
              </div>
            ))}

            {adminTab === "reels" && adminReels.map((r) => (
              <div key={r.id} className="post" style={{ marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ fontSize: 13 }}>{r.caption || "Reel"}</div>
                <button className="ig-edit-btn" style={{ background: "var(--red)", color: "#fff", padding: "5px 10px", fontSize: 12 }} onClick={() => adminDeleteReel(r.id)}>Delete</button>
              </div>
            ))}

            {adminTab === "reports" && adminReports.map((r) => (
              <div key={r.id} className="post" style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 13 }}><b>Reporter:</b> {r.reporter} → <b>Reported:</b> {r.reported}</div>
                <div style={{ fontSize: 13 }}><b>Reason:</b> {r.reason}</div>
              </div>
            ))}

            {adminTab === "audit" && auditLogs.map((l) => (
              <div key={l.id} className="post" style={{ marginBottom: 6, fontSize: 12 }}>
                <b>{l.action}</b> ({l.target_type}: {l.target_id}) — {l.details}
              </div>
            ))}
          </main>
        )}
      </div>
	        {/* ================= FOLLOW LIST MODAL ================= */}
      {followListOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 2500, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setFollowListOpen(null)}>
          <div style={{ background: "var(--surface)", color: "var(--text)", borderRadius: 16, maxWidth: 400, width: "100%", maxHeight: "80vh", overflowY: "auto", padding: 16 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <button onClick={() => setFollowListOpen(null)} style={{ background: "transparent", border: "none", color: "var(--text)" }}><ArrowLeft size={22} /></button>
              <h3 style={{ margin: 0 }}>{followListOpen === "followers" ? "Followers" : "Following"}</h3>
            </div>
            {followListData.length === 0 && <p style={{ color: "var(--muted)" }}>No one here yet.</p>}
            {followListData.map((u) => (
              <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--border)", cursor: "pointer" }} onClick={() => { setFollowListOpen(null); openUserProfile(u); }}>
                <Avatar url={u.avatar_url} size={44} />
                <div style={{ textAlign: "left" }}>
                  <b>@{u.username || u.name || "user"}</b>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>{u.display_name || ""} {u.city ? "• " + u.city : ""}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= CREATE BOTTOM SHEET ================= */}
      {createSheetOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 2200, display: "flex", alignItems: "flex-end" }} onClick={() => setCreateSheetOpen(false)}>
          <div style={{ background: "var(--surface)", color: "var(--text)", width: "100%", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: "12px 18px 24px", textAlign: "left" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ width: 40, height: 4, background: "var(--muted-2)", borderRadius: 2, margin: "0 auto 12px" }} />
            <h3 style={{ textAlign: "center", margin: "0 0 14px", fontSize: 16 }}>Create</h3>
            {[
              { label: "Reel", icon: Clapperboard, tab: "REELS", accept: "video/*" },
              { label: "Edits (Video Editor)", icon: Video, tab: "REELS", accept: "video/*" },
              { label: "Post", icon: Grid3x3, tab: "POST", accept: "image/*,video/*" },
              { label: "Story", icon: Plus, tab: "STORY", accept: "image/*,video/*" },
              { label: "Instants", icon: Camera, tab: "INSTANTS", accept: "image/*,video/*" },
              { label: "Live", icon: PlayCircle, tab: "LIVE", accept: "video/*" },
            ].map((item) => {
              const IconComp = item.icon;
              return (
                <label key={item.label} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 4px", borderBottom: "1px solid var(--border)", cursor: "pointer", width: "100%" }}>
                  <IconComp size={22} color="var(--text)" />
                  <span style={{ fontSize: 15, fontWeight: 500, flex: 1 }}>{item.label}</span>
                  <input type="file" accept={item.accept} style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleCreateMediaSelected(f, item.tab); }} />
                </label>
              );
            })}
            <button className="ig-edit-btn" style={{ width: "100%", marginTop: 14 }} onClick={() => setCreateSheetOpen(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* ================= NOTE MODAL ================= */}
      {noteModalOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 2400, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setNoteModalOpen(false)}>
          <div style={{ background: "var(--surface)", color: "var(--text)", borderRadius: 16, padding: 18, width: "100%", maxWidth: 360 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: "0 0 10px", textAlign: "center" }}>Share a Note</h3>
            <input type="text" maxLength={60} placeholder="Today's vibe..." value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} style={{ marginBottom: 12 }} />
            <button className="start" style={{ width: "100%", marginBottom: 8 }} onClick={saveNote}>Share Note</button>
            <button className="ig-edit-btn" style={{ width: "100%" }} onClick={() => setNoteModalOpen(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* ================= INSTAGRAM-STYLE FULL EDITOR ================= */}
      {editorOpen && (
        <div className="editor-dark">
		<audio ref={editorAudioRef} loop style={{ display: "none" }} />
          {/* Top bar */}
          <div className="editor-topbar">
            <button className="editor-circle-btn" onClick={() => { if (editorMode === "REELS" && editorPublishOpen) { setEditorPublishOpen(false); return; } setEditorOpen(false); setEditorFile(null); }}>
              {editorPublishOpen ? <ArrowLeft size={20} /> : <ChevronDown size={22} />}
            </button>
            {editorPublishOpen ? (
              <b style={{ fontSize: 17 }}>New {editorMode.toLowerCase()}</b>
            ) : (
              <span className="editor-pill">Try Edits</span>
            )}
            {!editorPublishOpen ? (
              <button onClick={openEditorPublish} style={{ background: "var(--blue)", border: "none", color: "#fff", borderRadius: "50%", width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ArrowLeft size={20} style={{ transform: "rotate(180deg)" }} />
              </button>
            ) : (
              <div style={{ width: 38 }} />
            )}
          </div>

          {!editorPublishOpen ? (
            <>
              {/* MAIN PREVIEW + RIGHT TOOLBAR */}
              <div className="editor-main">
                <div className="editor-canvas-box" ref={editorStageRef}>
                  {editorMediaType === "video" ? (
                    <video
                      ref={editorVideoRef}
                      src={editorUrl}
                      loop
                      playsInline
                      autoPlay={editorPlaying}
                      style={{ width: "100%", height: "100%", objectFit: "cover", filter: (VIDEO_FILTERS.find(f => f.name === editorFilter) || VIDEO_FILTERS[0]).css }}
                      onTimeUpdate={(e) => setEditorTime(e.currentTarget.currentTime)}
                      onLoadedMetadata={(e) => { setEditorDuration(e.currentTarget.duration || 10); e.currentTarget.volume = editorOriginalVol / 100; }}
                    />
                  ) : (
                    <img src={editorUrl} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover", filter: (VIDEO_FILTERS.find(f => f.name === editorFilter) || VIDEO_FILTERS[0]).css }} />
                  )}

                  {/* Animated effect overlays */}
                  {editorEffect === "doodle_hearts" && (
                    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(circle at 20% 30%, rgba(255,60,120,0.25), transparent 40%), radial-gradient(circle at 80% 70%, rgba(255,60,120,0.2), transparent 45%)" }} />
                  )}
                  {editorEffect === "starry" && (
                    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(circle at 50% 20%, rgba(140,90,255,0.35), transparent 50%), radial-gradient(circle at 20% 80%, rgba(60,120,255,0.3), transparent 45%)" }} />
                  )}
                  {editorEffect === "brown" && <div style={{ position: "absolute", inset: 0, background: "rgba(120,80,40,0.28)", pointerEvents: "none" }} />}
                  {editorEffect === "teal" && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(0,120,120,0.25), rgba(255,120,40,0.2))", pointerEvents: "none" }} />}

                  {/* Draw Canvas */}
                  <canvas
                    ref={editorCanvasRef}
                    width={360}
                    height={640}
                    onMouseDown={handleDrawStart}
                    onTouchStart={handleDrawStart}
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: editorDrawMode ? "auto" : "none", zIndex: 15 }}
                  />

                  {/* Overlays (Text/Stickers/Mentions) */}
                  {editorOverlays.filter(o => o.type !== "draw").map((layer) => (
                    <div
                      key={layer.id}
                      onMouseDown={(e) => startDragOverlay(e, layer)}
                      onTouchStart={(e) => startDragOverlay(e, layer)}
                      onClick={(e) => { e.stopPropagation(); setEditorActiveOverlay(layer.id); }}
                      style={{
                        position: "absolute",
                        left: `${layer.x}%`,
                        top: `${layer.y}%`,
                        transform: "translate(-50%, -50%)",
                        zIndex: 20,
                        cursor: "move",
                        userSelect: "none",
                        border: editorActiveOverlay === layer.id ? "1px dashed rgba(255,255,255,0.8)" : "1px dashed transparent",
                        padding: 4
                      }}
                    >
                      {layer.type === "text" && (
                        <span style={{
                          fontSize: layer.size, fontWeight: layer.font === "bold" ? 800 : 500,
                          color: layer.color,
                          textShadow: layer.outline ? "0 2px 6px rgba(0,0,0,0.85)" : "none",
                          background: layer.bg ? "rgba(0,0,0,0.55)" : "transparent",
                          padding: layer.bg ? "4px 10px" : 0, borderRadius: 6
                        }}>
                          {layer.text}
                        </span>
                      )}
                      {layer.type === "sticker" && <span style={{ fontSize: layer.size }}>{layer.text}</span>}
                      {layer.type === "mention" && (
                        <span style={{ fontSize: layer.size, fontWeight: 700, color: "#fff", background: "rgba(59,130,246,0.85)", padding: "4px 10px", borderRadius: 12 }}>
                          {layer.text}
                        </span>
                      )}
                      {editorActiveOverlay === layer.id && (
                        <button onClick={(e) => { e.stopPropagation(); removeOverlay(layer.id); }} style={{ position: "absolute", top: -10, right: -10, background: "var(--red)", color: "#fff", border: "none", borderRadius: "50%", width: 20, height: 20, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
                      )}
                    </div>
                  ))}

                  {/* Music badge */}
                  {editorMusic && (
                    <div style={{ position: "absolute", top: 12, left: 12, background: "rgba(0,0,0,0.65)", color: "#fff", padding: "4px 10px", borderRadius: 12, fontSize: 11, zIndex: 22 }}>
                      ♪ {editorMusic}
                    </div>
                  )}
                </div>

                {/* Right Vertical Toolbar */}
                <div className="editor-right-tools">
                  <button className="editor-right-item" onClick={() => setEditorTool("text")}>
                    <span className="editor-right-circle"><span style={{ fontSize: 16, fontWeight: 800 }}>Aa</span></span>
                    Text
                  </button>
                  <button className="editor-right-item" onClick={() => setEditorTool("stickers")}>
                    <span className="editor-right-circle"><Smile size={20} /></span>
                    Stickers
                  </button>
                  <button className="editor-right-item" onClick={() => setEditorTool("music")}>
                    <span className="editor-right-circle"><span style={{ fontSize: 16 }}>♪</span></span>
                    Music
                  </button>
                  <button className="editor-right-item" onClick={() => setEditorTool("effects")}>
                    <span className="editor-right-circle"><span style={{ fontSize: 16 }}>✨</span></span>
                    Effects
                  </button>
                  <button className="editor-right-item" onClick={() => { setEditorMentionOpen(true); setEditorTool("mention"); }}>
                    <span className="editor-right-circle"><span style={{ fontSize: 16, fontWeight: 800 }}>@</span></span>
                    Mention
                  </button>
                  <button className="editor-right-item" onClick={() => { setEditorDrawMode(!editorDrawMode); setEditorTool("draw"); }}>
                    <span className="editor-right-circle" style={{ background: editorDrawMode ? "var(--blue)" : undefined }}><Pencil size={18} /></span>
                    Draw
                  </button>
                  <button className="editor-right-item" onClick={() => setEditorSaveSheet(true)}>
                    <span className="editor-right-circle"><Download size={18} /></span>
                    Save
                  </button>
                  <button className="editor-right-item" onClick={() => setEditorTool("more")}>
                    <span className="editor-right-circle"><MoreHorizontal size={18} /></span>
                    More
                  </button>
                </div>
              </div>

              {/* PLAYBACK CONTROLS */}
              <div className="editor-controls-row">
                <button onClick={() => {
                  const v = editorVideoRef.current;
                  if (!v) return;
                  if (v.paused) { v.play(); setEditorPlaying(true); editorAudioRef.current?.play().catch(() => {}); }
                  else { v.pause(); setEditorPlaying(false); editorAudioRef.current?.pause(); }
                }} style={{ background: "rgba(255,255,255,0.12)", border: "none", color: "#fff", borderRadius: "50%", width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {editorPlaying ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <span style={{ fontSize: 13, color: "#ddd" }}>{Math.floor(editorTime)}s / {Math.floor(editorDuration)}s</span>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={undoEditor} style={{ background: "rgba(255,255,255,0.12)", border: "none", color: "#fff", borderRadius: "50%", width: 34, height: 34 }}><Undo2 size={16} /></button>
                  <button onClick={redoEditor} style={{ background: "rgba(255,255,255,0.12)", border: "none", color: "#fff", borderRadius: "50%", width: 34, height: 34 }}><Redo2 size={16} /></button>
                </div>
              </div>

              {/* TIMELINE */}
              <div className="editor-timeline">
                <div className="editor-sec-marks">
                  <span>1s</span><span>3s</span><span>5s</span><span>7s</span>
                </div>
                <div className="editor-filmstrip">
                  {editorMediaType === "video" ? (
                    <video src={editorUrl} muted style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.8, pointerEvents: "none" }} />
                  ) : (
                    <img src={editorUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.8 }} />
                  )}
                  <div className="editor-playhead" style={{ left: `${editorDuration > 0 ? (editorTime / editorDuration) * 100 : 0}%` }} />
                  <button onClick={() => setEditorTool("music")} style={{ position: "absolute", right: 6, top: 6, background: "#fff", color: "#111", border: "none", borderRadius: "50%", width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Plus size={16} />
                  </button>
                </div>
                {editorMusic ? (
                  <div className="editor-audio-bar">♪ {editorMusic}</div>
                ) : (
                  <button onClick={() => setEditorTool("music")} style={{ width: "100%", background: "transparent", border: "none", color: "#aaa", textAlign: "left", fontSize: 13, padding: "8px 4px" }}>
                    + Add audio
                  </button>
                )}
              </div>

              {/* FILTER STRIP + CAPTION */}
              <div className="editor-tool-row" style={{ overflowX: "auto", alignItems: "stretch" }}>
                {VIDEO_FILTERS.slice(0, 10).map((f) => (
                  <button key={f.name} className={`editor-filter-thumb ${editorFilter === f.name ? "active" : ""}`} onClick={() => setEditorFilter(f.name)} style={{ flexShrink: 0 }}>
                    {editorMediaType === "video" ? (
                      <video src={editorUrl} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: f.css, pointerEvents: "none" }} />
                    ) : (
                      <img src={editorUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", filter: f.css }} />
                    )}
                    <div style={{ fontSize: 10, textAlign: "center", marginTop: 2 }}>{f.name}</div>
                  </button>
                ))}
              </div>
              <div style={{ padding: "0 14px 6px" }}>
                <input type="text" placeholder="Add a caption..." value={editorCaption} onChange={(e) => setEditorCaption(e.target.value)} style={{ background: "#1c1c1e", color: "#fff", border: "1px solid #333", borderRadius: 10, padding: "10px 12px" }} />
              </div>

              {/* Tool Sheets */}
              {editorTool === "text" && (
                <div className="editor-sheet">
                  <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                    <input type="text" placeholder="Type text..." value={editorTextOverlay} onChange={(e) => setEditorTextOverlay(e.target.value)} style={{ flex: 1, background: "#2c2c2e", color: "#fff", border: "1px solid #444" }} />
                    <button onClick={() => addTextOverlay(editorTextOverlay)} style={{ background: "#3b82f6", border: "none", color: "#fff", borderRadius: 8, padding: "0 16px", fontWeight: 700 }}>Add</button>
                  </div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <input type="color" value={editorTextStyle.color} onChange={(e) => setEditorTextStyle(s => ({ ...s, color: e.target.value }))} style={{ width: 36, height: 36, padding: 0, border: "none", background: "transparent" }} />
                    {["#ffffff", "#ff3b5c", "#3b82f6", "#facc15", "#22c55e"].map(c => (
                      <button key={c} onClick={() => setEditorTextStyle(s => ({ ...s, color: c }))} style={{ width: 26, height: 26, borderRadius: "50%", background: c, border: editorTextStyle.color === c ? "2px solid #fff" : "none" }} />
                    ))}
                    <button className="editor-chip" onClick={() => setEditorTextStyle(s => ({ ...s, font: s.font === "bold" ? "normal" : "bold" }))} style={{ fontWeight: 800 }}>Aa</button>
                    <button className="editor-chip" onClick={() => setEditorTextStyle(s => ({ ...s, outline: !s.outline }))}>Outline</button>
                    <button className="editor-chip" onClick={() => setEditorTextStyle(s => ({ ...s, bg: !s.bg }))}>BG</button>
                  </div>
                </div>
              )}

              {editorTool === "stickers" && (
                <div className="editor-sheet">
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", fontSize: 26 }}>
                    {STICKER_PRESETS.map((emoji, i) => (
                      <button key={i} onClick={() => addStickerOverlay(emoji)} style={{ background: "#2c2c2e", border: "none", borderRadius: 10, padding: "6px 8px", fontSize: 22 }}>{emoji}</button>
                    ))}
                  </div>
                </div>
              )}

              {editorTool === "effects" && (
                <div className="editor-sheet">
                  <div className="editor-effect-grid">
                    {EFFECT_PRESETS.map(ef => (
                      <button key={ef.key} className={`editor-effect-card ${editorEffect === ef.key ? "active" : ""}`} onClick={() => setEditorEffect(ef.key)}>
                        <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#333", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                          {ef.key === "doodle_hearts" ? "💗" : ef.key === "starry" ? "✨" : ef.key === "none" ? "🚫" : "🎨"}
                        </div>
                        <span>{ef.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {editorTool === "music" && (
                <div className="editor-sheet">
                  <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                    <input type="text" placeholder="Search..." value={editorMusicSearch} onChange={(e) => setEditorMusicSearch(e.target.value)} style={{ flex: 1, background: "#2c2c2e", color: "#fff", border: "1px solid #444" }} />
                    <button className="editor-chip">♫ Import</button>
                  </div>
                  <div style={{ display: "flex", gap: 6, overflowX: "auto", marginBottom: 10 }}>
                    {["For you", "Trending", "Saved", "Original audio", "Royalty"].map(cat => (
                      <button key={cat} className={`editor-chip ${editorMusicCategory === cat ? "active" : ""}`} onClick={() => setEditorMusicCategory(cat)}>{cat}</button>
                    ))}
                  </div>
                  {MUSIC_TRACKS.filter(t => (!editorMusicSearch || t.title.toLowerCase().includes(editorMusicSearch.toLowerCase()) || t.artist.toLowerCase().includes(editorMusicSearch.toLowerCase()))).map(tr => (
                    <div key={tr.id} onClick={() => pickMusic(tr)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #2c2c2e", cursor: "pointer" }}>
                      <div style={{ width: 44, height: 44, borderRadius: 8, background: "linear-gradient(135deg,#6c3bf5,#ec4899)" }} />
                      <div style={{ flex: 1 }}>
                        <b style={{ fontSize: 14 }}>{tr.title}</b>
                        <div style={{ fontSize: 11, color: "#aaa" }}>{tr.artist} • {tr.reels} • {tr.duration}</div>
                      </div>
                      <Bookmark size={18} color="#aaa" />
                    </div>
                  ))}
                </div>
              )}

              {editorTool === "draw" && (
                <div className="editor-sheet" style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ fontSize: 12 }}>Draw mode: {editorDrawMode ? "ON" : "OFF"}</span>
                  <button className="editor-chip" onClick={() => setEditorDrawMode(!editorDrawMode)}>{editorDrawMode ? "Disable Draw" : "Enable Draw"}</button>
                  {["#ff3b5c", "#ffffff", "#3b82f6", "#22c55e", "#facc15"].map(c => (
                    <button key={c} onClick={() => setEditorDrawColor(c)} style={{ width: 24, height: 24, borderRadius: "50%", background: c, border: editorDrawColor === c ? "2px solid #fff" : "none" }} />
                  ))}
                  <button className="editor-chip" onClick={clearDrawing}>Clear</button>
                </div>
              )}

              {editorTool === "mention" && (
                <div className="editor-sheet">
                  <input type="text" placeholder="Search user..." value={editorMentionQuery} onChange={async (e) => {
                    setEditorMentionQuery(e.target.value);
                    if (!e.target.value.trim()) return;
                    const { data } = await supabase.from("profiles").select("id, username, name, avatar_url").ilike("username", `%${e.target.value}%`).limit(10);
                    setEditorMentionList(data || []);
                  }} style={{ background: "#2c2c2e", color: "#fff", border: "1px solid #444", marginBottom: 8 }} />
                  {editorMentionList.map(u => (
                    <div key={u.id} onClick={() => addMentionOverlay(u)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", cursor: "pointer" }}>
                      <Avatar url={u.avatar_url} size={32} />
                      <b>@{u.username || u.name}</b>
                    </div>
                  ))}
                </div>
              )}

              {editorTool === "more" && (
                <div className="editor-sheet">
                  <button className="ig-edit-btn" style={{ width: "100%", marginBottom: 8 }} onClick={() => setEditorTool("voice")}>🎙️ Voiceover</button>
                  <button className="ig-edit-btn" style={{ width: "100%", marginBottom: 8 }} onClick={() => { setEditorOriginalVol(0); if (editorVideoRef.current) editorVideoRef.current.volume = 0; }}>🔇 Mute Original Audio</button>
                  <button className="ig-edit-btn" style={{ width: "100%" }} onClick={() => { setEditorOpen(false); setEditorFile(null); }}>🗑️ Discard</button>
                </div>
              )}

              {editorTool === "voice" && (
                <div className="editor-sheet" style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 12, color: "#aaa", marginBottom: 8 }}>Voiceover Recorder</div>
                  <button className={`editor-record-btn ${editorRecording ? "recording" : ""}`} onClick={() => editorRecording ? stopVoiceover() : startVoiceover()} />
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
                    <button onClick={() => { stopVoiceover(); setEditorTool(null); }} style={{ background: "transparent", border: "none", color: "#fff" }}>Cancel</button>
                    <b>{editorRecording ? "Recording..." : "Tap to Record"}</b>
                    <button onClick={() => { stopVoiceover(); setEditorTool(null); }} style={{ background: "transparent", border: "none", color: "#fff" }}>Done</button>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* ================= NEW REEL/POST/STORY PUBLISH SCREEN ================= */
            <div style={{ flex: 1, overflowY: "auto", padding: "10px 18px 30px", color: "#fff" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
                <div style={{ width: 180, height: 300, borderRadius: 14, overflow: "hidden", position: "relative", background: "#111" }}>
                  {editorMediaType === "video" ? (
                    <video src={editorUrl} muted loop autoPlay style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <img src={editorUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  )}
                  <span style={{ position: "absolute", top: 8, left: 8, background: "rgba(0,0,0,0.6)", padding: "2px 8px", borderRadius: 10, fontSize: 11 }}>Preview</span>
                  <button onClick={() => setEditorPublishData(p => ({ ...p, coverTime: editorTime }))} style={{ position: "absolute", bottom: 8, left: 8, background: "rgba(0,0,0,0.65)", color: "#fff", border: "none", borderRadius: 10, padding: "4px 10px", fontSize: 11 }}>
                    Edit cover
                  </button>
                </div>
              </div>

              <textarea
                placeholder="Write a caption and add hashtags..."
                value={editorPublishData.caption}
                onChange={(e) => setEditorPublishData(p => ({ ...p, caption: e.target.value }))}
                style={{ width: "100%", minHeight: 70, background: "#1c1c1e", color: "#fff", border: "1px solid #333", borderRadius: 10, padding: 10, marginBottom: 10 }}
              />

              <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
                <button className="editor-chip"># Hashtags</button>
                <button className="editor-chip" onClick={() => { const q = window.prompt("Poll question?"); if (q) setEditorPublishData(p => ({ ...p, poll: q })); }}>≡ Poll</button>
                <button className="editor-chip" onClick={() => { const q = window.prompt("Prompt?"); if (q) setEditorPublishData(p => ({ ...p, prompt: q })); }}>💬 Prompt</button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", cursor: "pointer" }} onClick={() => { const loc = window.prompt("Add location?"); if (loc) setEditorPublishData(p => ({ ...p, location: loc })); }}>
                  <span>📍 Add location</span>
                  <ChevronRight size={18} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>♫ Rename audio</span>
                  <span style={{ color: "#aaa" }}>{editorPublishData.audioName} ›</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>Add AI label</span>
                  <input type="checkbox" checked={editorPublishData.aiLabel} onChange={(e) => setEditorPublishData(p => ({ ...p, aiLabel: e.target.checked }))} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>Audience</span>
                  <select value={editorPublishData.audience} onChange={(e) => setEditorPublishData(p => ({ ...p, audience: e.target.value }))} style={{ width: 140, background: "#1c1c1e", color: "#fff", border: "1px solid #444" }}>
                    <option value="everyone">Everyone</option>
                    <option value="followers">Followers</option>
                    <option value="close_friends">Close Friends</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                <button className="ig-edit-btn" style={{ flex: 1, padding: 14 }} onClick={saveDraft}>Save draft</button>
                <button className="start" style={{ flex: 1, padding: 14, background: "var(--blue)" }} disabled={uploadingPost} onClick={publishFromEditor}>
                  {uploadingPost ? "Publishing..." : "Next"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= SAVE SHEET ================= */}
      {editorSaveSheet && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 2600, display: "flex", alignItems: "flex-end" }} onClick={() => setEditorSaveSheet(false)}>
          <div style={{ background: "#1c1c1e", color: "#fff", width: "100%", borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 18 }} onClick={e => e.stopPropagation()}>
            <button onClick={saveDraft} style={{ ...menuBtnStyle, color: "#fff" }}>Save draft</button>
            <button onClick={saveToCameraRoll} style={{ ...menuBtnStyle, color: "#fff" }}>Save to camera roll</button>
            <button onClick={() => setEditorSaveSheet(false)} style={{ ...menuBtnStyle, color: "#ed4956" }}>Cancel</button>
          </div>
        </div>
      )}

      {/* ================= PERMISSIONS MODAL ================= */}
      {permissionsModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 2700, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setPermissionsModal(false)}>
          <div style={{ background: "var(--surface)", color: "var(--text)", borderRadius: 16, padding: 18, width: "100%", maxWidth: 380, textAlign: "left" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <b style={{ fontSize: 17 }}>App permissions</b>
              <button onClick={() => setPermissionsModal(false)} style={{ background: "transparent", border: "none", color: "var(--text)" }}><X size={20} /></button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div><b>Camera</b><div style={{ fontSize: 12, color: "var(--muted)" }}>Take photos & videos</div></div>
                <button className="ig-edit-btn" style={{ fontSize: 12 }} onClick={requestCameraPermission}>{appPermissions.camera ? "Allowed ✓" : "Allow"}</button>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div><b>Photos and videos</b><div style={{ fontSize: 12, color: "var(--muted)" }}>Upload from gallery</div></div>
                <span style={{ color: "var(--blue)", fontSize: 13, fontWeight: 600 }}>Allowed ✓</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div><b>Microphone</b><div style={{ fontSize: 12, color: "var(--muted)" }}>Record voice messages & voiceover</div></div>
                <button className="ig-edit-btn" style={{ fontSize: 12 }} onClick={requestMicPermission}>{appPermissions.microphone ? "Allowed ✓" : "Allow"}</button>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div><b>Notifications</b><div style={{ fontSize: 12, color: "var(--muted)" }}>Likes, comments, follows</div></div>
                <span style={{ color: "var(--blue)", fontSize: 13, fontWeight: 600 }}>Allowed ✓</span>
              </div>
            </div>
            <button className="start" style={{ width: "100%", marginTop: 16 }} onClick={() => setPermissionsModal(false)}>Done</button>
          </div>
        </div>
      )}

      {/* ================= SHARE MODAL (Link fallback) ================= */}
      {shareModalData && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 2600, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setShareModalData(null)}>
          <div style={{ background: "var(--surface)", color: "var(--text)", borderRadius: 16, padding: 18, width: "100%", maxWidth: 360, textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: "0 0 12px" }}>{shareModalData.title}</h3>
            <button className="start" style={{ width: "100%", marginBottom: 8 }} onClick={() => { navigator.clipboard?.writeText(shareModalData.url); setOkMsg("Link copied!"); setShareModalData(null); }}>
              <Copy size={15} /> Copy Link
            </button>
            <button className="ig-edit-btn" style={{ width: "100%" }} onClick={() => setShareModalData(null)}>Cancel</button>
          </div>
        </div>
      )}

      {/* ================= BOTTOM NAV (Mobile) ================= */}
      {!hideChrome && (
        <nav className="ig-bottom-nav">
          {bottomNavItems.map(({ key, label, Icon }) => {
            const IconComp = Icon;
            return (
              <button key={key} className={page === key ? "active" : ""} onClick={() => go(key)}>
                <div style={{ position: "relative" }}>
                  <IconComp size={22} />
                  {key === "likes" && unreadNotifs > 0 && (
                    <span style={{ position: "absolute", top: -3, right: -6, width: 8, height: 8, borderRadius: "50%", background: "var(--red)" }} />
                  )}
                </div>
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
/* ================= STORY VIEWER ================= */
function StoryViewer({
  viewingStory, user, storyStats, storyLikes, storyReplies,
  storyReplyText, setStoryReplyText, onLike, onReply, onNext, onPrev, onClose, onDelete
}) {
  const touchStartX = useRef(0);
  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (dx < -60) onNext();
    if (dx > 60) onPrev();
  };
  const currentItem = viewingStory.items[viewingStory.index];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)", zIndex: 2000, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {/* Story progress bars */}
      <div style={{ display: "flex", gap: 4, width: "92%", maxWidth: 420, marginBottom: 10 }}>
        {viewingStory.items.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= viewingStory.index ? "#fff" : "rgba(255,255,255,0.3)" }} />
        ))}
      </div>

      {/* Story header */}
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
            <button onClick={() => onDelete(currentItem.id)} style={{ background: "transparent", border: "none", color: "#ed4956" }}>
              <Trash2 size={18} />
            </button>
          )}
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#fff" }}>
            <X size={22} />
          </button>
        </span>
      </div>

      {/* Story media + overlays */}
      <div style={{ width: "92%", maxWidth: 420, flex: 1, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <div style={{ position: "relative", width: "100%", height: "68vh", borderRadius: 12, overflow: "hidden", background: "#111" }}>
          {currentItem.media_type === "video" ? (
            <video src={currentItem.media_url} controls autoPlay playsInline
              style={{ width: "100%", height: "100%", objectFit: "contain", filter: (VIDEO_FILTERS.find(f => f.name === currentItem.filter_name) || VIDEO_FILTERS[0]).css }} />
          ) : (
            <img src={currentItem.media_url} alt="story"
              style={{ width: "100%", height: "100%", objectFit: "contain", filter: (VIDEO_FILTERS.find(f => f.name === currentItem.filter_name) || VIDEO_FILTERS[0]).css }} />
          )}

          {/* Effect overlays */}
          {currentItem.effect_name === "doodle_hearts" && (
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(circle at 30% 30%, rgba(255,60,120,0.25), transparent 45%)" }} />
          )}
          {currentItem.effect_name === "starry" && (
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(circle at 70% 25%, rgba(140,90,255,0.35), transparent 50%)" }} />
          )}

          {/* Saved Text / Sticker / Mention overlays */}
          {Array.isArray(currentItem.overlays_json) && currentItem.overlays_json.filter(o => o.type !== "draw").map((layer) => (
            <div key={layer.id} style={{
              position: "absolute", left: `${layer.x}%`, top: `${layer.y}%`,
              transform: "translate(-50%, -50%)", textAlign: "center"
            }}>
              {layer.type === "text" && (
                <span style={{
                  fontSize: layer.size, fontWeight: layer.font === "bold" ? 800 : 500,
                  color: layer.color,
                  textShadow: layer.outline ? "0 2px 6px rgba(0,0,0,0.85)" : "none",
                  background: layer.bg ? "rgba(0,0,0,0.55)" : "transparent",
                  padding: layer.bg ? "4px 10px" : 0, borderRadius: 6
                }}>
                  {layer.text}
                </span>
              )}
              {layer.type === "sticker" && <span style={{ fontSize: layer.size }}>{layer.text}</span>}
              {layer.type === "mention" && (
                <span style={{ fontSize: layer.size, fontWeight: 700, color: "#fff", background: "rgba(59,130,246,0.85)", padding: "4px 10px", borderRadius: 12 }}>
                  {layer.text}
                </span>
              )}
            </div>
          ))}

          {/* Music badge */}
          {currentItem.music_title && (
            <div style={{ position: "absolute", top: 12, left: 12, background: "rgba(0,0,0,0.6)", color: "#fff", padding: "4px 10px", borderRadius: 12, fontSize: 11 }}>
              ♪ {currentItem.music_title}
            </div>
          )}
        </div>

        {/* Prev / Next Buttons */}
        <button onClick={onPrev} style={{ position: "absolute", left: -6, top: "50%", transform: "translateY(-50%)", background: "rgba(0,0,0,0.45)", border: "none", color: "#fff", borderRadius: "50%", width: 34, height: 34 }}>
          <ArrowLeft size={18} />
        </button>
        <button onClick={onNext} style={{ position: "absolute", right: -6, top: "50%", transform: "translateY(-50%)", background: "rgba(0,0,0,0.45)", border: "none", color: "#fff", borderRadius: "50%", width: 34, height: 34 }}>
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Reply / Like bar */}
      <div style={{ width: "92%", maxWidth: 420, display: "flex", gap: 8, padding: "10px 0", alignItems: "center" }}>
        <input type="text" placeholder="Reply to story..." value={storyReplyText} onChange={(e) => setStoryReplyText(e.target.value)}
          style={{ flex: 1, padding: "10px 14px", borderRadius: 22, border: "1px solid rgba(255,255,255,0.4)", background: "transparent", color: "#fff", fontSize: 14 }} />
        <button onClick={() => onReply(currentItem.id)} style={{ background: "var(--blue)", color: "#fff", border: "none", borderRadius: 22, padding: "10px 16px", fontWeight: 600 }}>Send</button>
        <button onClick={() => onLike(currentItem.id)} style={{ background: "transparent", border: "none" }}>
          <Heart size={26} fill={storyLikes.includes(user.id) ? "#ed4956" : "none"} color={storyLikes.includes(user.id) ? "#ed4956" : "#fff"} />
        </button>
      </div>
    </div>
  );
}

/* ================= REELS FULLSCREEN (Instagram Style) ================= */
function ReelsFullScreen({
  reels, user, me, reelLikes, reelLikedByMe, savedReelIds, following,
  onLike, onSave, onShare, onComment, reelCommentsMap,
  reelCommentText, setReelCommentText, addReelComment, onFollow, onUnfollow,
  onOpenProfile, onDelete, onReport, onBlock, openMenu, setOpenMenu, busy,
  onTrackView, onBack, onOpenUpload
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const videoRefs = useRef({});

  useEffect(() => {
    if (reels.length > 0) onTrackView(reels[activeIndex].id);
    Object.keys(videoRefs.current).forEach((idxStr) => {
      const vid = videoRefs.current[idxStr];
      if (!vid) return;
      if (Number(idxStr) === activeIndex) {
        vid.muted = muted;
        vid.play().catch(() => {});
      } else {
        vid.muted = true;
        vid.pause();
      }
    });
    // eslint-disable-next-line
  }, [activeIndex, reels.length, muted]);

  const handleScroll = (e) => {
    const h = e.currentTarget.clientHeight;
    const idx = Math.round(e.currentTarget.scrollTop / h);
    if (idx !== activeIndex && idx >= 0 && idx < reels.length) {
      setActiveIndex(idx);
    }
  };

  return (
    <div className="reels-scroll" onScroll={handleScroll}>
      {/* Top Header (Reels | Friends | +) */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 20, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", background: "linear-gradient(to bottom, rgba(0,0,0,0.65), transparent)" }}>
        <button onClick={onBack} style={{ background: "transparent", border: "none", color: "#fff" }}><ArrowLeft size={24} /></button>
        <div style={{ display: "flex", alignItems: "center", gap: 16, color: "#fff", fontWeight: 700, fontSize: 18 }}>
          <span>Reels</span>
          <span style={{ opacity: 0.7, fontWeight: 500 }}>Friends</span>
        </div>
        <button onClick={onOpenUpload} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", borderRadius: "50%", width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Plus size={22} />
        </button>
      </div>

      {busy && <div style={{ height: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>Loading reels...</div>}
      {!busy && reels.length === 0 && (
        <div style={{ height: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff", gap: 12 }}>
          <Clapperboard size={48} />
          <div>No reels yet</div>
          <button className="start" onClick={onOpenUpload}>Upload First Reel</button>
        </div>
      )}

      {reels.map((r, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div key={r.id} className="reel-slide">
            {/* Video */}
            <video
              ref={(el) => { videoRefs.current[idx] = el; }}
              src={r.video_url}
              loop
              playsInline
              muted={!isActive || muted}
              autoPlay={isActive}
              onClick={(e) => { if (e.target.paused) e.target.play(); else e.target.pause(); }}
              style={{ width: "100%", height: "100%", objectFit: "contain", filter: (VIDEO_FILTERS.find(f => f.name === r.filter_name) || VIDEO_FILTERS[0]).css }}
            />

            {/* Right Action Stack (Like, Comment, Repost, Share, Save, Mute, More) */}
            <div style={{ position: "absolute", right: 12, bottom: 90, display: "flex", flexDirection: "column", gap: 18, alignItems: "center", color: "#fff", zIndex: 15 }}>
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
                <div style={{ position: "absolute", right: 40, bottom: 40, background: "var(--surface)", color: "var(--text)", borderRadius: 10, padding: 6, zIndex: 60, minWidth: 140 }}>
                  {r.user_id === user.id ? (
                    <button onClick={() => { onDelete(r.id); setOpenMenu(null); }} style={{ ...menuBtnStyle, color: "var(--red)" }}><Trash2 size={15} /> Delete</button>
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

            {/* Bottom Left Info (User, Caption, Views hidden public?) */}
            <div style={{ position: "absolute", bottom: 62, left: 14, right: 76, color: "#fff", textShadow: "0 1px 4px rgba(0,0,0,0.8)", textAlign: "left", zIndex: 15 }}>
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
              {/* Public Reels में views नहीं दिखेंगे (Instagram नियम) */}
            </div>

            {/* Bottom Comment Input */}
            <div style={{ position: "absolute", bottom: 10, left: 14, right: 14, display: "flex", alignItems: "center", background: "rgba(0,0,0,0.55)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 24, padding: "8px 14px", zIndex: 15 }}>
              <input type="text" placeholder="Add a comment..." value={reelCommentText} onChange={(e) => setReelCommentText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addReelComment(r.id); }}
                style={{ flex: 1, background: "transparent", border: "none", color: "#fff", outline: "none", fontSize: 14 }} />
              <button onClick={() => addReelComment(r.id)} style={{ background: "transparent", border: "none", color: "var(--blue)", fontWeight: 700 }}>Post</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default App;