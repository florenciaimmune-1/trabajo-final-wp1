import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../auth_context.jsx";
import { getComercioById, updateComercio, deleteComercio } from "../api.js";

export default function EditarComercio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();

  const [comercio, setComercio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mensaje, setMensaje] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [actividad, setActividad] = useState("");
  const [titulo, setTitulo] = useState("");
  const [resumen, setResumen] = useState("");
  const [textos, setTextos] = useState("");
  const [fotos, setFotos] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getComercioById(id);
        setComercio(data);
        setCiudad(data.ciudad ?? "");
        setActividad(data.actividad_comercial ?? "");
        setTitulo(data.titulo ?? "");
        setResumen(data.resumen ?? "");
        setTextos(data.textos ?? "");
        const arr = Array.isArray(data.fotos) ? data.fotos : (data.fotos ? [data.fotos] : []);
        setFotos(arr.join(", "));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (!usuario) return <div className="text-sm text-red-600">Tenes que iniciar sesión.</div>;
  const puedeEditar =
    usuario.rol === "admin" ||
    (usuario.rol === "commerce" && comercio?.dueno_usuario_id === usuario.id);

  if (!loading && !puedeEditar) {
    return <div className="text-sm text-red-600">No estas autorizado a editar este comercio</div>;
  }

  async function handleGuardar(e) {
    e.preventDefault();
    setMensaje("");
    try {
      const fotosArr = fotos
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const patch = {
        ciudad,
        actividad_comercial: actividad,
        titulo,
        resumen,
        textos,
        fotos: fotosArr,
      };

      const updated = await updateComercio(id, patch);
      setComercio(updated);
      setMensaje("Cambios guardados");
    } catch (err) {
      console.error(err);
      setMensaje("Error");
    }
  }

  async function handleBorrar() {
    if (!confirm("Seguro que queres borrar la página de este comercio?")) return;
    try {
      await deleteComercio(id);
      alert("Comercio eliminado");
      navigate("/");
    } catch (err) {
      console.error(err);
      setMensaje("Error");
    }
  }

  if (loading) return <div className="text-sm text-gray-500">Cargando</div>;
  if (!comercio) return <div className="text-sm text-red-600">No se encontro el comercio</div>;

  return (
    <form onSubmit={handleGuardar} className="card max-w-2xl mx-auto space-y-4">
      <h1 className="text-xl font-bold">Editar comercio: {comercio.nombre}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">Ciudad</label>
          <input className="input" value={ciudad} onChange={(e) => setCiudad(e.target.value)} />
        </div>

        <div>
          <label className="label">Actividad comercial</label>
          <input className="input" value={actividad} onChange={(e) => setActividad(e.target.value)} />
        </div>

        <div className="md:col-span-2">
          <label className="label">Titulo</label>
          <input className="input" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        </div>

        <div className="md:col-span-2">
          <label className="label">Resumen</label>
          <input className="input" value={resumen} onChange={(e) => setResumen(e.target.value)} />
        </div>

        <div className="md:col-span-2">
          <label className="label">Textos</label>
          <textarea className="input" rows={5} value={textos} onChange={(e) => setTextos(e.target.value)} />
        </div>

        <div className="md:col-span-2">
          <label className="label">Fotos</label>
          <input
            className="input"
            value={fotos}
            onChange={(e) => setFotos(e.target.value)}
            placeholder="https://..., https://..."
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button type="submit" className="btn bg-green-500 hover:bg-green-600 text-white">Guardar</button>
        <button type="button" onClick={handleBorrar} className="btn bg-red-500 hover:bg-red-600 text-white">
          Borrar mi pagina
        </button>
      </div>
      {mensaje && <p className="text-sm text-gray-700">{mensaje}</p>}
    </form>
  );
}
