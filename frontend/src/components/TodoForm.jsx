import { useState } from "react";
import { useToast } from "../context/ToastContext";
import Icon from "./Icon";

export default function TodoForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [showDescription, setShowDescription] = useState(false);
  const [saving, setSaving] = useState(false);
  const showToast = useToast();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      // Send null instead of "" so the backend stores "no description".
      await onAdd({ title: title.trim(), description: description.trim() || null });
      setTitle("");
      setDescription("");
      setShowDescription(false);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card todo-form" onSubmit={handleSubmit}>
      <div className="todo-form-row">
        <input className="input-lg" value={title} onChange={(e) => setTitle(e.target.value)}
          placeholder="¿Qué necesitas hacer?" maxLength={200} aria-label="Título de la tarea" />
        <button className="btn btn-primary" disabled={saving || !title.trim()}>
          <Icon name="plus" size={18} /> <span className="hide-sm">Agregar</span>
        </button>
      </div>

      {showDescription ? (
        <textarea value={description} onChange={(e) => setDescription(e.target.value)}
          placeholder="Detalles (opcional)" rows={2} autoFocus aria-label="Descripción" />
      ) : (
        <button type="button" className="link-btn" onClick={() => setShowDescription(true)}>
          + Agregar descripción
        </button>
      )}
    </form>
  );
}
