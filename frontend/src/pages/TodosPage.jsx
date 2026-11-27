import { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTodos } from "../hooks/useTodos";
import Header from "../components/Header";
import TodoForm from "../components/TodoForm";
import AiTodoForm from "../components/AiTodoForm";
import TodoItem from "../components/TodoItem";
import ProfileModal from "../components/ProfileModal";
import Icon from "../components/Icon";

const FILTERS = [
  { key: "all", label: "Todas" },
  { key: "pending", label: "Pendientes" },
  { key: "done", label: "Hechas" },
];

export default function TodosPage() {
  const { user } = useAuth();
  const { todos, loading, addTodo, addTodos, editTodo, toggleTodo, removeTodo } = useTodos();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  const doneCount = todos.filter((t) => t.completed).length;
  const counts = { all: todos.length, pending: todos.length - doneCount, done: doneCount };
  const progress = todos.length ? Math.round((doneCount / todos.length) * 100) : 0;

  // useMemo: only recalculate the visible list when its inputs change.
  const visibleTodos = useMemo(() => {
    const text = search.trim().toLowerCase();
    return todos.filter((t) => {
      if (filter === "pending" && t.completed) return false;
      if (filter === "done" && !t.completed) return false;
      return !text || t.title.toLowerCase().includes(text) || t.description?.toLowerCase().includes(text);
    });
  }, [todos, filter, search]);

  return (
    <>
      <Header onOpenProfile={() => setProfileOpen(true)} />

      <main className="container">
        <section className="card hero-card">
          <div>
            <h1>Hola, {user.name.split(" ")[0]} 👋</h1>
            <p className="muted">
              {counts.pending === 0
                ? todos.length ? "¡Terminaste todo! Buen trabajo." : "Empieza agregando tu primera tarea."
                : `Tienes ${counts.pending} ${counts.pending === 1 ? "tarea pendiente" : "tareas pendientes"}.`}
            </p>
          </div>
          <div className="progress-box">
            <div className="progress-label">
              <span>Progreso</span>
              <strong>{progress}%</strong>
            </div>
            <div className="progress"><div className="progress-bar" style={{ width: `${progress}%` }} /></div>
            <small className="muted">{doneCount} de {todos.length} completadas</small>
          </div>
        </section>

        <TodoForm onAdd={addTodo} />
        <AiTodoForm onAddMany={addTodos} />

        <div className="toolbar">
          <div className="segmented">
            {FILTERS.map((f) => (
              <button key={f.key} className={filter === f.key ? "active" : ""} onClick={() => setFilter(f.key)}>
                {f.label} <span className="badge">{counts[f.key]}</span>
              </button>
            ))}
          </div>
          <label className="search">
            <Icon name="search" size={18} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar tareas..." aria-label="Buscar tareas" />
          </label>
        </div>

        {loading ? (
          <div className="center-block"><div className="spinner" /></div>
        ) : visibleTodos.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">{todos.length ? "🔍" : "📝"}</div>
            <p>{todos.length ? "No hay tareas que coincidan." : "Aún no tienes tareas."}</p>
          </div>
        ) : (
          <ul className="todo-list">
            {visibleTodos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} onToggle={toggleTodo} onEdit={editTodo} onDelete={removeTodo} onAddMany={addTodos} />
            ))}
          </ul>
        )}
      </main>

      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </>
  );
}
