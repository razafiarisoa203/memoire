import { FilePlus2 } from "lucide-react";
import { EmptyState, PageHeader, Panel } from "../../../features/admin/components/AdminUI";

const FichesTechniquesPage = () => (
  <>
    <PageHeader
      title="Fiches techniques"
      description="Création et suivi des fiches techniques par le bureau BDLU."
      actions={
        <button type="button" disabled className="admin-button-primary" title="En attente du contrat API et des champs métier">
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          Nouvelle fiche
        </button>
      }
    />
    <Panel>
      <p role="status" className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        L’écran est préparé, mais la création reste désactivée tant que les champs métier et l’API de sauvegarde ne sont pas définis. Aucune donnée n’est enregistrée.
      </p>
      <EmptyState>Aucune fiche technique ne peut encore être affichée sans source de données configurée.</EmptyState>
    </Panel>
  </>
);

export default FichesTechniquesPage;
