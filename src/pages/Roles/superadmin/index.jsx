import {
  Activity,
  ArrowUpRight,
  LockKeyhole,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import AdminDashboardPage from "../../../features/admin/pages/AdminDashboardPage";
import { PageHeader } from "../../../features/admin/components/AdminUI";

const MANAGEMENT_AREAS = [
  {
    title: "Utilisateurs",
    description: "Créer et gérer les comptes et leurs rôles.",
    path: "/superadmin/utilisateurs",
    icon: <Users className="h-5 w-5" aria-hidden="true" />,
  },
  {
    title: "Rôles et permissions",
    description: "Gérer les rôles et les autorisations applicatives.",
    path: "/superadmin/roles",
    icon: <LockKeyhole className="h-5 w-5" aria-hidden="true" />,
  },
  {
    title: "Journal d’audit",
    description: "Consulter les actions des utilisateurs et exporter l’historique.",
    path: "/superadmin/audit",
    icon: <Activity className="h-5 w-5" aria-hidden="true" />,
  },
];

const SuperAdminDashboard = () => (
  <>
    <PageHeader
      title="Super administration"
      description="Tableau de bord global, gestion des utilisateurs, des rôles, des permissions et de l’audit."
    />

    <section className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-6 text-white shadow-sm sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
            Espace réservé
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Administration générale
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Gérez les comptes et les autorisations, puis consultez l’audit des actions des utilisateurs.
          </p>
        </div>
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-emerald-300">
          <LockKeyhole className="h-7 w-7" aria-hidden="true" />
        </div>
      </div>
    </section>

    <div className="mb-6">
      <AdminDashboardPage showHeader={false} />
    </div>

    <section aria-label="Outils de super administration" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {MANAGEMENT_AREAS.map(({ title, description, path, icon }) => (
        <Link
          key={path}
          to={path}
          className="group flex min-h-40 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
              {icon}
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-700" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
          <p className="mt-1 text-sm leading-5 text-slate-600">{description}</p>
        </Link>
      ))}
    </section>
  </>
);

export default SuperAdminDashboard;
