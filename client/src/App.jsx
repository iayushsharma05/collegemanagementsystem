import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect, Suspense, lazy } from "react";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import NoInternetToast from '../components/NoConnection';
import ProtectedRoute from "./components/ProtectedRoute";
import SkeletonLoader from "../components/SkeletonLoader"; // ✅ loader

// 🔥 Lazy Imports
const Search = lazy(() => import('../components/search'));
const Index = lazy(() => import('../components/index'));
const Login = lazy(() => import('../components/login'));
const Unauthorized = lazy(() => import('../pages/unauthorized'));
const LogoutMessage = lazy(() => import('../components/logoutmessage'));
const StaffSignup = lazy(() => import('../components/StaffSignup'));
const StaffList = lazy(() => import('../staff/stafflist'));
const Dashboard = lazy(() => import('../student/dashboard'));
const StaffDashboard = lazy(() => import('../staff/staffDashboard'));
const AdminDashboard = lazy(() => import('../admin/AdminDashboard'));
const ForgetPassword = lazy(() => import('../components/Forgetpassword'));
const RestPassword = lazy(() => import('../components/ResetPassword'));

const App = () => {

  useEffect(() => {
    const theme = localStorage.getItem("theme");

    if (theme) {
      document.body.className = theme;
    } else {
      document.body.classList.add("blue");
      localStorage.setItem("theme", "blue");
    }
  }, []);

  return (
    <BrowserRouter>

      <NoInternetToast />

      {/* 🔥 Suspense Wrapper */}
      <Suspense fallback={<SkeletonLoader />}>

        <Routes>

          <Route path="/searchuser" element={<Search />} />
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgetpassword" element={<ForgetPassword />} />
          <Route path="/resetpassword" element={<RestPassword />} />

          <Route path="/staffsignup" element={<StaffSignup />} />
          <Route path="/stafflist" element={<StaffList />} />

          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="/logoutmessage" element={<LogoutMessage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={["student"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/staffdashboard"
            element={
              <ProtectedRoute roles={["staff"]}>
                <StaffDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

        </Routes>

      </Suspense>

    </BrowserRouter>
  );
};

export default App;