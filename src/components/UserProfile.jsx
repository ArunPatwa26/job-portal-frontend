import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  FiUpload, FiSave, FiUser, FiFileText, FiBriefcase, FiMail, FiEdit2, FiExternalLink,
  FiPhone, FiMapPin, FiShield, FiCamera, FiCheckCircle, FiCircle, FiAward, FiEye,
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../config/config";
import { updatePrivacy } from "../services/userApi";

const MOTION_CSS = `
  .up-up { animation: up-up .45s cubic-bezier(.2,.8,.2,1) both; }
  @keyframes up-up { from { opacity: 0; transform: translateY(14px); } }
  @media (prefers-reduced-motion: reduce) { .up-up { animation: none; } }
`;

const EXPERIENCE = [
  ["Entry Level", "Entry Level (0-2 years)"],
  ["Mid Level", "Mid Level (3-5 years)"],
  ["Senior Level", "Senior Level (5+ years)"],
  ["Executive", "Executive"],
];
const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Freelance", "Internship"].map((v) => [v, v]);
const MAX_SIZE = 5 * 1024 * 1024;

const toForm = (data) => {
  const p = data?.profile || {};
  return {
    headline: data?.headline || "",
    bio: p.bio || "",
    experience: p.experience || "",
    jobType: p.jobType || "",
    location: p.location || "",
    phoneno: p.phoneno || "",
    skills: (p.skills || []).join(", "),
  };
};

const toSkills = (text) => text.split(",").map((s) => s.trim()).filter(Boolean);

const resumeUrl = (link) => {
  if (/^https?:\/\//i.test(link)) return link;
  const filename = link.replace(/\\/g, "/").split("/").pop();
  return `${config.API_BASE_URL.replace(/\/+$/, "")}/resumes/${filename}`;
};

const input =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

export default function UserProfile() {
  const userId = localStorage.getItem("jobuserId");

  const [user, setUser] = useState(null);
  const [form, setForm] = useState(toForm());
  const [privacy, setPrivacy] = useState({});
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [resume, setResume] = useState(null);
  const [progress, setProgress] = useState(0);

  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const load = useCallback(async () => {
    try {
      const res = await axios.get(`${config.API_BASE_URL}api/users/${userId}`);
      setUser(res.data);
      setForm(toForm(res.data));
      setPrivacy(res.data.privacy || {});
    } catch {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  /* Throws if the upload fails, so callers can report it */
  const upload = async (path, field, file) => {
    const data = new FormData();
    data.append(field, file);
    await axios.post(`${config.API_BASE_URL}api/users/upload/${path}/${userId}`, data, {
      onUploadProgress: (e) => e.total && setProgress(Math.round((e.loaded / e.total) * 100)),
    });
  };

  const pick = (e, setFile) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_SIZE) return toast.error("File must be under 5 MB");
    setFile(file);
  };

  const saveFile = async (path, field, file, clear, label) => {
    setSaving(true);
    try {
      await upload(path, field, file);
      clear(null);
      toast.success(`${label} uploaded`);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.error || `Failed to upload ${label.toLowerCase()}`);
    } finally {
      setSaving(false);
      setProgress(0);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put(`${config.API_BASE_URL}api/users/fill-profile/${userId}`, {
        ...form,
        skills: toSkills(form.skills),
      });
      toast.success("Profile updated");
      setEditing(false);
      await load();
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setForm(toForm(user));
    setEditing(false);
  };

  const savePrivacy = async (patch) => {
    const previous = privacy;
    setPrivacy({ ...privacy, ...patch });
    try {
      await updatePrivacy(userId, patch);
      toast.success("Privacy updated");
    } catch {
      setPrivacy(previous);
      toast.error("Could not update privacy");
    }
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  if (loading)
    return (
      <div className="min-h-screen bg-slate-50 p-4">
        <div className="mx-auto max-w-6xl animate-pulse space-y-4">
          <div className="h-48 rounded-2xl bg-slate-200" />
          <div className="h-80 rounded-2xl bg-slate-200" />
        </div>
      </div>
    );

  if (!user)
    return <p className="py-16 text-center text-slate-600">Failed to load profile data.</p>;

  const profile = user.profile || {};
  const skills = profile.skills || [];
  const checklist = [
    ["Profile photo", user.profilePicture],
    ["Headline", user.headline],
    ["Bio", profile.bio],
    ["Skills", skills.length],
    ["Experience level", profile.experience],
    ["Location", profile.location],
    ["Resume", profile.resumeLink],
  ];
  const completion = Math.round((checklist.filter(([, done]) => done).length / checklist.length) * 100);
  const photoSrc = preview || user.profilePicture;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <style>{MOTION_CSS}</style>
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="mx-auto max-w-6xl space-y-4 px-3 py-5 sm:px-6">
        {/* ── Header ── */}
        <header className="up-up overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="h-24 bg-blue-600 sm:h-32" />
          <div className="px-4 pb-5 sm:px-6">
            <div className="relative -mt-12 h-24 w-24 sm:-mt-16 sm:h-32 sm:w-32">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 border-white bg-blue-50 text-blue-600">
                {photoSrc ? <img src={photoSrc} alt="Profile" className="h-full w-full object-cover" /> : <FiUser className="h-10 w-10" />}
              </div>
              <label className="absolute bottom-0 right-0 cursor-pointer rounded-full border-2 border-white bg-blue-600 p-2 text-white hover:bg-blue-700 focus-within:ring-4 focus-within:ring-blue-300">
                <FiCamera />
                <input type="file" accept="image/*" className="sr-only" aria-label="Change photo" onChange={(e) => pick(e, setPhoto)} />
              </label>
            </div>

            {photo && (
              <div className="mt-3 flex gap-2">
                <button disabled={saving} onClick={() => saveFile("profile-picture", "profilePicture", photo, setPhoto, "Photo")} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
                  {saving ? `Uploading ${progress}%` : "Save photo"}
                </button>
                <button disabled={saving} onClick={() => setPhoto(null)} className="rounded-xl px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">
                  Cancel
                </button>
              </div>
            )}

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h1 className="break-words text-2xl font-bold text-slate-900">{user.fullName}</h1>
                <p className="text-slate-600">{user.headline || "Add a headline so recruiters know what you do"}</p>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
                  <Meta icon={FiMail}>{user.email}</Meta>
                  {profile.location && <Meta icon={FiMapPin}>{profile.location}</Meta>}
                  <Meta icon={FiEye}>{user.profileViews || 0} profile views</Meta>
                </div>
              </div>
              {!editing && (
                <button onClick={() => setEditing(true)} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                  <FiEdit2 /> Edit profile
                </button>
              )}
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* ── Details ── */}
          <main className="min-w-0 space-y-4">
            {editing ? (
              <form onSubmit={saveProfile} className="up-up rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                <h2 className="mb-4 font-semibold text-slate-900">Edit your details</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Headline" wide>
                    <input name="headline" value={form.headline} onChange={change} placeholder="e.g. Full Stack Developer · React and Node" className={input} />
                  </Field>
                  <Field label="Bio" wide>
                    <textarea name="bio" rows={5} value={form.bio} onChange={change} className={input} />
                  </Field>
                  <Field label="Experience">
                    <Select name="experience" value={form.experience} onChange={change} options={EXPERIENCE} />
                  </Field>
                  <Field label="Job type">
                    <Select name="jobType" value={form.jobType} onChange={change} options={JOB_TYPES} />
                  </Field>
                  <Field label="Location">
                    <input name="location" value={form.location} onChange={change} className={input} />
                  </Field>
                  <Field label="Phone number">
                    <input name="phoneno" type="tel" value={form.phoneno} onChange={change} className={input} />
                  </Field>
                  <Field label="Skills (separate with commas)" wide>
                    <input name="skills" value={form.skills} onChange={change} placeholder="JavaScript, React, Node" className={input} />
                  </Field>
                </div>
                <div className="mt-5 flex justify-end gap-2">
                  <button type="button" onClick={cancelEdit} className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
                    <FiSave /> {saving ? "Saving…" : "Save changes"}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <Card title="About">
                  <p className="whitespace-pre-line break-words text-sm leading-relaxed">{profile.bio || "No bio yet."}</p>
                </Card>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Fact icon={FiBriefcase} label="Experience" value={profile.experience} />
                  <Fact icon={FiAward} label="Job type" value={profile.jobType} />
                  <Fact icon={FiPhone} label="Phone" value={profile.phoneno} />
                </div>
                <Card title="Skills">
                  {skills.length ? (
                    <div className="flex flex-wrap gap-2">
                      {skills.map((s, i) => (
                        <span key={i} className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700">{s}</span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No skills listed yet.</p>
                  )}
                </Card>
              </>
            )}
          </main>

          {/* ── Side column ── */}
          <aside className="space-y-4">
            <Card title="Profile strength">
              <div className="flex items-center gap-3">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-blue-600 transition-all duration-700" style={{ width: `${completion}%` }} />
                </div>
                <b className="text-sm text-slate-900">{completion}%</b>
              </div>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-xs lg:grid-cols-1">
                {checklist.map(([label, done]) => (
                  <li key={label} className={`flex items-center gap-2 ${done ? "text-slate-400" : "text-slate-700"}`}>
                    {done ? <FiCheckCircle className="text-emerald-600" /> : <FiCircle />} {label}
                  </li>
                ))}
              </ul>
            </Card>

            <Card title="Resume" icon={FiFileText}>
              {profile.resumeLink ? (
                <a href={resumeUrl(profile.resumeLink)} target="_blank" rel="noopener noreferrer" className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-600">
                  View current resume <FiExternalLink />
                </a>
              ) : (
                <p className="mb-3 text-sm text-slate-500">No resume uploaded yet.</p>
              )}
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-3 text-sm text-slate-600 hover:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/20">
                <FiUpload className="shrink-0" />
                <span className="min-w-0 truncate">{resume ? resume.name : "Choose PDF or Word file"}</span>
                <input type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={(e) => pick(e, setResume)} />
              </label>
              {resume && (
                <div className="mt-2 flex gap-2">
                  <button disabled={saving} onClick={() => saveFile("resume", "resume", resume, setResume, "Resume")} className="flex-1 rounded-xl bg-blue-600 py-2 text-sm font-semibold text-white disabled:opacity-60">
                    {saving ? `Uploading ${progress}%` : "Upload"}
                  </button>
                  <button disabled={saving} onClick={() => setResume(null)} className="rounded-xl px-3 text-sm text-slate-600 hover:bg-slate-100">
                    Cancel
                  </button>
                </div>
              )}
            </Card>

            <Card title="Privacy" icon={FiShield}>
              <Field label="Who can see your profile?">
                <select value={privacy.profileVisibility || "public"} onChange={(e) => savePrivacy({ profileVisibility: e.target.value })} className={input}>
                  <option value="public">Anyone</option>
                  <option value="connections">Connections only</option>
                  <option value="private">Only me</option>
                </select>
              </Field>
              <div className="mt-3 space-y-3">
                {[["showEmail", "Show my email"], ["showPhone", "Show my phone"], ["showResume", "Show my resume"]].map(([key, label]) => (
                  <label key={key} className="flex cursor-pointer items-center justify-between text-sm">
                    {label}
                    <input type="checkbox" checked={Boolean(privacy[key])} onChange={(e) => savePrivacy({ [key]: e.target.checked })} className="h-4 w-4 accent-blue-600" />
                  </label>
                ))}
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Card({ title, icon: Icon, children }) {
  return (
    <section className="up-up rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
        {Icon && <Icon className="text-blue-600" />} {title}
      </h2>
      {children}
    </section>
  );
}

function Fact({ icon: Icon, label, value }) {
  return (
    <div className="up-up rounded-2xl border border-slate-200 bg-white p-4">
      <Icon className="mb-2 text-blue-600" />
      <p className="text-xs text-slate-500">{label}</p>
      <p className="break-words text-sm font-semibold text-slate-900">{value || "Not added"}</p>
    </div>
  );
}

function Field({ label, wide, children }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function Select({ options, value, ...props }) {
  const known = !value || options.some(([v]) => v === value);
  return (
    <select value={value} {...props} className={input}>
      <option value="">Select</option>
      {!known && <option value={value}>{value}</option>}
      {options.map(([v, label]) => (
        <option key={v} value={v}>{label}</option>
      ))}
    </select>
  );
}

function Meta({ icon: Icon, children }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 break-all">
      <Icon className="shrink-0" /> {children}
    </span>
  );
}