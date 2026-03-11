import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axiosConfig";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {

    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    const checkAuth = async () => {

      // If no token → user is logged out
      if (!token) {
        setIsLoggedIn(false);
        setUser(null);
        setLoading(false);
        return;
      }

      try {

        const res = await api.get("/user/check-auth");

        setIsLoggedIn(true);

        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }

      } catch (error) {
        
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        console.log(error);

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
        loading,
        user,
        setUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );

};

export const useAuth = () => useContext(AuthContext);
