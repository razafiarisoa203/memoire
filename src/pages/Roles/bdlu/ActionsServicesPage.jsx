import { Activity } from "lucide-react";
import { EmptyState, PageHeader, Panel } from "../../../features/admin/components/AdminUI";

const ActionsServicesPage = () => (
  <>
    <PageHeader
      title="Actions des services"
      description="Consulter les actions effectuées par les différents services."
    />
    <Panel title="Suivi des actions" description="Historique des actions réalisées par les services.">
      <p role="status" className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        L’historique sera affiché lorsque l’API de suivi des actions sera fournie. Aucune donnée de démonstration n’est présentée.
      </p>
      <EmptyState>
        <span className="inline-flex items-center gap-2">
          <Activity className="h-4 w-4" aria-hidden="true" />
          Aucune source de données n’est configurée.
        </span>
      </EmptyState>
    </Panel>
  </>
);

export default ActionsServicesPage;
