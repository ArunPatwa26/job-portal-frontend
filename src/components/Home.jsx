import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import axios from "axios";
import {
  FiSearch, FiBriefcase, FiMapPin, FiUser, FiHeart, FiMessageCircle, FiShare2,
  FiX, FiImage, FiBookmark, FiChevronLeft, FiChevronRight, FiClock, FiDollarSign,
  FiCopy, FiCheck, FiUsers, FiFileText, FiSettings, FiSend, FiArrowRight, FiGrid,
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { formatDistanceToNow } from "date-fns";
import config from "../config/config";

const MOTION_CSS = `
  .hm-up { animation: hm-up .45s cubic-bezier(.2,.8,.2,1) both; }
  @keyframes hm-up { from { opacity: 0; transform: translateY(14px); } }
  .hm-pop { animation: hm-pop .35s ease; }
  @keyframes hm-pop { 50% { transform: scale(1.35); } }
  @media (prefers-reduced-motion: reduce) { .hm-up, .hm-pop { animation: none; } }
`;

const extractArray = (payload, key) => {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload[key])) return payload[key];
  if (payload && Array.isArray(payload.data)) return payload.data;
  return [];
};

const timeAgo = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : formatDistanceToNow(date, { addSuffix: true });
};

const postUrl = (id) => `${window.location.origin}/?post=${id}`;

export default function Home() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const sharedPostId = params.get("post");
  const userId = localStorage.getItem("jobuserId");
  const fileRef = useRef(null);

  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [savedCount, setSavedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [tab, setTab] = useState("feed");
  const [search, setSearch] = useState("");

  const [showComposer, setShowComposer] = useState(false);
  const [text, setText] = useState("");
  const [media, setMedia] = useState([]); // [{ file, url }]
  const [posting, setPosting] = useState(false);
  const [sharePost, setSharePost] = useState(null);

  /* ── Load ─────────────────────────────────────────────── */
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const api = config.API_BASE_URL;
      const [userRes, postRes, jobRes, recRes] = await Promise.allSettled([
        userId ? axios.get(`${api}api/users/${userId}`) : Promise.reject(),
        axios.get(`${api}api/jobpost/`),
        axios.get(`${api}api/job/jobs`, { params: { limit: 50, sort: "newest" } }),
        userId ? axios.get(`${api}api/job/recommended/${userId}`) : Promise.reject(),
      ]);

      if (userRes.status === "fulfilled") setUser(userRes.value.data);
      if (postRes.status === "fulfilled") setPosts(extractArray(postRes.value.data, "posts"));
      if (jobRes.status === "fulfilled") setJobs(extractArray(jobRes.value.data, "jobs"));
      if (recRes.status === "fulfilled") setRecommended(extractArray(recRes.value.data, "jobs"));

      try {
        const saved = JSON.parse(localStorage.getItem("savedJobs") || "{}");
        setSavedCount((saved[userId] || []).length);
      } catch {
        setSavedCount(0);
      }
      setLoading(false);
    };
    load();
  }, [userId]);

  /* Jump to a post opened from a shared link */
  useEffect(() => {
    if (loading || !sharedPostId) return;
    document.getElementById(`post-${sharedPostId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [loading, sharedPostId]);

  /* ── Post actions ─────────────────────────────────────── */
  const updatePost = (id, change) =>
    setPosts((prev) => prev.map((p) => (p._id === id ? change(p) : p)));

  const like = async (id) => {
    try {
      await axios.post(`${config.API_BASE_URL}api/jobpost/${id}/like`, { userId });
      updatePost(id, (p) => {
        const likes = p.likes || [];
        return {
          ...p,
          likes: likes.includes(userId) ? likes.filter((x) => x !== userId) : [...likes, userId],
        };
      });
    } catch {
      toast.error("Could not like the post");
    }
  };

  const comment = async (id, value) => {
    try {
      const res = await axios.post(`${config.API_BASE_URL}api/jobpost/${id}/comments`, { userId, text: value });
      const added = res.data.comment;
      const withUser = added.user?.fullName ? added : { ...added, user };
      updatePost(id, (p) => ({ ...p, comments: [...(p.comments || []), withUser] }));
      return true;
    } catch {
      toast.error("Could not add your comment");
      return false;
    }
  };

  const addFiles = (e) => {
    const files = Array.from(e.target.files);
    e.target.value = "";
    if (files.some((f) => f.size > 50 * 1024 * 1024)) {
      toast.error("Files must be under 50MB");
      return;
    }
    setMedia((prev) => [...prev, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    setShowComposer(true);
  };

  const removeFile = (index) => {
    URL.revokeObjectURL(media[index].url);
    setMedia((prev) => prev.filter((_, i) => i !== index));
  };

  const submitPost = async (e) => {
    e.preventDefault();
    if (!text.trim() && !media.length) return;
    setPosting(true);
    try {
      const form = new FormData();
      form.append("description", text);
      form.append("userId", userId);
      media.forEach((m) => form.append("media", m.file));
      const res = await axios.post(`${config.API_BASE_URL}api/jobpost/`, form);
      const created = res.data.user?.fullName ? res.data : { ...res.data, user };
      setPosts((prev) => [created, ...prev]);
      media.forEach((m) => URL.revokeObjectURL(m.url));
      setMedia([]);
      setText("");
      setShowComposer(false);
      setTab("feed");
      toast.success("Post created");
    } catch {
      toast.error("Failed to create post");
    } finally {
      setPosting(false);
    }
  };

  /* ── Derived ──────────────────────────────────────────── */
  const query = search.trim().toLowerCase();
  const matches = (...values) => !query || values.some((v) => v?.toLowerCase().includes(query));
  const shownPosts = posts.filter((p) => matches(p.description, p.user?.fullName));
  const shownJobs = jobs.filter((j) => matches(j.title, j.company, j.location));
  const sideJobs = (recommended.length ? recommended : jobs).slice(0, 5);

  const links = [
    { icon: FiUsers, label: "Network", to: "/network" },
    { icon: FiBookmark, label: "Saved jobs", to: "/saved-jobs", count: savedCount },
    { icon: FiFileText, label: "Applications", to: "/my-applications" },
    { icon: FiBriefcase, label: "Companies", to: "/companies" },
    { icon: FiMessageCircle, label: "Messages", to: "/chat" },
    { icon: FiSettings, label: "Settings", to: "/settings" },
  ];

  if (loading)
    return (
      <div className="min-h-screen bg-slate-50 p-4">
        <div className="mx-auto max-w-2xl animate-pulse space-y-4">
          <div className="h-32 rounded-2xl bg-slate-200" />
          <div className="h-64 rounded-2xl bg-slate-200" />
          <div className="h-64 rounded-2xl bg-slate-200" />
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <style>{MOTION_CSS}</style>
      <ToastContainer position="top-right" autoClose={3000} />
      <input ref={fileRef} type="file" multiple accept="image/*,video/*" onChange={addFiles} className="hidden" />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-5 px-3 py-5 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_300px]">
        {/* ── Left column (desktop) ── */}
        <aside className="hidden space-y-4 lg:sticky lg:top-20 lg:block">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="h-16 bg-blue-600" />
            <div className="-mt-8 px-4 pb-4 text-center">
              <Link to="/profile" className="inline-block">
                <Avatar src={user?.profilePicture} size="h-16 w-16 ring-4 ring-white" />
              </Link>
              <p className="mt-2 truncate font-semibold text-slate-900">{user?.fullName || "Your account"}</p>
              <p className="truncate text-xs text-slate-500">{user?.headline || "Add a headline to your profile"}</p>
              <div className="mt-4 grid grid-cols-3 border-t border-slate-100 pt-3">
                <Count label="Connections" value={user?.connections?.length} />
                <Count label="Followers" value={user?.followers?.length} />
                <Count label="Views" value={user?.profileViews} />
              </div>
            </div>
          </div>

          <nav className="rounded-2xl border border-slate-200 bg-white p-2">
            {links.map(({ icon: Icon, label, to, count }) => (
              <Link key={to} to={to} className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-700">
                <Icon className="transition group-hover:scale-110" />
                <span className="flex-1">{label}</span>
                {count > 0 && <span className="rounded-full bg-slate-100 px-2 text-xs">{count}</span>}
              </Link>
            ))}
          </nav>
        </aside>

        {/* ── Centre ── */}
        <main className="min-w-0 space-y-4">
          <section className="hm-up rounded-2xl border border-slate-200 bg-white p-5">
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Welcome back{user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""} 👋
            </h1>
            <p className="mt-1 text-sm text-slate-500">Find your next role and stay close to your network.</p>
            <div className="relative mt-4">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tab === "feed" ? "Search posts or people" : "Search title, company or location"}
                aria-label="Search"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </section>

          {/* Shortcuts for phones and tablets */}
          <nav className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {[{ icon: FiUser, label: "Profile", to: "/profile" }, ...links].map(({ icon: Icon, label, to }) => (
              <Link key={to} to={to} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600">
                <Icon /> {label}
              </Link>
            ))}
          </nav>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <Avatar src={user?.profilePicture} />
              <button onClick={() => setShowComposer(true)} className="min-w-0 flex-1 truncate rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-sm text-slate-500 hover:bg-slate-100">
                Share an update…
              </button>
              <button onClick={() => fileRef.current.click()} aria-label="Add photo or video" className="rounded-xl p-2.5 text-blue-600 hover:bg-blue-50">
                <FiImage className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-white p-1">
            {[["feed", "Feed", FiGrid], ["jobs", "Jobs", FiBriefcase]].map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                aria-pressed={tab === id}
                className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${tab === id ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
              >
                <Icon /> {label}
              </button>
            ))}
          </div>

          {tab === "feed" ? (
            shownPosts.length ? (
              shownPosts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  userId={userId}
                  me={user}
                  highlighted={post._id === sharedPostId}
                  onLike={() => like(post._id)}
                  onComment={(value) => comment(post._id, value)}
                  onShare={() => setSharePost(post)}
                />
              ))
            ) : (
              <Empty text={query ? "No posts match your search." : "No posts yet. Be the first to share."} />
            )
          ) : shownJobs.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {shownJobs.map((job) => (
                <Link key={job._id} to={`/jobdetails/${job._id}`} className="hm-up group flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-blue-400 hover:shadow-md">
                  <div className="flex items-center gap-3">
                    <Logo job={job} />
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-900 group-hover:text-blue-700">{job.title}</h3>
                      <p className="truncate text-sm text-slate-500">{job.company}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                    {job.location && <Tag icon={FiMapPin}>{job.location}</Tag>}
                    {job.jobType && <Tag icon={FiBriefcase}>{job.jobType}</Tag>}
                    {job.salaryRange && <Tag icon={FiDollarSign}>{job.salaryRange}</Tag>}
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1"><FiClock /> {timeAgo(job.createdAt)}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-blue-600">
                      View <FiArrowRight className="transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <Empty text={query ? "No jobs match your search." : "No jobs available right now."} />
          )}
        </main>

        {/* ── Right column (large screens) ── */}
        <aside className="hidden xl:sticky xl:top-20 xl:block">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-900">
              {recommended.length ? "Recommended for you" : "Latest jobs"}
            </h2>
            {sideJobs.length === 0 && <p className="py-3 text-sm text-slate-500">No jobs yet.</p>}
            {sideJobs.map((job) => (
              <Link key={job._id} to={`/jobdetails/${job._id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50">
                <Logo job={job} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-slate-800">{job.title}</span>
                  <span className="block truncate text-xs text-slate-500">{job.company} · {job.location}</span>
                </span>
              </Link>
            ))}
            <button onClick={() => navigate("/jobs")} className="mt-2 w-full rounded-xl border border-slate-200 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50">
              See all jobs
            </button>
          </div>
        </aside>
      </div>

      {showComposer && (
        <Modal title="Create a post" onClose={() => setShowComposer(false)}>
          <form onSubmit={submitPost}>
            <textarea
              autoFocus
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What do you want to share?"
              className="w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
            {media.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {media.map((m, i) => (
                  <div key={m.url} className="relative">
                    {m.file.type.startsWith("image") ? (
                      <img src={m.url} alt="" className="h-24 w-full rounded-lg object-cover" />
                    ) : (
                      <video src={m.url} muted className="h-24 w-full rounded-lg bg-black object-cover" />
                    )}
                    <button type="button" onClick={() => removeFile(i)} aria-label="Remove file" className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white">
                      <FiX />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 flex items-center justify-between">
              <button type="button" onClick={() => fileRef.current.click()} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
                <FiImage /> Photo or video
              </button>
              <button type="submit" disabled={posting || (!text.trim() && !media.length)} className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400">
                {posting ? "Posting…" : "Post"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {sharePost && <ShareModal post={sharePost} onClose={() => setSharePost(null)} />}
    </div>
  );
}

/* ── Components ─────────────────────────────────────────── */

function PostCard({ post, userId, me, highlighted, onLike, onComment, onShare }) {
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [index, setIndex] = useState(0);

  const likes = post.likes || [];
  const comments = post.comments || [];
  const files = post.media || [];
  const current = files[index];
  const liked = likes.includes(userId);
  const step = (n) => setIndex((i) => (i + n + files.length) % files.length);

  const send = async (e) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    if (await onComment(draft.trim())) setDraft("");
    setSending(false);
  };

  return (
    <article id={`post-${post._id}`} className={`hm-up overflow-hidden rounded-2xl border bg-white ${highlighted ? "border-blue-500 ring-4 ring-blue-500/10" : "border-slate-200"}`}>
      <Link to={`/user/${post.user?._id}`} className="group flex items-center gap-3 p-4">
        <Avatar src={post.user?.profilePicture} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-slate-900 group-hover:text-blue-700">{post.user?.fullName || "Anonymous"}</span>
          <span className="block text-xs text-slate-500">{timeAgo(post.createdAt)}</span>
        </span>
      </Link>

      {post.description && (
        <div className="px-4 pb-3">
          <p className={`whitespace-pre-line break-words text-[15px] leading-relaxed ${expanded ? "" : "line-clamp-3"}`}>{post.description}</p>
          {post.description.length > 180 && (
            <button onClick={() => setExpanded(!expanded)} className="mt-1 text-sm font-medium text-blue-600">
              {expanded ? "Show less" : "Read more"}
            </button>
          )}
        </div>
      )}

      {current && (
        <div className="relative bg-slate-100">
          {current.mediaType === "image" ? (
            <img src={current.url} alt="" loading="lazy" className="max-h-[480px] w-full object-contain" />
          ) : (
            <video key={current.url} src={current.url} controls muted playsInline className="max-h-[480px] w-full bg-black" />
          )}
          {files.length > 1 && (
            <>
              <button onClick={() => step(-1)} aria-label="Previous" className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow"><FiChevronLeft /></button>
              <button onClick={() => step(1)} aria-label="Next" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow"><FiChevronRight /></button>
              <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">{index + 1}/{files.length}</span>
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-3 gap-1 border-t border-slate-100 p-1">
        <Action onClick={onLike} active={liked}>
          <FiHeart key={String(liked)} className={liked ? "hm-pop fill-current" : ""} /> {likes.length || "Like"}
        </Action>
        <Action onClick={() => setOpen(!open)}>
          <FiMessageCircle /> {comments.length || "Comment"}
        </Action>
        <Action onClick={onShare}>
          <FiShare2 /> Share
        </Action>
      </div>

      {open && (
        <div className="space-y-3 border-t border-slate-100 p-4">
          {comments.map((c, i) => (
            <div key={c._id || i} className="flex gap-2">
              <Avatar src={c.user?.profilePicture} size="h-8 w-8" />
              <div className="min-w-0 flex-1 rounded-2xl bg-slate-50 px-3 py-2">
                <p className="text-xs font-semibold text-slate-900">
                  {c.user?.fullName || "Anonymous"}
                  <span className="ml-2 font-normal text-slate-400">{timeAgo(c.createdAt)}</span>
                </p>
                <p className="break-words text-sm">{c.text}</p>
              </div>
            </div>
          ))}
          <form onSubmit={send} className="flex items-center gap-2">
            <Avatar src={me?.profilePicture} size="h-8 w-8" />
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a comment…" aria-label="Add a comment" className="h-10 min-w-0 flex-1 rounded-full border border-slate-200 px-4 text-sm outline-none focus:border-blue-500" />
            <button type="submit" disabled={!draft.trim() || sending} aria-label="Send comment" className="rounded-full bg-blue-600 p-2.5 text-white disabled:bg-slate-200">
              <FiSend />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

function ShareModal({ post, onClose }) {
  const [copied, setCopied] = useState(false);
  const url = postUrl(post._id);
  const link = encodeURIComponent(url);
  const message = encodeURIComponent(`${post.user?.fullName || "Someone"} shared a post on JobConnect`);
  const targets = [
    ["WhatsApp", `https://wa.me/?text=${message}%20${link}`],
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${link}`],
    ["X", `https://twitter.com/intent/tweet?text=${message}&url=${link}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${link}`],
    ["Email", `mailto:?subject=${message}&body=${link}`],
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      toast.error("Copy failed. Select the link and copy it.");
    }
  };

  return (
    <Modal title="Share post" onClose={onClose}>
      <div className="flex gap-2">
        <input readOnly value={url} onFocus={(e) => e.target.select()} aria-label="Post link" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs" />
        <button onClick={copy} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">
          {copied ? <FiCheck /> : <FiCopy />} {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {targets.map(([name, href]) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-center text-sm font-medium hover:bg-slate-50">
            {name}
          </a>
        ))}
      </div>
    </Modal>
  );
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="hm-up max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><FiX /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Avatar({ src, size = "h-11 w-11" }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-blue-600 ${size}`}>
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <FiUser />}
    </span>
  );
}

function Logo({ job }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 font-bold text-slate-700">
      {job.companylogo ? <img src={job.companylogo} alt="" className="h-full w-full object-cover" /> : job.company?.charAt(0) || "C"}
    </span>
  );
}

function Count({ label, value }) {
  return (
    <div>
      <p className="font-semibold text-slate-900">{(value || 0).toLocaleString()}</p>
      <p className="text-[11px] text-slate-500">{label}</p>
    </div>
  );
}

function Tag({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1">
      <Icon /> {children}
    </span>
  );
}

function Action({ children, onClick, active }) {
  return (
    <button onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition hover:bg-slate-50 ${active ? "text-rose-600" : "text-slate-600"}`}>
      {children}
    </button>
  );
}

function Empty({ text }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">{text}</div>;
}