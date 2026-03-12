import { createContext, useEffect, useState } from "react";
import api from "../api/axiosConfig";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const checkAuth = async () => {

      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      if (!token) {
        setIsLoggedIn(false);
        setUser(null);
        setLoading(false);
        return;
      }

      try {

        const res = await api.get("/user/check-auth");

        if (res.data.authenticated) {

          setIsLoggedIn(true);

          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }

        }

      } catch (error) {

        console.log("Auth error:", error);

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setIsLoggedIn(false);
        setUser(null);

      } finally {

        setLoading(false);

      }

    };

    checkAuth();

  }, []);

  return (

    <AuthContext.Provider
      value={{
        isLoggedIn,
        setIsLoggedIn,
        user,
        setUser,
        loading
      }}
    >

      {children}

    </AuthContext.Provider>

  );

};
