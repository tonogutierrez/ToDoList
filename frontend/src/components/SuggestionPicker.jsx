import { useState } from "react";
import { useToast } from "../context/ToastContext";

// Reusable list of AI suggestions with checkboxes.
// The parent decides what "confirm" does (save) and what "cancel" does.
export default function SuggestionPicker({ suggestions, onConfirm, onCancel }) {
  // Copy the suggestions ONCE, adding "selected" so the user can uncheck some.
  const [items, setItems] = useState(() => suggestions.map((s, i) => ({ ...s, id: i, selected: true })));
  const [saving, setSaving] = useState(false);
  const showToast = useToast();

  const selected = items.filter((t) => t.selected);
  const toggle = (id) =>
    setItems((prev) => prev.map((t) => (t.id === id ? { ...t, selected: !t.selected } : t)));

  async function confirm() {
    setSaving(true);
    try {
      // Send only title/description (the backend doesn't know "id" or "selected").
      await onConfirm(selected.map(({ title, description }) => ({ title, description })));
    } catch (err) {
      showToast(err.message, "error");
      setSaving(false);
    }
  }

  return (
    <div className="ai-preview">
      <p className="muted">Revisa antes de guardar:</p>
      <ul>
        {items.map((t) => (
          <li key={t.id} className={t.selected ? "" : "off"}>
            <label>
              <input type="checkbox" checked={t.selected} onChange={() => toggle(t.id)} />
              <span>
                <strong>{t.title}</strong>
                {t.description && <small>{t.description}</small>}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="row-end">
        <button className="btn btn-ghost" onClick={onCancel}>Descartar</button>
        <button className="btn btn-primary" disabled={saving || selected.length === 0} onClick={confirm}>
          Agregar {selected.length}
        </button>
      </div>
    </div>
  );
}