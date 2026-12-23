// Keeps the logged-in user available to every page
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem("token"));
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // True while we check the saved token

    // On page load, ask the server who the saved token belongs to
    useEffect(() => {
        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }
        api("/api/auth/me", { token })
            .then((data) => setUser(data.user))
            .catch(() => {
                // Token is invalid or expired, so log out
                localStorage.removeItem("token");
                setToken(null);
            })
            .finally(() => setLoading(false));
    }, [token]);

    // Shared by login and register: save the token and the user
    async function authenticate(path, body) {
        const data = await api(path, { method: "POST", body });
        localStorage.setItem("token", data.token);
        setUser(data.user);
        setToken(data.token);
        return data.user;
    }

    const value = {
        user,
        token,
        loading,
        login: (email, password) => authenticate("/api/auth/login", { email, password }),
        register: (name, email, password) =>
            authenticate("/api/auth/register", { name, email, password }),
        logout: () => {
            localStorage.removeItem("token");
            setToken(null);
            setUser(null);
        },
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}