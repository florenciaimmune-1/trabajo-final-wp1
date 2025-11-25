import { useEffect, useState } from "react";
import { useAuth } from "../auth_context.jsx";
import { updateUsuario } from "../api.js";

export default function PerfilUsuario() {
  const { usuario } = useAuth();
  const [ciudad, setCiudad] = useState("");
  const [intereses, setIntereses] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (usuario) {
      setCiudad(usuario.ciudad || "");
      setIntereses(Array.isArray(usuario.intereses) ? usuario.intereses.join(", ") : "");
    }
  }, [usuario]);

  if (!usuario) {
    return <div className="card">Tenes que iniciar sesion</div>;
  }

  if (usuario.rol !== "registrado") {
    return (
      <div className="card">
        Solo los usuarios <b>registrados</b> tienen perfil editable
      </div>
    );
  }

  async function handleGuardar(e) {
    e.preventDefault();
    setMsg("");

    const interesesArr = intereses
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    try {
      const patch = { ciudad: ciudad.trim(), intereses: interesesArr };
      const actualizado = await updateUsuario(usuario.id, patch);
      const sessionRaw = localStorage.getItem("session_user");
      if (sessionRaw) {
        const s = JSON.parse(sessionRaw);
        const merged = { ...s, ...patch };
        localStorage.setItem("session_user", JSON.stringify(merged));
      }

      setMsg("Perfil actualizado");
    } catch (err) {
      console.error(err);
      setMsg("Error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="text-lg font-semibold mb-1">Mi perfil</div>
        <div className="text-sm text-gray-600">Actualiza tus datos</div>
      </div>

      <form onSubmit={handleGuardar} className="card space-y-4 max-w-xl">
        <div>
          <div className="label">Nombre</div>
          <input className="input" value={usuario.nombre} disabled />
        </div>

        <div>
          <div className="label">Email</div>
          <input className="input" value={usuario.email} disabled />
        </div>

        <div>
          <div className="label">Ciudad</div>
          <input
            className="input"
            value={ciudad}
            onChange={(e) => setCiudad(e.target.value)}
            placeholder="Madrid"
          />
        </div>

        <div>
          <div className="label">Intereses</div>
          <input
            className="input"
            value={intereses}
            onChange={(e) => setIntereses(e.target.value)}
            placeholder="pan, café, mercados locales"
          />
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" className="btn bg-emerald-600 hover:bg-emerald-700 text-white">
            Guardar
          </button>
          {msg && <span className="text-sm text-gray-700">{msg}</span>}
        </div>
      </form>
    </div>
  );
}
