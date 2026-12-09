import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";
import axios from "axios";
import type { User } from "../types/campus-event";
import * as authService from "../api/auth-service";
import {
    getStoredToken,
    removeStoredToken,
    setStoredToken,
} from "../api/client";

interface AuthContextValue {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(() => Boolean(getStoredToken()));

    useEffect(() => {
        const token = getStoredToken();
        if (!token) {
            return;
        }

        let cancelled = false;

        authService
            .getCurrentUser()
            .then((currentUser) => {
                if (!cancelled) {
                    setUser(currentUser);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    if (axios.isAxiosError(err) && err.response?.status === 401) {
                        removeStoredToken();
                    }
                    setUser(null);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    async function login(email: string, password: string) {
        const res = await authService.login({ email, password });
        setStoredToken(res.token);
        setUser(res.user);
    }

    function logout() {
        removeStoredToken();
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
    const value = useContext(AuthContext);
    if (value === null) {
        throw new Error("useAuth bir AuthProvider içinde kullanılmalıdır.");
    }
    return value;
}
