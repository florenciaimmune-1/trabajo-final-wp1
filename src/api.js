const API_BASE = "https://68ff2e7de02b16d1753ccaf9.mockapi.io/api/finalwpi";

async function request(path, options = {}) {
  const res = await fetch(API_BASE + path, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!res.ok) {
    throw new Error("HTTP " + res.status);
  }

  return res.json();
}
export function getComercios() {
  return request("/comercios");
}
export function getComercioById(id) {
  return request(`/comercios/${id}`);
}
export function updateComercio(id, patch) {
  return request(`/comercios/${id}`, {
    method: "PUT",
    body: JSON.stringify(patch),
  });
}
export function createComercio(payload) {
  return request(`/comercios`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
export function getComerciosByOwner(usuarioId) {
  return request(
    `/comercios?dueno_usuario_id=${encodeURIComponent(usuarioId)}`
  );
}
export function deleteComercio(id) {
  return request(`/comercios/${id}`, { method: "DELETE" });
}
export async function login(email, contrasena) {
  const candidatos = await request(
    `/usuarios?email=${encodeURIComponent(email)}`
  );

  const match = candidatos.find((u) => u.contrasena === contrasena);

  return match || null;
}
export async function updateUsuario(id, body) {
  return request(`/usuarios/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}
