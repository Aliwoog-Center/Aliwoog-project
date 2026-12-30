const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export function resolveImageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function getToken() {
  return localStorage.getItem("aliwoog_token");
}

export function setToken(token) {
  if (token) localStorage.setItem("aliwoog_token", token);
  else localStorage.removeItem("aliwoog_token");
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || "Une erreur est survenue");
  }
  return data;
}

export const api = {
  getOeuvres: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.set(k, v);
    });
    const qs = query.toString();
    return request(`/api/oeuvres${qs ? `?${qs}` : ""}`);
  },
  login: (username, password) =>
    request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return request("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
  },
  createOeuvre: (payload) =>
    request("/api/admin/oeuvres", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateOeuvre: (id, payload) =>
    request(`/api/admin/oeuvres/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  updateStatut: (id, statut) =>
    request(`/api/admin/oeuvres/${id}/statut`, {
      method: "PATCH",
      body: JSON.stringify({ statut }),
    }),
  deleteOeuvre: (id) =>
    request(`/api/admin/oeuvres/${id}`, {
      method: "DELETE",
    }),
};