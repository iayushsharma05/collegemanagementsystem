import axios from "axios";
import { useNavigate } from "react-router-dom";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001"
});

// =============================
// REQUEST INTERCEPTOR
// Attach JWT token automatically
// =============================
api.interceptors.request.use((config) => {

  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;

});


// =============================
// PUBLIC ROUTES (no redirect)
// =============================
const PUBLIC_ROUTES = [
  "/",
  "/staffsignup",
  "/login",
  "/unauthorized",
  "/stafflist",
  "/forgetpassword"
];


// =============================
// RESPONSE INTERCEPTOR
// Redirect if unauthorized
// =============================
api.interceptors.response.use(

  (response) => response,

  (error) => {

    const status = error?.response?.status;
    const currentPath = window.location.pathname;

    const navigate = useNavigate();
    
    if (
      status === 401 &&
      !PUBLIC_ROUTES.includes(currentPath)
    ) {

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/unauthorized");
    }

    return Promise.reject(error);

  }

);

export default api;