import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Components & Pages
import Home from "./components/Home";
import AuthPage from "./pages/AuthPage";
import RecruiterDashboard from "./recruiter/RecruiterDashboard";
import AdminDashboard from "./admin/AdminDashboard";
import RoleProtectedRoute from "./RoleProtectedRoute";

import JobDetails from "./recruiter/JobDetails";
import RecruiterJobs from "./recruiter/recruiterDashboard/RecruiterJobs";
import EditJob from "./recruiter/recruiterDashboard/EditJobs";

import Navbar from "./pages/Navbar";
import UserProfile from "./components/UserProfile";
import BrowseJob from "./components/BrowseJob";
import Applications from "./components/Applications";
import JobDeatils from "./components/JobDeatils"; // Spelling preserved
import AllEmployee from "./recruiter/recruiterDashboard/AllEmployee";
import AdminNavbar from "./admin/admindashboard/AdminNavbar";
import RecruiterNavbar from "./recruiter/recruiterDashboard/RecruiterNavbar";
import RecruiterProfile from "./recruiter/recruiterDashboard/RecruiterProfile";
import AllApplicants from "./recruiter/recruiterDashboard/AllApplicants";
import RecruiterSettings from "./recruiter/recruiterDashboard/RecruiterSetting";
import UserSettings from "./components/UserSettings";
import AllCompanies from "./components/AllCompanies";
import SavedJobs from "./components/SavedJobs";
import UserProfilePage from "./components/UserProfilePage";
import AdminUsers from "./admin/AdminUsers";
import AdminCompanies from "./admin/AdminCompanies";
import AdminJobs from "./admin/AdminJobs";

function App() {
  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />

      <Router>
        <Routes>
          {/* Public */}
          <Route
            path="/auth"
            element={
              <>
                <Navbar />
                <AuthPage />
              </>
            }
          />
          <Route path="/register" element={<AuthPage />} />

          {/* User Routes */}
          <Route
            path="/"
            element={
              <RoleProtectedRoute allowedRoles={["user"]}>
                <>
                  <Navbar />
                  <Home />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/saved-jobs"
            element={
              <RoleProtectedRoute allowedRoles={["user"]}>
                <>
                  <Navbar />
                  <SavedJobs />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/companies"
            element={
              <RoleProtectedRoute allowedRoles={["user"]}>
                <>
                  <Navbar />
                  <AllCompanies />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/jobdetails/:id"
            element={
              <RoleProtectedRoute allowedRoles={["user"]}>
                <>
                  <Navbar />
                  <JobDeatils />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <RoleProtectedRoute allowedRoles={["user"]}>
                <>
                  <Navbar />
                  <UserProfile />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <RoleProtectedRoute allowedRoles={["user"]}>
                <>
                  <Navbar />
                  <UserSettings />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/jobs"
            element={
              <RoleProtectedRoute allowedRoles={["user"]}>
                <>
                  <Navbar />
                  <BrowseJob />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/user/:userId"
            element={
              <RoleProtectedRoute allowedRoles={["user"]}>
                <>
                  <Navbar />
                  <UserProfilePage />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/my-applications"
            element={
              <RoleProtectedRoute allowedRoles={["user"]}>
                <>
                  <Navbar />
                  <Applications />
                </>
              </RoleProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admindashboard"
            element={
              <RoleProtectedRoute allowedRoles={["admin"]}>
                <>
                  <AdminNavbar />
                  <AdminDashboard />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/adminusers"
            element={
              <RoleProtectedRoute allowedRoles={["admin"]}>
                <>
                  <AdminNavbar />
                  <AdminUsers />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/adminjobs"
            element={
              <RoleProtectedRoute allowedRoles={["admin"]}>
                <>
                  <AdminNavbar />
                  <AdminJobs />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/admincompanies"
            element={
              <RoleProtectedRoute allowedRoles={["admin"]}>
                <>
                  <AdminNavbar />
                  <AdminCompanies />
                </>
              </RoleProtectedRoute>
            }
          />

          {/* Recruiter Routes */}
          <Route
            path="/recruiterdashboard"
            element={
              <RoleProtectedRoute allowedRoles={["recruiter"]}>
                <>
                  <RecruiterNavbar />
                  <RecruiterDashboard />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/recruiterprofile"
            element={
              <RoleProtectedRoute allowedRoles={["recruiter"]}>
                <>
                  <RecruiterNavbar />
                  <RecruiterProfile />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/applicants"
            element={
              <RoleProtectedRoute allowedRoles={["recruiter"]}>
                <>
                  <RecruiterNavbar />
                  <AllApplicants />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="recruiter/settings"
            element={
              <RoleProtectedRoute allowedRoles={["recruiter"]}>
                <>
                  <RecruiterNavbar />
                  <RecruiterSettings />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/edit-job/:jobId"
            element={
              <RoleProtectedRoute allowedRoles={["recruiter"]}>
                <>
                  <RecruiterNavbar />
                  <EditJob />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/recruiter/jobs/:jobId"
            element={
              <RoleProtectedRoute allowedRoles={["recruiter"]}>
                <>
                  <RecruiterNavbar />
                  <JobDetails />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/all-employee"
            element={
              <RoleProtectedRoute allowedRoles={["recruiter"]}>
                <>
                  <RecruiterNavbar />
                  <AllEmployee />
                </>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/my-jobs"
            element={
              <RoleProtectedRoute allowedRoles={["recruiter"]}>
                <>
                  <RecruiterNavbar />
                  <RecruiterJobs />
                </>
              </RoleProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </>
  );
}

export default App;
