import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../../config/config";

const AllApplicants = () => {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingApplicant, setEditingApplicant] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [userLoading, setUserLoading] = useState(false);

  const recruiterId = localStorage.getItem("jobuserId");

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${config.API_BASE_URL}api/jobapply/all`
      );
      // Filter applicants where job.postedBy matches recruiterId
      const filteredApplicants = response.data.filter(
        (applicant) => applicant.job?.postedBy === recruiterId
      );
      setApplicants(filteredApplicants);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch applicants");
      setLoading(false);
    }
  };

  const fetchUserDetails = async (userId) => {
    try {
      setUserLoading(true);
      const response = await axios.get(
        `${config.API_BASE_URL}api/users/${userId}`
      );
      setUserDetails(response.data);
      setUserLoading(false);
    } catch (err) {
      toast.error("Failed to fetch user details");
      setUserLoading(false);
    }
  };

  useEffect(() => {
    if (recruiterId) {
      fetchApplicants();
    }
  }, [recruiterId]);

  const handleStatusUpdate = async (applicantId, newStatus) => {
    try {
      await axios.put(
        `${config.API_BASE_URL}api/jobapply/status/${applicantId}`,
        {
          status: newStatus,
        }
      );
      fetchApplicants(); // Refresh the list
      toast.success("Status updated successfully");
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const filteredApplicants = applicants.filter((applicant) => {
    const matchesSearch =
      applicant.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicant.job?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicant.job?.company?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      applicant.status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const viewUserDetails = (userId) => {
    fetchUserDetails(userId);
    setEditingApplicant(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative m-4">
        {error}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <ToastContainer position="top-right" autoClose={3000} />

      <h1 className="text-2xl font-bold text-gray-800 mb-6">All Applicants</h1>

      {/* Filters and Search */}
      <div className="mb-6 bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="search"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Search
            </label>
            <input
              type="text"
              id="search"
              placeholder="Search by email, job title, or company"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Filter by Status
            </label>
            <select
              id="status"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="applied">Applied</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="reviewed">Reviewed</option>
              <option value="interviewed">Interviewed</option>
              <option value="hired">Hired</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Applicants List */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Applicant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Job Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Applied On
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredApplicants.length > 0 ? (
                filteredApplicants.map((applicant) => (
                  <tr key={applicant._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-600">
                            {applicant.user?.fullName?.charAt(0) ||
                              applicant.user?.email?.charAt(0) ||
                              "U"}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {applicant.user?.fullName || "Unknown User"}
                          </div>
                          <div className="text-sm text-gray-500">
                            {applicant.user?.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {applicant.job?.title}
                      </div>
                      <div className="text-sm text-gray-500">
                        {applicant.job?.company}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">
                        {formatDate(applicant.createdAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          applicant.status === "applied"
                            ? "bg-blue-100 text-blue-800"
                            : applicant.status === "shortlisted"
                            ? "bg-green-100 text-green-800"
                            : applicant.status === "reviewed"
                            ? "bg-yellow-100 text-yellow-800"
                            : applicant.status === "interviewed"
                            ? "bg-purple-100 text-purple-800"
                            : applicant.status === "hired"
                            ? "bg-green-200 text-green-900"
                            : applicant.status === "rejected"
                            ? "bg-red-100 text-red-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {applicant.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => viewUserDetails(applicant.user._id)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          View
                        </button>
                        <button
                          onClick={() =>
                            window.open(
                              `${config.API_BASE_URL}resumes/${applicant.resumeLink}`,
                              "_blank"
                            )
                          }
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          Resume
                        </button>
                        <select
                          value={applicant.status}
                          onChange={(e) =>
                            handleStatusUpdate(applicant._id, e.target.value)
                          }
                          className="text-sm border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="applied">Applied</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="interviewed">Interviewed</option>
                          <option value="hired">Hired</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-4 text-center text-sm text-gray-500"
                  >
                    No applicants found matching your criteria
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Details Modal */}
      {userDetails && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold text-gray-800">
                  Applicant Details
                </h2>
                <button
                  onClick={() => setUserDetails(null)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <span className="sr-only">Close</span>
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {userLoading ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Full Name
                      </h3>
                      <p className="mt-1 text-sm text-gray-900">
                        {userDetails.fullName || "Not provided"}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Email
                      </h3>
                      <p className="mt-1 text-sm text-gray-900">
                        {userDetails.email}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Phone
                      </h3>
                      <p className="mt-1 text-sm text-gray-900">
                        {userDetails.profile.phoneno || "Not provided"}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Location
                      </h3>
                      <p className="mt-1 text-sm text-gray-900">
                        {userDetails.profile.location || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-500">
                      Skills
                    </h3>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {userDetails.profile.skills?.length > 0 ? (
                        userDetails.profile.skills.map((skill, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500">
                          No skills listed
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">
                      Experience
                    </h3>
                    {Array.isArray(userDetails.profile.experience) ? (
                      userDetails.profile.experience.length > 0 ? (
                        userDetails.profile.experience.map((exp, index) => (
                          <div
                            key={index}
                            className="mt-2 p-3 border border-gray-200 rounded-md bg-gray-50"
                          >
                            <p className="text-sm font-medium">
                              {exp.position} at {exp.company}
                            </p>
                            <p className="text-xs text-gray-500">
                              {exp.startDate} -{" "}
                              {exp.current ? "Present" : exp.endDate}
                            </p>
                            <p className="text-sm mt-1">{exp.description}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500">
                          No experience listed
                        </p>
                      )
                    ) : userDetails.profile.experience ? (
                      <div className="p-3 border border-gray-200 rounded-md bg-gray-50 text-sm text-gray-800">
                        {userDetails.profile.experience}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">
                        No experience listed
                      </p>
                    )}
                  </div>

                 
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllApplicants;
