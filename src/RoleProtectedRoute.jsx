import { Navigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useEffect, useRef } from "react";

const ROLE_HOME = {
  user: "/",
  recruiter: "/recruiterdashboard",
  admin: "/admindashboard",
};

/* ═════════════════════════════════════════════════════════════
   RoleProtectedRoute
   - Blocks unauthenticated users → /auth
   - Blocks wrong-role users → their own role home
   - Shows a toast once per path (sessionStorage guarded)
   - Compares allowedRoles by VALUE not reference → no re-render loop
   ═════════════════════════════════════════════════════════════ */
export default function RoleProtectedRoute({ children, allowedRoles = [] }) {
  const token = localStorage.getItem("usertoken");
  const role = (localStorage.getItem("jobuserRole") || "").toLowerCase();
  const location = useLocation();
  const toastedRef = useRef(false);

  // ✅ Stable dependency string → the effect won't re-run on every render
  const allowedKey = Array.isArray(allowedRoles)
    ? allowedRoles.map((r) => r.toLowerCase()).join(",")
    : "";

  useEffect(() => {
    const toastKey = `jc_toast_${location.pathname}_${allowedKey}`;
    if (toastedRef.current || sessionStorage.getItem(toastKey)) {
      toastedRef.current = true;
      return;
    }

    if (!token) {
      toast.error("Please login");
      sessionStorage.setItem(toastKey, "1");
      toastedRef.current = true;
    } else if (allowedKey && !allowedRoles.map((r) => r.toLowerCase()).includes(role)) {
      toast.error("Access denied");
      sessionStorage.setItem(toastKey, "1");
      toastedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, role, allowedKey, location.pathname]);

  /* Not logged in → /auth */
  if (!token) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  /* Wrong role → their home */
  if (allowedKey && !allowedRoles.map((r) => r.toLowerCase()).includes(role)) {
    const home = ROLE_HOME[role] ?? "/auth";
    if (location.pathname === home) {
      // Prevent infinite redirect if their home is also blocked
      return (
        <div className="flex min-h-screen items-center justify-center p-6">
          <div className="text-center">
            <h1 className="text-lg font-semibold text-slate-900">
              Access denied
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              You don&apos;t have permission to view this page.
            </p>
          </div>
        </div>
      );
    }
    return <Navigate to={home} replace />;
  }

  return children;
}

/* ═════════════════════════════════════════════════════════════
   PublicOnlyRoute
   - If already logged in → redirect to their role home
   - Otherwise render children (login/register page)
   ═════════════════════════════════════════════════════════════ */
export function PublicOnlyRoute({ children }) {
  const token = localStorage.getItem("usertoken");
  const role = (localStorage.getItem("jobuserRole") || "").toLowerCase();
  const location = useLocation();

  if (token) {
    const home = ROLE_HOME[role] ?? "/";
    // Don't redirect if they're already at their home
    if (location.pathname === home) {
      return children;
    }
    return <Navigate to={home} replace />;
  }
  return children;
}