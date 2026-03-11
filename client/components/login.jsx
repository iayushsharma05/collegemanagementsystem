import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../src/context/AuthContext";
import api from "../src/api/axiosConfig";
import { ToastContainer } from "react-toastify";


const Login = () => {

    // const navigate = useNavigate();
    const navigate = useNavigate();
    const [Usermaillogin, setUsermaillogin] = useState("");
    const [Userpasswordlogin, setUserpasswordlogin] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [alertMsg, setAlertMsg] = useState("");
    const [alertType, setAlertType] = useState(""); // success | danger



    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };


    const resetform = () => {
        setUsermaillogin("");
        setUserpasswordlogin("");
    }


    const { setIsLoggedIn, setUser } = useAuth();
    const [loading, setLoading] = useState(false);

    const onUserLogin = (a) => {

        a.preventDefault();
        setLoading(true);


        api.post('/user/login', {
            usernameauth: Usermaillogin,  // email
            passwordauth: Userpasswordlogin
        })
            .then(response => {

                setLoading(true);
                const token = response.data.token;
                const user = response.data.user;
                console.log("Received token:", token);
                console.log("Received user:", user);

                // localStorage.setItem("token", token);
                // localStorage.setItem("user", JSON.stringify(user));
                // console.log("Token stored in localStorage:", localStorage.getItem("token"));
                // console.log("User stored in localStorage:", JSON.parse(localStorage.getItem("user")));

                
                // console.log("Login success", response.data);
                setUsermaillogin("");
                setUserpasswordlogin("");
                setAlertMsg("Login successful!");
                setAlertType("success");
                setIsLoggedIn(true);
                setLoading(false);
                setUser(response.data.user);

                if (user.role === "student") {
                    setTimeout(() => {
                        navigate("/dashboard");
                    }, 500);
                }
                if (user.role === "staff") {
                    setTimeout(() => {
                        navigate("/staffdashboard");
                    }, 500);
                }
                if (user.role === "admin") {
                    setTimeout(() => {
                        navigate("/admin");
                    }, 500);
                }
            })
            .catch(error => {
                setAlertMsg(error.response?.data?.message || "Login failed. Please try again.");
                console.log("Login error", error);
                setAlertType("danger");
                setLoading(false);

            });
        // console.log(import.meta.env.VITE_API_URL);
    };

    return (
        <>
            <div className="px-2 min-vh-100">
                <h2 className="text-center">Login Here !</h2>
                <Navbar />

                <section className="container py-5">
                    <div className="row justify-content-center align-items-center">

                        <div className="col-12 col-md-8 col-lg-6 col-xl-5">
                            <div className="card shadow-lg border-0 rounded-4 overflow-hidden">

                                {/* Header */}
                                <div className="bg-primary text-center py-4">
                                    <h2 className="fw-bold mb-0">Welcome Back</h2>
                                    <small className="opacity-75">
                                        Login to continue
                                    </small>
                                </div>

                                <div className="card-body p-4 p-md-5">

                                    <ToastContainer position="top-center" />

                                    {
                                        alertMsg && (
                                            <div
                                                className={`alert ${alertType === "success"
                                                    ? "alert-success"
                                                    : "alert-danger"
                                                    } text-center py-2`}
                                            >
                                                {alertMsg}
                                            </div>
                                        )
                                    }

                                    <form onSubmit={onUserLogin}>

                                        {/* Email / Username */}
                                        <div className="mb-3">
                                            <p className="form-p fw-semibold">
                                                Email or Username
                                            </p>
                                            <input
                                                type="text"
                                                className="form-control form-control-lg"
                                                placeholder="Enter your email or username"
                                                value={Usermaillogin}
                                                onChange={(e) => setUsermaillogin(e.target.value)}
                                                disabled={loading}
                                                required
                                            />
                                        </div>

                                        {/* Password */}
                                        <div className="mb-3">
                                            <p className="form-p fw-semibold">
                                                Password
                                            </p>
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                className="form-control form-control-lg"
                                                placeholder="Enter your password"
                                                value={Userpasswordlogin}
                                                onChange={(e) => setUserpasswordlogin(e.target.value)}
                                                disabled={loading}
                                                required
                                            />
                                        </div>

                                        {/* Show Password */}
                                        <div className="text-end mb-3">
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary"
                                                onClick={togglePasswordVisibility}
                                            >
                                                {showPassword ? "Hide Password" : "Show Password"}
                                            </button>
                                        </div>

                                        {/* Login Button */}
                                        <div className="d-grid gap-3 d-md-flex justify-content-md-center mt-4">
                                            <button
                                                type="submit"
                                                className="btn btn-primary btn-lg px-5"
                                                disabled={loading}
                                            >
                                                {loading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                                        Logging in...
                                                    </>
                                                ) : (
                                                    "Login"
                                                )}
                                            </button>

                                            <button
                                                type="reset"
                                                onClick={resetform}
                                                className="btn btn-outline-danger btn-lg px-5"
                                                disabled={loading}
                                            >
                                                Clear
                                            </button>
                                        </div>


                                    </form>

                                    {/* Footer */}
                                    <div className="text-center mt-4">
                                        <small className="">
                                            Don’t have an account?{" "}
                                            <Link to="/signup" className="fw-semibold text-decoration-none text-success">
                                                Sign up
                                            </Link>
                                        </small>
                                        <br />
                                        <small className="">
                                            Don't Know Password ?{" "}
                                            <Link to="/forgetpassword" className="fw-semibold text-decoration-none text-success">
                                                Forget Password?
                                            </Link>
                                        </small>
                                    </div>

                                </div>
                            </div>
                        </div>

                    </div>
                </section>
            </div>

        </>
    )
}

export default Login;
