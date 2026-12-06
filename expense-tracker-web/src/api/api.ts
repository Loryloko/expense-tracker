const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5008";

export function getToken() {
  return localStorage.getItem("token");
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem("token", token);
  else localStorage.removeItem("token");
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (res.status === 401 && token) {
    setToken(null);
    window.location.reload();
    throw new Error("Sessione scaduta");
  }
  
  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || `Errore ${res.status}`);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}