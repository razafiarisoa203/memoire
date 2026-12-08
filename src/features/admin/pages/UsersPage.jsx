import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { KeyRound, Pencil, Plus, Search, UserRoundCheck, UserRoundX } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { adminApi, normalizeList } from "../api/adminApi";
import { EmptyState, ErrorNotice, FieldError, LoadingState, Modal, PageHeader, Panel, StatusBadge } from "../components/AdminUI";
import { getUserRoleValue, isBdluRole, normalizeRoleOptions } from "../utils/roleOptions";
import { getAllUsers } from "../../../services/api/userService";

const SECTORS = ["ROUTIER", "INFRASTRUCTURES", "ENVIRONNEMENT", "ASSAINISSEMENT", "MARCHE"];

const createUserSchema = (roleOptions) => z.object({
  name: z.string().trim().min(2, "Saisissez au moins deux caractères."),
  email: z.string().trim().email("Saisissez une adresse courriel valide."),
  role: z.string().min(1, "Sélectionnez un rôle."),
  sector: z.string().optional(),
  status: z.enum(["ACTIF", "INACTIF"]),
}).superRefine((values, context) => {
  if (isBdluRole(values.role, roleOptions) && !values.sector) {
    context.addIssue({ code: "custom", path: ["sector"], message: "Le secteur est obligatoire pour le rôle BDLU." });
  }
});

const UserForm = ({ user, roleOptions, onClose, onSave, saving }) => {
  const defaultRole = roleOptions.find((role) => role.code === "BDLU")?.value || roleOptions[0]?.value || "";
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createUserSchema(roleOptions)),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      role: user?.role || defaultRole,
      sector: user?.sector || "",
      status: user?.status || "ACTIF",
    },
  });
  const selectedRole = watch("role");

  return (
    <Modal title={user ? "Modifier un utilisateur" : "Créer un utilisateur"} onClose={onClose}>
      <form className="space-y-4" onSubmit={handleSubmit((values) => onSave({
        ...values,
        sector: isBdluRole(values.role, roleOptions) ? values.sector : "",
      }))}>
        <div>
          <label htmlFor="admin-user-name" className="mb-1 block text-sm font-medium text-slate-700">Nom complet</label>
          <input id="admin-user-name" autoComplete="name" {...register("name")} className="admin-field" />
          <FieldError>{errors.name?.message}</FieldError>
        </div>
        <div>
          <label htmlFor="admin-user-email" className="mb-1 block text-sm font-medium text-slate-700">Courriel</label>
          <input id="admin-user-email" type="email" autoComplete="email" {...register("email")} className="admin-field" />
          <FieldError>{errors.email?.message}</FieldError>
        </div>
        <div>
          <label htmlFor="admin-user-role" className="mb-1 block text-sm font-medium text-slate-700">Rôle</label>
          <select
            id="admin-user-role"
            {...register("role", {
              onChange: (event) => {
                if (!isBdluRole(event.target.value, roleOptions)) setValue("sector", "");
              },
            })}
            className="admin-field"
          >
            {roleOptions.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
          </select>
          <FieldError>{errors.role?.message}</FieldError>
        </div>
        {isBdluRole(selectedRole, roleOptions) && (
          <div>
            <label htmlFor="admin-user-sector" className="mb-1 block text-sm font-medium text-slate-700">Secteur technique <span aria-hidden="true">*</span></label>
            <select id="admin-user-sector" {...register("sector")} className="admin-field">
              <option value="">Choisir un secteur</option>
              {SECTORS.map((sector) => <option key={sector} value={sector}>{sector}</option>)}
            </select>
            <FieldError>{errors.sector?.message}</FieldError>
          </div>
        )}
        <div>
          <label htmlFor="admin-user-status" className="mb-1 block text-sm font-medium text-slate-700">Statut</label>
          <select id="admin-user-status" {...register("status")} className="admin-field">
            <option value="ACTIF">Actif</option>
            <option value="INACTIF">Inactif</option>
          </select>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button type="button" onClick={onClose} className="admin-button-secondary">Annuler</button>
          <button type="submit" disabled={saving} className="admin-button-primary">{saving ? "Enregistrement…" : "Enregistrer"}</button>
        </div>
      </form>
    </Modal>
  );
};

const getUserRoles = (user) => [
  ...(Array.isArray(user.roles) ? user.roles : user.roles ? [user.roles] : []),
  ...(Array.isArray(user.appUserRoles) ? user.appUserRoles : []),
  ...(Array.isArray(user.userRoles) ? user.userRoles : []),
  ...(user.role ? [user.role] : []),
  ...(user.role_name ? [{ role_name: user.role_name }] : []),
  ...(user.role_slug ? [{ role_slug: user.role_slug }] : []),
];
const getUserRoleLabel = (entry) => {
  const role = entry?.role || entry;
  const value = typeof role === "string"
    ? role
    : role?.role_name || role?.name || role?.role_slug || role?.slug;
  return typeof value === "string" ? value : "";
};
const getUserRole = (user) => {
  const roles = [...new Set(getUserRoles(user).map(getUserRoleLabel).filter(Boolean))];
  return roles.join(", ") || "—";
};
const getUserStatus = (user) => {
  const status = user.status ?? user.user_status ?? user.active;
  if (typeof status === "boolean") return status ? "ACTIF" : "INACTIF";
  if (typeof status === "number") {
    if (status === 1) return "ACTIF";
    if (status === 0) return "INACTIF";
  }
  if (status !== undefined && status !== null) {
    const normalized = String(status).toUpperCase();
    if (["ACTIF", "ACTIVE", "ENABLED", "ACTIVÉ", "TRUE", "1"].includes(normalized)) {
      return "ACTIF";
    }
    if (["INACTIF", "INACTIVE", "DISABLED", "DÉSACTIVÉ", "FALSE", "0"].includes(normalized)) {
      return "INACTIF";
    }
    return String(status);
  }
  return "INCONNU";
};
const getAccountId = (user) => user.user_id ?? user.account_id;
const getUserName = (user) =>
  user.name ||
  [user.first_name || user.citizen_name, user.last_name || user.citizen_lastname].filter(Boolean).join(" ") ||
  user.user_pseudo ||
  "—";
const getUserEmail = (user) => user.email || user.user_email || user.citizen_email || "—";
const formatDate = (date) => {
  if (!date) return "Jamais";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? String(date) : new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(parsed);
};

const UsersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [editingUser, setEditingUser] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const queryClient = useQueryClient();
  const pageSize = 10;
  const rolesQuery = useQuery({
    queryKey: ["admin", "application-roles"],
    queryFn: adminApi.getApplicationRoles,
  });
  const fetchedRoleOptions = useMemo(
    () => normalizeRoleOptions(normalizeList(rolesQuery.data)),
    [rolesQuery.data],
  );
  const roleOptions = fetchedRoleOptions;

  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";
    setSearch((current) => current === urlSearch ? current : urlSearch);
  }, [searchParams]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setSearchParams((current) => {
        if (search.trim()) current.set("search", search.trim());
        else current.delete("search");
        return current;
      }, { replace: true });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search, setSearchParams]);

  const filters = useMemo(() => ({
    search: search.trim(),
    role: role || undefined,
    status: status || undefined,
  }), [role, search, status]);

  const query = useQuery({
    queryKey: ["superadmin", "users"],
    queryFn: getAllUsers,
  });
  const result = useMemo(() => {
    const allUsers = Array.isArray(query.data) ? query.data : [];
    const filteredUsers = allUsers.filter((user) => {
      if (!user) return false;
      const searchTerm = filters.search.toLowerCase();
      const matchesSearch = !searchTerm ||
        `${getUserName(user)} ${getUserEmail(user)}`.toLowerCase().includes(searchTerm);
      const matchesRole = !filters.role || getUserRoles(user).some((assignedRole) =>
        String(getUserRoleValue({ ...user, role: assignedRole }, roleOptions)) === String(filters.role)
      );
      const matchesStatus = !filters.status || getUserStatus(user) === filters.status;
      return matchesSearch && matchesRole && matchesStatus;
    });

    return {
      items: filteredUsers.slice((page - 1) * pageSize, page * pageSize),
      total: filteredUsers.length,
    };
  }, [filters, page, pageSize, query.data, roleOptions]);

  const saveMutation = useMutation({
    mutationFn: ({ id, values }) => id ? adminApi.updateUser(id, values) : adminApi.createUser(values),
    onSuccess: async () => {
      setModalOpen(false);
      setEditingUser(null);
      setNotice("Utilisateur enregistré avec succès.");
      await queryClient.invalidateQueries({ queryKey: ["superadmin", "users"] });
    },
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, data }) => adminApi.updateUser(id, data),
    onSuccess: async (_, variables) => {
      setNotice(variables.notice);
      await queryClient.invalidateQueries({ queryKey: ["superadmin", "users"] });
    },
  });

  const openEdit = (user) => {
    setEditingUser({
      ...user,
      name: getUserName(user),
      email: getUserEmail(user),
      role: getUserRoleValue({ ...user, role: getUserRoles(user)[0] }, roleOptions),
      sector: user.sector || user.sector_name || "",
      status: getUserStatus(user),
    });
    setModalOpen(true);
    setNotice("");
  };

  const toggleStatus = (user) => {
    const active = String(getUserStatus(user)).toUpperCase() === "ACTIF";
    const nextStatus = active ? "INACTIF" : "ACTIF";
    if (!window.confirm(`Confirmer la ${active ? "désactivation" : "activation"} de ${getUserName(user)} ?`)) return;
    actionMutation.mutate({
      id: getAccountId(user),
      data: { status: nextStatus },
      notice: `Compte ${active ? "désactivé" : "activé"}.`,
    });
  };

  const resetPassword = (user) => {
    if (!window.confirm(`Demander la réinitialisation du mot de passe de ${getUserName(user)} ?`)) return;
    actionMutation.mutate({
      id: getAccountId(user),
      data: { action: "reset_password" },
      notice: "Demande de réinitialisation envoyée.",
    });
  };

  const columns = result.items;
  const totalPages = Math.max(1, Math.ceil(result.total / pageSize));

  return (
    <>
      <PageHeader
        title="Utilisateurs"
        description="Gérez les comptes et leurs accès aux espaces de la plateforme."
        actions={<button type="button" disabled={rolesQuery.isPending || rolesQuery.isError || !roleOptions.length} onClick={() => { setEditingUser(null); setModalOpen(true); setNotice(""); }} className="admin-button-primary"><Plus className="h-4 w-4" /> Ajouter un utilisateur</button>}
      />
      {rolesQuery.isError && <ErrorNotice error={rolesQuery.error} onRetry={() => rolesQuery.refetch()} />}
      {rolesQuery.isSuccess && !roleOptions.length && (
        <p role="status" className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Aucun rôle n’est configuré pour l’application 65 ; la création et la modification des utilisateurs sont désactivées.
        </p>
      )}
      {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {query.isError && <ErrorNotice error={query.error} onRetry={() => query.refetch()} />}
      {saveMutation.isError && <ErrorNotice error={saveMutation.error} />}
      {actionMutation.isError && <ErrorNotice error={actionMutation.error} />}

      <Panel>
        <div className="mb-4 grid gap-3 md:grid-cols-[minmax(220px,1fr)_200px_180px]">
          <label className="relative block">
            <span className="sr-only">Rechercher un utilisateur</span>
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nom ou courriel" className="admin-field pl-9" />
          </label>
          <label>
            <span className="sr-only">Filtrer par rôle</span>
            <select value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }} className="admin-field">
              <option value="">Tous les rôles</option>
              {roleOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Filtrer par statut</span>
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="admin-field">
              <option value="">Tous les statuts</option>
              <option value="ACTIF">Actif</option>
              <option value="INACTIF">Inactif</option>
            </select>
          </label>
        </div>

        {query.isPending ? <LoadingState label="Chargement des utilisateurs…" /> : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Nom</th><th scope="col">Courriel</th><th scope="col">Rôle</th>
                  <th scope="col">Secteur</th><th scope="col">Statut</th><th scope="col">Dernière connexion</th><th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {columns.map((user, index) => {
                  const userId = user.id ?? user.user_id ?? index;
                  const userStatus = getUserStatus(user);
                  const active = userStatus === "ACTIF";
                  const accountId = getAccountId(user);
                  const canChangeStatus = userStatus === "ACTIF" || userStatus === "INACTIF";
                  return (
                    <tr key={userId}>
                      <td className="font-medium text-slate-900">{getUserName(user)}</td>
                      <td>{getUserEmail(user)}</td>
                      <td>{getUserRole(user)}</td>
                      <td>{user.sector || user.sector_name || "—"}</td>
                      <td><StatusBadge status={userStatus === "ACTIF" ? "Actif" : userStatus === "INACTIF" ? "Inactif" : userStatus} /></td>
                      <td>{formatDate(user.lastLogin || user.last_login || user.last_connection)}</td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button type="button" aria-label={`Modifier ${getUserName(user)}`} title="Modifier" disabled={!accountId || rolesQuery.isPending || rolesQuery.isError || !roleOptions.length} onClick={() => openEdit(user)} className="admin-icon-button"><Pencil className="h-4 w-4" /></button>
                          <button type="button" aria-label={`${active ? "Désactiver" : "Activer"} ${getUserName(user)}`} title={canChangeStatus ? active ? "Désactiver" : "Activer" : "Statut de compte indisponible"} disabled={!accountId || !canChangeStatus || actionMutation.isPending} onClick={() => toggleStatus(user)} className="admin-icon-button">
                            {active ? <UserRoundX className="h-4 w-4" /> : <UserRoundCheck className="h-4 w-4" />}
                          </button>
                          <button type="button" aria-label={`Réinitialiser le mot de passe de ${getUserName(user)}`} title="Réinitialiser le mot de passe" disabled={!accountId || actionMutation.isPending} onClick={() => resetPassword(user)} className="admin-icon-button"><KeyRound className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!columns.length && !query.isError && <EmptyState>Aucun utilisateur ne correspond à ces filtres.</EmptyState>}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
              <p className="text-slate-500">{result.total} utilisateur(s) · Page {page} sur {totalPages}</p>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1 || query.isFetching} onClick={() => setPage((value) => value - 1)} className="admin-button-secondary">Précédent</button>
                <button type="button" disabled={page >= totalPages || query.isFetching} onClick={() => setPage((value) => value + 1)} className="admin-button-secondary">Suivant</button>
              </div>
            </div>
          </div>
        )}
      </Panel>

      {modalOpen && (
        <UserForm
          user={editingUser}
          roleOptions={roleOptions}
          saving={saveMutation.isPending}
          onClose={() => { setModalOpen(false); setEditingUser(null); }}
          onSave={(values) => saveMutation.mutate({ id: editingUser ? getAccountId(editingUser) : undefined, values })}
        />
      )}
    </>
  );
};

export default UsersPage;
