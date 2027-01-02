import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiArrowLeft,
  FiBriefcase,
  FiMapPin,
  FiDollarSign,
  FiCalendar,
  FiClock,
  FiUsers,
  FiAward,
  FiList,
  FiFileText,
  FiGlobe,
  FiMail,
  FiPhone,
  FiMonitor,
  FiTag,
  FiTrendingUp,
  FiUpload,
  FiX,
  FiStar,
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../../config/config";

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Freelance", "Internship"];
const CATEGORIES = [
  "Technology",
  "Design",
  "Marketing",
  "Finance",
  "Healthcare",
  "Engineering",
  "Other",
];
const EXPERIENCE_LEVELS = ["Entry Level", "Mid Level", "Senior", "Executive"];
const CURRENCIES = ["INR", "USD", "EUR", "GBP"];
const STATUSES = ["open", "paused", "draft", "closed"];

export default function EditJob() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [job, setJob] = useState(null);
  const [previewLogo, setPreviewLogo] = useState("");
  const [logoFile, setLogoFile] = useState(null);

  /* ── Load job ────────────────────────────────────────── */
  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `${config.API_BASE_URL}api/job/jobs/${jobId}`
        );
        const j = res.data;

        setJob({
          title: j.title || "",
          company: j.company || "",
          companyDescription: j.companyDescription || "",
          location: j.location || "",
          remote: j.remote || false,
          jobType: j.jobType || "Full-time",
          category: j.category || "Technology",
          experienceLevel: j.experienceLevel || "Entry Level",
          experience: j.experience || "",
          salaryRange: j.salaryRange || "",
          salaryMin: j.salaryMin || "",
          salaryMax: j.salaryMax || "",
          currency: j.currency || "INR",
          vacancy: j.vacancy || 1,
          startDate: j.startDate ? j.startDate.split("T")[0] : "",
          deadline: j.deadline ? j.deadline.split("T")[0] : "",
          description: j.description || "",
          requirements: j.requirements || "",
          responsibilities: j.responsibilities || "",
          skillsRequired: (j.skillsRequired || []).join(", "),
          benefits: (j.benefits || []).join(", "),
          contactEmail: j.contactEmail || "",
          contactPhone: j.contactPhone || "",
          website: j.website || "",
          status: j.status || "open",
          featured: j.featured || false,
        });
        setPreviewLogo(j.companylogo || "");
      } catch (err) {
        console.error("fetchJob:", err);
        toast.error("Failed to load job");
        navigate("/my-jobs");
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [jobId, navigate]);

  const setField = (name, value) =>
    setJob((prev) => ({ ...prev, [name]: value }));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setField(name, type === "checkbox" ? checked : value);
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Logo must be an image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Logo must be smaller than 5MB");
      return;
    }
    setLogoFile(file);
    setPreviewLogo(URL.createObjectURL(file));
  };

  /* ── Submit ──────────────────────────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!job.title.trim() || !job.company.trim()) {
      toast.error("Title and company are required");
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      if (logoFile) fd.append("companylogo", logoFile);

      const toSend = {
        title: job.title.trim(),
        company: job.company.trim(),
        companyDescription: job.companyDescription.trim(),
        location: job.location.trim(),
        remote: String(job.remote),
        jobType: job.jobType,
        category: job.category,
        experienceLevel: job.experienceLevel,
        experience: job.experience.trim(),
        salaryRange: job.salaryRange.trim(),
        salaryMin: job.salaryMin || 0,
        salaryMax: job.salaryMax || 0,
        currency: job.currency,
        vacancy: job.vacancy || 1,
        startDate: job.startDate || undefined,
        deadline: job.deadline || undefined,
        description: job.description.trim(),
        requirements: job.requirements.trim(),
        responsibilities: job.responsibilities.trim(),
        skillsRequired: job.skillsRequired.trim(),
        benefits: job.benefits.trim(),
        contactEmail: job.contactEmail.trim(),
        contactPhone: job.contactPhone.trim(),
        website: job.website.trim(),
        status: job.status,
        featured: String(job.featured),
      };

      Object.entries(toSend).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") fd.append(k, v);
      });

      await axios.put(
        `${config.API_BASE_URL}api/job/jobs/${jobId}`,
        fd,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      toast.success("Job updated successfully");
      navigate(`/recruiter/jobs/${jobId}`);
    } catch (err) {
      console.error("updateJob:", err);
      toast.error(
        err.response?.data?.message || "Failed to update job"
      );
    } finally {
      setSaving(false);
    }
  };

  /* ── Loading / error ─────────────────────────────────── */
  if (loading || !job) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-[3px] border-slate-200 border-t-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
            >
              <FiArrowLeft className="h-4 w-4" /> Back
            </button>
            <h1 className="mt-2 text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
              Edit job posting
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* ── Basic info ──────────────────────────────── */}
          <Section icon={<FiBriefcase />} title="Basic information">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Job title" required>
                <input
                  name="title"
                  value={job.title}
                  onChange={handleChange}
                  className="input-base"
                  required
                />
              </Field>
              <Field label="Company" required>
                <input
                  name="company"
                  value={job.company}
                  onChange={handleChange}
                  className="input-base"
                  required
                />
              </Field>
              <Field label="Location" required>
                <div className="relative">
                  <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    name="location"
                    value={job.location}
                    onChange={handleChange}
                    className="input-base pl-9"
                    required
                  />
                </div>
              </Field>
              <Field label="Vacancy">
                <div className="relative">
                  <FiUsers className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="number"
                    name="vacancy"
                    min="1"
                    value={job.vacancy}
                    onChange={handleChange}
                    className="input-base pl-9"
                  />
                </div>
              </Field>
            </div>

            <label className="flex items-center gap-3 cursor-pointer select-none mt-2">
              <input
                type="checkbox"
                name="remote"
                checked={job.remote}
                onChange={handleChange}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              <span className="text-sm text-slate-700 flex items-center gap-1.5">
                <FiMonitor className="h-4 w-4 text-slate-500" /> Remote
                friendly
              </span>
            </label>
          </Section>

          {/* ── Classification ──────────────────────────── */}
          <Section icon={<FiTag />} title="Classification">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Job type">
                <select
                  name="jobType"
                  value={job.jobType}
                  onChange={handleChange}
                  className="input-base"
                >
                  {JOB_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Category">
                <select
                  name="category"
                  value={job.category}
                  onChange={handleChange}
                  className="input-base"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Experience level">
                <select
                  name="experienceLevel"
                  value={job.experienceLevel}
                  onChange={handleChange}
                  className="input-base"
                >
                  {EXPERIENCE_LEVELS.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </Field>
            </div>
          </Section>

          {/* ── Compensation ────────────────────────────── */}
          <Section icon={<FiDollarSign />} title="Compensation">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <Field label="Currency">
                <select
                  name="currency"
                  value={job.currency}
                  onChange={handleChange}
                  className="input-base"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Min salary">
                <input
                  type="number"
                  name="salaryMin"
                  value={job.salaryMin}
                  onChange={handleChange}
                  className="input-base"
                />
              </Field>
              <Field label="Max salary">
                <input
                  type="number"
                  name="salaryMax"
                  value={job.salaryMax}
                  onChange={handleChange}
                  className="input-base"
                />
              </Field>
              <Field label="Display text">
                <input
                  name="salaryRange"
                  value={job.salaryRange}
                  onChange={handleChange}
                  className="input-base"
                  placeholder="₹8–12 LPA"
                />
              </Field>
            </div>
          </Section>

          {/* ── Dates ───────────────────────────────────── */}
          <Section icon={<FiCalendar />} title="Timeline">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Start date">
                <input
                  type="date"
                  name="startDate"
                  value={job.startDate}
                  onChange={handleChange}
                  className="input-base"
                />
              </Field>
              <Field label="Deadline">
                <input
                  type="date"
                  name="deadline"
                  value={job.deadline}
                  onChange={handleChange}
                  className="input-base"
                />
              </Field>
            </div>
          </Section>

          {/* ── Logo ────────────────────────────────────── */}
          <Section icon={<FiUpload />} title="Company logo">
            <div className="flex items-center gap-4 p-4 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50">
              <div className="h-20 w-20 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                {previewLogo ? (
                  <img
                    src={previewLogo}
                    alt="logo"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <FiUpload className="h-6 w-6 text-slate-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-700 font-medium truncate">
                  {logoFile ? logoFile.name : "Leave blank to keep current logo"}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  PNG, JPG, SVG · max 5 MB
                </p>
                <label className="inline-block mt-2 cursor-pointer text-xs font-medium text-blue-600 hover:text-blue-700">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                  Choose new logo
                </label>
              </div>
            </div>
          </Section>

          {/* ── Description ─────────────────────────────── */}
          <Section icon={<FiFileText />} title="Description">
            <Field label="Job description" required>
              <textarea
                name="description"
                rows="4"
                value={job.description}
                onChange={handleChange}
                className="input-base resize-none"
                required
              />
            </Field>
          </Section>

          {/* ── Requirements & responsibilities ─────────── */}
          <Section icon={<FiList />} title="Requirements & responsibilities">
            <Field label="Requirements (one per line)">
              <textarea
                name="requirements"
                rows="3"
                value={job.requirements}
                onChange={handleChange}
                className="input-base resize-none"
              />
            </Field>
            <Field label="Responsibilities (one per line)">
              <textarea
                name="responsibilities"
                rows="3"
                value={job.responsibilities}
                onChange={handleChange}
                className="input-base resize-none"
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Skills (comma separated)">
                <div className="relative">
                  <FiAward className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    name="skillsRequired"
                    value={job.skillsRequired}
                    onChange={handleChange}
                    className="input-base pl-9"
                    placeholder="React, Node.js, MongoDB"
                  />
                </div>
              </Field>
              <Field label="Benefits (comma separated)">
                <div className="relative">
                  <FiStar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    name="benefits"
                    value={job.benefits}
                    onChange={handleChange}
                    className="input-base pl-9"
                    placeholder="Health insurance, WFH"
                  />
                </div>
              </Field>
            </div>
          </Section>

          {/* ── Company & contact ───────────────────────── */}
          <Section icon={<FiGlobe />} title="Company & contact">
            <Field label="About the company">
              <textarea
                name="companyDescription"
                rows="2"
                value={job.companyDescription}
                onChange={handleChange}
                className="input-base resize-none"
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Contact email">
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    name="contactEmail"
                    value={job.contactEmail}
                    onChange={handleChange}
                    className="input-base pl-9"
                  />
                </div>
              </Field>
              <Field label="Contact phone">
                <div className="relative">
                  <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    name="contactPhone"
                    value={job.contactPhone}
                    onChange={handleChange}
                    className="input-base pl-9"
                  />
                </div>
              </Field>
              <Field label="Website">
                <div className="relative">
                  <FiGlobe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    name="website"
                    value={job.website}
                    onChange={handleChange}
                    className="input-base pl-9"
                  />
                </div>
              </Field>
            </div>
          </Section>

          {/* ── Publish options ─────────────────────────── */}
          <Section icon={<FiTrendingUp />} title="Publish options">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Status">
                <select
                  name="status"
                  value={job.status}
                  onChange={handleChange}
                  className="input-base"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </Field>
              <label className="flex items-center gap-3 cursor-pointer select-none pt-6">
                <input
                  type="checkbox"
                  name="featured"
                  checked={job.featured}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                <span className="text-sm text-slate-700 flex items-center gap-1.5">
                  <FiStar className="h-4 w-4 text-amber-500" /> Feature this
                  job
                </span>
              </label>
            </div>
          </Section>

          {/* ── Actions ─────────────────────────────────── */}
          <div className="flex items-center justify-end gap-3 sticky bottom-0 bg-slate-50/95 backdrop-blur py-4 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 border-t border-slate-200">
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={saving}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 inline-flex items-center gap-2 shadow-sm shadow-blue-500/20"
            >
              {saving ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  Saving…
                </>
              ) : (
                "Save changes"
              )}
            </button>
          </div>
        </form>
      </main>

      <style>{`
        .input-base {
          width: 100%;
          border: 1px solid rgb(226 232 240);
          border-radius: 0.75rem;
          padding: 0.625rem 0.75rem;
          font-size: 0.875rem;
          color: rgb(15 23 42);
          background: white;
          outline: none;
          transition: box-shadow 0.15s, border-color 0.15s;
        }
        .input-base:focus {
          border-color: rgb(37 99 235);
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
        }
        .input-base::placeholder { color: rgb(148 163 184); }
      `}</style>
    </div>
  );
}

/* ── Helpers ─────────────────────────────────────────────── */

function Section({ icon, title, children }) {
  return (
    <fieldset className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-4">
      <legend className="px-2 text-[11px] font-semibold uppercase tracking-widest text-slate-500 flex items-center gap-2">
        <span className="[&>svg]:h-3.5 [&>svg]:w-3.5 text-blue-600">
          {icon}
        </span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}