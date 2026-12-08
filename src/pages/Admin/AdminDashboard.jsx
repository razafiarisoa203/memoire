import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  KeyRound,
  Search,
  Shield,
  UserRound,
  Users,
} from "lucide-react";
import { toast } from "react-toastify";

import DataTable from "../../components/dashboard/DataTable";
import StatCard from "../../components/dashboard/StatCard";
import StatusBadge from "../../components/dashboard/StatusBadge";
import HeaderDashboard from "../../components/HeaderDashboard";
import RolesList from "../../components/Roles/RolesList";
import Sidebar from "../../components/Sidebar";
import { useCitizenPhotos } from "../../hooks/useCitizenPhotos";
import { roleService } from "../../services/api/roleService";
import { getUsers } from "../../services/api/userService";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const limit = 10;

  const [roles, setRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [roleToAdd, setRoleToAdd] = useState("");
  const [roleActionLoading, setRoleActionLoading] = useState(false);
  const [profileUser, setProfileUser] = useState(null);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 1024);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const photos = useCitizenPhotos(users);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setIsSidebarOpen(false);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const loadRoles = async () => {
      try {
        const rolesData = await roleService.getRoles();
        setRoles(rolesData || []);
      } catch (error) {
        console.error("Erreur chargement rôles:", error);
        toast.error("Erreur lors du chargement des rôles");
      } finally {
        setRolesLoading(false);
      }
    };

    loadRoles();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const extractUsersList = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.users)) return response.users;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.users?.data)) return response.users.data;
    if (Array.isArray(response?.data?.users)) return response.data.users;
    if (Array.isArray(response?.data?.items)) return response.data.items;
    return [];
  };

  const fetchUsersData = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) setLoading(true);
        const response = await getUsers(page, limit, debouncedSearchTerm);
        const rawList = extractUsersList(response);
        const formattedUsers = rawList.map((user) => user?._raw || user);

        setUsers(formattedUsers);
        setProfileUser((previous) => {
          if (!previous) return null;
          const targetId = previous.user_id || previous.id;
          return (
            formattedUsers.find(
              (user) => (user.user_id || user.id) === targetId
            ) || previous
          );
        });

        const totalCount =
          response?.total ?? response?.data?.total ?? formattedUsers.length;
        const newPagination = {
          page: response?.page || response?.data?.page || page,
          limit: response?.limit || response?.data?.limit || limit,
          total: totalCount,
          totalPages:
            response?.totalPages ||
            response?.data?.totalPages ||
            Math.ceil(totalCount / limit) ||
            1,
        };

        setPagination((previous) =>
          previous.page === newPagination.page &&
          previous.limit === newPagination.limit &&
          previous.total === newPagination.total &&
          previous.totalPages === newPagination.totalPages
            ? previous
            : newPagination
        );
      } catch (error) {
        console.error("Erreur chargement utilisateurs:", error);
        toast.error("Erreur lors du chargement des utilisateurs");
      } finally {
        if (showLoader) setLoading(false);
      }
    },
    [page, limit, debouncedSearchTerm]
  );

  useEffect(() => {
    fetchUsersData();
  }, [fetchUsersData]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setProfileUser(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const availableRoles = useMemo(() => {
    if (!Array.isArray(roles) || !profileUser) return [];
    const assignedIds = (profileUser?.appUserRoles || [])
      .filter(
        (userRole) =>
          userRole?.role?.role_id !== undefined &&
          userRole?.role?.role_id !== null
      )
      .map((userRole) => userRole.role.role_id.toString());

    return roles.filter(
      (role) =>
        role?.role_id !== undefined &&
        !assignedIds.includes(role.role_id.toString())
    );
  }, [roles, profileUser]);

  const handleRemoveRole = async (userId, roleId) => {
    if (roleActionLoading) return;
    try {
      setRoleActionLoading(true);
      await roleService.removeUserRoles(userId, [roleId]);
      toast.success("Rôle retiré avec succès");
      await fetchUsersData(false);
    } catch (error) {
      toast.error(
        `Erreur: ${
          error?.response?.data?.message || "Impossible de retirer le rôle"
        }`
      );
    } finally {
      setRoleActionLoading(false);
    }
  };

  const handleAddRoleModal = async () => {
    if (!profileUser || !roleToAdd) return;
    const userId = profileUser.user_id || profileUser.id;

    try {
      setRoleActionLoading(true);
      await roleService.assignUserRoles(userId, [parseInt(roleToAdd, 10)]);
      toast.success("Rôle ajouté avec succès");
      setRoleToAdd("");
      await fetchUsersData(false);
    } catch (error) {
      toast.error(
        `Erreur: ${
          error?.response?.data?.message || "Impossible d'ajouter le rôle"
        }`
      );
    } finally {
      setRoleActionLoading(false);
    }
  };

  const toggleSidebar = () => setIsSidebarOpen((previous) => !previous);
  const profileUserId = profileUser?.user_id || profileUser?.id;
  const profilePhotoUrl = profileUser?.id_citizen
    ? photos[profileUser.id_citizen]
    : null;

  const menuItems = [
    {
      key: "users",
      activeKey: activeTab,
      title: "Utilisateurs",
      icon: <Users className="h-5 w-5" />,
      onClick: () => setActiveTab("users"),
    },
    {
      key: "roles",
      activeKey: activeTab,
      title: "Rôles",
      icon: <Shield className="h-5 w-5" />,
      onClick: () => setActiveTab("roles"),
    },
    {
      key: "permissions",
      activeKey: activeTab,
      title: "Permissions",
      icon: <KeyRound className="h-5 w-5" />,
      onClick: () => setActiveTab("permissions"),
    },
  ];

  const userColumns = [
    {
      key: "user",
      label: "Utilisateur",
      render: (user) => {
        const photoUrl = user?.id_citizen ? photos[user.id_citizen] : null;
        return (
          <div className="flex min-w-48 items-center gap-3">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt=""
                className="h-10 w-10 rounded-full object-cover ring-1 ring-slate-200"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <UserRound className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
            <span className="font-medium text-slate-900">
              {user?.user_pseudo || user?.username || "Non défini"}
            </span>
          </div>
        );
      },
    },
    {
      key: "email",
      label: "Email",
      render: (user) => user?.user_email || user?.email || "—",
    },
    {
      key: "phone",
      label: "Téléphone",
      render: (user) =>
        user?.user_phone || user?.phone || "Non défini",
    },
    {
      key: "roles",
      label: "Rôles",
      render: (user) => {
        const userRoles = user?.appUserRoles || [];
        if (userRoles.length === 0) {
          return <span className="text-xs text-slate-400">Aucun rôle</span>;
        }

        return (
          <div className="flex max-w-sm flex-wrap gap-1.5">
            {userRoles.map((userRole, index) => {
              const roleId = userRole?.role?.role_id;
              if (!roleId) return null;
              const roleName = userRole?.role?.role_name || "Inconnu";

              return (
                <span
                  key={`${roleId}-${index}`}
                  className="inline-flex items-center gap-1"
                >
                  <StatusBadge variant="success">{roleName}</StatusBadge>
                  <button
                    type="button"
                    onClick={() =>
                      handleRemoveRole(user.user_id || user.id, roleId)
                    }
                    disabled={roleActionLoading}
                    className="rounded-full px-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                    aria-label={`Retirer le rôle ${roleName}`}
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (user) => (
        <button
          type="button"
          onClick={() => {
            setProfileUser(user);
            setRoleToAdd("");
          }}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
          aria-label={`Voir le profil de ${
            user?.user_pseudo || user?.username || "l'utilisateur"
          }`}
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
        </button>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        isSidebarOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
        isMobile={isMobile}
        menuItems={menuItems}
        roleLabel="Administration"
        isCollapsed={isSidebarCollapsed}
        onToggleCollapsed={() =>
          setIsSidebarCollapsed((previous) => !previous)
        }
        topOffset="top-16"
      />

      {isMobile && isSidebarOpen && (
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Fermer le menu"
          className="fixed inset-0 z-30 bg-slate-950/30"
        />
      )}

      <div
        className={`min-h-screen transition-[margin] duration-300 ${
          isMobile
            ? "ml-0"
            : isSidebarCollapsed
              ? "lg:ml-20"
              : "lg:ml-64"
        }`}
      >
        <HeaderDashboard
          title="Administration"
          roleLabel="Admin"
          isMobile={isMobile}
          isSidebarOpen={isSidebarOpen}
          toggleSidebar={toggleSidebar}
        />

        <main className="mx-auto max-w-7xl px-4 pb-12 pt-24 sm:px-6 lg:px-8">
          <div className="mb-7">
            <p className="text-sm font-medium text-emerald-700">
              Espace de pilotage
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Vue d’ensemble
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Gérez les utilisateurs et les rôles enregistrés dans MATAC.
            </p>
          </div>

          <section
            aria-label="Indicateurs d'administration"
            className="mb-8 grid gap-4 sm:grid-cols-2"
          >
            <StatCard
              label="Utilisateurs"
              value={pagination.total}
              description="Total communiqué par le service utilisateurs"
              icon={Users}
              accent="blue"
            />
            <StatCard
              label="Rôles"
              value={rolesLoading ? "…" : roles.length}
              description="Rôles MATAC chargés"
              icon={Shield}
              accent="violet"
            />
          </section>

          {activeTab === "users" && (
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    Gestion des utilisateurs
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Consultez les comptes et leurs rôles attribués.
                  </p>
                </div>
                <span className="text-sm text-slate-500">
                  {pagination.total} utilisateur(s) au total
                </span>
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  setDebouncedSearchTerm(searchTerm);
                  setPage(1);
                }}
                className="mb-4 flex max-w-lg"
              >
                <label htmlFor="admin-user-search" className="sr-only">
                  Rechercher un utilisateur
                </label>
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-user-search"
                    type="search"
                    placeholder="Rechercher un utilisateur..."
                    className="w-full rounded-l-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-r-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
                >
                  Rechercher
                </button>
              </form>

              <DataTable
                columns={userColumns}
                rows={users}
                rowKey={(user, index) =>
                  user?.user_id || user?.id || user?.id_citizen || index
                }
                loading={loading}
                emptyMessage="Aucun utilisateur trouvé."
              />

              {!loading && pagination.totalPages > 1 && (
                <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-500">
                    Page {pagination.page} sur {pagination.totalPages} ·{" "}
                    {pagination.total} utilisateurs
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={pagination.page <= 1}
                      onClick={() =>
                        setPage((previous) => Math.max(1, previous - 1))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Précédent
                    </button>
                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() =>
                        setPage((previous) =>
                          Math.min(pagination.totalPages, previous + 1)
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Suivant
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {activeTab === "roles" && (
            <section className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm sm:p-4">
              <RolesList />
            </section>
          )}

          {activeTab === "permissions" && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-100">
                  <KeyRound className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    Gestion des permissions
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Cette fonctionnalité n’est pas encore disponible dans
                    l’application.
                  </p>
                </div>
              </div>
            </section>
          )}

          <section className="mt-8">
            <h3 className="text-base font-semibold text-slate-900">
              Accès rapides
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setActiveTab("users")}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <span>
                  <span className="block text-sm font-semibold text-slate-800">
                    Utilisateurs
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Rechercher et consulter les comptes
                  </span>
                </span>
                <Users className="h-5 w-5 text-emerald-700" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("roles")}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <span>
                  <span className="block text-sm font-semibold text-slate-800">
                    Rôles
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Consulter ou gérer les rôles MATAC
                  </span>
                </span>
                <Shield className="h-5 w-5 text-emerald-700" />
              </button>
            </div>
          </section>
        </main>
      </div>

      {profileUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setProfileUser(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-emerald-700">
                  Administration
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">
                  Détails de l’utilisateur
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setProfileUser(null)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Fermer"
              >
                ×
              </button>
            </div>

            <div className="mb-5 flex items-center gap-4">
              {profilePhotoUrl ? (
                <img
                  src={profilePhotoUrl}
                  alt=""
                  className="h-16 w-16 rounded-full object-cover ring-2 ring-slate-100"
                />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <UserRound className="h-8 w-8" />
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-slate-900">
                  {profileUser?.user_pseudo ||
                    profileUser?.username ||
                    "Non défini"}
                </p>
                <p className="truncate text-sm text-slate-500">
                  {profileUser?.user_email || profileUser?.email || "—"}
                </p>
              </div>
            </div>

            <dl className="mb-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 border-y border-slate-100 py-4 text-sm">
              <dt className="font-medium text-slate-500">Téléphone</dt>
              <dd className="text-slate-800">
                {profileUser?.user_phone ||
                  profileUser?.phone ||
                  "Non défini"}
              </dd>
              <dt className="font-medium text-slate-500">ID utilisateur</dt>
              <dd className="break-all font-mono text-xs text-slate-800">
                {profileUserId || "—"}
              </dd>
              <dt className="font-medium text-slate-500">Rôles actuels</dt>
              <dd>
                {Array.isArray(profileUser?.appUserRoles) &&
                profileUser.appUserRoles.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {profileUser.appUserRoles.map((userRole, index) => {
                      const roleId = userRole?.role?.role_id;
                      if (!roleId) return null;
                      const roleName =
                        userRole?.role?.role_name || "Inconnu";

                      return (
                        <span
                          key={`modal-role-${roleId}-${index}`}
                          className="inline-flex items-center gap-1"
                        >
                          <StatusBadge variant="success">
                            {roleName}
                          </StatusBadge>
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveRole(profileUserId, roleId)
                            }
                            disabled={roleActionLoading}
                            className="rounded-full px-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                            aria-label={`Retirer le rôle ${roleName}`}
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <span className="text-slate-400">Aucun rôle attribué</span>
                )}
              </dd>
            </dl>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <label
                htmlFor="admin-add-role"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Ajouter un rôle à cet utilisateur
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <select
                  id="admin-add-role"
                  value={roleToAdd}
                  onChange={(event) => setRoleToAdd(event.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="">Sélectionner un rôle...</option>
                  {rolesLoading ? (
                    <option disabled>Chargement des rôles...</option>
                  ) : availableRoles.length === 0 ? (
                    <option disabled>Tous les rôles sont attribués</option>
                  ) : (
                    availableRoles.map((role) => (
                      <option
                        key={`modal-opt-${role.role_id}`}
                        value={role.role_id}
                      >
                        {role.role_name}
                      </option>
                    ))
                  )}
                </select>
                <button
                  type="button"
                  onClick={handleAddRoleModal}
                  disabled={roleActionLoading || !roleToAdd}
                  className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Ajouter
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
