import React, { useEffect, createContext, useCallback, useState, useContext } from "react";
import { isTokenExpired } from "../util/isTokenExpired";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const token = localStorage.getItem("token");
    return token !== null && !isTokenExpired(token);
  });
  const [user, setUser] = useState(null);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    setIsAuthenticated(false);
    setUser(null);
  }, []);

  const validateToken = useCallback(() => {
    const token = localStorage.getItem("token");

    if (!token || isTokenExpired(token)) {
      handleLogout();
      return null;
    }
    return token;
  }, [handleLogout]);

  const fetchUser = useCallback(async () => {
    try {
      const token = validateToken();
      if (!token) {
        return;
      }
      const response = await fetch("/api/auth/current", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (response.ok) {
        setUser(data);
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch (err) {
      console.error("Error fetching user:", err);
    }
  }, [validateToken]);

  const handleLogin = useCallback(
    async (token) => {
      localStorage.setItem("token", token);
      await fetchUser();
    },
    [fetchUser]
  );

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        handleLogin,
        handleLogout,
        validateToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
