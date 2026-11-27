import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import api from "../src/api/axiosConfig";
import Navbar from "./Navbar";

const steps = ["Personal details", "Staff details & photo", "Password & email"];
const departments = [
    ["BA", "BA"],
    ["BCA", "BCA"],
    ["BCOM", "B.Com"],
    ["B.SC", "B.Sc"],
    ["Bioinfo", "Bio Info"],
    ["B.voc", "B.Voc"],
    ["M.SC", "M.Sc"],
    ["MCA", "MCA"],
    ["M.Com", "M.Com"],
    ["MA", "MA"]
];

const StaffSignup = () => {
    const navigate = useNavigate();
    const currentStepRef = useRef(null);
    const [step, setStep] = useState(1);
    const [form, setForm] = useState({
        username: "",
        fullname: "",
        email: "",
        phone: "",
        dob: "",
        gender: "",
        address: "",
        course: "",
        password: "",
        confirmPassword: ""
    });
    const [photo, setPhoto] = useState(null);
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [verificationToken, setVerificationToken] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
        if (name === "email") {
            setOtp("");
            setOtpSent(false);
            setVerificationToken("");
        }
    };

    const continueStep = () => {
        const fields = currentStepRef.current.querySelectorAll("input, select, textarea");
        for (const field of fields) {
            if (!field.checkValidity()) {
                field.reportValidity();
                field.focus();
                return;
            }
        }
        setStep((current) => Math.min(current + 1, steps.length));
    };

    const sendOtp = async () => {
        setLoading(true);
        try {
            await api.post("/user/signup/send-otp", { email: form.email });
            setOtpSent(true);
            setVerificationToken("");
            toast.success("Verification code sent to your email");
        } catch (error) {
            toast.error(error.response?.data?.message || "Could not send verification code");
        } finally {
            setLoading(false);
        }
    };

    const verifyOtp = async () => {
        setLoading(true);
        try {
            const response = await api.post("/user/signup/verify-otp", {
                email: form.email,
                otp
            });
            setVerificationToken(response.data.verificationToken);
            toast.success("Email verified");
        } catch (error) {
            toast.error(error.response?.data?.message || "Could not verify email");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!verificationToken) {
            toast.error("Verify your email before registering");
            return;
        }
        if (form.password !== form.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        setLoading(true);
        const formData = new FormData();
        formData.append("username", form.username);
        formData.append("fullname", form.fullname);
        formData.append("email", form.email);
        formData.append("phone", form.phone);
        formData.append("dob", form.dob);
        formData.append("gender", form.gender || "-");
        formData.append("address", form.address);
        formData.append("course", form.course);
        formData.append("password", form.password);
        if (photo) formData.append("photo", photo);

        try {
            await api.post("/staffsignup", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    "X-Signup-Verification": verificationToken
                }
            });
            toast.success("Staff account registered. Wait for admin approval.");
            setTimeout(() => navigate("/login"), 1200);
        } catch (error) {
            toast.error(error.response?.data?.message || "Signup failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100">
            <ToastContainer position="top-center" />
            <Navbar />
            <section className="container py-4 py-md-5">
                <div className="row justify-content-center">
                    <div className="col-lg-8 col-md-10">
                        <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
                            <div className="bg-primary text-white text-center p-4">
                                <h1 className="h4 mb-1">Create Staff Account</h1>
                                <p className="mb-0 opacity-75 small">Complete each section to register</p>
                            </div>
                            <div className="card-body signup-form p-4 p-md-5">
                                <div className="signup-progress mb-4" aria-label={`Step ${step} of ${steps.length}: ${steps[step - 1]}`}>
                                    <div className="progress mb-3" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={steps.length}>
                                        <div className="progress-bar" style={{ width: `${(step / steps.length) * 100}%` }} />
                                    </div>
                                    <div className="d-flex justify-content-between gap-2">
                                        {steps.map((label, index) => (
                                            <span key={label} className={`signup-step-label${step === index + 1 ? " active" : ""}`}>
                                                <span className="signup-step-number">{index + 1}</span> {label}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <form onSubmit={handleSubmit}>
                                    {step === 1 && (
                                        <section ref={currentStepRef}>
                                            <h2 className="h5 mb-3">Personal details</h2>
                                            <div className="row g-3">
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="staff-username">Username</label>
                                                    <input id="staff-username" className="form-control" name="username" value={form.username} onChange={handleChange} autoComplete="username" required />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="staff-fullname">Full name</label>
                                                    <input id="staff-fullname" className="form-control" name="fullname" value={form.fullname} onChange={handleChange} autoComplete="name" required />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="staff-email">Email address</label>
                                                    <input id="staff-email" type="email" className="form-control" name="email" value={form.email} onChange={handleChange} autoComplete="email" required />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="staff-phone">Phone number</label>
                                                    <input id="staff-phone" type="tel" className="form-control" name="phone" value={form.phone} onChange={handleChange} autoComplete="tel" maxLength={10} pattern="[0-9]{10}" title="Enter a 10-digit phone number" required />
                                                </div>
                                            </div>
                                        </section>
                                    )}

                                    {step === 2 && (
                                        <section ref={currentStepRef}>
                                            <h2 className="h5 mb-3">Staff details and profile photo</h2>
                                            <div className="row g-3">
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="staff-dob">Date of birth</label>
                                                    <input id="staff-dob" type="date" className="form-control" name="dob" value={form.dob} onChange={handleChange} />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="staff-gender">Gender</label>
                                                    <select id="staff-gender" className="form-select" name="gender" value={form.gender} onChange={handleChange}>
                                                        <option value="">Select gender</option>
                                                        <option value="male">Male</option>
                                                        <option value="female">Female</option>
                                                        <option value="-">Prefer not to say</option>
                                                    </select>
                                                </div>
                                                <div className="col-12">
                                                    <label className="form-label" htmlFor="staff-address">Address</label>
                                                    <textarea id="staff-address" className="form-control" name="address" rows="2" value={form.address} onChange={handleChange} autoComplete="street-address" />
                                                </div>
                                                <div className="col-12">
                                                    <label className="form-label" htmlFor="staff-course">Department</label>
                                                    <select id="staff-course" className="form-select" name="course" value={form.course} onChange={handleChange} required>
                                                        <option value="">Select department</option>
                                                        {departments.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                                                    </select>
                                                </div>
                                                <div className="col-12">
                                                    <label className="form-label" htmlFor="staff-photo">Profile photo</label>
                                                    <input id="staff-photo" type="file" className="form-control" accept="image/*" capture="environment" onChange={(event) => setPhoto(event.target.files?.[0] || null)} required />
                                                    {photo && <small className="text-muted d-block mt-1">Selected: {photo.name}</small>}
                                                </div>
                                            </div>
                                        </section>
                                    )}

                                    {step === 3 && (
                                        <section ref={currentStepRef}>
                                            <h2 className="h5 mb-3">Password and email verification</h2>
                                            <div className="row g-3">
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="staff-password">Password</label>
                                                    <input id="staff-password" type={showPassword ? "text" : "password"} className="form-control" name="password" value={form.password} onChange={handleChange} autoComplete="new-password" pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}" title="Use at least 8 characters, including an uppercase letter, a lowercase letter, and a number" required />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="staff-confirm-password">Confirm password</label>
                                                    <input id="staff-confirm-password" type={showPassword ? "text" : "password"} className="form-control" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}" title="Use at least 8 characters, including an uppercase letter, a lowercase letter, and a number" required />
                                                </div>
                                                <div className="col-12">
                                                    <div className="form-check">
                                                        <input id="staff-show-password" type="checkbox" className="form-check-input" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} />
                                                        <label className="form-check-label" htmlFor="staff-show-password">Show passwords</label>
                                                    </div>
                                                </div>
                                                <div className="col-12">
                                                    <label className="form-label" htmlFor="staff-signup-otp">Email verification code</label>
                                                    {otpSent ? (
                                                        <>
                                                            <div className="input-group">
                                                                <input id="staff-signup-otp" className="form-control" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Enter 6-digit code" disabled={Boolean(verificationToken)} />
                                                                <button type="button" className="btn btn-outline-primary" onClick={verifyOtp} disabled={loading || otp.length !== 6 || Boolean(verificationToken)}>
                                                                    {verificationToken ? "Verified" : loading ? "Checking..." : "Verify code"}
                                                                </button>
                                                            </div>
                                                            {!verificationToken && <button type="button" className="btn btn-link px-0" onClick={sendOtp} disabled={loading}>Resend code</button>}
                                                        </>
                                                    ) : (
                                                        <button type="button" className="btn btn-outline-primary" onClick={sendOtp} disabled={loading || !form.email}>
                                                            {loading ? "Sending code..." : "Send code to email"}
                                                        </button>
                                                    )}
                                                    {verificationToken && <div className="text-success small mt-2" role="status">Email verified</div>}
                                                </div>
                                            </div>
                                        </section>
                                    )}

                                    <div className="d-flex justify-content-between gap-2 mt-4">
                                        <button type="button" className="btn btn-outline-secondary" onClick={() => setStep((current) => Math.max(current - 1, 1))} disabled={step === 1 || loading}>Back</button>
                                        {step < steps.length ? (
                                            <button type="button" className="btn btn-primary px-4" onClick={continueStep}>Continue</button>
                                        ) : (
                                            <button type="submit" className="btn btn-success px-4" disabled={loading || !verificationToken}>
                                                {loading ? "Creating account..." : "Create staff account"}
                                            </button>
                                        )}
                                    </div>
                                </form>
                                <div className="text-center mt-4 small">
                                    <div>Already registered? <Link to="/login" className="fw-semibold text-decoration-none">Login</Link></div>
                                    <div>Signing up as student? <Link to="/" className="fw-semibold text-decoration-none">Create student account</Link></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default StaffSignup;
