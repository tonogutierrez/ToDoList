import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, setUnauthorizedHandler, tokenStorage } from "../api";

// Context = global state. Any component can call useAuth() to know
// who is logged in, without passing props through every level.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true while we check if a saved token is still valid (on page load)
  const [checking, setChecking] = useState(true);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // If any request returns 401, kick the user back to the login screen.
  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  // On page load: if there is a saved token, ask the backend who we are.
  useEffect(() => {
    if (!tokenStorage.get()) {
      setChecking(false);
      return;
    }
    api.getMe()
      .then(setUser)
      .catch(logout)
      .finally(() => setChecking(false));
  }, [logout]);

  async function login(email, password) {
    const { access_token } = await api.login(email, password);
    tokenStorage.set(access_token);
    setUser(await api.getMe());
  }

  // Register, then log in automatically so the user doesn't type it twice.
  async function register(name, email, password) {
    await api.register({ name, email, password });
    await login(email, password);
  }

  async function updateProfile(data) {
    setUser(await api.updateMe(data));
  }

  async function deleteAccount() {
    await api.deleteMe();
    logout();
  }

  const value = { user, checking, login, register, logout, updateProfile, deleteAccount };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
