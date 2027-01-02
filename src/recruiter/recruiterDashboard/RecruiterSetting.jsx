import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FiAlertTriangle,
  FiX,
  FiTrash2,
  FiFileText,
  FiShield,
  FiUser,
} from "react-icons/fi";
import config from "../../config/config";

const TERMS = [
  {
    title: "1. General terms",
    content:
      "By using JobConnect as a recruiter you agree to comply with these terms. You are responsible for maintaining the confidentiality of your account credentials.",
  },
  {
    title: "2. Job postings",
    content:
      "You agree to post only legitimate opportunities that comply with applicable laws. Misrepresenting roles is strictly prohibited.",
  },
  {
    title: "3. Candidate data",
    content:
      "Candidate information must be used solely for recruitment. Sharing data with third parties without consent is prohibited.",
  },
  {
    title: "4. Payments",
    content:
      "Premium account holders agree to pay all applicable fees. Fees are non-refundable except as required by law.",
  },
];

const PRIVACY = [
  {
    title: "1. Information we collect",
    content:
      "We collect details you provide when creating an account, posting jobs, or messaging candidates — including contact info and company details.",
  },
  {
    title: "2. How we use it",
    content:
      "We use your information to run and improve the platform, communicate with you, and keep your account secure. We do not sell personal data.",
  },
  {
    title: "3. Data security",
    content:
      "We apply appropriate measures to protect your data, but no online transmission is 100% secure.",
  },
  {
    title: "4. Your rights",
    content:
      "You may access, correct, or delete your data through settings, or request an export at any time.",
  },
];

export default function RecruiterSettings() {
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [activeTab, setActiveTab] = useState("terms");

  const recruiterId = localStorage.getItem("jobuserId");
  const recruiterName = localStorage.getItem("jobuserName") || "Recruiter";

  const [userData, setUserData] = useState(null);
  useEffect(() => {
    if (!recruiterId) return;
    axios
      .get(`${config.API_BASE_URL}api/users/${recruiterId}`)
      .then((r) => setUserData(r.data))
      .catch(() => {});
  }, [recruiterId]);

  const handleDeleteAccount = async () => {
    try {
      setIsDeleting(true);
      await axios.delete(
        `${config.API_BASE_URL}api/users/delete/${recruiterId}`
      );
      localStorage.removeItem("jobuserId");
      localStorage.removeItem("usertoken");
      localStorage.removeItem("jobuserRole");
      localStorage.removeItem("jobuserName");
      toast.success("Account deleted");
      setTimeout(() => navigate("/auth"), 1200);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete account");
      setIsDeleting(false);
      setShowDelete(false);
    }
  };

  const tabs = [
    { id: "terms", label: "Terms & conditions", icon: FiFileText },
    { id: "privacy", label: "Privacy policy", icon: FiShield },
    { id: "account", label: "Account", icon: FiUser },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-6">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Preferences
          </p>
          <h1 className="mt-1 text-2xl sm:text-[28px] font-semibold tracking-tight text-slate-900">
            Settings
          </h1>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          {/* Tabs */}
          <div className="border-b border-slate-100 px-2 flex overflow-x-auto">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                    active
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === "terms" && <LegalContent items={TERMS} />}
            {activeTab === "privacy" && <LegalContent items={PRIVACY} />}
            {activeTab === "account" && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoTile label="Name" value={userData?.fullName || recruiterName} />
                  <InfoTile label="Email" value={userData?.email || "—"} />
                  <InfoTile label="Role" value="Recruiter" />
                  <InfoTile
                    label="Member since"
                    value={
                      userData?.createdAt
                        ? new Date(userData.createdAt).toLocaleDateString()
                        : "—"
                    }
                  />
                </div>

                <div className="p-5 rounded-2xl border border-red-200 bg-red-50">
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-lg bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
                      <FiAlertTriangle className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-red-800">
                        Delete account
                      </h3>
                      <p className="text-xs text-red-700 mt-1 leading-relaxed">
                        Permanently remove your account and all associated data
                        including job postings and applications. This cannot be
                        undone.
                      </p>
                      <button
                        onClick={() => setShowDelete(true)}
                        className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                      >
                        <FiTrash2 className="h-3.5 w-3.5" /> Delete account
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {showDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !isDeleting && setShowDelete(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
                <FiAlertTriangle className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-slate-900">
                  Delete account permanently?
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  This action cannot be undone. Your jobs, applications, and
                  profile will be removed.
                </p>
              </div>
              <button
                onClick={() => !isDeleting && setShowDelete(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setShowDelete(false)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={isDeleting}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 inline-flex items-center gap-1.5"
              >
                {isDeleting ? "Deleting…" : "Delete account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LegalContent({ items }) {
  return (
    <div className="space-y-5">
      <p className="text-xs text-slate-500">
        Effective {new Date().toLocaleDateString()}
      </p>
      {items.map((it, i) => (
        <div key={i}>
          <h4 className="text-sm font-semibold text-slate-900">{it.title}</h4>
          <p className="text-sm text-slate-600 leading-relaxed mt-1">
            {it.content}
          </p>
        </div>
      ))}
    </div>
  );
}

function InfoTile({ label, value }) {
  return (
    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="text-sm font-medium text-slate-900 truncate mt-0.5">
        {value}
      </p>
    </div>
  );
}