import React, { createContext, useState, useEffect } from "react";
import { authService } from "../services/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is already logged in
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error("Error parsing stored user:", err);
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
  try {
    setError(null);

    const response = await authService.login({ email, password });

    if (response.success) {
      // Save token
      if (response.accessToken) {
        localStorage.setItem("accessToken", response.accessToken);
      }

      // Save user
      if (response.user) {
        localStorage.setItem("user", JSON.stringify(response.user));
        setUser(response.user);
      }

      return response;
    } else {
      setError(response.message || "Login failed");
      return { success: false, message: response.message };
    }

  } catch (err) {
    const message = err.message || "Login failed";
    setError(message);
    return { success: false, message };
  }
};

  const signup = async (userData) => {
    try {
      setError(null);
      const response = await authService.signup(userData);
      
      if (response.message) {
        return { success: true, message: response.message };
      } else {
        setError(response.message);
        return { success: false, message: response.message };
      }
    } catch (err) {
      const message = err.message || "Signup failed";
      setError(message);
      return { success: false, message };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setUser(null);
      return { success: true };
    } catch (err) {
      console.error("Logout error:", err);
      // Still clear local data even if API call fails
      setUser(null);
      localStorage.removeItem("user");
      localStorage.removeItem("accessToken");
      return { success: true };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        signup,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
