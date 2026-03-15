import { NavLink } from "react-router-dom";
import '../src/assets/index.css';
import { ToastContainer, toast } from 'react-toastify';
import api from "../src/api/axiosConfig";
import { useLocation } from "react-router-dom";

import { useAuth } from "../src/context/useAuth";
import { useState } from "react";
import ThemePanel from "../components/ThemePanel";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";


const Navbar = () => {


    // const navigate = useNavigate();
    const location = useLocation();

    const { isLoggedIn, setIsLoggedIn, loading, user } = useAuth();

    const [logoutLoading, setLogoutLoading] = useState(false);



    // 🔓 Logout
   // 🔓 Logout
const handleLogout = async () => {

    try {

        setLogoutLoading(true);

        const storedUser = JSON.parse(localStorage.getItem("user"));

        await api.post("/user/logout");

        // send logout mail
        if (storedUser) {
            try {

                const response = await fetch("/api/sendMail", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        type: "logout",
                        user: {
                            uname: storedUser.uname,
                            email: storedUser.email
                        }
                    })
                });

                const data = await response.json();
                console.log("Mail response:", data);

            } catch (mailError) {
                console.error("Mail sending error:", mailError);
            }
        }

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setIsLoggedIn(false);

        toast.success("Logout Success!");

    } catch (error) {

        toast.error("Logout Failed!");
        console.log(error);

    } finally {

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

    const [showTheme, setShowTheme] = useState(false);
    let hideTimer;

    const handleMouseEnter = () => {
        clearTimeout(hideTimer);
        setShowTheme(true);
    };

    const handleMouseLeave = () => {
        hideTimer = setTimeout(() => {
            setShowTheme(false);
        }, 1000); // delay before closing
    };


    return (
        <nav className="navbar navbar-expand-lg sticky-top shadow">
            {/* navbar must wait  */}
            {loading && null}

            <div className="container-fluid">
                {/* Brand */}
                <a className="navbar-brand ums-brand">
                    <span className="d-none d-sm-inline text-white">College Management System</span>
                    <span className="d-inline d-sm-none text-white">CMS</span>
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
                                        className="btn btn-outline-primary "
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

                        <li
                            className="nav-item position-relative"
                            onMouseEnter={handleMouseEnter}
                            onMouseLeave={handleMouseLeave}
                        >

                            <button className="btn btntheme">
                                🎨
                            </button>

                            {showTheme && (
                                <div className="theme-dropdown">
                                    <ThemePanel />
                                </div>
                            )}

                        </li>

                    </ul>
                </div>
                <ToastContainer position="top-center" />

            </div>
        </nav>
    );
};
export default Navbar;
