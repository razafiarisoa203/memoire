import { useState } from "react";
import RolesList from "../../../components/Roles/RolesList";
import RolesPage from "./RolesPage";

const TABS = [
  { id: "roles", label: "Gestion des rôles" },
  { id: "permissions", label: "Permissions" },
];

const RolesAndPermissionsPage = () => {
  const [activeTab, setActiveTab] = useState("roles");

  return (
    <div>
      <div role="group" aria-label="Gestion des accès" className="mb-5 flex gap-2 border-b border-slate-200">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === tab.id
                ? "border-emerald-700 text-emerald-800"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <section
        aria-label={activeTab === "roles" ? "Gestion des rôles" : "Gestion des permissions"}
      >
        {activeTab === "roles" ? <RolesList /> : <RolesPage />}
      </section>
    </div>
  );
};

export default RolesAndPermissionsPage;
