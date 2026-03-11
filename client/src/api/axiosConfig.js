import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
  withCredentials: true
});

// // Public routes (NO redirect)
// const PUBLIC_ROUTES = ["/","/staffsignup", "/login", "/unauthorized","/stafflist","/forgetpassword"];

// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     const status = error?.response?.status;
//     const currentPath = window.location.pathname;

//     if (
//       status === 401 &&
//       !PUBLIC_ROUTES.includes(currentPath)
//     ) {
//       window.location.href = "/unauthorized";
//     }

//     return Promise.reject(error);
//   }
// );

export default api;
