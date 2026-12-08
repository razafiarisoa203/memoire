import { useState } from "react";
import { ExternalLink, Landmark, ShieldCheck } from "lucide-react";
import { authService } from "../../../services/api/authService";
import { PageHeader, Panel } from "../components/AdminUI";

const COMMUNE_URL = "https://matac-commune.tsirylab.com/";

const AdminOfficeDashboardPage = () => {
  const [error, setError] = useState("");

  const openCommuneSpace = () => {
    const token = authService.getToken();
    if (!token) {
      setError("Session introuvable. Veuillez vous reconnecter.");
      return;
    }

    setError("");
    window.open(
      `${COMMUNE_URL}/auth?token=${encodeURIComponent(token)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <>
      <PageHeader
        title="Espace Admin"
        description="Accédez au service communal et coordonnez les espaces métiers."
      />
      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Service communal" description="Ouvrir l’espace de gestion communal.">
          <button type="button" onClick={openCommuneSpace} className="admin-button-primary">
            <Landmark className="h-4 w-4" aria-hidden="true" />
            Ouvrir le service communal
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </button>
        </Panel>
        <Panel title="Bureau BDLU" description="Les opérations cartographiques et les dossiers techniques sont gérés dans l’espace BDLU.">
          <div className="flex items-start gap-3 text-sm leading-6 text-slate-600">
            <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
            <p>L’accès de gestion est réservé aux comptes auxquels le rôle BDLU a été attribué par le Super Admin.</p>
          </div>
        </Panel>
      </div>
    </>
  );
};

export default AdminOfficeDashboardPage;
