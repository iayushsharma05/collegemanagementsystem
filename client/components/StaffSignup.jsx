import { useState } from "react";
import api from "../src/api/axiosConfig";
import Navbar from "../components/Navbar";
import { ToastContainer, toast } from 'react-toastify';
import { Link, useNavigate } from "react-router-dom";

const StaffSignup = () => {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: "",
        fullname: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        dob: "",
        gender: "",
        address: "",
        course: "",
        photo: null
    });

    const [loading, setLoading] = useState(false);
    const [signupOtp, setSignupOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [verificationToken, setVerificationToken] = useState("");

    const handleChange = (e) => {

        const { name, value, files } = e.target;

        if (files) {
            setForm({
                ...form,
                [name]: files[0]
            });
        } else {
            setForm({
                ...form,
                [name]: value
            });
        }

        if (name === "email") {
            setSignupOtp("");
            setOtpSent(false);
            setVerificationToken("");
        }
    };

    const sendSignupOtp = async () => {
        setLoading(true);
        try {
            await api.post("/user/signup/send-otp", { email: form.email });
            setOtpSent(true);
            toast.success("Verification code sent to your email");
        } catch (error) {
            toast.error(error.response?.data?.message || "Could not send verification code");
        } finally {
            setLoading(false);
        }
    };

    const verifySignupOtp = async () => {
        setLoading(true);
        try {
            const response = await api.post("/user/signup/verify-otp", {
                email: form.email,
                otp: signupOtp
            });
            setVerificationToken(response.data.verificationToken);
            toast.success("Email verified");
        } catch (error) {
            toast.error(error.response?.data?.message || "Could not verify email");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        if (!verificationToken) {
            toast.error("Verify your email before registering");
            return;
        }
        setLoading(true);

        if (form.password !== form.confirmPassword) {
            toast.error("Passwords do not match!");
            setLoading(false);
            return;
        }

        try {

            const formData = new FormData();

            Object.keys(form).forEach((key) => {
                formData.append(key, form[key]);
            });

            await api.post("/staffsignup", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    "X-Signup-Verification": verificationToken
                }
            });

            toast.success("Success to Register Staff Account !");

            setForm({
                username: "",
                fullname: "",
                email: "",
                phone: "",
                password: "",
                confirmPassword: "",
                dob: "",
                gender: "",
                address: "",
                course: "",
                photo: null
            });
            setSignupOtp("");
            setOtpSent(false);
            setVerificationToken("");

            setLoading(false);

            setTimeout(() => {
                navigate("/login");
            }, 1000);

        } catch (error) {

            console.log(error);

            toast.error(
                "Failed to Signup ! " + error.response?.data?.message
            );

            setLoading(false);
        }
    };

    const [showPassword, setShowPassword] = useState(false);

    const togglePassword = () => {
        setShowPassword(!showPassword);
    };

    const resetform = () => {
        setForm({
            username: "",
            fullname: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: "",
            dob: "",
            gender: "",
            address: "",
            course: "",
            photo: null
        });
    }

    return (
        <>
            <h1 className="text-center">Create Staff Account</h1>

            <Navbar />

            <div className="min-vh-100 d-flex align-items-center py-5">
                <div className="container">
                    <div className="row justify-content-center">

                        <div className="col-lg-6 col-md-8">

                            <div className="card shadow-lg border-0 rounded-4 overflow-hidden">

                                <div className="bg-primary text-white text-center py-4">
                                    <h3 className="fw-bold mb-1">Create Staff Account</h3>
                                    <small className="opacity-75">
                                        Register new faculty member
                                    </small>
                                </div>

                                <div className="card-body p-4 p-md-5">

                                    <form onSubmit={handleSubmit}>

                                        <div className="row g-3">

                                            <ToastContainer position="top-center" />

                                            <div className="col-md-6">
                                                <small>Username :</small>
                                                <input
                                                    type="text"
                                                    className="form-control form-control-lg"
                                                    placeholder="Username"
                                                    name="username"
                                                    value={form.username}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            <div className="col-md-6">
                                                <small>Name :</small>
                                                <input
                                                    type="text"
                                                    className="form-control form-control-lg"
                                                    placeholder="Enter Your Name"
                                                    name="fullname"
                                                    value={form.fullname}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            <div className="col-md-6">
                                                <small>Email :</small>
                                                <input
                                                    type="email"
                                                    className="form-control form-control-lg"
                                                    placeholder="Email"
                                                    name="email"
                                                    value={form.email}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            {otpSent && (
                                                <div className="col-12">
                                                    <label className="form-label" htmlFor="staff-signup-otp">Email verification code</label>
                                                    <div className="input-group">
                                                        <input
                                                            id="staff-signup-otp"
                                                            className="form-control"
                                                            inputMode="numeric"
                                                            autoComplete="one-time-code"
                                                            maxLength={6}
                                                            value={signupOtp}
                                                            onChange={(e) => setSignupOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                                                            placeholder="Enter 6-digit code"
                                                            disabled={Boolean(verificationToken)}
                                                        />
                                                        <button type="button" className="btn btn-outline-primary" onClick={verifySignupOtp} disabled={loading || signupOtp.length !== 6 || Boolean(verificationToken)}>
                                                            {verificationToken ? "Verified" : "Verify code"}
                                                        </button>
                                                        {!verificationToken && (
                                                            <button type="button" className="btn btn-outline-secondary" onClick={sendSignupOtp} disabled={loading}>
                                                                Resend
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="col-md-6">
                                                <small>Contact No. :</small>
                                                <input
                                                    type="text"
                                                    className="form-control form-control-lg"
                                                    placeholder="Phone Number"
                                                    name="phone"
                                                    maxLength={10}
                                                    value={form.phone}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            <div className="col-md-6">
                                                <small>Date Of Birth :</small>
                                                <input
                                                    type="date"
                                                    className="form-control form-control-lg text-secondary"
                                                    name="dob"
                                                    value={form.dob}
                                                    onChange={handleChange}
                                                />
                                            </div>

                                            <div className="col-md-6">
                                                <small>Gender :</small>
                                                <select
                                                    className="form-select form-select-lg text-secondary"
                                                    name="gender"
                                                    value={form.gender}
                                                    onChange={handleChange}
                                                >
                                                    <option value="" disabled>Select Gender</option>
                                                    <option value="male">Male</option>
                                                    <option value="female">Female</option>
                                                </select>
                                            </div>

                                            <div className="col-6">
                                                <small>Department :</small>
                                                <select
                                                    className="form-select form-select-lg text-secondary"
                                                    name="course"
                                                    value={form.course}
                                                    onChange={handleChange}
                                                    required
                                                >
                                                    <option value="" disabled>Select Department</option>
                                                    <option value="BA">BA</option>
                                                    <option value="BCA">BCA</option>
                                                    <option value="BCOM">BCOM</option>
                                                    <option value="B.SC">B.sc</option>
                                                    <option value="Bioinfo">Bio Info</option>
                                                    <option value="B.voc">B. Voc</option>
                                                    <option value="M.SC">M.sc</option>
                                                    <option value="MCA">MCA</option>
                                                    <option value="M.Com">MCOM</option>
                                                    <option value="MA">MA</option>
                                                </select>
                                            </div>

                                            <div className="col-6">
                                                <small>Address :</small>
                                                <textarea
                                                    className="form-control form-control-lg"
                                                    rows="1"
                                                    placeholder="Address"
                                                    name="address"
                                                    value={form.address}
                                                    onChange={handleChange}
                                                ></textarea>
                                            </div>

                                            {/* PROFILE PHOTO */}
                                            <div className="col-12">
                                                <small>Profile Photo :</small>
                                                <input
                                                    type="file"
                                                    className="form-control form-control-lg"
                                                    name="photo"
                                                    accept="image/*"
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            <div className="col-md-6">
                                                <small>Password :</small>
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    className="form-control form-control-lg"
                                                    placeholder="Password"
                                                    name="password"
                                                    value={form.password}
                                                    onChange={handleChange}
                                                    pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                                                    required
                                                />
                                            </div>

                                            <div className="col-md-6">
                                                <small>Confirm Password :</small>
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    className="form-control form-control-lg"
                                                    placeholder="Confirm Password"
                                                    name="confirmPassword"
                                                    value={form.confirmPassword}
                                                    onChange={handleChange}
                                                    pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                                                    required
                                                />
                                            </div>

                                            <div className="text-end mt-2">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-secondary"
                                                    onClick={togglePassword}
                                                >
                                                    {showPassword ? "Hide Passwords" : "Show Passwords"}
                                                </button>
                                            </div>

                                        </div>

                                        <div className="d-grid gap-3 d-md-flex justify-content-md-center mt-4">

                                            {!otpSent && (
                                                <button type="button" className="btn btn-primary btn-lg" onClick={sendSignupOtp} disabled={loading || !form.email}>
                                                    {loading ? "Sending code..." : "Verify email"}
                                                </button>
                                            )}

                                            {verificationToken && (
                                                <button type="submit" className="btn btn-success btn-lg rounded" disabled={loading}>
                                                    {loading ? "Registering..." : "Register Staff"}
                                                </button>
                                            )}

                                            <button
                                                type="reset"
                                                onClick={resetform}
                                                className="btn btn-outline-danger btn-lg px-5"
                                            >
                                                Clear
                                            </button>

                                        </div>

                                    </form>

                                    <div className="text-center mt-4">
                                        <small>
                                            Already Registered ?{" "}
                                            <Link to="/login" className="fw-semibold text-decoration-none text-success">
                                                Login
                                            </Link>
                                        </small>
                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>
                </div>
            </div>
        </>
    );
};

export default StaffSignup;
