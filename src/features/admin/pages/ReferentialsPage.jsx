import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { adminApi, normalizeList } from "../api/adminApi";
import { DataTable, ErrorNotice, LoadingState, Modal, PageHeader, Panel, StatusBadge } from "../components/AdminUI";

const TABS = [
  { key: "quartiers", label: "Quartiers" },
  { key: "types_infrastructures", label: "Types d’infrastructures" },
  { key: "secteurs", label: "Secteurs" },
  { key: "statuts", label: "Statuts" },
  { key: "types_financement", label: "Types de financement" },
];

const ReferentialsTable = ({ rows }) => (
  <DataTable
    columns={[
      { key: "name", label: "Nom", render: (row) => <span className="font-medium text-slate-800">{row.name || row.label || row.value || "—"}</span> },
      { key: "status", label: "Statut", render: (row) => <StatusBadge status={row.active === false ? "Inactif" : "Actif"} /> },
    ]}
    rows={rows}
    rowKey={(row) => row.id || row.code}
    emptyMessage="Ce référentiel ne contient encore aucune valeur."
  />
);

const ReferentialsPage = () => {
  const [type, setType] = useState(TABS[0].key);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [notice, setNotice] = useState("");
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin", "referentials", type],
    queryFn: () => adminApi.getReferential(type),
  });
  const rows = normalizeList(query.data);
  const mutation = useMutation({
    mutationFn: (values) => adminApi.createReferentialItem(type, values),
    onSuccess: async () => {
      setName("");
      setFormOpen(false);
      setNotice("La valeur a été ajoutée au référentiel.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "referentials", type] });
    },
  });

  const submit = (event) => {
    event.preventDefault();
    const value = name.trim();
    if (!value) return;
    mutation.mutate({ name: value, active: true });
  };

  return (
    <>
      <PageHeader title="Référentiels" description="Consultez les valeurs partagées par les formulaires et les tableaux de bord." />
      {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {query.isError && <ErrorNotice error={query.error} onRetry={() => query.refetch()} />}
      {mutation.isError && <ErrorNotice error={mutation.error} />}
      <Panel>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Types de référentiels" className="flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <button
                type="button"
                role="tab"
                aria-selected={type === tab.key}
                key={tab.key}
                onClick={() => { setType(tab.key); setNotice(""); }}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${type === tab.key ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => { setName(""); setFormOpen(true); }} className="admin-button-primary">
            <Plus className="h-4 w-4" aria-hidden="true" /> Ajouter une valeur
          </button>
        </div>

        <p className="mb-4 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-900">
          L’API fournie permet la consultation et l’ajout. Les opérations de modification et de suppression nécessitent des endpoints complémentaires.
        </p>

        {query.isPending ? <LoadingState label="Chargement du référentiel…" /> : query.isError ? null : (
          <ReferentialsTable rows={rows} />
        )}
      </Panel>

      {formOpen && (
        <Modal title={`Ajouter : ${TABS.find((tab) => tab.key === type)?.label}`} onClose={() => setFormOpen(false)} size="max-w-md">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="referential-name" className="mb-1 block text-sm font-medium text-slate-700">Nom de la valeur</label>
              <input id="referential-name" autoFocus required value={name} onChange={(event) => setName(event.target.value)} className="admin-field" />
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setFormOpen(false)} className="admin-button-secondary">Annuler</button>
              <button type="submit" disabled={mutation.isPending || !name.trim()} className="admin-button-primary">
                {mutation.isPending ? "Ajout…" : "Ajouter"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
};

export default ReferentialsPage;
