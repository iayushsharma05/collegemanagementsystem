import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
  withCredentials: true
});

// attach token
api.interceptors.request.use((config) => {

  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;

});

// public endpoints (NO redirect)
const PUBLIC_API = [
  "/login",
  "/user/logout",
  "/unauthorized",
  "/logoutmessage",
  // "/staffdashboard",
  "/signup",
  "/staff/signup",
  "/forgetpassword"
];

api.interceptors.response.use(

  (response) => response,

  (error) => {

    const requestUrl = error.config?.url;

    const isPublic = PUBLIC_API.some((route) =>
      requestUrl?.includes(route)
    );

    // only redirect if NOT public
    if (error.response?.status === 401 && !isPublic) {

      localStorage.removeItem("user");

      window.location.href = "/unauthorized";

    }

    return Promise.reject(error);

  }

);

export default api;