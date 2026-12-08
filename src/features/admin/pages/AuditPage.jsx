import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { adminApi, normalizeList } from "../api/adminApi";
import { EmptyState, ErrorNotice, LoadingState, PageHeader, Panel } from "../components/AdminUI";

const escapeCsv = (value) => {
  let text = String(value ?? "");
  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};
const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString("fr-FR");
};

const AuditPage = () => {
  const [filters, setFilters] = useState({ from: "", to: "", user: "", action: "", entity: "" });
  const query = useQuery({
    queryKey: ["admin", "audit", filters],
    queryFn: () => adminApi.getAudit({
      from: filters.from || undefined,
      to: filters.to || undefined,
      user: filters.user || undefined,
      action: filters.action || undefined,
      entity: filters.entity || undefined,
    }),
  });
  const allRows = normalizeList(query.data);
  const rows = useMemo(() => allRows.filter((item) => {
    const date = String(item.date || item.createdAt || item.created_at || "").slice(0, 10);
    return (
      (!filters.from || date >= filters.from) &&
      (!filters.to || date <= filters.to) &&
      (!filters.user || String(item.user || item.userName || "").toLowerCase().includes(filters.user.toLowerCase())) &&
      (!filters.action || String(item.action || "").toLowerCase().includes(filters.action.toLowerCase())) &&
      (!filters.entity || String(item.entity || "").toLowerCase().includes(filters.entity.toLowerCase()))
    );
  }), [allRows, filters]);

  const updateFilter = (key) => (event) => setFilters((current) => ({ ...current, [key]: event.target.value }));
  const exportCsv = () => {
    const headers = ["Date", "Utilisateur", "Action", "Entité", "Identifiant", "Détail"];
    const content = [
      headers.map(escapeCsv).join(","),
      ...rows.map((item) => [
        item.date || item.createdAt || item.created_at,
        item.user || item.userName,
        item.action,
        item.entity,
        item.entityId || item.entity_id,
        item.detail || item.description,
      ].map(escapeCsv).join(",")),
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `audit-matac-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader
        title="Journal d’audit"
        description="Consultez et exportez les actions réalisées sur la plateforme."
        actions={<button type="button" onClick={exportCsv} disabled={!rows.length} className="admin-button-primary"><Download className="h-4 w-4" aria-hidden="true" /> Exporter CSV</button>}
      />
      {query.isError && <ErrorNotice error={query.error} onRetry={() => query.refetch()} />}
      <Panel>
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-xs font-medium text-slate-600">Du
            <input type="date" value={filters.from} onChange={updateFilter("from")} className="admin-field mt-1" />
          </label>
          <label className="text-xs font-medium text-slate-600">Au
            <input type="date" value={filters.to} onChange={updateFilter("to")} className="admin-field mt-1" />
          </label>
          <label className="text-xs font-medium text-slate-600">Utilisateur
            <input value={filters.user} onChange={updateFilter("user")} placeholder="Nom" className="admin-field mt-1" />
          </label>
          <label className="text-xs font-medium text-slate-600">Type d’action
            <input value={filters.action} onChange={updateFilter("action")} placeholder="Action" className="admin-field mt-1" />
          </label>
          <label className="text-xs font-medium text-slate-600">Entité
            <input value={filters.entity} onChange={updateFilter("entity")} placeholder="Entité" className="admin-field mt-1" />
          </label>
        </div>
        {query.isPending ? <LoadingState label="Chargement du journal d’audit…" /> : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead><tr><th>Date</th><th>Utilisateur</th><th>Action</th><th>Entité</th><th>Identifiant</th><th>Détail</th></tr></thead>
              <tbody>
                {rows.map((item, index) => (
                  <tr key={item.id || index}>
                    <td className="whitespace-nowrap">{formatDate(item.date || item.createdAt || item.created_at)}</td>
                    <td>{item.user || item.userName || "—"}</td>
                    <td>{item.action || "—"}</td>
                    <td>{item.entity || "—"}</td>
                    <td>{item.entityId || item.entity_id || "—"}</td>
                    <td className="max-w-xs truncate" title={item.detail || item.description}>{item.detail || item.description || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && !query.isError && <EmptyState>Aucune action ne correspond à ces filtres.</EmptyState>}
          </div>
        )}
      </Panel>
    </>
  );
};

export default AuditPage;
