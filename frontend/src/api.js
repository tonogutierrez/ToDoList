// The ONLY file that knows how to talk to the backend.
// Components never call fetch() directly, they use the `api` object below.

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const TOKEN_KEY = "lockedin_token";

// localStorage keeps the token after closing the tab (so you stay logged in).
export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Error with the HTTP status, so the UI can react to 401, 404, etc.
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// AuthContext registers a function here to log out when the token expires.
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// FastAPI sends errors as {detail: "text"} or, for validation (422),
// {detail: [{loc: [...], msg: "..."}]}. This turns both into one message.
function errorMessage(data) {
  const detail = data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const field = detail[0].loc?.at(-1);
    return field ? `${field}: ${detail[0].msg}` : detail[0].msg;
  }
  return "Algo salió mal, intenta de nuevo";
}

async function request(path, { method = "GET", body, form, auth = true } = {}) {
  const headers = {};
  const token = tokenStorage.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) {
    // /auth/login expects form data, not JSON (OAuth2PasswordRequestForm).
    payload = new URLSearchParams(form);
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(API_URL + path, { method, headers, body: payload });
  } catch {
    // fetch only throws when the server can't be reached at all.
    throw new ApiError("No se pudo conectar con el servidor. ¿Está corriendo el backend?", 0);
  }

  if (res.status === 204) return null; // DELETE: success with no body
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && auth) onUnauthorized(); // token expired/invalid
    throw new ApiError(errorMessage(data), res.status);
  }
  return data;
}

// Note the trailing "/" on "/users/" and "/todos/": it matches the backend
// routes exactly and avoids an extra redirect.
export const api = {
  // auth + users
  register: (data) => request("/users/", { method: "POST", body: data, auth: false }),
  login: (email, password) =>
    request("/auth/login", { method: "POST", form: { username: email, password }, auth: false }),
  getMe: () => request("/users/me"),
  updateMe: (data) => request("/users/me", { method: "PATCH", body: data }),
  deleteMe: () => request("/users/me", { method: "DELETE" }),

  // todos (100 = max the backend allows per request)
  listTodos: () => request("/todos/?limit=100"),
  createTodo: (data) => request("/todos/", { method: "POST", body: data }),
  updateTodo: (id, data) => request(`/todos/${id}`, { method: "PATCH", body: data }),
  deleteTodo: (id) => request(`/todos/${id}`, { method: "DELETE" }),

  // AI: returns suggestions only, nothing is saved
  parseTodos: (text) => request("/ai/parse-todos", { method: "POST", body: { text } }),
  breakdownTodo: (id) => request(`/ai/todos/${id}/breakdown`, { method: "POST" }),
};
