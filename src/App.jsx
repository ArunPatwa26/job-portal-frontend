
import { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Components & Pages (Lazy Loading)
const Home = lazy(() => import("./components/Home"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const RecruiterDashboard = lazy(() => import("./recruiter/RecruiterDashboard"));
const AdminDashboard = lazy(() => import("./admin/AdminDashboard"));
const RoleProtectedRoute = lazy(() => import("./RoleProtectedRoute"));

const JobDetails = lazy(() => import("./recruiter/JobDetails"));
const RecruiterJobs = lazy(() => import("./recruiter/recruiterDashboard/RecruiterJobs"));
const EditJob = lazy(() => import("./recruiter/recruiterDashboard/EditJobs"));

const Navbar = lazy(() => import("./pages/Navbar"));
const UserProfile = lazy(() => import("./components/UserProfile"));
const BrowseJob = lazy(() => import("./components/BrowseJob"));
const Applications = lazy(() => import("./components/Applications"));
const JobDeatils = lazy(() => import("./components/JobDeatils"));

const AllEmployee = lazy(() => import("./recruiter/recruiterDashboard/AllEmployee"));
const AdminNavbar = lazy(() => import("./admin/admindashboard/AdminNavbar"));
const RecruiterNavbar = lazy(() => import("./recruiter/recruiterDashboard/RecruiterNavbar"));
const RecruiterProfile = lazy(() => import("./recruiter/recruiterDashboard/RecruiterProfile"));
const AllApplicants = lazy(() => import("./recruiter/recruiterDashboard/AllApplicants"));
const RecruiterSettings = lazy(() => import("./recruiter/recruiterDashboard/RecruiterSetting"));

const UserSettings = lazy(() => import("./components/UserSettings"));
const AllCompanies = lazy(() => import("./components/AllCompanies"));
const SavedJobs = lazy(() => import("./components/SavedJobs"));
const UserProfilePage = lazy(() => import("./components/UserProfilePage"));

const AdminUsers = lazy(() => import("./admin/AdminUsers"));
const AdminCompanies = lazy(() => import("./admin/AdminCompanies"));
const AdminJobs = lazy(() => import("./admin/AdminJobs"));

function App() {
  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />

      <Router>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center">
              <p className="text-lg font-medium">Loading...</p>
            </div>
          }
        >
          <Routes>
            {/* Public Routes */}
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
              path="/recruiter/settings"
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

            {/* Not Found Route */}
            <Route
              path="*"
              element={
                <div className="flex min-h-screen items-center justify-center">
                  <h1 className="text-3xl font-bold">404 - Page Not Found</h1>
                </div>
              }
            />
          </Routes>
        </Suspense>
      </Router>
    </>
  );
}

export default App;
