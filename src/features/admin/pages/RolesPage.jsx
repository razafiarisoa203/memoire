import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { adminApi, normalizeList, normalizeObject } from "../api/adminApi";
import { ErrorNotice, LoadingState, PageHeader, Panel } from "../components/AdminUI";
import { normalizeRoleOptions } from "../utils/roleOptions";

const RolesPage = () => {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["admin", "roles"], queryFn: adminApi.getRoles });
  const applicationRolesQuery = useQuery({
    queryKey: ["admin", "application-roles"],
    queryFn: adminApi.getApplicationRoles,
  });
  const data = normalizeObject(query.data);
  const applicationRoleOptions = useMemo(
    () => normalizeRoleOptions(normalizeList(applicationRolesQuery.data)),
    [applicationRolesQuery.data],
  );
  const apiRoles = Array.isArray(data.roles)
    ? data.roles.map((role) => typeof role === "string" ? role : role.role_slug || role.role_name || role.name).filter(Boolean)
    : [];
  const roles = [...new Set([...apiRoles, ...applicationRoleOptions.map((role) => role.code)])];
  const [permissions, setPermissions] = useState([]);
  const [notice, setNotice] = useState("");
  const hasPermissionMatrix = Array.isArray(data.permissions) || Array.isArray(data.permissions_matrix);

  useEffect(() => {
    const roleData = normalizeObject(query.data);
    const source = roleData.permissions || roleData.permissions_matrix || [];
    setPermissions(Array.isArray(source) ? source : []);
  }, [query.data]);

  const saveMutation = useMutation({
    mutationFn: adminApi.updateRoles,
    onSuccess: async () => {
      setNotice("Les droits ont été enregistrés.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "roles"] });
    },
  });

  const togglePermission = (permissionCode, role) => {
    setPermissions((current) => current.map((permission) => (
      permission.code === permissionCode
        ? { ...permission, grants: { ...permission.grants, [role]: !permission.grants[role] } }
        : permission
    )));
    setNotice("");
  };

  return (
    <>
      <PageHeader title="Rôles et droits" description="Configurez les permissions métier attribuées à chaque rôle." />
      {applicationRolesQuery.isError && <ErrorNotice error={applicationRolesQuery.error} onRetry={() => applicationRolesQuery.refetch()} />}
      {applicationRolesQuery.isSuccess && !applicationRoleOptions.length && (
        <p role="status" className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Aucun rôle n’est configuré pour l’application 65 ; la modification des droits est désactivée.
        </p>
      )}
      {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {query.isError && <ErrorNotice error={query.error} onRetry={() => query.refetch()} />}
      {saveMutation.isError && <ErrorNotice error={saveMutation.error} />}
      <Panel
        title="Matrice des permissions"
        description="Attribuez à chaque rôle uniquement les permissions nécessaires à ses fonctions."
        action={
          <button type="button" disabled={saveMutation.isPending || query.isPending || query.isError || applicationRolesQuery.isPending || applicationRolesQuery.isError || !applicationRoleOptions.length || !hasPermissionMatrix} onClick={() => saveMutation.mutate({ roles, permissions })} className="admin-button-primary">
            <Save className="h-4 w-4" aria-hidden="true" />
            {saveMutation.isPending ? "Enregistrement…" : "Enregistrer"}
          </button>
        }
      >
        {!hasPermissionMatrix && !query.isPending && !query.isError && (
          <p role="status" className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            L’API n’a pas renvoyé la matrice actuelle ; l’enregistrement est désactivé pour éviter d’écraser des droits inconnus.
          </p>
        )}
        {query.isPending ? <LoadingState label="Chargement des droits…" /> : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col" className="min-w-60">Permission</th>
                  {roles.map((role) => <th scope="col" key={role} className="text-center">{role}</th>)}
                </tr>
              </thead>
              <tbody>
                {permissions.map((permission) => (
                  <tr key={permission.code}>
                    <th scope="row" className="font-medium text-slate-800">
                      <span className="block">{permission.label || permission.description || permission.code}</span>
                      <code className="mt-1 block text-xs font-normal text-slate-500">{permission.code}</code>
                    </th>
                    {roles.map((role) => (
                      <td key={role} className="text-center">
                        <input
                          type="checkbox"
                          checked={Boolean(permission.grants?.[role])}
                          onChange={() => togglePermission(permission.code, role)}
                          aria-label={`${permission.label || permission.code} — ${role}`}
                          className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
};

export default RolesPage;
