import { Activity, ArrowUpRight, FilePlus2, Layers3 } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../../features/admin/components/AdminUI";

const BDLU_AREAS = [
  {
    title: "Gestion des couches",
    description: "Ajouter, modifier et organiser les couches cartographiques.",
    path: "/bdlu/couches",
    icon: <Layers3 className="h-5 w-5" aria-hidden="true" />,
  },
  {
    title: "Fiches techniques",
    description: "Accéder à l’écran de création et de suivi des fiches.",
    path: "/bdlu/fiches-techniques",
    icon: <FilePlus2 className="h-5 w-5" aria-hidden="true" />,
  },
  {
    title: "Actions des services",
    description: "Consulter les actions effectuées par les services.",
    path: "/bdlu/actions-services",
    icon: <Activity className="h-5 w-5" aria-hidden="true" />,
  },
];

const BDLUDashboard = () => (
  <>
    <PageHeader
      title="Bureau BDLU"
      description="Espace opérationnel de gestion cartographique et de suivi technique."
    />
    <section aria-label="Outils BDLU" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {BDLU_AREAS.map(({ title, description, path, icon }) => (
        <Link
          key={path}
          to={path}
          className="group flex min-h-40 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-800">
              {icon}
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-700" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm leading-5 text-slate-600">{description}</p>
        </Link>
      ))}
    </section>
  </>
);

export default BDLUDashboard;
