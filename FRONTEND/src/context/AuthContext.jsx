import { useEffect, useState } from "react";
import AuthContext from "./AuthContext.js";
import { get, post } from "../services/api.js";
import {
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  replaceStoredAuth,
  storeAuthSession,
  storeUser,
} from "../services/authStorage.js";

const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(getStoredToken);
  const [user, setUser] = useState(() =>
    getStoredToken() ? null : getStoredUser(),
  );
  const [isLoading, setIsLoading] = useState(Boolean(getStoredToken()));
  const [authError, setAuthError] = useState("");
  const [sessionVerified, setSessionVerified] = useState(
    !getStoredToken(),
  );

  useEffect(() => {
    if (!accessToken || sessionVerified) {
      setIsLoading(false);
      return undefined;
    }

    let active = true;
    get("/auth/me")
      .then((response) => {
        if (!active) return;
        const currentUser = response?.data || response;
        const validRoles = [
          "user",
          "artist",
          "admin",
          "super_admin",
          "manager",
          "order_manager",
          "inventory",
          "support",
        ];
        if (!currentUser?.id || !validRoles.includes(currentUser.role)) {
          throw new Error("The server returned an invalid session.");
        }

        storeUser(currentUser);
        setUser(currentUser);
        setAuthError("");
        setSessionVerified(true);
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) {
          clearAuthSession();
          setAccessToken(null);
        }
        setUser(null);
        setAuthError(error.message || "Unable to verify your session.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accessToken, sessionVerified]);

  useEffect(() => {
    const syncSession = (event) => {
      if (event.key !== "accessToken" && event.key !== "user") return;

      const nextToken = getStoredToken();
      setAccessToken(nextToken);
      setUser(getStoredUser());
      setAuthError("");
      setSessionVerified(!nextToken);
      setIsLoading(Boolean(nextToken));
    };

    window.addEventListener("storage", syncSession);
    return () => window.removeEventListener("storage", syncSession);
  }, []);

  useEffect(() => {
    const invalidateSession = () => {
      clearAuthSession();
      setAccessToken(null);
      setUser(null);
      setAuthError("Your session is no longer valid. Please sign in again.");
      setSessionVerified(true);
      setIsLoading(false);
    };

    window.addEventListener("auth-session-invalid", invalidateSession);
    return () =>
      window.removeEventListener("auth-session-invalid", invalidateSession);
  }, []);

  const login = (token, userData, { remember = true } = {}) => {
    storeAuthSession(token, userData, remember);
    setAccessToken(token);
    setUser(userData);
    setAuthError("");
    setSessionVerified(true);
    setIsLoading(false);
  };

  const logout = async () => {
    try {
      if (accessToken) await post("/auth/logout", {});
    } finally {
      clearAuthSession();
      setAccessToken(null);
      setUser(null);
      setAuthError("");
      setSessionVerified(true);
      setIsLoading(false);
    }
  };

  const updateUser = (updatedUser, token) => {
    if (token) {
      replaceStoredAuth(token, updatedUser);
      setAccessToken(token);
    }
    storeUser(updatedUser);
    setUser(updatedUser);
  };

  const isAuthenticated = Boolean(accessToken && user && sessionVerified);

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        user,
        isAuthenticated,
        isLoading,
        authError,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
