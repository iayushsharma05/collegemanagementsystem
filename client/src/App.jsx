import { BrowserRouter, Routes, Route } from 'react-router-dom';
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";


import Adduser from '../components/adduser';
import Search from '../components/search';
import Index from '../components/index';
import Login from '../components/login';
import UserProfile from '../components/UserProfile';
import NoInternetToast from '../components/NoConnection';
import Unauthorized from '../pages/unauthorized';
import LogoutMessage from '../components/logoutmessage';
import StaffSignup from '../components/StaffSignup';

import StaffList from '../staff/stafflist';

import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from '../student/dashboard';

import StaffDashboard from '../staff/staffDashboard';

import AdminDashboard from '../admin/AdminDashboard';


const App = () => {
  return (

    <BrowserRouter>
      <NoInternetToast />
      <Routes>
        <Route path="/searchuser" element={<Search />} />
        <Route path="/" element={<Index />} />
        <Route path="/login" element={<Login />} />
        <Route path="/staffsignup" element={<StaffSignup />} />
        <Route path="/stafflist" element={<StaffList />} />
        <Route path="/adduser" element={<Adduser />} />
        <Route path="/user/:id" element={<UserProfile />} />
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