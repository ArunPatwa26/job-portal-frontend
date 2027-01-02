import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FiUser,
  FiMail,
  FiFileText,
  FiClock,
  FiMessageCircle,
  FiExternalLink,
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../../config/config";
import Chat from "../../components/Chat";

const STATUS_OPTIONS = [
  "applied",
  "reviewed",
  "shortlisted",
  "interviewed",
  "hired",
  "selected",
  "rejected",
];

const STATUS_CLASS = {
  applied: "bg-blue-50 text-blue-700",
  reviewed: "bg-amber-50 text-amber-700",
  shortlisted: "bg-emerald-50 text-emerald-700",
  interviewed: "bg-purple-50 text-purple-700",
  hired: "bg-emerald-100 text-emerald-800",
  selected: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-50 text-red-700",
};

const getResumeUrl = (resumeLink) => {
  if (!resumeLink) return "";
  if (/^https?:\/\//i.test(resumeLink)) return resumeLink;
  const filename = resumeLink.replace(/\\/g, "/").split("/").pop();
  return `${config.API_BASE_URL.replace(/\/+$/, "")}/resumes/${filename}`;
};

export default function JobApplications({ jobId }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chat, setChat] = useState({ open: false, userId: null });

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(
        `${config.API_BASE_URL}api/jobapply/by-job/${jobId}`
      );
      setApplications(Array.isArray(res.data) ? res.data : []);
    } catch {
      setError("Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  const updateStatus = async (appId, newStatus) => {
    try {
      await axios.put(
        `${config.API_BASE_URL}api/jobapply/status/${appId}`,
        { status: newStatus }
      );
      toast.success(`Updated to ${newStatus}`);
      fetchApplications();
    } catch {
      toast.error("Could not update status");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="h-8 w-8 rounded-full border-[3px] border-slate-200 border-t-blue-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="p-10 text-center border border-slate-200 rounded-xl">
        <FiUser className="mx-auto h-10 w-10 text-slate-300 mb-2" />
        <h3 className="text-sm font-semibold text-slate-900">
          No applications yet
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Applicants will appear here once they apply.
        </p>
      </div>
    );
  }

  return (
    <div>
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Applications ({applications.length})
          </h3>
          <button
            onClick={fetchApplications}
            className="text-xs font-medium text-blue-600 hover:text-blue-700"
          >
            Refresh
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {["Applicant", "Applied on", "Resume", "Status", "Actions"].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => {
                const u = app.user || {};
                const resumeUrl = getResumeUrl(app.resumeLink);
                return (
                  <tr key={app._id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold flex items-center justify-center overflow-hidden flex-shrink-0">
                          {u.profilePicture ? (
                            <img
                              src={u.profilePicture}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            u.fullName?.charAt(0) || "U"
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {u.fullName || "Unknown"}
                          </p>
                          <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                            <FiMail className="h-3 w-3" />
                            {u.email || "—"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <FiClock className="h-3 w-3" />
                        {new Date(app.createdAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {resumeUrl ? (
                        <a
                          href={resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
                        >
                          <FiFileText className="h-3.5 w-3.5" /> View
                          <FiExternalLink className="h-2.5 w-2.5" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">
                          No resume
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          STATUS_CLASS[app.status] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        <select
                          value={app.status}
                          onChange={(e) =>
                            updateStatus(app._id, e.target.value)
                          }
                          className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        {u._id && (
                          <button
                            onClick={() =>
                              setChat({ open: true, userId: u._id })
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
                          >
                            <FiMessageCircle className="h-3 w-3" />
                            Message
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {chat.open && chat.userId && (
        <div className="fixed bottom-4 right-4 z-[80]">
          <Chat
            mode="popup"
            initialUserId={chat.userId}
            onClose={() => setChat({ open: false, userId: null })}
          />
        </div>
      )}
    </div>
  );
}