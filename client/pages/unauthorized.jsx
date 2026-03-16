import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "../components/Navbar";

const Unauthorized = () => {

  const navigate = useNavigate();

  useEffect(() => {

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token) {

      if (role === "admin") {
        navigate("/admin");
      }

      else if (role === "staff") {
        navigate("/staffdashboard");
      }

      else if (role === "student") {
        navigate("/dashboard");
      }

      else {
        navigate("/");
      }

    }

  }, [navigate]);

  return (
    <>
      <div className="px-2">

        <h1 className="text-center">Oops ! Error !</h1>

        <Navbar />

        <div className="d-flex justify-content-center align-items-center">

          <div className="text-center">

            <h1 className="text-danger">401</h1>

            <h3>You are not logged in</h3>

            <p>Please login to continue</p>

            <Link to="/login" className="btn btn-primary">
              Go back to Login
            </Link>

          </div>

        </div>

      </div>
    </>
  );
};

export default Unauthorized;
