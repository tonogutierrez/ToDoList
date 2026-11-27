import { useEffect, useState } from "react";
import { api } from "../api";
import { useToast } from "../context/ToastContext";

// Custom hook = all the todo logic in one place. Components just call
// addTodo(), toggleTodo()... and don't care about fetch or state.
export function useTodos() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const showToast = useToast();

  // Load once. Filters/search are done in the browser (no extra requests).
  useEffect(() => {
    api.listTodos()
      .then(setTodos)
      .catch((e) => showToast(e.message, "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  // Helper: replace one todo in the list with its new version.
  const replace = (updated) => setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));

  async function addTodo(data) {
    const todo = await api.createTodo(data);
    setTodos((prev) => [todo, ...prev]); // newest first, like the backend
    showToast("Tarea creada");
  }

  // Several at once (used by the AI form): one toast instead of many.
  async function addTodos(list) {
    const created = [];
    try {
      // One by one, so they keep the same order the user saw.
      for (const data of list) created.push(await api.createTodo(data));
    } finally {
      // "finally" runs even if one fails: we still show the ones that were saved.
      if (created.length > 0) {
        setTodos((prev) => [...created, ...prev]);
        showToast(`${created.length} ${created.length === 1 ? "tarea creada" : "tareas creadas"}`);
      }
    }
  }

  async function editTodo(id, data) {
    replace(await api.updateTodo(id, data));
    showToast("Tarea actualizada");
  }

  // "Optimistic update": change the UI first so it feels instant,
  // and undo it if the backend fails.
  async function toggleTodo(todo) {
    replace({ ...todo, completed: !todo.completed });
    try {
      replace(await api.updateTodo(todo.id, { completed: !todo.completed }));
    } catch (e) {
      replace(todo);
      showToast(e.message, "error");
    }
  }

  async function removeTodo(id) {
    await api.deleteTodo(id);
    setTodos((prev) => prev.filter((t) => t.id !== id));
    showToast("Tarea eliminada");
  }

  return { todos, loading, addTodo, addTodos, editTodo, toggleTodo, removeTodo };
}
