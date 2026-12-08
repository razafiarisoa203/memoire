import { useState } from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const INITIAL_CENTER = [-23.3517, 43.6695];
const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const SATELLITE_ATTRIBUTION = "Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community";
const OSM_TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const SATELLITE_TILE_URL = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

const CitizenMap = () => {
  const [isSatellite, setIsSatellite] = useState(false);

  return (
    <section className="relative h-full min-h-0 bg-white p-4 dark:bg-slate-900">
      <MapContainer
        center={INITIAL_CENTER}
        zoom={13}
        scrollWheelZoom
        className="h-full min-h-[280px] w-full rounded-xl border border-slate-200 dark:border-slate-700"
        aria-label={isSatellite ? "Carte satellite de Toliara" : "Carte OpenStreetMap de Toliara"}
      >
        <TileLayer
          attribution={isSatellite ? SATELLITE_ATTRIBUTION : OSM_ATTRIBUTION}
          url={isSatellite ? SATELLITE_TILE_URL : OSM_TILE_URL}
        />
      </MapContainer>
      <button
        type="button"
        onClick={() => setIsSatellite((current) => !current)}
        aria-pressed={isSatellite}
        className="absolute right-8 top-8 z-[1000] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-md transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
      >
        {isSatellite ? "Carte standard" : "Mode satellite"}
      </button>
    </section>
  );
};

export default CitizenMap;
