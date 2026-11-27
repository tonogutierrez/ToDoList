import { useState } from "react";
import { api } from "../api";
import { useToast } from "../context/ToastContext";

// Two steps: 1) Claude suggests todos  2) the user picks which ones to save.
export default function AiTodoForm({ onAddMany }) {
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState(null); // null = nothing generated yet
  const [loading, setLoading] = useState(false);
  const showToast = useToast();

  // Step 1: send the text, get suggestions back (nothing is saved yet).
  async function generate(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      const todos = await api.parseTodos(text.trim());
      if (todos.length === 0) showToast("No encontré tareas en ese texto", "error");
      // Add a local id and "selected" flag so the user can uncheck some.
      setSuggestions(todos.map((t, i) => ({ ...t, id: i, selected: true })));
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  const toggle = (id) =>
    setSuggestions((prev) => prev.map((t) => (t.id === id ? { ...t, selected: !t.selected } : t)));

  const selected = suggestions?.filter((t) => t.selected) ?? [];

  // Step 2: the user confirmed, now we really save them.
  async function confirm() {
    setLoading(true);
    try {
      // Send only title/description (the backend doesn't know "id" or "selected").
      await onAddMany(selected.map(({ title, description }) => ({ title, description })));
      setText("");
      setSuggestions(null);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card ai-card">
      <div className="ai-header">
        <span className="ai-badge">✨ IA</span>
        <h2>Escribe como hablas</h2>
      </div>

      <form onSubmit={generate} className="ai-form">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000}
          aria-label="Describe tus tareas"
          placeholder='Ej: "mañana gym a las 7, terminar el reporte de IS512 y llamar a mi mamá"' />
        <button className="btn btn-primary" disabled={loading || !text.trim()}>
          {loading && !suggestions ? "Pensando..." : "Generar tareas"}
        </button>
      </form>

      {suggestions?.length > 0 && (
        <div className="ai-preview">
          <p className="muted">Revisa antes de guardar:</p>
          <ul>
            {suggestions.map((t) => (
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
            <button className="btn btn-ghost" onClick={() => setSuggestions(null)}>Descartar</button>
            <button className="btn btn-primary" disabled={loading || selected.length === 0} onClick={confirm}>
              Agregar {selected.length}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
