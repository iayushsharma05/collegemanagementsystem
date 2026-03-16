import React, { useState } from "react";
import api from "../src/api/axiosConfig";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import Navbar from "./Navbar";

const ForgotPassword = () => {

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const sendOtp = async () => {

    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    try {

      setLoading(true);

      const res = await api.post(
        "/forgot-password",
        { email }
      );

      toast.success(res.data.message);

      setTimeout(() => {

        navigate("/resetpassword", {
          state: { email }
        });

      }, 800);

    } catch (error) {

      toast.error(
        error.response?.data?.message || "Error sending OTP"
      );

    }

    setLoading(false);
  };

  return (
    <>
      <div className="px-2 min-vh-100">
        <h2 className="text-center ">Forget Password Here !</h2>
        <Navbar />

        <div className="container mt-5 d-flex justify-content-center align-items-center">

          <ToastContainer position="top-center" />

          <div className="col-md-5 col-lg-4">

            <div className="card shadow p-4">

              <div className="text-center mb-3">
                <h4 className="fw-bold">Forgot Password</h4>
                <p className="text-muted small">
                  Enter your registered email to receive OTP
                </p>
              </div>

              <div className="mb-3">

                <label className="form-label">Email address</label>

                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter your email"
                  value={email}
                  required
                  onChange={(e) => setEmail(e.target.value)}
                />

              </div>

              <button
                className="btn btn-primary w-100"
                onClick={sendOtp}
                disabled={loading}
              >

                {loading ? "Sending OTP..." : "Send OTP"}

              </button>
              <br />
               <button
            className="btn btn-outline-secondary w-100"
            onClick={()=>navigate("/login")}
          >

            ← Back to Login

          </button>

            </div>

          </div>

        </div>
      </div>
    </>
  );

};

export default ForgotPassword;
