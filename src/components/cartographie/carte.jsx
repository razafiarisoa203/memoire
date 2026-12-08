import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Navigation } from "lucide-react";

// WFS
import { fetchFokontanyByName } from "../../services/layer/wfs";
import { territoireService } from "../../services/api/territoireService";
import { getBoundsFromGeoJSON } from "../../utils/mapUtils";

// MODAL
import ZoneInfoModal from "../cartographie/zoningInfo";

const normalizeTerritoryName = (name = "") =>
  name.toLowerCase().replace(/[^a-z0-9]/g, "");

export default function Carte() {
  const mapRef = useRef(null);
  const fokontanyLayerRef = useRef(null);

  const [communes, setCommunes] = useState([]);
  const [fokontanyNames, setFokontanyNames] = useState([]);
  const [selectedCommune, setSelectedCommune] = useState("");
  const [selectedFokontany, setSelectedFokontany] = useState("");
  const [isZooming, setIsZooming] = useState(false);
  const [isLoadingCommunes, setIsLoadingCommunes] = useState(true);
  const [isLoadingFokontany, setIsLoadingFokontany] = useState(false);
  const [territoryError, setTerritoryError] = useState("");

  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState(null);

  useEffect(() => {
    let isActive = true;

    territoireService
      .getCommunes()
      .then((allCommunes) => {
        if (!isActive) return;

        const toliaraCommunes = allCommunes.filter((commune) =>
          ["toliaryi", "toliarai"].includes(
            normalizeTerritoryName(commune.name || commune.name_fr)
          )
        );

        if (toliaraCommunes.length === 0) {
          setTerritoryError("Aucune commune trouvée pour Toliara I.");
          return;
        }

        setCommunes(toliaraCommunes);
        const firstCommune = toliaraCommunes[0];
        setSelectedCommune(
          String(firstCommune.formatted_id || firstCommune.commune_id || firstCommune.id)
        );
      })
      .catch((error) => {
        if (isActive) {
          setTerritoryError(error.message || "Impossible de charger les communes.");
        }
      })
      .finally(() => {
        if (isActive) setIsLoadingCommunes(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedCommune) return undefined;

    let isActive = true;
    setIsLoadingFokontany(true);
    setFokontanyNames([]);
    setSelectedFokontany("");
    setTerritoryError("");

    territoireService
      .getFokotanys(selectedCommune)
      .then((fokontanys) => {
        if (!isActive) return;
        setFokontanyNames(fokontanys);
        if (fokontanys.length === 0) {
          setTerritoryError("Aucun fokontany trouvé pour cette commune.");
        }
      })
      .catch((error) => {
        if (isActive) {
          setTerritoryError(error.message || "Impossible de charger les fokontany.");
        }
      })
      .finally(() => {
        if (isActive) setIsLoadingFokontany(false);
      });

    return () => {
      isActive = false;
    };
  }, [selectedCommune]);

  /* ===============================
     INITIALISATION MAP
  ================================ */
  useEffect(() => {
    if (mapRef.current) return;

    const map = L.map("mapid").setView([-23.3517, 43.6695], 13);

    L.tileLayer("https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}", {
      attribution: "© Google",
    }).addTo(map);

    map.on("click", (e) => {
      setSelectedPoint({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
      });
      setModalOpen(true);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  /* ===============================
     ZOOM FOKONTANY
  ================================ */
  const handleFokontanySelect = async (nom) => {
    if (!nom || !mapRef.current) return;

    setIsZooming(true);
    setSelectedFokontany(nom);

    try {
      // Supprimer l'ancienne couche colorée
      if (fokontanyLayerRef.current) {
        mapRef.current.removeLayer(fokontanyLayerRef.current);
        fokontanyLayerRef.current = null;
      }

      const feature = await fetchFokontanyByName(nom);
      const bounds = getBoundsFromGeoJSON(feature);

      if (bounds) {
        mapRef.current.fitBounds(bounds, {
          padding: [20, 20],
          maxZoom: 18,
        });
      }

      // Ajouter la couche colorée
      if (feature) {
        fokontanyLayerRef.current = L.geoJSON(feature, {
          style: {
            fillColor: '#fbbf24',
            fillOpacity: 0.4,
            color: '#f59e0b',
            weight: 3
          }
        }).addTo(mapRef.current);
      }
    } catch (err) {
      console.error("Erreur Fokontany:", err);
    } finally {
      setTimeout(() => setIsZooming(false), 500);
    }
  };

  /* ===============================
     RECHERCHE PAR COORD
  ================================ */
  const handleCoordSubmit = (e) => {
    e.preventDefault();
    if (!lat || !lon || !mapRef.current) return;

    const point = {
      lat: parseFloat(lat),
      lng: parseFloat(lon),
    };

    mapRef.current.setView(point, 18);
    setSelectedPoint(point);
    setModalOpen(true);
  };

  return (
    <div className="flex flex-col h-full">
      {/* ================= CONTROLES ================= */}
      <div className="p-4 bg-white shadow-md">
        <div className="flex flex-wrap items-end gap-4">

          {/* Commune */}
          <div className="flex-1 min-w-[220px] space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <MapPin size={18} className="text-blue-600" />
              Commune
            </label>
            <select
              className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-blue-500"
              onChange={(e) => setSelectedCommune(e.target.value)}
              value={selectedCommune}
              disabled={isLoadingCommunes || communes.length === 0}
            >
              <option value="">
                {isLoadingCommunes ? "Chargement..." : "-- Choisir --"}
              </option>
              {communes.map((commune) => {
                const id = commune.formatted_id || commune.commune_id || commune.id;
                return (
                  <option key={id} value={id}>
                    {commune.name || commune.name_fr}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Fokontany */}
          <div className="flex-1 min-w-[220px] space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <MapPin size={18} className="text-blue-600" />
              Fokontany
            </label>
            <select
              className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-blue-500"
              onChange={(e) => handleFokontanySelect(e.target.value)}
              value={selectedFokontany}
              disabled={
                isZooming ||
                isLoadingCommunes ||
                isLoadingFokontany ||
                fokontanyNames.length === 0
              }
            >
              <option value="">
                {isLoadingFokontany ? "Chargement..." : "-- Choisir --"}
              </option>
              {fokontanyNames.map((f) => (
                <option key={f.id || f.fokotany_id || f.name} value={f.name}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          {/* Latitude */}
          <div className="flex-1 min-w-[180px] space-y-2">
            <label className="text-sm font-medium text-gray-700">Latitude</label>
            <input
              type="number"
              step="any"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder="-23.3517"
              className="w-full border border-gray-300 px-3 py-2.5 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          {/* Longitude */}
          <div className="flex-1 min-w-[180px] space-y-2">
            <label className="text-sm font-medium text-gray-700">Longitude</label>
            <input
              type="number"
              step="any"
              value={lon}
              onChange={(e) => setLon(e.target.value)}
              placeholder="43.6695"
              className="w-full border border-gray-300 px-3 py-2.5 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          {/* Bouton */}
          <button
            onClick={handleCoordSubmit}
            className="bg-green-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-green-700 flex items-center gap-2"
          >
            <Navigation size={18} />
            Rechercher
          </button>
        </div>
        {territoryError && (
          <p className="mt-2 text-sm text-red-600" role="alert">
            {territoryError}
          </p>
        )}
      </div>

      {/* ================= CARTE ================= */}
      <div className="flex-1">
        <div id="mapid" className="h-full w-full" />
      </div>

      {/* ================= MODAL ================= */}
      <ZoneInfoModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        lng={selectedPoint?.lng}
        lat={selectedPoint?.lat}
      />
    </div>
  );
}