import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Icon from "./Icon";

export default function ProfileModal({ onClose }) {
  const { user, updateProfile, deleteAccount } = useAuth();
  const showToast = useToast();
  const [form, setForm] = useState({ name: user.name, email: user.email, password: "" });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Close with the Escape key.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey); // cleanup
  }, [onClose]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    // PATCH: send ONLY what changed (works with exclude_unset in the backend).
    const changes = {};
    if (form.name.trim() !== user.name) changes.name = form.name.trim();
    if (form.email.trim() !== user.email) changes.email = form.email.trim();
    if (form.password) changes.password = form.password;

    if (Object.keys(changes).length === 0) return onClose();

    setSaving(true);
    try {
      await updateProfile(changes);
      showToast("Perfil actualizado");
      onClose();
    } catch (err) {
      showToast(err.message, "error");
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      await deleteAccount(); // logs out -> App shows the login screen
      showToast("Cuenta eliminada");
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  return (
    // Clicking the dark background closes; clicks inside the card don't.
    <div className="modal-backdrop" onClick={onClose}>
      <div className="card modal" role="dialog" aria-modal="true" aria-labelledby="profile-title"
        onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="profile-title">Mi perfil</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar"><Icon name="x" /></button>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Nombre</span>
            <input name="name" value={form.name} onChange={handleChange} required maxLength={100} />
          </label>
          <label className="field">
            <span>Email</span>
            <input name="email" type="email" value={form.email} onChange={handleChange} required />
          </label>
          <label className="field">
            <span>Nueva contraseña</span>
            <input name="password" type="password" value={form.password} onChange={handleChange}
              minLength={8} placeholder="Déjala vacía para no cambiarla" autoComplete="new-password" />
          </label>
          <button className="btn btn-primary btn-block" disabled={saving}>
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </form>

        <div className="danger-zone">
          <h3>Zona de peligro</h3>
          {confirmDelete ? (
            <>
              <p>Se borrarán tu cuenta y <strong>todas tus tareas</strong>. No se puede deshacer.</p>
              <div className="row-end">
                <button className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>Cancelar</button>
                <button className="btn btn-danger" onClick={handleDelete}>Sí, eliminar cuenta</button>
              </div>
            </>
          ) : (
            <button className="btn btn-danger-outline" onClick={() => setConfirmDelete(true)}>
              <Icon name="trash" size={16} /> Eliminar cuenta
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
