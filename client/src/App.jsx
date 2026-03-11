import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from "react";   // ✅ add this

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import Adduser from '../components/adduser';
import Search from '../components/search';
import Index from '../components/index';
import Login from '../components/login';
import NoInternetToast from '../components/NoConnection';
import Unauthorized from '../pages/unauthorized';
import LogoutMessage from '../components/logoutmessage';
import StaffSignup from '../components/StaffSignup';

import StaffList from '../staff/stafflist';

import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from '../student/dashboard';
import StaffDashboard from '../staff/staffDashboard';
import AdminDashboard from '../admin/AdminDashboard';

import ForgetPassword from '../components/Forgetpassword';

import RestPassword from '../components/ResetPassword';

const App = () => {

  useEffect(() => {

    const theme = localStorage.getItem("theme");

    if (theme) {
      document.body.className = theme;
    }
    else{
      document.body.classList.add("blue");
    localStorage.setItem("theme","blue");
    }

  }, []);

  return (

    <BrowserRouter>
      <NoInternetToast />

      {/* Global Theme Panel */}
      <Routes>

        <Route path="/searchuser" element={<Search />} />
        <Route path="/" element={<Index />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgetpassword" element={<ForgetPassword />} />
        <Route path="/resetpassword" element={<RestPassword />} />


        <Route path="/staffsignup" element={<StaffSignup />} />
        <Route path="/stafflist" element={<StaffList />} />
        <Route path="/adduser" element={<Adduser />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/logoutmessage" element={<LogoutMessage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="student">
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/staffdashboard"
          element={
            <ProtectedRoute role="staff">
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

      </Routes>

    </BrowserRouter>

  )
}

export default App;