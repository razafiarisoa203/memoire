import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GeoJSON, MapContainer, TileLayer } from "react-leaflet";
import { ChevronDown, ChevronUp, Layers3, Pencil, Plus, Trash2 } from "lucide-react";
import { adminApi, normalizeList } from "../api/adminApi";
import { EmptyState, ErrorNotice, LoadingState, Modal, PageHeader, Panel, StatusBadge } from "../components/AdminUI";
import "leaflet/dist/leaflet.css";

const THEMES = [
  "Limites administratives",
  "Voirie",
  "Assainissement",
  "Équipements publics",
  "Environnement",
  "Éclairage",
  "Transport",
  "Projets",
  "Socio-économique",
];
const LAYER_TYPES = ["WMS", "WFS", "GEOJSON", "MVT"];
const ROLES = ["ADMIN", "BDLU", "SLC", "MONTAGE", "MAIRE", "PARTENAIRE"];
const INITIAL_CENTER = [-21.453611, 47.085833];

const LayerEditor = ({ layer, onClose, onSave, onPreviewGeoJSON, saving }) => {
  const [values, setValues] = useState({
    name: layer?.name || "",
    theme: layer?.theme || THEMES[0],
    type: layer?.type || "WMS",
    url: layer?.url || "",
    visible: layer?.visible ?? true,
    opacity: layer?.opacity ?? 1,
    roles: layer?.roles || ["BDLU"],
  });
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const toggleRole = (role) => update(
    "roles",
    values.roles.includes(role) ? values.roles.filter((item) => item !== role) : [...values.roles, role],
  );
  const acceptFile = async (event) => {
    const nextFile = event.target.files?.[0] || null;
    setFileError("");
    setFile(nextFile);
    onPreviewGeoJSON(null);
    if (!nextFile) return;
    const extension = nextFile.name.split(".").pop()?.toLowerCase();
    if (!["geojson", "json", "kml", "zip"].includes(extension)) {
      setFileError("Format non pris en charge. Choisissez un fichier GeoJSON, KML ou Shapefile compressé (.zip).");
      setFile(null);
      return;
    }
    if (extension === "geojson" || extension === "json") {
      try {
        const parsed = JSON.parse(await nextFile.text());
        if (!parsed || !["FeatureCollection", "Feature", "Point", "MultiPoint", "LineString", "MultiLineString", "Polygon", "MultiPolygon"].includes(parsed.type)) {
          throw new Error("Le document ne contient pas une géométrie GeoJSON reconnue.");
        }
        onPreviewGeoJSON(parsed);
      } catch (error) {
        setFileError(error.message || "Le fichier GeoJSON est invalide.");
        setFile(null);
      }
    }
  };

  const submit = (event) => {
    event.preventDefault();
    if (!values.name.trim()) return;
    onSave({
      ...values,
      name: values.name.trim(),
      opacity: Number(values.opacity),
      ...(file ? { file } : {}),
    });
  };

  return (
    <Modal title={layer ? "Modifier une couche" : "Ajouter une couche"} onClose={onClose} size="max-w-2xl">
      <form className="space-y-4" onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="layer-name" className="mb-1 block text-sm font-medium text-slate-700">Nom</label>
            <input id="layer-name" required value={values.name} onChange={(event) => update("name", event.target.value)} className="admin-field" />
          </div>
          <div>
            <label htmlFor="layer-theme" className="mb-1 block text-sm font-medium text-slate-700">Thème</label>
            <select id="layer-theme" value={values.theme} onChange={(event) => update("theme", event.target.value)} className="admin-field">
              {THEMES.map((theme) => <option key={theme}>{theme}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="layer-type" className="mb-1 block text-sm font-medium text-slate-700">Type de couche</label>
            <select id="layer-type" value={values.type} onChange={(event) => update("type", event.target.value)} className="admin-field">
              {LAYER_TYPES.map((type) => <option key={type}>{type}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="layer-url" className="mb-1 block text-sm font-medium text-slate-700">URL de la source</label>
            <input id="layer-url" value={values.url} onChange={(event) => update("url", event.target.value)} placeholder="https://…" className="admin-field" />
          </div>
        </div>
        <div>
          <label htmlFor="layer-file" className="mb-1 block text-sm font-medium text-slate-700">Importer un fichier (GeoJSON, KML ou Shapefile .zip)</label>
          <input id="layer-file" type="file" accept=".geojson,.json,.kml,.zip,application/zip" onChange={acceptFile} className="admin-field file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-blue-800" />
          {file && <p className="mt-1 text-xs text-slate-500">Fichier sélectionné : {file.name}</p>}
          {fileError && <p role="alert" className="mt-1 text-xs text-red-700">{fileError}</p>}
        </div>
        <div>
          <label htmlFor="layer-opacity" className="mb-1 flex justify-between text-sm font-medium text-slate-700">
            <span>Opacité</span><span>{Math.round(Number(values.opacity) * 100)} %</span>
          </label>
          <input id="layer-opacity" type="range" min="0" max="1" step="0.05" value={values.opacity} onChange={(event) => update("opacity", event.target.value)} className="w-full accent-blue-700" />
        </div>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={values.visible} onChange={(event) => update("visible", event.target.checked)} className="h-4 w-4 rounded border-slate-300 text-blue-700" />
          Couche visible par défaut
        </label>
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700">Rôles autorisés</legend>
          <div className="flex flex-wrap gap-3">
            {ROLES.map((role) => (
              <label key={role} className="inline-flex items-center gap-1.5 text-sm text-slate-700">
                <input type="checkbox" checked={values.roles.includes(role)} onChange={() => toggleRole(role)} className="h-4 w-4 rounded border-slate-300 text-blue-700" />
                {role}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button type="button" onClick={onClose} className="admin-button-secondary">Annuler</button>
          <button type="submit" disabled={saving || !values.name.trim() || Boolean(fileError)} className="admin-button-primary">
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

const LayersPage = () => {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["admin", "layers"], queryFn: adminApi.getLayers });
  const layers = useMemo(
    () => [...normalizeList(query.data)].sort((a, b) => Number(a.order || 0) - Number(b.order || 0)),
    [query.data],
  );
  const [selectedLayer, setSelectedLayer] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [geoJSON, setGeoJSON] = useState(null);
  const [notice, setNotice] = useState("");
  const [reorderError, setReorderError] = useState(null);

  const saveMutation = useMutation({
    mutationFn: ({ id, values }) => id ? adminApi.updateLayer(id, values) : adminApi.createLayer(values),
    onSuccess: async () => {
      setFormOpen(false);
      setSelectedLayer(null);
      setNotice("La couche a été enregistrée.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "layers"] });
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, values }) => adminApi.updateLayer(id, values),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: ["admin", "layers"] }),
  });
  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteLayer,
    onSuccess: async () => {
      setNotice("La couche a été supprimée.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "layers"] });
    },
  });

  const editLayer = (layer) => {
    setSelectedLayer(layer);
    setFormOpen(true);
    setNotice("");
  };
  const removeLayer = (layer) => {
    if (window.confirm(`Supprimer la couche « ${layer.name} » ?`)) deleteMutation.mutate(layer.id);
  };
  const reorder = (sourceId, targetId) => {
    const from = layers.findIndex((layer) => String(layer.id) === String(sourceId));
    const to = layers.findIndex((layer) => String(layer.id) === String(targetId));
    if (from < 0 || to < 0 || from === to) return;
    const ordered = [...layers];
    const [moved] = ordered.splice(from, 1);
    ordered.splice(to, 0, moved);
    setReorderError(null);
    Promise.all(ordered.map((layer, index) => adminApi.updateLayer(layer.id, { order: index + 1 })))
      .then(() => queryClient.invalidateQueries({ queryKey: ["admin", "layers"] }))
      .catch((error) => setReorderError(error));
  };

  return (
    <>
      <PageHeader
        title="Couches cartographiques"
        description="Configurez les sources, la visibilité et les accès aux données géographiques."
        actions={<button type="button" onClick={() => { setSelectedLayer(null); setFormOpen(true); setNotice(""); }} className="admin-button-primary"><Plus className="h-4 w-4" aria-hidden="true" /> Ajouter une couche</button>}
      />
      {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {query.isError && <ErrorNotice error={query.error} onRetry={() => query.refetch()} />}
      {reorderError && <ErrorNotice error={reorderError} />}
      {(saveMutation.isError || updateMutation.isError || deleteMutation.isError) && (
        <ErrorNotice error={saveMutation.error || updateMutation.error || deleteMutation.error} />
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[1.25fr_1fr]">
        <Panel title="Catalogue des couches" description="Glissez une ligne pour modifier l’ordre d’affichage.">
          {query.isPending ? <LoadingState label="Chargement des couches…" /> : (
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead><tr><th>Couche</th><th>Thème / type</th><th>Visibilité</th><th>Opacité</th><th>Rôles</th><th>Actions</th></tr></thead>
                <tbody>
                  {layers.map((layer, index) => (
                    <tr
                      key={layer.id}
                      draggable
                      onDragStart={(event) => event.dataTransfer.setData("text/plain", String(layer.id))}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => { event.preventDefault(); reorder(event.dataTransfer.getData("text/plain"), layer.id); }}
                    >
                      <td className="cursor-grab font-medium text-slate-900" title="Glisser pour réordonner">{layer.name || "Sans nom"}</td>
                      <td><span className="block">{layer.theme || "—"}</span><span className="text-xs text-slate-500">{layer.type || "—"}</span></td>
                      <td>
                        <button
                          type="button"
                          aria-label={`${layer.visible ? "Masquer" : "Afficher"} ${layer.name}`}
                          onClick={() => updateMutation.mutate({ id: layer.id, values: { visible: !layer.visible } })}
                          className="focus-visible:outline-2 focus-visible:outline-blue-700"
                        >
                          <StatusBadge status={layer.visible ? "Visible" : "Masquée"} />
                        </button>
                      </td>
                      <td>{Math.round(Number(layer.opacity ?? 1) * 100)} %</td>
                      <td className="max-w-40">
                        <span className="block truncate" title={(layer.roles || layer.allowedRoles || []).join(", ")}>{(layer.roles || layer.allowedRoles || []).join(", ") || "—"}</span>
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            aria-label={`Monter ${layer.name}`}
                            disabled={index === 0}
                            onClick={() => reorder(layer.id, layers[index - 1]?.id)}
                            className="admin-icon-button"
                          >
                            <ChevronUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Descendre ${layer.name}`}
                            disabled={index === layers.length - 1}
                            onClick={() => reorder(layer.id, layers[index + 1]?.id)}
                            className="admin-icon-button"
                          >
                            <ChevronDown className="h-4 w-4" />
                          </button>
                          <button type="button" aria-label={`Modifier ${layer.name}`} onClick={() => editLayer(layer)} className="admin-icon-button"><Pencil className="h-4 w-4" /></button>
                          <button type="button" aria-label={`Supprimer ${layer.name}`} onClick={() => removeLayer(layer)} className="admin-icon-button text-red-700"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!layers.length && !query.isError && <EmptyState>Aucune couche cartographique configurée.</EmptyState>}
            </div>
          )}
        </Panel>

        <Panel title="Aperçu cartographique" description="Position initiale issue du centre cartographique actuellement utilisé dans le projet.">
          <div className="h-[380px] overflow-hidden rounded-lg border border-slate-200">
            <MapContainer center={INITIAL_CENTER} zoom={13} scrollWheelZoom className="h-full w-full" aria-label="Carte de prévisualisation des couches">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {geoJSON && <GeoJSON key={`${geoJSON.type}-${geoJSON.features?.length || 0}`} data={geoJSON} />}
            </MapContainer>
          </div>
          <p className="mt-2 text-xs text-slate-500">Fond de carte © OpenStreetMap contributors. Les couches WMS/WFS/MVT nécessitent une URL compatible avec Leaflet pour être affichées ici.</p>
        </Panel>
      </div>

      {formOpen && (
        <LayerEditor
          layer={selectedLayer}
          saving={saveMutation.isPending}
          onPreviewGeoJSON={setGeoJSON}
          onClose={() => { setFormOpen(false); setSelectedLayer(null); }}
          onSave={(values) => saveMutation.mutate({ id: selectedLayer?.id, values })}
        />
      )}
    </>
  );
};

export default LayersPage;
