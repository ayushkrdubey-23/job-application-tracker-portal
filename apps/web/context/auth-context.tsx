"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  apiClient,
  getAccessToken,
  refreshAccessToken,
  setAccessToken,
} from "../services/api-client";

interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (accessToken: string, user: AuthUser) => void;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);

    try {
      // Restore the session using the HTTP-only refresh cookie.
      // This works even when the in-memory access token is empty.
      let token = getAccessToken();

      if (!token) {
        token = await refreshAccessToken();
      }

      if (!token) {
        setAccessToken(null);
        setUser(null);
        return;
      }

      const response = await apiClient("/auth/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        setAccessToken(null);
        setUser(null);
        return;
      }

      const userData = await response.json();
      setUser(userData);
    } catch (error) {
      console.error("Session restoration failed:", error);
      setAccessToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(
    (accessToken: string, userData: AuthUser) => {
      setAccessToken(accessToken);
      setUser(userData);
      setLoading(false);
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      // Send logout while the access token is still available.
      await apiClient("/auth/logout", {
        method: "POST",
      });
    } catch (error) {
      console.error("Server logout request failed:", error);
    } finally {
      setAccessToken(null);
      setUser(null);
      setLoading(false);

      if (typeof window !== "undefined") {
        window.location.replace("/login");
      }
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, refresh }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
