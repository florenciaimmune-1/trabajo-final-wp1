import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getComercioById, updateComercio, deleteComercio } from "../api.js";
import { useAuth } from "../auth_context.jsx";

export default function DetalleComercio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();

  const [comercio, setComercio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [texto, setTexto] = useState("");
  const [puntuacion, setPuntuacion] = useState(5);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let alive = true;

    (async () => {
      setLoading(true);
      try {
        const data = await getComercioById(id);
        if (alive) setComercio(data);
      } catch (err) {
        console.error("Error cargando comercio", err);
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [id]);

  const fotos = Array.isArray(comercio?.fotos)
    ? comercio.fotos
    : typeof comercio?.fotos === "string" && comercio?.fotos?.trim()
    ? [comercio.fotos]
    : [];

  const resenas = Array.isArray(comercio?.resenas) ? comercio.resenas : [];

  const yaResenio =
    usuario?.rol === "registrado" &&
    resenas.some((r) => r.usuario_id === usuario.id);

  async function handleAgregarResena(e) {
    e.preventDefault();
    setMsg("");

    if (!usuario || usuario.rol !== "registrado") {
      setMsg(
        "Debes iniciar sesion como usuario registrado para dejar una resena."
      );
      return;
    }

    if (!comercio) return;

    if (yaResenio) {
      setMsg("Ya publicaste una resena para este local.");
      return;
    }

    const puntuacionNum = Number(puntuacion) || 0;

    const nuevaResena = {
      usuario_id: usuario.id,
      usuario_nombre: usuario.nombre,
      puntuacion: puntuacionNum,
      texto,
      fecha: new Date().toISOString(),
    };

    const nuevasResenas = [...resenas, nuevaResena];

    const prevCount = Number(comercio.num_puntuaciones || 0);
    const prevScoring = Number(comercio.scoring || 0);

    const nuevoCount = prevCount + 1;
    const nuevoScoring =
      nuevoCount === 0
        ? puntuacionNum
        : (prevScoring * prevCount + puntuacionNum) / nuevoCount;

    const patch = {
      resenas: nuevasResenas,
      num_puntuaciones: nuevoCount,
      scoring: Number(nuevoScoring.toFixed(1)),
    };

    try {
      const actualizado = await updateComercio(comercio.id, patch);
      setComercio(actualizado);
      setTexto("");
      setPuntuacion(5);
      setMsg("Resena publicada.");
    } catch (err) {
      console.error("Error agregando resena", err);
      setMsg("Error al agregar la resena.");
    }
  }

  async function handleEliminarComercio() {
    if (!comercio) return;
    const ok = window.confirm(
      "¿Seguro que deseas eliminar este comercio? Esta accion no se puede deshacer."
    );
    if (!ok) return;

    try {
      await deleteComercio(comercio.id);
      alert("Comercio eliminado correctamente");
      navigate("/");
    } catch (err) {
      console.error("Error eliminando comercio", err);
      alert("Error al eliminar el comercio");
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto p-4 md:p-8">
        <div className="card">Cargando comercio</div>
      </div>
    );
  }

  if (!comercio) {
    return (
      <div className="max-w-5xl mx-auto p-4 md:p-8">
        <div className="card">Comercio no encontrado.</div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6">
      <div className="card flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">{comercio.nombre}</h1>
          <p className="text-gray-600">
            {comercio.ciudad} · {comercio.actividad_comercial}
          </p>
          <p className="text-gray-500 text-sm mt-1">{comercio.direc}</p>
          <p className="text-gray-500 text-sm">
            {comercio.email} · {comercio.telefono}
          </p>
        </div>

        <div className="text-right space-y-2">
          <div>
            <div className="text-sm text-gray-500">Scoring</div>
            <div className="text-2xl font-bold text-orange-500">
              {comercio.scoring} / 5
            </div>
          </div>

          {usuario && (
            (usuario.rol === "admin" ||
              (usuario.rol === "commerce" &&
                comercio.dueno_usuario_id == usuario.id)) && (
              <Link
                to={`/editar-comercio/${comercio.id}`}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs py-1 px-2 rounded-lg block text-center transition"
              >
                Editar comercio
              </Link>
            )
          )}

          {usuario?.rol === "admin" && (
            <button
              type="button"
              onClick={handleEliminarComercio}
              className="bg-red-600 hover:bg-red-700 text-white text-xs py-1 px-2 rounded-lg block w-full transition"
            >
              Eliminar comercio
            </button>
          )}
        </div>
      </div>

      <div className="card space-y-3">
        <h2 className="text-xl font-semibold">{comercio.titulo}</h2>
        <p className="text-gray-700">{comercio.resumen}</p>
        {comercio.textos && (
          <p className="text-gray-600 whitespace-pre-line">{comercio.textos}</p>
        )}
        {fotos.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
            {fotos.map((url, idx) => (
              <img
                key={idx}
                src={url}
                alt={comercio.nombre}
                className="w-full h-56 object-cover rounded-2xl shadow-sm"
              />
            ))}
          </div>
        )}
      </div>

      <div className="card space-y-3 max-w-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Resenas</h2>
          <span className="text-sm text-gray-500">
            {resenas.length === 0
              ? "Sin resenas aun"
              : `${resenas.length} resena${
                  resenas.length !== 1 ? "s" : ""
                }`}
          </span>
        </div>

        {resenas.length === 0 ? (
          <p className="text-gray-600 text-sm">
            Todavia no hay resenas para este comercio
          </p>
        ) : (
          <ul className="space-y-3">
            {resenas.map((r, idx) => (
              <li key={idx} className="border rounded-xl p-3 bg-white/60">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-sm">
                    {r.usuario_nombre || "Usuario"}
                  </div>
                  <div className="text-sm text-orange-500 font-semibold">
                    {r.puntuacion} / 5
                  </div>
                </div>
                <p className="text-sm text-gray-700 mt-1">{r.texto}</p>
                {r.fecha && (
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(r.fecha).toLocaleString()}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {usuario?.rol === "registrado" && (
        <form
          onSubmit={handleAgregarResena}
          className="card max-w-2xl space-y-3"
        >
          <div className="text-lg font-semibold">Agregar resena</div>

          {yaResenio && (
            <div className="text-sm text-gray-600">
              Ya publicaste una resena para este local.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-1">
              <label className="label">Puntuacion</label>
              <select
                className="input"
                value={puntuacion}
                onChange={(e) => setPuntuacion(e.target.value)}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="label">Comentario</label>
              <textarea
                className="input min-h-[80px]"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Escribe tu experiencia..."
              />
            </div>
          </div>

          <div className="flex gap-2 items-center">
            <button
              type="submit"
              className="btn bg-green-600 hover:bg-green-700 text-white"
              disabled={yaResenio}
            >
              Publicar resena
            </button>
            {msg && <span className="text-sm text-gray-700">{msg}</span>}
          </div>
        </form>
      )}
    </div>
  );
}
