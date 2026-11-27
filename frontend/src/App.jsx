import { useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import TodosPage from "./pages/TodosPage";

// No router needed: only two screens, chosen by "is there a user?".
export default function App() {
  const { user, checking } = useAuth();

  if (checking) {
    return (
      <div className="center-screen">
        <div className="spinner" />
      </div>
    );
  }
  return user ? <TodosPage /> : <AuthPage />;
}
