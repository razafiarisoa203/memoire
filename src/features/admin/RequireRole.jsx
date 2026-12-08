import { useContext, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { roleService } from "../../services/api/roleService";
import { getCookieSessionProfile } from "./api/adminApi";
import { ErrorNotice } from "./components/AdminUI";

const getRoleName = (entry) => {
  const role = entry?.role || entry;
  const value = role?.role_slug || role?.role_name || role?.name || role;
  return typeof value === "string"
    ? value.trim().toUpperCase().replace(/^ROLE[_ -]/, "")
    : "";
};

const getAssignedRoles = (user) => [
  ...(Array.isArray(user?.roles) ? user.roles : user?.roles ? [user.roles] : []),
  ...(Array.isArray(user?.appUserRoles) ? user.appUserRoles : []),
  ...(Array.isArray(user?.userRoles) ? user.userRoles : []),
  ...(user?.role ? [user.role] : []),
].map(getRoleName).filter(Boolean);

const RequireRole = ({ roles = [], children }) => {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const [session, setSession] = useState({ loading: true, profile: null, roles: [], error: null });
  const [retry, setRetry] = useState(0);
  const contextRoles = getAssignedRoles(user);
  const requiredRoles = roles.map((role) => role.toUpperCase().replace(/^ROLE[_ -]/, ""));
  const requiredRoleKey = requiredRoles.join("|");
  const hasContextAccess = contextRoles.some((role) => requiredRoles.includes(role));
  const userId = user?.user_id || user?.userId || user?.id || user?.sub;

  useEffect(() => {
    if (hasContextAccess) {
      setSession({ loading: false, profile: null, roles: [], error: null });
      return undefined;
    }

    let active = true;
    setSession({ loading: true, profile: null, roles: [], error: null });

    const loadCookieProfile = (roleError) => {
      getCookieSessionProfile()
        .then((profile) => {
          if (active) setSession({ loading: false, profile, roles: [], error: null });
        })
        .catch((error) => {
          if (active) setSession({ loading: false, profile: null, roles: [], error: roleError || error });
        });
    };

    if (!userId) {
      loadCookieProfile(null);
    } else {
      roleService
        .getUserRoles(userId)
        .then((assignedRoles) => {
          if (active) setSession({ loading: false, profile: null, roles: assignedRoles, error: null });
        })
        .catch((error) => loadCookieProfile(error));
    }

    return () => {
      active = false;
    };
  }, [hasContextAccess, requiredRoleKey, retry, userId]);

  const activeUser = user || session.profile;
  const assignedRoles = [
    ...contextRoles,
    ...getAssignedRoles(session.profile),
    ...getAssignedRoles({ roles: session.roles }),
  ];

  if (!hasContextAccess && session.loading) {
    return (
      <div role="status" className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        Vérification de la session…
      </div>
    );
  }

  if (!activeUser && session.error?.status === 401) {
    return (
      <Navigate
        to="/connexion"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (!activeUser && session.error?.status === 403) return <Navigate to="/403" replace />;
  if (!activeUser && session.error) {
    return <div className="mx-auto max-w-2xl p-6"><ErrorNotice error={session.error} onRetry={() => setRetry((value) => value + 1)} /></div>;
  }

  if (!roles.some((role) => assignedRoles.includes(role.toUpperCase()))) {
    return <Navigate to="/403" replace />;
  }

  return children;
};

export default RequireRole;
