import { FormEvent, useCallback, useEffect, useState } from "react";
import { backend } from "./backend";

type Todo = { id: number; content: string };
type User = { email: string };

function AuthForm({ onSignedIn }: { onSignedIn: (user: User) => void }) {
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const auth = backend().auth;
    const result =
      mode === "signUp"
        ? await auth.signUp.email({ email, password, name: email })
        : await auth.signIn.email({ email, password });
    setBusy(false);
    if (result.error) {
      console.error(result.error);
      setError(
        mode === "signUp"
          ? "No se pudo crear la cuenta. Revisa el correo y usa una contraseña de al menos 8 caracteres."
          : "Correo o contraseña incorrectos."
      );
      return;
    }
    onSignedIn({ email });
  }

  return (
    <form className="auth" onSubmit={submit}>
      <h1>{mode === "signIn" ? "Inicia sesión" : "Crea tu cuenta"}</h1>
      <input
        type="email"
        placeholder="Correo"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Contraseña"
        autoComplete={mode === "signIn" ? "current-password" : "new-password"}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        minLength={8}
        required
      />
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={busy}>
        {busy ? "…" : mode === "signIn" ? "Entrar" : "Registrarme"}
      </button>
      <button
        type="button"
        className="link"
        onClick={() => {
          setMode(mode === "signIn" ? "signUp" : "signIn");
          setError("");
        }}
      >
        {mode === "signIn" ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Inicia sesión"}
      </button>
    </form>
  );
}

function Todos({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      backend()
        .from("todos")
        .select("id, content")
        .order("created_at", { ascending: true })
        .then(({ data, error }) => {
          if (error) {
            console.error(error);
            setError("No se pudieron cargar los todos.");
            return;
          }
          setTodos(data ?? []);
        }),
    []
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function createTodo() {
    const content = window.prompt("Todo content")?.trim();
    if (!content) return;
    const { error } = await backend().from("todos").insert({ content });
    if (error) {
      console.error(error);
      setError("No se pudo crear el todo.");
      return;
    }
    load();
  }

  async function deleteTodo(id: number) {
    const { error } = await backend().from("todos").delete().eq("id", id);
    if (error) {
      console.error(error);
      setError("No se pudo borrar el todo.");
      return;
    }
    load();
  }

  return (
    <main>
      <h1>My todos</h1>
      <p className="user">
        {user.email} · <button className="link" onClick={onSignOut}>Cerrar sesión</button>
      </p>
      <button onClick={createTodo}>+ new</button>
      {error && <p className="error">{error}</p>}
      <ul>
        {todos.map((todo) => (
          <li key={todo.id} onClick={() => deleteTodo(todo.id)} title="Clic para borrar">
            {todo.content}
          </li>
        ))}
      </ul>
      <div>🥳 App hosted on Amplify Gen 3. Try creating a new todo.</div>
    </main>
  );
}

function App() {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    backend()
      .auth.getSession()
      .then(({ data }) => {
        const u = data?.session?.user;
        setUser(u ? { email: u.email ?? "" } : null);
      });
  }, []);

  async function signOut() {
    await backend().auth.signOut();
    setUser(null);
  }

  if (user === undefined) return <main>Comprobando sesión…</main>;
  if (!user) return <AuthForm onSignedIn={setUser} />;
  return <Todos user={user} onSignOut={signOut} />;
}

export default App;
