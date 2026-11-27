import { useState } from "react";
import { useToast } from "../context/ToastContext";
import Icon from "./Icon";
import SuggestionPicker from "./SuggestionPicker";
import { api } from "../api";

const dateFormat = new Intl.DateTimeFormat("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// Each todo has 3 possible modes: normal view, editing, or confirming delete.
export default function TodoItem({ todo, onToggle, onEdit, onDelete, onAddMany }) {
  const [mode, setMode] = useState("view");
  const [draft, setDraft] = useState({ title: todo.title, description: todo.description ?? "" });
  const [busy, setBusy] = useState(false);
  const [subtasks, setSubtasks] = useState(null); // AI suggestions, null = none
  const [thinking, setThinking] = useState(false);
  const showToast = useToast();

  function startEdit() {
    setDraft({ title: todo.title, description: todo.description ?? "" }); // fresh copy
    setMode("edit");
  }

  // Shared try/catch for save and delete.
  async function run(action) {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      showToast(err.message, "error");
      setBusy(false);
    }
  }

  const save = (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    run(async () => {
      await onEdit(todo.id, { title: draft.title.trim(), description: draft.description.trim() || null });
      setBusy(false);
      setMode("view");
    });
  };


  // Ask Claude to split this todo into smaller steps (nothing is saved yet).
  async function breakdown() {
    setThinking(true);
    try {
      const list = await api.breakdownTodo(todo.id);
      if (list.length === 0) showToast("Esta tarea ya es bastante simple 👌");
      else setSubtasks(list);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setThinking(false);
    }
  }

  async function saveSubtasks(list) {
    await onAddMany(list);
    setSubtasks(null);
  }

  // Escape cancels editing (small keyboard shortcut).
  const onKeyDown = (e) => e.key === "Escape" && setMode("view");

  if (mode === "edit") {
    return (
      <li className="todo-item editing">
        <form className="edit-form" onSubmit={save} onKeyDown={onKeyDown}>
          <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            maxLength={200} autoFocus aria-label="Título" />
          <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            placeholder="Descripción (opcional)" rows={2} aria-label="Descripción" />
          <div className="row-end">
            <button type="button" className="btn btn-ghost" onClick={() => setMode("view")}>Cancelar</button>
            <button className="btn btn-primary" disabled={busy || !draft.title.trim()}>Guardar</button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`todo-item ${todo.completed ? "done" : ""}`}>
      <button className="checkbox" onClick={() => onToggle(todo)} role="checkbox" aria-checked={todo.completed}
        aria-label={todo.completed ? "Marcar como pendiente" : "Marcar como hecha"}>
        <Icon name="check" size={14} />
      </button>

      <div className="todo-content" onDoubleClick={startEdit}>
        <p className="todo-title">{todo.title}</p>
        {todo.description && <p className="todo-desc">{todo.description}</p>}
        <small className="todo-date">{dateFormat.format(new Date(todo.created_at))}</small>
      </div>

      {mode === "confirm" ? (
        <div className="confirm">
          <span>¿Eliminar?</span>
          <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => run(() => onDelete(todo.id))}>Sí</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setMode("view")}>No</button>
        </div>
      ) : (
        <div className="todo-actions">
          <button className="icon-btn" onClick={breakdown} disabled={thinking}
            title="Dividir en subtareas con IA" aria-label="Dividir en subtareas con IA">
            {thinking ? <span className="spinner spinner-sm" /> : "✨"}
          </button>
          <button className="icon-btn" onClick={startEdit} title="Editar" aria-label="Editar"><Icon name="edit" size={18} /></button>
          <button className="icon-btn danger" onClick={() => setMode("confirm")} title="Eliminar" aria-label="Eliminar"><Icon name="trash" size={18} /></button>
        </div>
      )}

      {subtasks && (
        <SuggestionPicker suggestions={subtasks} onConfirm={saveSubtasks} onCancel={() => setSubtasks(null)} />
      )}
    </li>
  );
}
