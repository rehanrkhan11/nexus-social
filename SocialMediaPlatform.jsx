import { useState, useEffect, useRef } from "react";

const COLORS = {
  primary: "#1a1a2e",
  accent: "#e94560",
  accentLight: "#ff6b81",
  bg: "#0f0f1a",
  surface: "#16213e",
  surface2: "#1a1a35",
  border: "#2a2a4a",
  text: "#e8e8f0",
  textMuted: "#8888aa",
  success: "#4ade80",
  like: "#ff4466",
};

const INITIAL_USERS = [
  { id: 1, username: "alex_chen", name: "Alex Chen", bio: "Full-stack dev & coffee enthusiast ☕", avatar: "AC", color: "#e94560", followers: [2, 3], following: [2] },
  { id: 2, username: "priya_k", name: "Priya Kapoor", bio: "Designer | Dreamer | Dog mom 🐶", avatar: "PK", color: "#7c3aed", followers: [1], following: [1, 3] },
  { id: 3, username: "mike_v", name: "Mike Vasquez", bio: "Open source contributor. Rustacean 🦀", avatar: "MV", color: "#0ea5e9", followers: [2], following: [1] },
];

const INITIAL_POSTS = [
  { id: 1, userId: 2, content: "Just shipped a new design system! 🎨 Six months of work finally live. Huge thanks to the team.", image: null, likes: [1, 3], comments: [{ id: 1, userId: 1, text: "Congrats Priya! It looks amazing 🔥", createdAt: Date.now() - 3600000 }], createdAt: Date.now() - 7200000 },
  { id: 2, userId: 3, content: "Hot take: async/await is still confusing for beginners even in 2025. We need better mental models. Thread below 👇", image: null, likes: [1, 2], comments: [], createdAt: Date.now() - 14400000 },
  { id: 3, userId: 1, content: "Building a social media app from scratch. The auth flow alone took 3 days 😅 But it's clean now! #webdev #coding", image: null, likes: [2], comments: [{ id: 2, userId: 3, text: "Auth is always the hard part lol", createdAt: Date.now() - 1800000 }], createdAt: Date.now() - 86400000 },
];

function timeAgo(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return "just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

function Avatar({ user, size = 40 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: user?.color || COLORS.accent,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontWeight: 700, fontSize: size * 0.35, color: "#fff",
      flexShrink: 0, letterSpacing: 0.5,
    }}>{user?.avatar}</div>
  );
}

function NavBar({ currentUser, view, setView, notifCount }) {
  const nav = [
    { key: "feed", icon: "🏠", label: "Home" },
    { key: "explore", icon: "🔍", label: "Explore" },
    { key: "notifications", icon: "🔔", label: "Alerts" },
    { key: "profile", icon: "👤", label: "Profile" },
  ];
  return (
    <div style={{
      position: "fixed", left: 0, top: 0, bottom: 0, width: 220,
      background: COLORS.surface, borderRight: `1px solid ${COLORS.border}`,
      display: "flex", flexDirection: "column", padding: "24px 0", zIndex: 100,
    }}>
      <div style={{ padding: "0 24px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ fontSize: 24 }}>✦</div>
        <span style={{ color: COLORS.accent, fontWeight: 800, fontSize: 22, letterSpacing: -0.5 }}>Nexus</span>
      </div>
      {nav.map(n => (
        <button key={n.key} onClick={() => setView(n.key)} style={{
          display: "flex", alignItems: "center", gap: 14, padding: "12px 24px",
          background: view === n.key ? COLORS.surface2 : "transparent",
          border: "none", cursor: "pointer", color: view === n.key ? COLORS.text : COLORS.textMuted,
          fontSize: 15, fontWeight: view === n.key ? 600 : 400,
          borderLeft: view === n.key ? `3px solid ${COLORS.accent}` : "3px solid transparent",
          transition: "all 0.15s", position: "relative",
        }}>
          <span style={{ fontSize: 18 }}>{n.icon}</span>
          {n.label}
          {n.key === "notifications" && notifCount > 0 && (
            <span style={{
              marginLeft: "auto", background: COLORS.accent, color: "#fff",
              fontSize: 11, fontWeight: 700, borderRadius: 99, padding: "1px 7px",
            }}>{notifCount}</span>
          )}
        </button>
      ))}
      <div style={{ marginTop: "auto", padding: "0 16px" }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "12px", borderRadius: 12, background: COLORS.surface2,
        }}>
          <Avatar user={currentUser} size={36} />
          <div style={{ minWidth: 0 }}>
            <div style={{ color: COLORS.text, fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{currentUser?.name}</div>
            <div style={{ color: COLORS.textMuted, fontSize: 11 }}>@{currentUser?.username}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PostCard({ post, users, currentUser, onLike, onComment, onViewProfile }) {
  const author = users.find(u => u.id === post.userId);
  const liked = post.likes.includes(currentUser.id);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  return (
    <div style={{
      background: COLORS.surface, border: `1px solid ${COLORS.border}`,
      borderRadius: 16, padding: "20px", marginBottom: 16,
      transition: "border-color 0.2s",
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
        <div onClick={() => onViewProfile(author.id)} style={{ cursor: "pointer" }}>
          <Avatar user={author} size={44} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span onClick={() => onViewProfile(author.id)} style={{ color: COLORS.text, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>{author.name}</span>
            <span style={{ color: COLORS.textMuted, fontSize: 13 }}>@{author.username}</span>
            <span style={{ color: COLORS.textMuted, fontSize: 12, marginLeft: "auto" }}>{timeAgo(post.createdAt)}</span>
          </div>
          <p style={{ color: COLORS.text, margin: "8px 0 0", lineHeight: 1.6, fontSize: 15 }}>{post.content}</p>
        </div>
      </div>
      <div style={{ display: "flex", gap: 24, paddingTop: 12, borderTop: `1px solid ${COLORS.border}` }}>
        <button onClick={() => onLike(post.id)} style={{
          display: "flex", alignItems: "center", gap: 6, background: "none",
          border: "none", cursor: "pointer", color: liked ? COLORS.like : COLORS.textMuted,
          fontSize: 14, padding: 0, transition: "color 0.15s",
        }}>
          <span style={{ fontSize: 16 }}>{liked ? "❤️" : "🤍"}</span> {post.likes.length}
        </button>
        <button onClick={() => setShowComments(!showComments)} style={{
          display: "flex", alignItems: "center", gap: 6, background: "none",
          border: "none", cursor: "pointer", color: COLORS.textMuted, fontSize: 14, padding: 0,
        }}>
          <span style={{ fontSize: 16 }}>💬</span> {post.comments.length}
        </button>
      </div>
      {showComments && (
        <div style={{ marginTop: 12 }}>
          {post.comments.map(c => {
            const cu = users.find(u => u.id === c.userId);
            return (
              <div key={c.id} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                <Avatar user={cu} size={30} />
                <div style={{ background: COLORS.surface2, borderRadius: 10, padding: "8px 12px", flex: 1 }}>
                  <span style={{ color: COLORS.accent, fontSize: 13, fontWeight: 600 }}>{cu.name} </span>
                  <span style={{ color: COLORS.text, fontSize: 14 }}>{c.text}</span>
                  <div style={{ color: COLORS.textMuted, fontSize: 11, marginTop: 2 }}>{timeAgo(c.createdAt)}</div>
                </div>
              </div>
            );
          })}
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <Avatar user={currentUser} size={30} />
            <input
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && commentText.trim()) {
                  onComment(post.id, commentText.trim());
                  setCommentText("");
                }
              }}
              placeholder="Add a comment… (Enter to post)"
              style={{
                flex: 1, background: COLORS.surface2, border: `1px solid ${COLORS.border}`,
                borderRadius: 20, padding: "8px 14px", color: COLORS.text, fontSize: 14,
                outline: "none",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function CreatePost({ currentUser, onPost }) {
  const [text, setText] = useState("");
  return (
    <div style={{
      background: COLORS.surface, border: `1px solid ${COLORS.border}`,
      borderRadius: 16, padding: 20, marginBottom: 20,
    }}>
      <div style={{ display: "flex", gap: 12 }}>
        <Avatar user={currentUser} size={44} />
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="What's on your mind?"
          rows={3}
          style={{
            flex: 1, background: COLORS.surface2, border: `1px solid ${COLORS.border}`,
            borderRadius: 12, padding: "10px 14px", color: COLORS.text, fontSize: 15,
            resize: "none", outline: "none", fontFamily: "inherit", lineHeight: 1.6,
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
        <button
          onClick={() => { if (text.trim()) { onPost(text.trim()); setText(""); } }}
          disabled={!text.trim()}
          style={{
            background: text.trim() ? COLORS.accent : COLORS.border,
            color: "#fff", border: "none", borderRadius: 10, padding: "9px 22px",
            fontWeight: 700, fontSize: 14, cursor: text.trim() ? "pointer" : "default",
            transition: "background 0.2s",
          }}
        >Post</button>
      </div>
    </div>
  );
}

function FeedView({ posts, users, currentUser, onLike, onComment, onPost, onViewProfile }) {
  const feedPosts = [...posts].sort((a, b) => b.createdAt - a.createdAt);
  return (
    <div>
      <CreatePost currentUser={currentUser} onPost={onPost} />
      {feedPosts.map(p => (
        <PostCard key={p.id} post={p} users={users} currentUser={currentUser}
          onLike={onLike} onComment={onComment} onViewProfile={onViewProfile} />
      ))}
    </div>
  );
}

function ExploreView({ users, currentUser, onFollowToggle, onViewProfile }) {
  const [search, setSearch] = useState("");
  const filtered = users.filter(u => u.id !== currentUser.id &&
    (u.name.toLowerCase().includes(search.toLowerCase()) || u.username.toLowerCase().includes(search.toLowerCase())));
  return (
    <div>
      <h2 style={{ color: COLORS.text, fontWeight: 800, marginBottom: 16, fontSize: 20 }}>Explore People</h2>
      <input
        value={search} onChange={e => setSearch(e.target.value)}
        placeholder="🔍  Search by name or username…"
        style={{
          width: "100%", background: COLORS.surface, border: `1px solid ${COLORS.border}`,
          borderRadius: 12, padding: "11px 16px", color: COLORS.text, fontSize: 15,
          outline: "none", marginBottom: 20, boxSizing: "border-box",
        }}
      />
      {filtered.map(u => {
        const isFollowing = currentUser.following.includes(u.id);
        return (
          <div key={u.id} style={{
            background: COLORS.surface, border: `1px solid ${COLORS.border}`,
            borderRadius: 14, padding: "16px 20px", marginBottom: 12,
            display: "flex", alignItems: "center", gap: 14,
          }}>
            <div onClick={() => onViewProfile(u.id)} style={{ cursor: "pointer" }}>
              <Avatar user={u} size={50} />
            </div>
            <div style={{ flex: 1 }}>
              <div onClick={() => onViewProfile(u.id)} style={{ color: COLORS.text, fontWeight: 700, cursor: "pointer", fontSize: 15 }}>{u.name}</div>
              <div style={{ color: COLORS.textMuted, fontSize: 13 }}>@{u.username}</div>
              <div style={{ color: COLORS.textMuted, fontSize: 13, marginTop: 4 }}>{u.bio}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: COLORS.textMuted, fontSize: 12, marginBottom: 6 }}>
                {u.followers.length} followers
              </div>
              <button onClick={() => onFollowToggle(u.id)} style={{
                background: isFollowing ? "transparent" : COLORS.accent,
                color: isFollowing ? COLORS.textMuted : "#fff",
                border: isFollowing ? `1px solid ${COLORS.border}` : "none",
                borderRadius: 20, padding: "6px 18px", fontWeight: 600, fontSize: 13,
                cursor: "pointer",
              }}>{isFollowing ? "Unfollow" : "Follow"}</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function NotificationsView({ notifications, users }) {
  return (
    <div>
      <h2 style={{ color: COLORS.text, fontWeight: 800, marginBottom: 16, fontSize: 20 }}>Notifications</h2>
      {notifications.length === 0 ? (
        <div style={{ color: COLORS.textMuted, textAlign: "center", padding: 40 }}>No notifications yet</div>
      ) : notifications.map((n, i) => {
        const actor = users.find(u => u.id === n.actorId);
        return (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 12,
            background: COLORS.surface, border: `1px solid ${COLORS.border}`,
            borderRadius: 12, padding: "14px 16px", marginBottom: 10,
          }}>
            <Avatar user={actor} size={38} />
            <div>
              <span style={{ color: COLORS.text, fontWeight: 600 }}>{actor.name} </span>
              <span style={{ color: COLORS.textMuted }}>{n.type === "like" ? "liked your post" : n.type === "comment" ? "commented on your post" : "followed you"}</span>
              <div style={{ color: COLORS.textMuted, fontSize: 12, marginTop: 2 }}>{timeAgo(n.ts)}</div>
            </div>
            <span style={{ marginLeft: "auto", fontSize: 20 }}>{n.type === "like" ? "❤️" : n.type === "comment" ? "💬" : "👤"}</span>
          </div>
        );
      })}
    </div>
  );
}

function ProfileView({ profileUser, posts, users, currentUser, onFollowToggle, isOwn }) {
  const userPosts = posts.filter(p => p.userId === profileUser.id).sort((a, b) => b.createdAt - a.createdAt);
  const isFollowing = currentUser.following.includes(profileUser.id);
  return (
    <div>
      <div style={{
        background: COLORS.surface, border: `1px solid ${COLORS.border}`,
        borderRadius: 16, padding: 24, marginBottom: 20,
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <Avatar user={profileUser} size={72} />
          {!isOwn && (
            <button onClick={() => onFollowToggle(profileUser.id)} style={{
              background: isFollowing ? "transparent" : COLORS.accent,
              color: isFollowing ? COLORS.textMuted : "#fff",
              border: isFollowing ? `1px solid ${COLORS.border}` : "none",
              borderRadius: 20, padding: "8px 24px", fontWeight: 700, fontSize: 14, cursor: "pointer",
            }}>{isFollowing ? "Unfollow" : "Follow"}</button>
          )}
        </div>
        <div style={{ marginTop: 14 }}>
          <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 20 }}>{profileUser.name}</div>
          <div style={{ color: COLORS.textMuted, fontSize: 14 }}>@{profileUser.username}</div>
          <div style={{ color: COLORS.text, fontSize: 14, marginTop: 8, lineHeight: 1.5 }}>{profileUser.bio}</div>
        </div>
        <div style={{ display: "flex", gap: 28, marginTop: 16, paddingTop: 16, borderTop: `1px solid ${COLORS.border}` }}>
          {[["Posts", userPosts.length], ["Followers", profileUser.followers.length], ["Following", profileUser.following.length]].map(([label, val]) => (
            <div key={label}>
              <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 18 }}>{val}</div>
              <div style={{ color: COLORS.textMuted, fontSize: 13 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
      {userPosts.length === 0 ? (
        <div style={{ color: COLORS.textMuted, textAlign: "center", padding: 40 }}>No posts yet</div>
      ) : userPosts.map(p => (
        <div key={p.id} style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`,
          borderRadius: 14, padding: "16px 20px", marginBottom: 12,
        }}>
          <p style={{ color: COLORS.text, margin: "0 0 10px", lineHeight: 1.6, fontSize: 15 }}>{p.content}</p>
          <div style={{ display: "flex", gap: 18, color: COLORS.textMuted, fontSize: 13 }}>
            <span>❤️ {p.likes.length}</span>
            <span>💬 {p.comments.length}</span>
            <span style={{ marginLeft: "auto" }}>{timeAgo(p.createdAt)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", name: "", password: "", bio: "" });
  const [error, setError] = useState("");
  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    if (!form.username || !form.password) { setError("Fill in all required fields"); return; }
    if (mode === "register" && !form.name) { setError("Name is required"); return; }
    onLogin(mode, form);
    setError("");
  };

  const inputStyle = {
    width: "100%", background: COLORS.surface2, border: `1px solid ${COLORS.border}`,
    borderRadius: 10, padding: "12px 14px", color: COLORS.text, fontSize: 15,
    outline: "none", boxSizing: "border-box", marginBottom: 12, fontFamily: "inherit",
  };

  return (
    <div style={{
      minHeight: "100vh", background: COLORS.bg,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <div style={{
        background: COLORS.surface, border: `1px solid ${COLORS.border}`,
        borderRadius: 20, padding: "40px 36px", width: 380, maxWidth: "90vw",
      }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 6 }}>✦</div>
          <div style={{ color: COLORS.accent, fontWeight: 900, fontSize: 28, letterSpacing: -0.5 }}>Nexus</div>
          <div style={{ color: COLORS.textMuted, fontSize: 14, marginTop: 4 }}>Connect. Share. Inspire.</div>
        </div>
        <div style={{ display: "flex", marginBottom: 24, background: COLORS.surface2, borderRadius: 10, padding: 3 }}>
          {["login", "register"].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{
              flex: 1, padding: "9px", border: "none", borderRadius: 8,
              background: mode === m ? COLORS.accent : "transparent",
              color: mode === m ? "#fff" : COLORS.textMuted,
              fontWeight: 600, fontSize: 14, cursor: "pointer", transition: "all 0.15s",
            }}>{m === "login" ? "Sign In" : "Sign Up"}</button>
          ))}
        </div>
        {mode === "register" && <input value={form.name} onChange={e => update("name", e.target.value)} placeholder="Full Name" style={inputStyle} />}
        <input value={form.username} onChange={e => update("username", e.target.value)} placeholder="Username" style={inputStyle} />
        {mode === "register" && <input value={form.bio} onChange={e => update("bio", e.target.value)} placeholder="Bio (optional)" style={inputStyle} />}
        <input type="password" value={form.password} onChange={e => update("password", e.target.value)} placeholder="Password" style={inputStyle} onKeyDown={e => e.key === "Enter" && handleSubmit()} />
        {error && <div style={{ color: "#ff6b6b", fontSize: 13, marginBottom: 10 }}>{error}</div>}
        <button onClick={handleSubmit} style={{
          width: "100%", background: COLORS.accent, color: "#fff",
          border: "none", borderRadius: 10, padding: "13px", fontWeight: 700, fontSize: 16, cursor: "pointer",
        }}>{mode === "login" ? "Sign In" : "Create Account"}</button>
        <div style={{ color: COLORS.textMuted, fontSize: 12, textAlign: "center", marginTop: 16 }}>
          Demo: use username <strong style={{ color: COLORS.text }}>alex_chen</strong> or <strong style={{ color: COLORS.text }}>priya_k</strong> (any password)
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [view, setView] = useState("feed");
  const [profileViewId, setProfileViewId] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const currentUser = users.find(u => u.id === currentUserId);
  const unseenNotifs = notifications.filter(n => !n.seen).length;

  const handleAuth = (mode, form) => {
    if (mode === "login") {
      const found = users.find(u => u.username === form.username);
      if (found) { setCurrentUserId(found.id); setView("feed"); }
      else alert("User not found. Try registering.");
    } else {
      if (users.find(u => u.username === form.username)) { alert("Username taken"); return; }
      const colors = ["#e94560", "#7c3aed", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899"];
      const newUser = {
        id: Date.now(), username: form.username, name: form.name,
        bio: form.bio || "New to Nexus!", avatar: form.name.slice(0, 2).toUpperCase(),
        color: colors[Math.floor(Math.random() * colors.length)],
        followers: [], following: [],
      };
      setUsers(prev => [...prev, newUser]);
      setCurrentUserId(newUser.id);
      setView("feed");
    }
  };

  const handleLike = (postId) => {
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      const liked = p.likes.includes(currentUserId);
      const newLikes = liked ? p.likes.filter(id => id !== currentUserId) : [...p.likes, currentUserId];
      if (!liked && p.userId !== currentUserId) {
        setNotifications(n => [{ type: "like", actorId: currentUserId, postId, ts: Date.now(), seen: false }, ...n]);
      }
      return { ...p, likes: newLikes };
    }));
  };

  const handleComment = (postId, text) => {
    const newComment = { id: Date.now(), userId: currentUserId, text, createdAt: Date.now() };
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      if (p.userId !== currentUserId) {
        setNotifications(n => [{ type: "comment", actorId: currentUserId, postId, ts: Date.now(), seen: false }, ...n]);
      }
      return { ...p, comments: [...p.comments, newComment] };
    }));
  };

  const handlePost = (content) => {
    const newPost = { id: Date.now(), userId: currentUserId, content, image: null, likes: [], comments: [], createdAt: Date.now() };
    setPosts(prev => [newPost, ...prev]);
  };

  const handleFollowToggle = (targetId) => {
    const isFollowing = currentUser.following.includes(targetId);
    setUsers(prev => prev.map(u => {
      if (u.id === currentUserId) {
        return { ...u, following: isFollowing ? u.following.filter(id => id !== targetId) : [...u.following, targetId] };
      }
      if (u.id === targetId) {
        if (!isFollowing) setNotifications(n => [{ type: "follow", actorId: currentUserId, ts: Date.now(), seen: false }, ...n]);
        return { ...u, followers: isFollowing ? u.followers.filter(id => id !== currentUserId) : [...u.followers, currentUserId] };
      }
      return u;
    }));
  };

  const handleViewProfile = (userId) => {
    setProfileViewId(userId);
    setView("viewprofile");
  };

  if (!currentUserId) return <AuthScreen onLogin={handleAuth} />;

  const renderView = () => {
    if (view === "feed") return <FeedView posts={posts} users={users} currentUser={currentUser} onLike={handleLike} onComment={handleComment} onPost={handlePost} onViewProfile={handleViewProfile} />;
    if (view === "explore") return <ExploreView users={users} currentUser={currentUser} onFollowToggle={handleFollowToggle} onViewProfile={handleViewProfile} />;
    if (view === "notifications") return <NotificationsView notifications={notifications} users={users} />;
    if (view === "profile") return <ProfileView profileUser={currentUser} posts={posts} users={users} currentUser={currentUser} onFollowToggle={handleFollowToggle} isOwn={true} />;
    if (view === "viewprofile") {
      const pUser = users.find(u => u.id === profileViewId);
      return <ProfileView profileUser={pUser} posts={posts} users={users} currentUser={currentUser} onFollowToggle={handleFollowToggle} isOwn={pUser.id === currentUserId} />;
    }
  };

  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <NavBar currentUser={currentUser} view={view} setView={(v) => { setView(v); if (v === "notifications") setNotifications(n => n.map(x => ({ ...x, seen: true }))); }} notifCount={unseenNotifs} />
      <div style={{ marginLeft: 220, padding: "32px 40px", maxWidth: 680, margin: "0 auto 0 260px" }}>
        {renderView()}
      </div>
    </div>
  );
}
