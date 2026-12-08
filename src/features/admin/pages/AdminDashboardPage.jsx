import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  AlertTriangle,
  BriefcaseBusiness,
  ClipboardList,
  Layers3,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { adminApi, normalizeObject } from "../api/adminApi";
import { ErrorNotice, LoadingState, PageHeader, Panel } from "../components/AdminUI";

const COLORS = ["#1d4ed8", "#0f766e", "#d97706", "#7c3aed", "#0891b2", "#db2777"];

const formatDate = (value) => {
  if (!value) return "Jamais";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(date);
};
const toChartRows = (value) => {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") {
    return Object.entries(value).map(([name, count]) => ({ name, value: count }));
  }
  return [];
};

const StatCard = ({ label, value, icon, alert = false }) => (
  <article className={`rounded-xl border bg-white p-5 shadow-sm ${alert && Number(value) > 0 ? "border-red-300" : "border-slate-200"}`}>
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className={`mt-3 text-3xl font-bold ${alert && Number(value) > 0 ? "text-red-700" : "text-slate-900"}`}>{value ?? "—"}</p>
      </div>
      <span className={`rounded-lg p-2.5 ${alert && Number(value) > 0 ? "bg-red-50 text-red-700" : "bg-blue-50 text-blue-800"}`}>
        {icon}
      </span>
    </div>
  </article>
);

const DataQualityCard = ({ data = {} }) => {
  const checks = [
    ["Couches publiées", data.layers],
    ["Géométries invalides", data.invalidGeometries],
    ["Doublons détectés", data.duplicates],
    ["Points hors zone", data.outsideArea],
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {checks.map(([label, value]) => {
        const hasIssue = label !== "Couches publiées" && Number(value) > 0;
        return (
          <div key={label} className={`flex items-center justify-between rounded-lg border px-4 py-3 ${hasIssue ? "border-amber-200 bg-amber-50" : "border-slate-200 bg-slate-50"}`}>
            <span className="text-sm text-slate-700">{label}</span>
            <span className={`font-semibold ${hasIssue ? "text-amber-800" : "text-slate-900"}`}>{value ?? "—"}</span>
          </div>
        );
      })}
    </div>
  );
};

const AdminDashboardPage = ({ showHeader = true }) => {
  const query = useQuery({ queryKey: ["admin", "dashboard"], queryFn: adminApi.getDashboard });
  const resolvedData = normalizeObject(query.data);
  const data = resolvedData.dashboard || resolvedData;
  const kpis = data.kpis || data.stats || {};
  const usersByRole = toChartRows(data.usersByRole || data.users_by_role);
  const projectsByStatus = toChartRows(data.projectsByStatus || data.projects_by_status);
  const activity = Array.isArray(data.activity || data.recentActivity || data.recent_activity)
    ? (data.activity || data.recentActivity || data.recent_activity)
    : [];
  const quality = data.dataQuality || data.data_quality || {};
  const userCount = kpis.users ?? kpis.userCount ?? data.totalUsers ?? data.total_users ?? usersByRole.reduce((sum, item) => sum + Number(item.value ?? item.count ?? 0), 0);
  const projectCount = kpis.projects ?? kpis.projectCount ?? data.totalProjects ?? data.total_projects;
  const pendingCount = kpis.pendingRecords ?? kpis.pending_records ?? data.pendingRecords ?? data.pending_records;
  const partnerCount = kpis.partners ?? data.totalPartners ?? data.total_partners;
  const alertCount = kpis.alerts ?? data.alertCount ?? data.alerts;

  if (query.isPending) return <LoadingState label="Chargement du tableau de bord…" />;

  return (
    <>
      {showHeader && (
        <PageHeader title="Tableau de bord" description="Vue d’ensemble des utilisateurs, projets et données territoriales." />
      )}
      {query.isError && <ErrorNotice error={query.error} onRetry={() => query.refetch()} />}
      {!query.isError && (
        <div className="space-y-6">
          <section aria-label="Indicateurs clés" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Utilisateurs" value={userCount} icon={<Users className="h-5 w-5" aria-hidden="true" />} />
            <StatCard label="Projets" value={projectCount} icon={<BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />} />
            <StatCard label="Fiches en attente" value={pendingCount} icon={<ClipboardList className="h-5 w-5" aria-hidden="true" />} />
            <StatCard label="Partenaires" value={partnerCount} icon={<Activity className="h-5 w-5" aria-hidden="true" />} />
            <StatCard label="Alertes" value={alertCount} icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />} alert />
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <Panel title="Utilisateurs par rôle" description="Répartition des comptes enregistrés">
              {usersByRole.length ? (
                <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
                  <div className="h-64 min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={usersByRole} dataKey="value" nameKey="name" innerRadius={58} outerRadius={94} paddingAngle={3}>
                          {usersByRole.map((entry, index) => <Cell key={entry.name || index} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ul className="space-y-2">
                    {usersByRole.map((entry, index) => (
                      <li key={entry.name || index} className="flex items-center justify-between gap-3 text-sm">
                        <span className="flex min-w-0 items-center gap-2 text-slate-600">
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                          <span className="truncate">{entry.name || entry.role}</span>
                        </span>
                        <strong className="text-slate-900">{entry.value ?? entry.count}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : <p className="py-16 text-center text-sm text-slate-500">Aucune donnée de répartition.</p>}
            </Panel>

            <Panel title="Projets par statut" description="Nombre de projets dans chaque étape">
              {projectsByStatus.length ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={projectsByStatus} margin={{ top: 8, right: 12, bottom: 8, left: -18 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="value" name="Projets" fill="#2563eb" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : <p className="py-16 text-center text-sm text-slate-500">Aucune donnée de statut.</p>}
            </Panel>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
            <Panel title="Activité récente" description="Dernières opérations effectuées sur la plateforme">
              {activity.length ? (
                <ol className="divide-y divide-slate-100">
                  {activity.slice(0, 6).map((item, index) => (
                    <li key={item.id || `${item.action}-${index}`} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                        <Activity className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-800">{item.action || item.description || "Activité"}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">{item.user || item.userName || "Utilisateur"} · {formatDate(item.date || item.createdAt || item.created_at)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : <p className="py-8 text-center text-sm text-slate-500">Aucune activité récente.</p>}
            </Panel>

            <Panel title="Qualité des données" description="Contrôles des couches cartographiques">
              <div className="mb-4 flex items-center gap-2 text-sm text-slate-600">
                <Layers3 className="h-4 w-4 text-blue-700" aria-hidden="true" />
                État des données géographiques
              </div>
              <DataQualityCard data={quality} />
            </Panel>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminDashboardPage;
