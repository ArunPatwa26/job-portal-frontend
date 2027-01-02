import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  FiX,
  FiUpload,
  FiBriefcase,
  FiDollarSign,
  FiMapPin,
  FiClock,
  FiAward,
  FiFileText,
  FiUsers,
  FiCheckCircle,
  FiLayers,
  FiCalendar,
  FiGlobe,
  FiMail,
  FiPhone,
  FiStar,
  FiTrendingUp,
  FiList,
  FiGift,
  FiTag,
  FiMonitor,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import config from '../../config/config';

/* ── Options matching backend enums ─────────────────────── */
const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'];
const CATEGORIES = [
  'Technology',
  'Design',
  'Marketing',
  'Finance',
  'Healthcare',
  'Engineering',
  'Other',
];
const EXPERIENCE_LEVELS = ['Entry Level', 'Mid Level', 'Senior', 'Executive'];
const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];

const emptyJob = {
  title: '',
  company: '',
  companyDescription: '',
  location: '',
  remote: false,
  jobType: 'Full-time',
  category: 'Technology',
  experienceLevel: 'Entry Level',
  experience: '',
  salaryRange: '',
  salaryMin: '',
  salaryMax: '',
  currency: 'INR',
  vacancy: 1,
  startDate: '',
  deadline: '',
  description: '',
  requirements: '',
  responsibilities: '',
  skillsRequired: '',
  benefits: '',
  contactEmail: '',
  contactPhone: '',
  website: '',
  status: 'open',
  companylogo: null,
};

export default function CreateJobForm({ onClose, onJobCreated }) {
  const [recruiterId, setRecruiterId] = useState('');
  const [form, setForm] = useState(emptyJob);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    const id = localStorage.getItem('jobuserId');
    if (!id) {
      setError('Session expired. Please sign in again.');
      return;
    }
    setRecruiterId(id);
  }, []);

  const setField = (name, value) => setForm((p) => ({ ...p, [name]: value }));
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setField(name, type === 'checkbox' ? checked : value);
  };

  /* ── Logo upload ─────────────────────────────────────── */
  const acceptLogo = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Logo must be an image (PNG / JPG / SVG).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Logo must be smaller than 2 MB.');
      return;
    }
    setForm((p) => ({ ...p, companylogo: file }));
    const reader = new FileReader();
    reader.onloadend = () => setPreviewImage(reader.result);
    reader.readAsDataURL(file);
    setError(null);
  };

  const handleFileChange = (e) => acceptLogo(e.target.files?.[0] || null);

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    acceptLogo(e.dataTransfer.files?.[0] || null);
  };

  const removeImage = () => {
    setForm((p) => ({ ...p, companylogo: null }));
    setPreviewImage(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  /* ── Validation ──────────────────────────────────────── */
  const validate = () => {
    if (!form.title.trim()) return 'Job title is required';
    if (!form.company.trim()) return 'Company name is required';
    if (!form.location.trim()) return 'Location is required';
    if (!form.description.trim()) return 'Job description is required';
    if (!recruiterId) return 'Session expired. Please sign in again.';

    const min = Number(form.salaryMin);
    const max = Number(form.salaryMax);
    if (form.salaryMin && form.salaryMax && min > max) {
      return 'Minimum salary cannot be greater than maximum salary';
    }
    if (form.deadline && new Date(form.deadline) < new Date()) {
      return 'Deadline must be in the future';
    }
    return null;
  };

  /* ── Submit ──────────────────────────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      const fd = new FormData();

      // Text fields
      const toSend = {
        title: form.title.trim(),
        company: form.company.trim(),
        companyDescription: form.companyDescription.trim(),
        location: form.location.trim(),
        remote: String(form.remote),
        jobType: form.jobType,
        category: form.category,
        experienceLevel: form.experienceLevel,
        experience: form.experience.trim(),
        salaryRange: form.salaryRange.trim(),
        salaryMin: form.salaryMin || 0,
        salaryMax: form.salaryMax || 0,
        currency: form.currency,
        vacancy: form.vacancy || 1,
        startDate: form.startDate || undefined,
        deadline: form.deadline || undefined,
        description: form.description.trim(),
        requirements: form.requirements.trim(),
        responsibilities: form.responsibilities.trim(),
        skillsRequired: form.skillsRequired.trim(), // backend parses comma → array
        benefits: form.benefits.trim(),
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone.trim(),
        website: form.website.trim(),
        status: form.status,
      };

      Object.entries(toSend).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          fd.append(k, v);
        }
      });

      if (form.companylogo) fd.append('companylogo', form.companylogo);
      fd.append('postedBy', recruiterId);

      await axios.post(
        `${config.API_BASE_URL}api/job/jobs/${recruiterId}`,
        fd,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      setSuccess(true);
      toast.success('Job posted successfully');
      setTimeout(() => {
        onJobCreated?.();
        onClose?.();
      }, 1200);
    } catch (err) {
      console.error('createJob:', err);
      setError(
        err.response?.data?.message || 'Failed to create job. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[94vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between flex-shrink-0 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
              <FiBriefcase className="h-4 w-4 text-blue-600" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                {success ? 'Job created' : 'Create new job posting'}
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Fill in the details below to publish a role
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-40"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Alerts */}
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2">
              <FiX className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}
          {success && (
            <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2">
              <FiCheckCircle className="h-5 w-5 text-emerald-600 flex-shrink-0" />
              <p className="text-sm text-emerald-700">
                Job created successfully. Redirecting…
              </p>
            </div>
          )}

          {!success && (
            <form id="create-job-form" onSubmit={handleSubmit} className="space-y-6">
              {/* ── SECTION: Basics ── */}
              <Section icon={<FiBriefcase />} title="Basic information">
                <Field label="Job title" required>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Senior Frontend Developer"
                    className="input-base"
                  />
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Company" required>
                    <input
                      name="company"
                      value={form.company}
                      onChange={handleChange}
                      placeholder="e.g. Acme Inc."
                      className="input-base"
                    />
                  </Field>

                  <Field label="Location" required>
                    <div className="relative">
                      <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        placeholder="e.g. Mumbai, India"
                        className="input-base pl-9"
                      />
                    </div>
                  </Field>
                </div>

                {/* Remote toggle */}
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="remote"
                    checked={form.remote}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-700 flex items-center gap-1.5">
                    <FiMonitor className="h-4 w-4 text-slate-500" />
                    This role can be done remotely
                  </span>
                </label>
              </Section>

              {/* ── SECTION: Classification ── */}
              <Section icon={<FiTag />} title="Classification">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Job type">
                    <select
                      name="jobType"
                      value={form.jobType}
                      onChange={handleChange}
                      className="input-base"
                    >
                      {JOB_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Category">
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      className="input-base"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Experience level">
                    <select
                      name="experienceLevel"
                      value={form.experienceLevel}
                      onChange={handleChange}
                      className="input-base"
                    >
                      {EXPERIENCE_LEVELS.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Experience text (optional)">
                    <div className="relative">
                      <FiAward className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        name="experience"
                        value={form.experience}
                        onChange={handleChange}
                        placeholder="e.g. 3+ years"
                        className="input-base pl-9"
                      />
                    </div>
                  </Field>
                </div>

                <Field label="Vacancy">
                  <div className="relative">
                    <FiUsers className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="number"
                      name="vacancy"
                      min="1"
                      value={form.vacancy}
                      onChange={handleChange}
                      className="input-base pl-9"
                    />
                  </div>
                </Field>
              </Section>

              {/* ── SECTION: Compensation ── */}
              <Section icon={<FiDollarSign />} title="Compensation">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <Field label="Currency">
                    <select
                      name="currency"
                      value={form.currency}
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
                      value={form.salaryMin}
                      onChange={handleChange}
                      placeholder="0"
                      className="input-base"
                    />
                  </Field>
                  <Field label="Max salary">
                    <input
                      type="number"
                      name="salaryMax"
                      value={form.salaryMax}
                      onChange={handleChange}
                      placeholder="0"
                      className="input-base"
                    />
                  </Field>
                  <Field label="Display text">
                    <input
                      name="salaryRange"
                      value={form.salaryRange}
                      onChange={handleChange}
                      placeholder="₹8–12 LPA"
                      className="input-base"
                    />
                  </Field>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Numeric fields power salary filters. Display text shows on the job card.
                </p>
              </Section>

              {/* ── SECTION: Dates ── */}
              <Section icon={<FiCalendar />} title="Timeline">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Start date (optional)">
                    <input
                      type="date"
                      name="startDate"
                      value={form.startDate}
                      onChange={handleChange}
                      className="input-base"
                    />
                  </Field>
                  <Field label="Application deadline (optional)">
                    <input
                      type="date"
                      name="deadline"
                      value={form.deadline}
                      onChange={handleChange}
                      className="input-base"
                    />
                  </Field>
                </div>
              </Section>

              {/* ── SECTION: Company logo ── */}
              <Section icon={<FiUpload />} title="Company logo">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 border-dashed transition-colors ${
                    dragActive
                      ? 'border-blue-500 bg-blue-50/60'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="h-20 w-20 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {previewImage ? (
                      <img
                        src={previewImage}
                        alt="Logo preview"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <FiUpload className="h-6 w-6 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-700 font-medium truncate">
                      {form.companylogo
                        ? form.companylogo.name
                        : 'Drop logo here or click to upload'}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      PNG, JPG, SVG · max 2 MB
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => fileRef.current.click()}
                        className="text-xs px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                      >
                        {form.companylogo ? 'Change' : 'Browse files'}
                      </button>
                      {previewImage && (
                        <button
                          type="button"
                          onClick={removeImage}
                          className="text-xs px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                </div>
              </Section>

              {/* ── SECTION: Description ── */}
              <Section icon={<FiFileText />} title="Job description">
                <Field label="Description" required>
                  <textarea
                    name="description"
                    rows="4"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the role, responsibilities, and what success looks like…"
                    className="input-base resize-none"
                  />
                </Field>
              </Section>

              {/* ── SECTION: Requirements & responsibilities ── */}
              <Section icon={<FiList />} title="Requirements & responsibilities">
                <Field label="Requirements">
                  <textarea
                    name="requirements"
                    rows="3"
                    value={form.requirements}
                    onChange={handleChange}
                    placeholder="One requirement per line…"
                    className="input-base resize-none"
                  />
                </Field>
                <Field label="Key responsibilities">
                  <textarea
                    name="responsibilities"
                    rows="3"
                    value={form.responsibilities}
                    onChange={handleChange}
                    placeholder="One responsibility per line…"
                    className="input-base resize-none"
                  />
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Skills (comma separated)">
                    <div className="relative">
                      <FiAward className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        name="skillsRequired"
                        value={form.skillsRequired}
                        onChange={handleChange}
                        placeholder="React, Node.js, MongoDB"
                        className="input-base pl-9"
                      />
                    </div>
                  </Field>
                  <Field label="Benefits (comma separated)">
                    <div className="relative">
                      <FiGift className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        name="benefits"
                        value={form.benefits}
                        onChange={handleChange}
                        placeholder="Health insurance, WFH, Flexible hours"
                        className="input-base pl-9"
                      />
                    </div>
                  </Field>
                </div>
              </Section>

              {/* ── SECTION: Company info ── */}
              <Section icon={<FiLayers />} title="Company & contact">
                <Field label="About the company">
                  <textarea
                    name="companyDescription"
                    rows="2"
                    value={form.companyDescription}
                    onChange={handleChange}
                    placeholder="Short description shown on the job page…"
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
                        value={form.contactEmail}
                        onChange={handleChange}
                        placeholder="hr@acme.com"
                        className="input-base pl-9"
                      />
                    </div>
                  </Field>
                  <Field label="Contact phone">
                    <div className="relative">
                      <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        name="contactPhone"
                        value={form.contactPhone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        className="input-base pl-9"
                      />
                    </div>
                  </Field>
                  <Field label="Website">
                    <div className="relative">
                      <FiGlobe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        name="website"
                        value={form.website}
                        onChange={handleChange}
                        placeholder="https://acme.com"
                        className="input-base pl-9"
                      />
                    </div>
                  </Field>
                </div>
              </Section>

              {/* ── SECTION: Publish options ── */}
              <Section icon={<FiTrendingUp />} title="Publish options">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Status">
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="input-base"
                    >
                      <option value="open">Publish immediately (open)</option>
                      <option value="draft">Save as draft</option>
                    </select>
                  </Field>
                </div>
                <p className="text-[11px] text-slate-500">
                  Drafts won&apos;t appear in public search — you can publish them later from your jobs page.
                </p>
              </Section>
            </form>
          )}
        </div>

        {/* Sticky footer */}
        {!success && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3 flex-shrink-0 bg-white">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="create-job-form"
              disabled={loading}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-all ${
                loading
                  ? 'bg-blue-500 text-white cursor-wait'
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20'
              }`}
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
                    viewBox="0 0 24 24"
                  >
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
                  Publishing…
                </>
              ) : (
                <>
                  <FiCheckCircle className="h-4 w-4" />
                  {form.status === 'draft' ? 'Save draft' : 'Publish job'}
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Utility CSS for the input class */}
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

/* ── Tiny helpers ─────────────────────────────────────────── */

function Section({ icon, title, children }) {
  return (
    <fieldset className="bg-slate-50/60 rounded-2xl border border-slate-100 p-4 sm:p-5 space-y-4">
      <legend className="px-2 text-[11px] font-semibold uppercase tracking-widest text-slate-500 flex items-center gap-2">
        <span className="[&>svg]:h-3.5 [&>svg]:w-3.5 text-blue-600">{icon}</span>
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