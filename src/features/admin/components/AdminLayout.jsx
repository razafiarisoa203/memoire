import {
  Activity,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Database,
  FolderKanban,
  Gauge,
  LockKeyhole,
  Map,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { AuthContext } from "../../../context/AuthContext";
import "../admin.css";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

const SUPERADMIN_MENU = [
  { label: "Tableau de bord", path: "/superadmin", icon: <Gauge className="h-5 w-5 shrink-0" aria-hidden="true" />, end: true },
  { label: "Utilisateurs", path: "/superadmin/utilisateurs", icon: <Users className="h-5 w-5 shrink-0" aria-hidden="true" /> },
  { label: "Rôles et permissions", path: "/superadmin/roles", icon: <LockKeyhole className="h-5 w-5 shrink-0" aria-hidden="true" /> },
  { label: "Audit des utilisateurs", path: "/superadmin/audit", icon: <Activity className="h-5 w-5 shrink-0" aria-hidden="true" /> },
];

const ADMIN_MENU = [
  { label: "Espace communal", path: "/admin", icon: <Gauge className="h-5 w-5 shrink-0" aria-hidden="true" />, end: true },
  { label: "Référentiels", path: "/admin/referentiels", icon: <Database className="h-5 w-5 shrink-0" aria-hidden="true" /> },
  { label: "Paramètres", path: "/admin/parametres", icon: <Settings className="h-5 w-5 shrink-0" aria-hidden="true" /> },
  { label: "Sauvegarde", path: "/admin/sauvegarde", icon: <FolderKanban className="h-5 w-5 shrink-0" aria-hidden="true" /> },
];

const BDLU_MENU = [
  { label: "Tableau de bord", path: "/bdlu", icon: <Gauge className="h-5 w-5 shrink-0" aria-hidden="true" />, end: true },
  { label: "Couches", path: "/bdlu/couches", icon: <Map className="h-5 w-5 shrink-0" aria-hidden="true" /> },
  { label: "Fiches techniques", path: "/bdlu/fiches-techniques", icon: <Database className="h-5 w-5 shrink-0" aria-hidden="true" /> },
  { label: "Actions des services", path: "/bdlu/actions-services", icon: <Activity className="h-5 w-5 shrink-0" aria-hidden="true" /> },
];

const LayoutContent = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { user, logout } = useContext(AuthContext);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isSuperAdminSpace = pathname.startsWith("/superadmin");
  const isBdluSpace = pathname.startsWith("/bdlu");
  const menu = isSuperAdminSpace ? SUPERADMIN_MENU : isBdluSpace ? BDLU_MENU : ADMIN_MENU;
  const basePath = isSuperAdminSpace ? "/superadmin" : isBdluSpace ? "/bdlu" : "/admin";
  const workspaceName = isSuperAdminSpace ? "Super Admin" : isBdluSpace ? "BDLU" : "Admin";

  const goToSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    if (!query) return;
    navigate(`/superadmin/utilisateurs?search=${encodeURIComponent(query)}`);
    setMobileOpen(false);
  };

  const closeMenu = () => setMobileOpen(false);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Fermer le menu"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={closeMenu}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200 bg-white transition-all duration-200 ${
          collapsed ? "w-[76px]" : "w-64"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className={`flex h-16 items-center border-b border-slate-100 ${collapsed ? "justify-center px-2" : "justify-between px-5"}`}>
          <Link to={basePath} className="flex min-w-0 items-center gap-3" aria-label={`MATAC ${workspaceName}`}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            {!collapsed && <span className="font-bold tracking-tight text-slate-900">MATAC <span className="font-medium text-slate-500">{workspaceName}</span></span>}
          </Link>
          <button type="button" onClick={closeMenu} aria-label="Fermer le menu" className="rounded p-1 text-slate-500 lg:hidden">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label={`Navigation ${workspaceName}`} className="flex-1 space-y-1 overflow-y-auto p-3">
          {menu.map(({ label, path, icon, end }) => {
            return (
              <NavLink
                key={path}
                to={path}
                end={end}
                onClick={closeMenu}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-50 text-blue-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  } ${collapsed ? "justify-center" : ""}`
                }
              >
                {icon}
                {!collapsed && <span>{label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Développer le menu" : "Replier le menu"}
            className="hidden min-h-10 w-full items-center justify-center gap-2 rounded-lg text-sm text-slate-500 hover:bg-slate-100 lg:flex"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <><ChevronLeft className="h-4 w-4" /> Réduire le menu</>}
          </button>
        </div>
      </aside>

      <div className={`min-h-screen transition-[margin] duration-200 ${collapsed ? "lg:ml-[76px]" : "lg:ml-64"}`}>
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Ouvrir le menu"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          {isSuperAdminSpace && (
            <form onSubmit={goToSearch} role="search" className="relative min-w-0 max-w-xl flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <label htmlFor="admin-global-search" className="sr-only">Recherche globale des utilisateurs</label>
              <input
                id="admin-global-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rechercher un utilisateur…"
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </form>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => { setNotificationsOpen((value) => !value); setProfileOpen(false); }}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
            </button>
            {notificationsOpen && (
              <div role="status" className="absolute right-0 top-full z-40 mt-2 w-72 rounded-lg border border-slate-200 bg-white p-4 shadow-lg">
                <p className="font-semibold text-slate-900">Notifications</p>
                <p className="mt-2 text-sm text-slate-500">Aucune nouvelle notification.</p>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => { setProfileOpen((value) => !value); setNotificationsOpen(false); }}
              aria-expanded={profileOpen}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-100"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-800">
                {(user?.name || user?.user_pseudo || "A").slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden max-w-36 truncate text-left text-sm font-medium text-slate-700 sm:block">
                {user?.name || user?.user_pseudo || workspaceName}
              </span>
              <ChevronDown className="hidden h-4 w-4 text-slate-500 sm:block" aria-hidden="true" />
            </button>
            {profileOpen && (
              <div className="absolute right-0 top-full z-40 mt-2 w-52 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                <p className="truncate px-3 py-2 text-xs text-slate-500">{user?.user_email || user?.email || "Compte administrateur"}</p>
                <button
                  type="button"
                  onClick={async () => {
                    await logout?.();
                    navigate("/connexion", { replace: true });
                  }}
                  className="w-full rounded-md px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
                >
                  Se déconnecter
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const AdminLayout = () => (
  <QueryClientProvider client={queryClient}>
    <LayoutContent />
  </QueryClientProvider>
);

export default AdminLayout;
