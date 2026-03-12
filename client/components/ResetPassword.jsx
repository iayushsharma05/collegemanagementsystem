import React, { useState, useEffect } from "react";
import api from "../src/api/axiosConfig";
import { useLocation, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Navbar from "./Navbar";

const ResetPassword = () => {

  const location = useLocation();
  const navigate = useNavigate();

  const [email] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes

  // OTP countdown
  useEffect(() => {

    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);

  }, [timeLeft]);

  const formatTime = () => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  const resetPassword = async () => {

    if (!otp || !password || !confirmPassword) {
      toast.error("Please fill all fields");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (timeLeft <= 0) {
      toast.error("OTP expired. Please resend OTP.");
      return;
    }

    try {

      setLoading(true);

      const res = await api.post(
        "http://localhost:3001/reset-password",
        {
          email,
          otp,
          newPassword: password
        }
      );

      toast.success(res.data.message);

      setTimeout(() => {
        navigate("/login");
      }, 1000);

    } catch (error) {

      toast.error(
        error.response?.data?.message || "Error resetting password"
      );

    }

    setLoading(false);
  };

  const resendOtp = async () => {

    try {

      const res = await api.post(
        "http://localhost:3001/forgot-password",
        { email }
      );
      console.log(res.data);

      toast.success("New OTP sent");

      setTimeLeft(300); // reset timer

    } catch (error) {

      toast.error(
        error.response?.data?.message || "Error sending OTP"
      );

    }

  };

  return (
    <>
      <div className="px-2 min-vh-100">
        <h2 className="text-center ">Forget Password Here !</h2>
        <Navbar />

        <div className="container mt-2 d-flex justify-content-center align-items-center">

          <ToastContainer position="top-center" />

          <div className="col-md-6 col-lg-4">

            <div className="card shadow-lg p-4">

              <div className="text-center mb-4">
                <h4 className="fw-bold">Reset Password</h4>
                <p className="text-muted small">
                  Enter OTP and create your new password
                </p>
              </div>

              {/* Email */}
              <div className="mb-3">
                <small className="form-small">Email</small>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  readOnly
                />
              </div>

              {/* OTP */}
              <div className="mb-1">
                <small className="form-small">OTP</small>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter OTP"
                  value={otp}
                  maxLength={6}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </div>

              {/* Timer */}
              <div className="d-flex justify-content-between mb-3">

                {timeLeft > 0 ? (
                  <small className="text-muted">
                    OTP expires in <strong>{formatTime()}</strong>
                  </small>
                ) : (
                  <small className="text-danger">
                    OTP expired
                  </small>
                )}

                {timeLeft <= 0 && (
                  <button
                    className="btn btn-link p-0"
                    onClick={resendOtp}
                  >
                    Resend OTP
                  </button>
                )}

              </div>

              {/* Password */}
              <div className="mb-3">
                <small className="form-small">New Password</small>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Enter new password"
                  value={password}
                  required
                  pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                  title="Must contain at least one number and one uppercase and lowercase letter, and at least 8 or more characters"
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {/* Confirm Password */}
              <div className="mb-3">
                <small className="form-small">Confirm Password</small>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  required
                  pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                  title="Must contain at least one number and one uppercase and lowercase letter, and at least 8 or more characters"
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              {/* Reset Button */}
              <button
                className="btn btn-success w-100 mb-2"
                onClick={resetPassword}
                disabled={loading}
              >
                {loading ? "Updating..." : "Reset Password"}
              </button>

              {/* Back to login */}
              <button
                className="btn btn-outline-secondary w-100"
                onClick={() => navigate("/login")}
              >
                Back to Login
              </button>

            </div>

          </div>

        </div>
      </div>
    </>
  );

};

export default ResetPassword;
