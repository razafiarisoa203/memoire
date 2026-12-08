import axiosConfig from "../../../services/api/axios.config";
import { roleService } from "../../../services/api/roleService";

const APPLICATION_ID = Number(import.meta.env.VITE_APP_ID) || 65;

const getErrorMessage = (error) => {
  const status = error.response?.status;
  const serverMessage =
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message;

  const messages = {
    401: "Votre session a expiré. Veuillez vous reconnecter.",
    403: "Vous n’êtes pas autorisé à effectuer cette action.",
    409: "Cette modification entre en conflit avec des données existantes.",
    422: "Certaines données sont invalides. Vérifiez les champs signalés.",
  };

  return {
    name: "AdminApiError",
    message: messages[status] || serverMessage || "Une erreur est survenue lors de la communication avec le serveur.",
    status,
    details: error.response?.data?.errors || null,
    cause: error,
  };
};

export const getCookieSessionProfile = async () => {
  try {
    const response = await axiosConfig.get("/serviceauth/auth/profile", {
      withCredentials: true,
    });
    const profile =
      response.data?.user ||
      response.data?.data?.user ||
      response.data?.data ||
      response.data;
    if (!profile || typeof profile !== "object") {
      throw new Error("Le profil de session est absent de la réponse du serveur.");
    }
    return profile;
  } catch (error) {
    if (error.name === "AdminApiError") throw error;
    throw getErrorMessage(error);
  }
};

const request = async ({ method, url, data, params, headers }) => {
  try {
    const response = await axiosConfig.request({
      method,
      url,
      data,
      params,
      headers,
      withCredentials: true,
    });
    return { data: response.data };
  } catch (error) {
    throw getErrorMessage(error);
  }
};

const layerRequest = (method, url, data) => {
  if (!data?.file) return request({ method, url, data });

  const { file, ...fields } = data;
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    formData.append(key, typeof value === "object" ? JSON.stringify(value) : String(value));
  });
  formData.append("file", file);

  return request({
    method,
    url,
    data: formData,
  });
};

export const adminApi = {
  getDashboard: () => request({ method: "get", url: "/admin/dashboard" }),
  getApplicationRoles: async () => {
    try {
      return { data: await roleService.getRoles() };
    } catch (error) {
      throw getErrorMessage(error);
    }
  },
  getUsers: (params) => request({ method: "get", url: "/admin/users", params }),
  createUser: (data) => request({ method: "post", url: "/admin/users", data }),
  updateUser: (id, data) => request({ method: "patch", url: `/admin/users/${encodeURIComponent(id)}`, data }),
  getRoles: () => request({ method: "get", url: "/admin/roles" }),
  updateRoles: (data) => request({ method: "put", url: "/admin/roles", data }),
  getLayers: () => request({ method: "get", url: "/admin/couches" }),
  createLayer: (data) => layerRequest("post", "/admin/couches", data),
  updateLayer: (id, data) => layerRequest("patch", `/admin/couches/${encodeURIComponent(id)}`, data),
  deleteLayer: (id) => request({ method: "delete", url: `/admin/couches/${encodeURIComponent(id)}` }),
  getReferential: (type) => request({ method: "get", url: `/admin/referentiels/${encodeURIComponent(type)}` }),
  createReferentialItem: (type, data) => request({ method: "post", url: `/admin/referentiels/${encodeURIComponent(type)}`, data }),
  getSettings: () => request({ method: "get", url: "/admin/parametres" }),
  updateSettings: (data) => request({ method: "put", url: "/admin/parametres", data }),
  getAudit: (params) => request({ method: "get", url: "/admin/audit", params }),
  getBackups: () => request({ method: "get", url: "/admin/sauvegardes" }),
  createBackup: () => request({ method: "post", url: "/admin/sauvegardes", data: { action: "creer" } }),
  restoreBackup: (id) =>
    request({
      method: "post",
      url: "/admin/sauvegardes",
      data: { action: "restaurer", backup_id: id },
    }),
};

export const normalizeList = (response) => {
  const payload = response?.data;
  if (Array.isArray(payload)) return payload;
  for (const key of ["items", "data", "results", "layers", "couches", "users", "roles", "records"]) {
    if (Array.isArray(payload?.[key])) return payload[key];
  }
  return [];
};

export const normalizeObject = (response) => {
  const payload = response?.data?.data ?? response?.data ?? {};
  return Array.isArray(payload) ? {} : payload;
};

export const normalizePage = (response, fallbackPage = 1, fallbackPageSize = 10) => {
  const payload = response?.data?.data || response?.data || {};
  const items = Array.isArray(payload) ? payload : normalizeList({ data: payload });
  return {
    items,
    total: Number(payload.total ?? payload.count ?? items.length),
    page: Number(payload.page ?? fallbackPage),
    pageSize: Number(payload.pageSize ?? payload.page_size ?? fallbackPageSize),
  };
};
