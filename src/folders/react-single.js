export default {
  template: "react",
  files: {
    "/App.js": {
      code: `import { useState, useEffect } from "react";

const TODOS_KEY = "sandpack-todos";

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(TODOS_KEY)) || [];
  } catch {
    return [];
  }
}

export default function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [input, setInput] = useState("");

  useEffect(() => {
    localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (!input.trim()) return;
    setTodos([...todos, { id: Date.now(), text: input.trim(), done: false }]);
    setInput("");
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const removeTodo = (id) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const remaining = todos.filter(t => !t.done).length;

  return (
    <div style={{ maxWidth: 400, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Todo App</h1>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && addTodo()}
          placeholder="Add a todo..."
          style={{ flex: 1, padding: "8px 12px", fontSize: 14, borderRadius: 4, border: "1px solid #ccc" }}
        />
        <button onClick={addTodo} style={{ padding: "8px 16px", fontSize: 14, borderRadius: 4, border: "none", background: "#4f46e5", color: "#fff", cursor: "pointer" }}>
          Add
        </button>
      </div>
      {todos.length === 0 ? (
        <p style={{ color: "#999" }}>No todos yet. Add one above!</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {todos.map(todo => (
            <li key={todo.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: "1px solid #eee" }}>
              <input type="checkbox" checked={todo.done} onChange={() => toggleTodo(todo.id)} />
              <span style={{ flex: 1, textDecoration: todo.done ? "line-through" : "none", color: todo.done ? "#999" : "#333" }}>
                {todo.text}
              </span>
              <button onClick={() => removeTodo(todo.id)} style={{ border: "none", background: "none", color: "#e11d48", cursor: "pointer", fontSize: 16 }}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      {todos.length > 0 && (
        <p style={{ fontSize: 12, color: "#666", marginTop: 12 }}>
          {remaining} item{remaining !== 1 ? "s" : ""} remaining
        </p>
      )}
    </div>
  );
}`,
    },
  },
};
