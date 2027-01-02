import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import {
  FiMail,
  FiLock,
  FiUser,
  FiBriefcase,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiCheck,
  FiAlertCircle,
  FiShield,
  FiUsers,
  FiTrendingUp,
  FiStar,
} from "react-icons/fi";
import config from "../config/config";

/* ── Password strength helper ────────────────────────────── */
function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: "", color: "", text: "" };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1)
    return { score: 1, label: "Weak", color: "bg-red-500", text: "text-red-600" };
  if (score === 2)
    return { score: 2, label: "Fair", color: "bg-amber-500", text: "text-amber-600" };
  if (score === 3)
    return { score: 3, label: "Good", color: "bg-blue-500", text: "text-blue-600" };
  return { score: 4, label: "Strong", color: "bg-emerald-500", text: "text-emerald-600" };
}

/* ✅ FUNCTION returning fresh object — not a shared reference */
const createEmptyForm = () => ({
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  headline: "",
  companyName: "",
  position: "",
});

export default function AuthPage() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [formData, setFormData] = useState(createEmptyForm);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  /* ✅ Guard so this effect runs exactly ONCE */
  const didLoadRemembered = useRef(false);

  useEffect(() => {
    if (didLoadRemembered.current) return;
    didLoadRemembered.current = true;

    const saved = localStorage.getItem("jc_remember_email");
    if (saved) {
      setFormData((p) => ({ ...p, email: saved }));
      setRememberMe(true);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((p) => ({ ...p, [name]: undefined }));
    }
  };

  /* ── Validation ────────────────────────────────────────── */
  const validate = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (mode !== "login") {
      if (!formData.fullName.trim()) {
        newErrors.fullName = "Full name is required";
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }

    if (mode === "register-recruiter") {
      if (!formData.companyName.trim()) {
        newErrors.companyName = "Company name is required";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ── Mode switch — no side-effects that re-trigger renders */
  const switchMode = useCallback((newMode) => {
    setMode(newMode);
    setErrors({});
    setFormData(createEmptyForm());
    setShowPassword(false);
    setShowConfirm(false);
  }, []);

  /* ── Submit ────────────────────────────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setErrors((p) => ({ ...p, api: undefined }));

    try {
      let endpoint = "api/users/login";
      let body = {};

      if (mode === "login") {
        endpoint = "api/users/login";
        body = {
          email: formData.email.toLowerCase().trim(),
          password: formData.password,
        };
      } else if (mode === "register") {
        endpoint = "api/users/register";
        body = {
          fullName: formData.fullName.trim(),
          email: formData.email.toLowerCase().trim(),
          password: formData.password,
          headline: formData.headline.trim(),
        };
      } else {
        endpoint = "api/users/register-recruiter";
        body = {
          fullName: formData.fullName.trim(),
          email: formData.email.toLowerCase().trim(),
          password: formData.password,
          companyName: formData.companyName.trim(),
          position: formData.position.trim(),
        };
      }

      const res = await fetch(`${config.API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 403 && data.message?.toLowerCase().includes("susp")) {
          throw new Error(data.message);
        }
        throw new Error(data.message || "Authentication failed");
      }

      if (mode === "login") {
        localStorage.setItem("usertoken", data.token);
        localStorage.setItem("jobuserId", data.userId);
        localStorage.setItem("jobuserRole", data.role);

        if (rememberMe) {
          localStorage.setItem("jc_remember_email", formData.email.trim());
        } else {
          localStorage.removeItem("jc_remember_email");
        }

        toast.success(`Welcome back, ${data.fullName || "there"}!`);

        const role = (data.role || "").toLowerCase();
        if (role === "admin") navigate("/admindashboard");
        else if (role === "recruiter") navigate("/recruiterdashboard");
        else navigate("/");
      } else {
        const msg =
          mode === "register-recruiter"
            ? "Recruiter account created. Please sign in."
            : "Account created. Please sign in.";
        toast.success(msg);

        const emailKeep = formData.email;
        switchMode("login");

        // ✅ Use functional update — safe even if effect re-runs
        setFormData((p) => ({ ...p, email: emailKeep }));
      }
    } catch (err) {
      toast.error(err.message || "Something went wrong");
      setErrors((p) => ({ ...p, api: err.message }));
    } finally {
      setIsLoading(false);
    }
  };

  const isLogin = mode === "login";
  const isRecruiter = mode === "register-recruiter";
  const pwStrength = getPasswordStrength(formData.password);

  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />

      <div className="min-h-screen flex bg-slate-50">
        {/* ── Left brand panel ─────────────────────────── */}
        <div className="hidden lg:flex lg:w-[46%] xl:w-1/2 relative overflow-hidden bg-slate-900 text-white">
          <div className="absolute inset-0 opacity-[0.08] bg-[radial-gradient(circle_at_20%_20%,white,transparent_45%),radial-gradient(circle_at_80%_0%,white,transparent_40%)]" />
          <div className="relative z-10 flex flex-col justify-between p-10 xl:p-14 w-full">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-md shadow-blue-500/30">
                <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                  <path d="M12 14L8 10H16L12 14Z" fill="currentColor" />
                  <path d="M12 14L16 18H8L12 14Z" fill="currentColor" />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight">
                Job<span className="text-blue-400">Connect</span>
              </span>
            </div>

            <div className="max-w-md">
              <span className="inline-flex items-center gap-2 text-[11px] font-medium tracking-widest uppercase text-blue-300/90 mb-4">
                <span className="h-px w-6 bg-blue-400/60" />
                {isRecruiter ? "For recruiters" : "For professionals"}
              </span>
              <h1 className="text-4xl xl:text-5xl font-semibold tracking-tight leading-[1.05]">
                {isRecruiter ? (
                  <>
                    Hire the best.
                    <br />
                    <span className="text-blue-300">Faster.</span>
                  </>
                ) : (
                  <>
                    Your career.
                    <br />
                    <span className="text-blue-300">In your hands.</span>
                  </>
                )}
              </h1>
              <p className="mt-4 text-slate-300 leading-relaxed">
                {isRecruiter
                  ? "Post jobs, review applicants, chat with candidates, and manage your hiring pipeline — all in one place."
                  : "Discover curated roles, connect with recruiters, chat in real time, and grow your network."}
              </p>

              <ul className="mt-8 space-y-3">
                {[
                  "Real-time chat with candidates & peers",
                  "Smart job matching by skills",
                  "Application tracking with live status",
                  "Verified recruiter profiles",
                ].map((f, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-slate-300"
                  >
                    <span className="mt-0.5 h-5 w-5 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <FiCheck className="h-3 w-3 text-blue-300" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center gap-6 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <FiUsers className="text-blue-400" /> Community
              </span>
              <span className="flex items-center gap-1.5">
                <FiTrendingUp className="text-blue-400" /> Live matching
              </span>
              <span className="flex items-center gap-1.5">
                <FiShield className="text-blue-400" /> Secure
              </span>
            </div>
          </div>
        </div>

        {/* ── Right form ─────────────────────────────────── */}
        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10 overflow-y-auto">
          <div className="w-full max-w-md">
            <div className="lg:hidden flex justify-center mb-6">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-md">
                  <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                    <path d="M12 14L8 10H16L12 14Z" fill="currentColor" />
                    <path d="M12 14L16 18H8L12 14Z" fill="currentColor" />
                  </svg>
                </div>
                <span className="text-xl font-bold tracking-tight text-slate-900">
                  Job<span className="text-blue-600">Connect</span>
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
              {/* Segmented mode switch */}
              <div className="flex bg-slate-100 rounded-xl p-1 mb-6">
                {[
                  { id: "login", label: "Sign in", icon: FiLock },
                  { id: "register", label: "Job seeker", icon: FiUser },
                  { id: "register-recruiter", label: "Recruiter", icon: FiBriefcase },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = mode === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => switchMode(t.id)}
                      disabled={isLoading}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition ${
                        active
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                  {isLogin
                    ? "Welcome back"
                    : isRecruiter
                    ? "Create a recruiter account"
                    : "Create your account"}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {isLogin
                    ? "Sign in to continue to your dashboard."
                    : isRecruiter
                    ? "Start posting jobs and finding talent."
                    : "Start finding your next opportunity."}
                </p>
              </div>

              {errors.api && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2">
                  <FiAlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{errors.api}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {!isLogin && (
                  <Field
                    label="Full name"
                    id="fullName"
                    name="fullName"
                    icon={<FiUser />}
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder={
                      isRecruiter ? "e.g. Priya Sharma" : "e.g. Arjun Patel"
                    }
                    error={errors.fullName}
                    autoComplete="name"
                  />
                )}

                {isRecruiter && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Field
                      label="Company name"
                      id="companyName"
                      name="companyName"
                      icon={<FiBriefcase />}
                      value={formData.companyName}
                      onChange={handleChange}
                      placeholder="Acme Inc."
                      error={errors.companyName}
                      autoComplete="organization"
                    />
                    <Field
                      label="Position"
                      id="position"
                      name="position"
                      icon={<FiStar />}
                      value={formData.position}
                      onChange={handleChange}
                      placeholder="HR Manager"
                      autoComplete="organization-title"
                    />
                  </div>
                )}

                {mode === "register" && (
                  <Field
                    label="Headline"
                    id="headline"
                    name="headline"
                    icon={<FiBriefcase />}
                    value={formData.headline}
                    onChange={handleChange}
                    placeholder="Full Stack Developer · React & Node"
                    autoComplete="organization-title"
                  />
                )}

                <Field
                  label="Email"
                  id="email"
                  name="email"
                  type="email"
                  icon={<FiMail />}
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  error={errors.email}
                  autoComplete="email"
                />

                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      autoComplete={isLogin ? "current-password" : "new-password"}
                      className={`w-full h-11 pl-10 pr-10 rounded-xl border text-sm outline-none transition ${
                        errors.password
                          ? "border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                          : "border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <FiEyeOff className="h-4 w-4" />
                      ) : (
                        <FiEye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>
                  )}

                  {!isLogin && formData.password && (
                    <div className="mt-2">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className={`h-1 flex-1 rounded-full transition-colors ${
                              i <= pwStrength.score
                                ? pwStrength.color
                                : "bg-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                      <p
                        className={`text-[11px] mt-1 font-medium ${pwStrength.text}`}
                      >
                        {pwStrength.label}
                      </p>
                    </div>
                  )}
                </div>

                {!isLogin && (
                  <div>
                    <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                      Confirm password
                    </label>
                    <div className="relative">
                      <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                      <input
                        type={showConfirm ? "text" : "password"}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        className={`w-full h-11 pl-10 pr-10 rounded-xl border text-sm outline-none transition ${
                          errors.confirmPassword
                            ? "border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                            : "border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        tabIndex={-1}
                      >
                        {showConfirm ? (
                          <FiEyeOff className="h-4 w-4" />
                        ) : (
                          <FiEye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                )}

                {isLogin && (
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      Remember me
                    </label>
                    <button
                      type="button"
                      onClick={() => navigate("/forgot-password")}
                      className="text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 mt-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-500/20 inline-flex items-center justify-center gap-2"
                >
                  {isLoading ? (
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
                      {isLogin ? "Signing in…" : "Creating account…"}
                    </>
                  ) : (
                    <>
                      {isLogin
                        ? "Sign in"
                        : isRecruiter
                        ? "Create recruiter account"
                        : "Create account"}
                      <FiArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-6 text-center text-xs text-slate-500">
                {isLogin ? (
                  <>
                    New to JobConnect?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("register")}
                      className="font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </div>

            <p className="mt-5 text-center text-[11px] text-slate-400">
              By continuing, you agree to JobConnect's{" "}
              <button
                type="button"
                className="underline hover:text-slate-600"
                onClick={() => navigate("/terms")}
              >
                Terms
              </button>{" "}
              and{" "}
              <button
                type="button"
                className="underline hover:text-slate-600"
                onClick={() => navigate("/privacy")}
              >
                Privacy Policy
              </button>
              .
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

/* ── Reusable field (memo-safe; props are primitives) ────── */
function Field({
  label,
  id,
  name,
  type = "text",
  icon,
  value,
  onChange,
  placeholder,
  error,
  autoComplete,
}) {
  return (
    <div>
      <label
        htmlFor={id || name}
        className="block text-[13px] font-medium text-slate-700 mb-1.5"
      >
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none [&>svg]:h-4 [&>svg]:w-4">
            {icon}
          </span>
        )}
        <input
          id={id || name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`w-full h-11 ${
            icon ? "pl-10" : "pl-3.5"
          } pr-3.5 rounded-xl border text-sm outline-none transition ${
            error
              ? "border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
              : "border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          }`}
        />
      </div>
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}