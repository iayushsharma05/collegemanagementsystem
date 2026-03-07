import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axiosConfig";

import Cookies from "js-cookie";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);


  const username = Cookies.get("user")
    ? JSON.parse(Cookies.get("user"))
    : null

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await api.get("/user/check-auth");
        setIsLoggedIn(true);
        setUser(username);
      } catch {
        setIsLoggedIn(false);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

   

  return (
    <AuthContext.Provider value={{ isLoggedIn, setIsLoggedIn, loading, user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
