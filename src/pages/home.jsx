import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getComercios } from "../api.js";
import { useAuth } from "../auth_context.jsx";

export default function Home() {
  const { usuario } = useAuth();

  const [comercios, setComercios] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filtroCiudad, setFiltroCiudad] = useState("todas");
  const [filtroActividad, setFiltroActividad] = useState("todas");
  const [ordenar, setOrdenar] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await getComercios();
        setComercios(data);
      } catch (err) {
        console.error("Error cargando comercios", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const ciudades = Array.from(new Set(comercios.map((c) => c.ciudad)));
  const actividades = Array.from(
    new Set(comercios.map((c) => c.actividad_comercial))
  );

  let filtrados = comercios.filter((c) => {
    return (
      (filtroCiudad === "todas" || c.ciudad === filtroCiudad) &&
      (filtroActividad === "todas" ||
        c.actividad_comercial === filtroActividad)
    );
  });

  if (ordenar) {
    filtrados = [...filtrados].sort((a, b) => b.scoring - a.scoring);
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-xl font-bold mb-3">Buscar</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="label">Ciudad</label>
            <select
              className="input"
              value={filtroCiudad}
              onChange={(e) => setFiltroCiudad(e.target.value)}
            >
              <option value="todas">Todas</option>
              {ciudades.map((ci, idx) => (
                <option key={idx} value={ci}>
                  {ci}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Actividad comercial</label>
            <select
              className="input"
              value={filtroActividad}
              onChange={(e) => setFiltroActividad(e.target.value)}
            >
              <option value="todas">Todas</option>
              {actividades.map((ac, idx) => (
                <option key={idx} value={ac}>
                  {ac}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={ordenar}
              onChange={() => setOrdenar(!ordenar)}
            />
            <label>Ordenar por puntuación</label>
          </div>
        </div>

        <button
          className="mt-4 underline"
          onClick={() => {
            setFiltroCiudad("todas");
            setFiltroActividad("todas");
            setOrdenar(false);
          }}
        >
          Limpiar filtros
        </button>
      </div>

      {loading ? (
        <div className="card">Cargando...</div>
      ) : (
        <div className="space-y-4">
          {filtrados.map((c) => (
            <div
              key={c.id}
              className="card flex justify-between items-center"
            >
              <div>
                <Link
                  to={`/comercios/${c.id}`}
                  className="text-lg font-semibold hover:underline"
                >
                  {c.nombre}
                </Link>

                <p className="text-sm text-gray-600">
                  {c.ciudad} · {c.actividad_comercial}
                </p>
                <p className="text-sm text-gray-500">{c.resumen}</p>
              </div>

              <div className="text-right">
                <p className="text-orange-500 font-bold">
                  {c.scoring} / 5
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
