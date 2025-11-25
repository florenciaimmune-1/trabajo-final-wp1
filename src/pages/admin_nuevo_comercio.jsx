import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createComercio } from "../api.js";

export default function AdminNuevoComercio() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    nombre: "", cif: "", direc: "", email: "", telefono: "",
    categoria: "", ciudad: "", actividad_comercial: "",
    titulo: "", resumen: "", textos: "",
    fotos: "",
    dueno_usuario_id: "",
    scoring: 0, num_puntuaciones: 0, resenas: []
  });
  const [msg, setMsg] = useState("");

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg("");

    const payload = {
      ...form,
      fotos: form.fotos
        ? form.fotos.split(",").map(s => s.trim()).filter(Boolean)
        : [],
      resenas: Array.isArray(form.resenas) ? form.resenas : [],
      scoring: Number(form.scoring) || 0,
      num_puntuaciones: Number(form.num_puntuaciones) || 0,
    };

    try {
      const created = await createComercio(payload);
      setMsg("Comercio creado");
      nav(`/editar-comercio/${created.id}`);
    } catch (err) {
      console.error(err);
      setMsg("Error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card max-w-2xl mx-auto space-y-4">
      <h1 className="text-xl font-bold">Nuevo</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><label className="label">Nombre</label>
          <input className="input" name="nombre" value={form.nombre} onChange={onChange} required /></div>
        <div><label className="label">CIF</label>
          <input className="input" name="cif" value={form.cif} onChange={onChange} required /></div>
        <div><label className="label">Direccion</label>
          <input className="input" name="direc" value={form.direc} onChange={onChange} required /></div>
        <div><label className="label">Email</label>
          <input className="input" type="email" name="email" value={form.email} onChange={onChange} required /></div>
        <div><label className="label">Tel</label>
          <input className="input" name="telefono" value={form.telefono} onChange={onChange} required /></div>
        <div><label className="label">Categoria</label>
          <input className="input" name="categoria" value={form.categoria} onChange={onChange} required /></div>
        <div><label className="label">Ciudad</label>
          <input className="input" name="ciudad" value={form.ciudad} onChange={onChange} required /></div>
        <div><label className="label">Actividad comercial</label>
          <input className="input" name="actividad_comercial" value={form.actividad_comercial} onChange={onChange} required /></div>
        <div className="md:col-span-2"><label className="label">Titulo</label>
          <input className="input" name="titulo" value={form.titulo} onChange={onChange} /></div>
        <div className="md:col-span-2"><label className="label">Resumen</label>
          <input className="input" name="resumen" value={form.resumen} onChange={onChange} /></div>
        <div className="md:col-span-2"><label className="label">Textos</label>
          <textarea className="input" rows={5} name="textos" value={form.textos} onChange={onChange} /></div>
        <div className="md:col-span-2"><label className="label">Fotos</label>
          <input className="input" name="fotos" value={form.fotos} onChange={onChange} /></div>
        <div className="md:col-span-2"><label className="label">Dueno</label>
          <input className="input" name="dueno_usuario_id" value={form.dueno_usuario_id} onChange={onChange} required /></div>
      </div>
      <button type="submit" className="btn bg-green-600 hover:bg-green-700 text-white">Crear</button>
      {msg && <div className="text-sm text-gray-700">{msg}</div>}
    </form>
  );
}
