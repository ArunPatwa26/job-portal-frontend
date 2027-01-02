import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import useSocket from "./hooks/useSocket";

// Components & Pages (Lazy Loading)
const Home = lazy(() => import("./components/Home"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const RecruiterDashboard = lazy(() => import("./recruiter/RecruiterDashboard"));
const AdminDashboard = lazy(() => import("./admin/AdminDashboard"));
const RoleProtectedRoute = lazy(() => import("./RoleProtectedRoute"));
const PublicOnlyRoute = lazy(() =>
  import("./RoleProtectedRoute").then((m) => ({ default: m.PublicOnlyRoute }))
);
const Network = lazy(() => import("./components/Network"));

const JobDetails = lazy(() => import("./recruiter/JobDetails"));
const RecruiterJobs = lazy(
  () => import("./recruiter/recruiterDashboard/RecruiterJobs")
);
const EditJob = lazy(() => import("./recruiter/recruiterDashboard/EditJobs"));

const Navbar = lazy(() => import("./pages/Navbar"));
const UserProfile = lazy(() => import("./components/UserProfile"));
const BrowseJob = lazy(() => import("./components/BrowseJob"));
const Applications = lazy(() => import("./components/Applications"));
const JobDeatils = lazy(() => import("./components/JobDeatils"));
const Chat = lazy(() => import("./components/Chat"));

const AllEmployee = lazy(() =>
  import("./recruiter/recruiterDashboard/AllEmployee")
);
const AdminNavbar = lazy(() => import("./admin/admindashboard/AdminNavbar"));
const RecruiterNavbar = lazy(() =>
  import("./recruiter/recruiterDashboard/RecruiterNavbar")
);
const RecruiterProfile = lazy(() =>
  import("./recruiter/recruiterDashboard/RecruiterProfile")
);
const AllApplicants = lazy(() =>
  import("./recruiter/recruiterDashboard/AllApplicants")
);
const RecruiterSettings = lazy(() =>
  import("./recruiter/recruiterDashboard/RecruiterSetting")
);

const UserSettings = lazy(() => import("./components/UserSettings"));
const AllCompanies = lazy(() => import("./components/AllCompanies"));
const SavedJobs = lazy(() => import("./components/SavedJobs"));
const UserProfilePage = lazy(() => import("./components/UserProfilePage"));

const AdminUsers = lazy(() => import("./admin/AdminUsers"));
const AdminCompanies = lazy(() => import("./admin/AdminCompanies"));
const AdminJobs = lazy(() => import("./admin/AdminJobs"));

/* ✅ Stable role arrays — reused across all routes so the
   RoleProtectedRoute effect doesn't get a new array on every render */
const USER_ROLES = ["user"];
const RECRUITER_ROLES = ["recruiter"];
const ADMIN_ROLES = ["admin"];

// Small wrapper so the socket connects once globally (per role) and stays alive
function AppShell({ children }) {
  const userId = localStorage.getItem("jobuserId");
  useSocket(userId);
  return children;
}

function App() {
  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />

      <AppShell>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center">
              <p className="text-lg font-medium">Loading...</p>
            </div>
          }
        >
          <Routes>
            {/* Public Routes (redirect logged-in users away from auth) */}
            <Route
              path="/auth"
              element={
                <PublicOnlyRoute>
                  <>
                    <Navbar />
                    <AuthPage />
                  </>
                </PublicOnlyRoute>
              }
            />

            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <AuthPage />
                </PublicOnlyRoute>
              }
            />

            {/* User Routes */}
            <Route
              path="/"
              element={
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
                  <>
                    <Navbar />
                    <Home />
                  </>
                </RoleProtectedRoute>
              }
            />

            <Route
              path="/network"
              element={
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
                  <>
                    <Navbar />
                    <Network />
                  </>
                </RoleProtectedRoute>
              }
            />

            <Route
              path="/saved-jobs"
              element={
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
                  <>
                    <Navbar />
                    <Applications />
                  </>
                </RoleProtectedRoute>
              }
            />

            {/* Chat Routes (user) */}
            <Route
              path="/chat"
              element={
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
                  <>
                    <Navbar />
                    <Chat />
                  </>
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/chat/:conversationId"
              element={
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
                  <>
                    <Navbar />
                    <Chat />
                  </>
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/chat/user/:userId"
              element={
                <RoleProtectedRoute allowedRoles={USER_ROLES}>
                  <>
                    <Navbar />
                    <Chat />
                  </>
                </RoleProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admindashboard"
              element={
                <RoleProtectedRoute allowedRoles={ADMIN_ROLES}>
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
                <RoleProtectedRoute allowedRoles={ADMIN_ROLES}>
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
                <RoleProtectedRoute allowedRoles={ADMIN_ROLES}>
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
                <RoleProtectedRoute allowedRoles={ADMIN_ROLES}>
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
                <RoleProtectedRoute allowedRoles={RECRUITER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={RECRUITER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={RECRUITER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={RECRUITER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={RECRUITER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={RECRUITER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={RECRUITER_ROLES}>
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
                <RoleProtectedRoute allowedRoles={RECRUITER_ROLES}>
                  <>
                    <RecruiterNavbar />
                    <RecruiterJobs />
                  </>
                </RoleProtectedRoute>
              }
            />

            {/* Chat Routes (recruiter) */}
            <Route
              path="/recruiter/chat"
              element={
                <RoleProtectedRoute allowedRoles={RECRUITER_ROLES}>
                  <>
                    <RecruiterNavbar />
                    <Chat />
                  </>
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/recruiter/chat/:conversationId"
              element={
                <RoleProtectedRoute allowedRoles={RECRUITER_ROLES}>
                  <>
                    <RecruiterNavbar />
                    <Chat />
                  </>
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/recruiter/chat/user/:userId"
              element={
                <RoleProtectedRoute allowedRoles={RECRUITER_ROLES}>
                  <>
                    <RecruiterNavbar />
                    <Chat />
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
      </AppShell>
    </>
  );
}

export default App;