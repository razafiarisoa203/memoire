import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { lazy, Suspense, useContext, useEffect } from "react";

// Auth SSO
import Callback from "../pages/Authentification/Callback";
import RegisterComplete from "../pages/Authentification/RegisterComplete";

// Pages principales
import HomePage from "../pages/HomePage";
import DashboardClient from "../pages/DashboardClient";



// Route protégée (vérifie le JWT via /serviceauth/auth/verify-token)
import PrivateRoute from "../components/auth/PrivateRoute";
import AuthenticatedRoute from "../components/auth/AuthenticatedRoute";
import ProfileRequiredRoute from "../components/auth/ProfileRequiredRoute";
import { AuthContext } from "../context/AuthContext";
import { getProfileCompletion } from "../utils/profileUtils";
import RequireRole from "../features/admin/RequireRole";

const AdminLayout = lazy(() => import("../features/admin/components/AdminLayout"));
const RolesAndPermissionsPage = lazy(() => import("../features/admin/pages/RolesAndPermissionsPage"));
const LayersPage = lazy(() => import("../features/admin/pages/LayersPage"));
const ReferentialsPage = lazy(() => import("../features/admin/pages/ReferentialsPage"));
const SettingsPage = lazy(() => import("../features/admin/pages/SettingsPage"));
const AuditPage = lazy(() => import("../features/admin/pages/AuditPage"));
const BackupsPage = lazy(() => import("../features/admin/pages/BackupsPage"));
const SuperAdminDashboardPage = lazy(() => import("../pages/Roles/superadmin/index"));
const SuperAdminUsersPage = lazy(() => import("../pages/Roles/superadmin/UsersManagementPage"));
const AdminOfficeDashboardPage = lazy(() => import("../features/admin/pages/AdminOfficeDashboardPage"));
const BDLUDashboardPage = lazy(() => import("../pages/Roles/bdlu"));
const BDLUFichesTechniquesPage = lazy(() => import("../pages/Roles/bdlu/FichesTechniquesPage"));
const BDLUActionsServicesPage = lazy(() => import("../pages/Roles/bdlu/ActionsServicesPage"));
const AccessSelectionPage = lazy(() => import("../pages/AccessSelectionPage"));
const CitizenMapPage = lazy(() => import("../components/cartographie/CitizenMap"));
const SUPER_ADMIN_ROLES = ["SUPER-ADMIN", "SUPERADMIN", "SUPER_ADMIN", "SUPER ADMIN"];

const AdminPageFallback = () => (
  <div role="status" className="flex min-h-64 items-center justify-center text-sm text-slate-600">
    Chargement de l’espace d’administration…
  </div>
);

const AccessDeniedPage = () => (
  <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
    <section className="max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Accès refusé</h1>
      <p className="mt-2 text-slate-600">Votre compte ne dispose pas du rôle requis pour consulter cette page.</p>
      <Link to="/" className="mt-5 inline-flex rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">Retour à l’accueil</Link>
    </section>
  </main>
);

function ProfileVerificationLogger() {
  const { pathname } = useLocation();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const profileStatus = getProfileCompletion(user);

    console.info("[Vérification profil]", {
      page: pathname,
      user_id: profileStatus.user_id,
      id_citizen: profileStatus.id_citizen,
      complete: profileStatus.complete,
      champs_manquants: profileStatus.missingFields,
    });
  }, [pathname, user]);

  return null;
}

function App() {
  return (
    <Router>
      <ProfileVerificationLogger />
      <Routes>
        {/* Public */}
        <Route path="/" element={<HomePage />} />
        <Route path="/connexion" element={<HomePage />} />
        <Route path="/403" element={<AccessDeniedPage />} />
        <Route path="/callback" element={<Callback />} />
        <Route
          path="/access-selection"
          element={
            <Suspense fallback={<AdminPageFallback />}>
              <AccessSelectionPage />
            </Suspense>
          }
        />
        <Route
          path="/register-complete"
          element={
            <AuthenticatedRoute>
              <RegisterComplete />
            </AuthenticatedRoute>
          }
        />
        

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProfileRequiredRoute>
              <DashboardClient />
            </ProfileRequiredRoute>
          }
        >
          <Route
            path="carte"
            element={
              <Suspense fallback={<AdminPageFallback />}>
                <div className="h-full min-h-[400px]">
                  <CitizenMapPage />
                </div>
              </Suspense>
            }
          />
        </Route>
        <Route
          path="/dashboard-client"
          element={
            <ProfileRequiredRoute>
              <DashboardClient />
            </ProfileRequiredRoute>
          }
        />



        {/* Espace Admin : gestion du service communal et paramètres de fonctionnement. */}
        <Route
          path="/admin"
          element={<RequireRole roles={["ADMIN"]}><Suspense fallback={<AdminPageFallback />}><AdminLayout /></Suspense></RequireRole>}
        >
          <Route index element={<Suspense fallback={<AdminPageFallback />}><AdminOfficeDashboardPage /></Suspense>} />
          <Route path="referentiels" element={<Suspense fallback={<AdminPageFallback />}><ReferentialsPage /></Suspense>} />
          <Route path="parametres" element={<Suspense fallback={<AdminPageFallback />}><SettingsPage /></Suspense>} />
          <Route path="sauvegarde" element={<Suspense fallback={<AdminPageFallback />}><BackupsPage /></Suspense>} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>

        {/* Espace réservé à la gestion globale des comptes et des permissions. */}
        <Route
          path="/superadmin"
          element={
            <RequireRole roles={SUPER_ADMIN_ROLES}>
              <Suspense fallback={<AdminPageFallback />}>
                <AdminLayout />
              </Suspense>
            </RequireRole>
          }
        >
          <Route index element={<Suspense fallback={<AdminPageFallback />}><SuperAdminDashboardPage /></Suspense>} />
          <Route path="utilisateurs" element={<Suspense fallback={<AdminPageFallback />}><SuperAdminUsersPage /></Suspense>} />
          <Route path="roles" element={<Suspense fallback={<AdminPageFallback />}><RolesAndPermissionsPage /></Suspense>} />
          <Route path="audit" element={<Suspense fallback={<AdminPageFallback />}><AuditPage /></Suspense>} />
          <Route path="*" element={<Navigate to="/superadmin" replace />} />
        </Route>

        {/* Les fonctions opérationnelles du BDLU sont réservées à ce rôle. */}
        <Route
          path="/bdlu"
          element={<RequireRole roles={["BDLU"]}><Suspense fallback={<AdminPageFallback />}><AdminLayout /></Suspense></RequireRole>}
        >
          <Route index element={<Suspense fallback={<AdminPageFallback />}><BDLUDashboardPage /></Suspense>} />
          <Route path="couches" element={<Suspense fallback={<AdminPageFallback />}><LayersPage /></Suspense>} />
          <Route path="fiches-techniques" element={<Suspense fallback={<AdminPageFallback />}><BDLUFichesTechniquesPage /></Suspense>} />
          <Route path="actions-services" element={<Suspense fallback={<AdminPageFallback />}><BDLUActionsServicesPage /></Suspense>} />
          <Route path="*" element={<Navigate to="/bdlu" replace />} />
        </Route>

        {/* Anciennes URLs : la gestion des comptes et des rôles appartient au Super Admin. */}
        <Route path="/admin-dashboard" element={<Navigate to="/admin" replace />} />
        <Route path="/users" element={<Navigate to="/superadmin/utilisateurs" replace />} />
        <Route path="/RoleManagement" element={<Navigate to="/superadmin/roles" replace />} />

        {/* Catch-all pour les routes inconnues */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;