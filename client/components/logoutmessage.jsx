import { Link } from "react-router-dom";
import Navbar from "./Navbar";

const LogoutMessage = () => {
  return (
    <div className="min-vh-100">
      <h1 className="text-center text-success">Logout Success !</h1>
      <Navbar />
      <main className="container d-flex flex-column justify-content-center align-items-center ">
        <div className="text-center col-md-8 col-lg-6 ">
          {/* Animated Icon or SVG */}
          <div className="mb-4">
            <div className="display-1 text-primary opacity-25">
              <i className="bi bi-door-open"></i>
            </div>
          </div>

          <h2 className="  mb-3">See you soon!</h2>
          <p className="lead text-secondary mb-5">
            You have been securely logged out of your session.
            Keep your account safe by closing this window.
          </p>

          <div className="d-grid gap-2 d-sm-flex justify-content-sm-center">
            <Link to="/login" className="btn btn-outline-success btn btn-lg px-5 rounded-pill shadow-sm">
              Login Again
            </Link>
            <Link to="/" className="btn btn-outline-danger btn btn-lg px-5 rounded-pill shadow-sm">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LogoutMessage;
