import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "../api";

const AuthContext = createContext(null);
const KEY = "bookdz-auth";

function checkRole(user, role) {
  if (role === "seller" && user.role !== "admin") {
    throw new Error("This account is a buyer account. Go back and choose Buyer.");
  }
  if (role === "buyer" && user.role === "admin") {
    throw new Error("This account is a seller account. Go back and choose Seller.");
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function restore() {
      try {
        const saved = await AsyncStorage.getItem(KEY);
        if (saved) {
          const { token: t, user: u } = JSON.parse(saved);
          setToken(t);
          setUser(u);
          // check the JWT and refresh the profile (a network error keeps the login)
          api("/auth/me", { token: t })
            .then((d) => store(t, d.user))
            .catch((err) => { if (err.status === 401) logout(); });
        }
      } catch (err) {
        // nothing saved
      } finally {
        setReady(true);
      }
    }
    restore();
  }, []);

  async function store(t, u) {
    setToken(t);
    setUser(u);
    await AsyncStorage.setItem(KEY, JSON.stringify({ token: t, user: u }));
  }

  async function login(email, password, role) {
    const data = await api("/auth/login", { method: "POST", body: { email, password } });
    checkRole(data.user, role);
    await store(data.token, data.user);
  }

  async function register(form, role) {
    await api("/auth/register", { method: "POST", body: { ...form, role } });
    await login(form.email, form.password, role);
  }

  // accessToken comes from Auth0 (Google)
  async function googleLogin(accessToken, role) {
    const data = await api("/auth/auth0", { method: "POST", body: { accessToken, role } });
    checkRole(data.user, role);
    await store(data.token, data.user);
  }

  async function updateProfile(changes) {
    const data = await api("/auth/me", { method: "PUT", body: changes, token });
    await store(token, data.user);
  }

  async function logout() {
    setToken(null);
    setUser(null);
    await AsyncStorage.removeItem(KEY);
  }

  return (
    <AuthContext.Provider value={{ token, user, ready, login, register, googleLogin, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
