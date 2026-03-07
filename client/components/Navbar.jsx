import { NavLink } from "react-router-dom";
import '../src/assets/index.css';
import { ToastContainer, toast } from 'react-toastify';
import api from "../src/api/axiosConfig";
import { useNavigate, useLocation } from "react-router-dom";

import { useAuth } from "../src/context/AuthContext";
import { useState } from "react";

const Navbar = () => {


    const navigate = useNavigate();
    const location = useLocation();

    const { isLoggedIn, setIsLoggedIn, loading, user } = useAuth();

    const [logoutLoading, setLogoutLoading] = useState(false);


    // 🔓 Logout
    const handleLogout = async () => {

        try {

            setLogoutLoading(true);
            await api.post(
                "/user/logout");
            setIsLoggedIn(false);
            toast.success("Logout Success !");
            setTimeout(() => {
                navigate("/logoutmessage");
            }, 50);
        } catch (error) {
            setIsLoggedIn(false);
            toast.error("Logout Failed !" + error);
        }
        finally {
        setLogoutLoading(false);
    }

    };

    const toggleTheme = () => {
        document.body.classList.toggle("dark");

        // optional: save preference
        localStorage.setItem(
            "theme",
            document.body.classList.contains("dark") ? "dark" : "light")
    };


    return (
        <nav className="navbar navbar-expand-lg sticky-top ">
            {/* navbar must wait  */}
            {loading && null}

            <div className="container-fluid">
                {/* Brand */}
                <a className="navbar-brand ums-brand">
                    <span className="d-none d-sm-inline">College Management System</span>
                    <span className="d-inline d-sm-none">CMS</span>
                </a>

                {!loading && isLoggedIn === true && user && (
                    <p className="text-success badge bg-warning m-1 ">Welcome <span className="text-danger">{user.uname}</span></p>
                )}

                {/* Hamburger Button */}
                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#umsNavbar"
                    aria-controls="umsNavbar"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                {/* Collapsible Navbar */}
                <div className="collapse navbar-collapse" id="umsNavbar">
                    <ul className="navbar-nav ms-auto mb-2 mb-lg-0 gap-2">

                        {/* <li className="nav-item">
                            <NavLink
                                className="btn btn-outline-primary"
                                to="/searchuser"
                                disabled={location.pathname === "/searchuser"}
                            >
                                Show Clients
                            </NavLink>
                        </li> */}


                        <li className="nav-item">
                            <NavLink
                                className="btn btn-outline-danger"
                                to="/stafflist"
                                disabled={location.pathname === ""}
                            >
                                List Of Staff
                            </NavLink>
                        </li>

                        {/* <li className="nav-item">
                            <NavLink
                                className="btn btn-outline-warning"
                                to="/staffsignup"
                                disabled={location.pathname === ""}
                            >
                                Staff SignUp
                            </NavLink>
                        </li> */}



                        {/* NOT LOGGED IN */}
                        {!loading && isLoggedIn === false && (
                            <>
                                <li className="nav-item">
                                    <NavLink
                                        className="btn btn-outline-success"
                                        to="/login"
                                        disabled={location.pathname === "/login"}
                                    >
                                        Login
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        className="btn btn-outline-warning"
                                        to="/"
                                        disabled={["/", "/"].includes(location.pathname)}
                                    >
                                        Sign Up
                                    </NavLink>
                                </li>
                            </>
                        )}
                        {/* LOGGED IN */}
                        {!loading && isLoggedIn === true && (
                            <>
                                <li className="nav-item">
                                    <NavLink
                                        className="btn btn-outline-success"
                                        to={
                                            user?.role === "admin" ? "/admin" :
                                                user?.role === "student" ? "/dashboard" :
                                                    user?.role === "staff" ? "/staffdashboard" : "/"
                                        }
                                        disabled={
                                            location.pathname === "/admindashboard" ||
                                            location.pathname === "/dashboard" ||
                                            location.pathname === "/staffdashboard"
                                        }
                                    >
                                        Dashboard
                                    </NavLink>
                                </li>


                                <li className="nav-item">
                                    <NavLink
                                        className="btn btn-outline-primary"
                                        to="/adduser"
                                        disabled={location.pathname === "/adduser"}
                                    >
                                        New Client
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <button
                                        className="btn btn-outline-danger"
                                        onClick={handleLogout}
                                        disabled={logoutLoading}
                                    >
                                        {logoutLoading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Logging out...
                                            </>
                                        ) : (
                                            "Logout"
                                        )}
                                    </button>
                                </li>
                            </>
                        )}

                        {/* Theme Toggle */}
                        <li className="nav-item d-flex align-items-center">
                            <button className="btn btntheme" onClick={toggleTheme}>
                                ☀️ | 🌙
                            </button>
                        </li>

                    </ul>
                </div>
                <ToastContainer position="top-center" />

            </div>
        </nav>
    );
};
export default Navbar;