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

// unauthorized redirect
api.interceptors.response.use(
  (res) => res,
  (error) => {

     if (!error.response) {

      console.error("Network error: Backend not reachable");

      alert("Cannot connect to server. Please check backend.");

      return Promise.reject(error);
    }

    if (error.response?.status === 401) {

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.location.href = "/unauthorized";


    }

    return Promise.reject(error);
  }
);

export default api;
