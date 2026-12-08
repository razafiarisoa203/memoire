import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { DatabaseBackup, RotateCcw } from "lucide-react";
import { adminApi, normalizeList } from "../api/adminApi";
import { EmptyState, ErrorNotice, LoadingState, PageHeader, Panel, StatusBadge } from "../components/AdminUI";

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(date);
};

const BackupsPage = () => {
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState("");
  const query = useQuery({ queryKey: ["admin", "backups"], queryFn: adminApi.getBackups });
  const rows = normalizeList(query.data);
  const mutation = useMutation({
    mutationFn: ({ action, id }) => action === "restore" ? adminApi.restoreBackup(id) : adminApi.createBackup(),
    onSuccess: async (_, variables) => {
      setNotice(variables.action === "restore" ? "La demande de restauration a été envoyée." : "La sauvegarde a été créée.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "backups"] });
    },
  });

  const createBackup = () => {
    if (window.confirm("Créer une sauvegarde maintenant ?")) mutation.mutate({ action: "create" });
  };
  const restore = (backup) => {
    const name = backup.name || backup.id;
    if (!window.confirm(`Restaurer « ${name} » ? Les données actuelles pourraient être remplacées.`)) return;
    if (!window.confirm("Deuxième confirmation : cette opération peut remplacer les données actuelles. Continuer ?")) return;
    mutation.mutate({ action: "restore", id: backup.id });
  };

  return (
    <>
      <PageHeader
        title="Sauvegarde"
        description="Consultez les sauvegardes disponibles et demandez une nouvelle copie."
        actions={<button type="button" onClick={createBackup} disabled={mutation.isPending} className="admin-button-primary"><DatabaseBackup className="h-4 w-4" aria-hidden="true" /> Sauvegarder maintenant</button>}
      />
      {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {query.isError && <ErrorNotice error={query.error} onRetry={() => query.refetch()} />}
      {mutation.isError && <ErrorNotice error={mutation.error} />}
      <Panel title="Historique des sauvegardes" description="Vérifiez la date, la taille et la disponibilité des archives.">
        {query.isPending ? <LoadingState label="Chargement des sauvegardes…" /> : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead><tr><th>Nom</th><th>Date de création</th><th>Taille</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody>
                {rows.map((backup, index) => (
                  <tr key={backup.id || index}>
                    <td className="font-medium text-slate-800">{backup.name || "Sauvegarde"}</td>
                    <td>{formatDate(backup.createdAt || backup.created_at || backup.date)}</td>
                    <td>{backup.size || "—"}</td>
                    <td><StatusBadge status={backup.status || "Disponible"} /></td>
                    <td>
                      <button type="button" disabled={mutation.isPending || String(backup.status).toLowerCase() === "restauration en cours"} onClick={() => restore(backup)} className="admin-button-secondary">
                        <RotateCcw className="h-4 w-4" aria-hidden="true" /> Restaurer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && !query.isError && <EmptyState>Aucune sauvegarde disponible.</EmptyState>}
          </div>
        )}
      </Panel>
      <p className="mt-4 text-xs text-slate-500">
        L’endpoint de restauration n’étant pas spécifié, la demande utilise POST /admin/sauvegardes avec l’action « restaurer ». À confirmer avec le contrat du serveur.
      </p>
    </>
  );
};

export default BackupsPage;
