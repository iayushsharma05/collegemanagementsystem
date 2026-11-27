import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import api from "../src/api/axiosConfig";
import "../src/assets/index.css";
import Navbar from "./Navbar";

const steps = ["Personal details", "Course & uploads", "Password & email"];
const courses = [
    ["BA", "BA"],
    ["BCA", "BCA"],
    ["BCOM", "B.Com"],
    ["B.SC", "B.Sc"],
    ["Bioinfo", "Bio Info"],
    ["MCA", "MCA"],
    ["M.SC", "M.Sc"],
    ["MA", "MA"]
];

const Index = () => {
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
    const [documents, setDocuments] = useState(null);
    const [photo, setPhoto] = useState(null);
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [verificationToken, setVerificationToken] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (localStorage.getItem("user")) navigate("/staffdashboard");
    }, [navigate]);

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
        formData.append("usernameauth", form.username);
        formData.append("nameauth", form.fullname);
        formData.append("mailauth", form.email);
        formData.append("phoneauth", form.phone);
        formData.append("dobauth", form.dob);
        formData.append("genderauth", form.gender);
        formData.append("addressauth", form.address);
        formData.append("courseauth", form.course);
        formData.append("semesterauth", 1);
        formData.append("passwordauth", form.password);
        if (documents) formData.append("documents", documents);
        if (photo) formData.append("photo", photo);

        try {
            await api.post("/user/signupuser", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    "X-Signup-Verification": verificationToken
                }
            });
            toast.success("Student registered successfully. Wait for admin approval.");
            setTimeout(() => navigate("/login", { replace: true }), 1200);
        } catch (error) {
            toast.error(error.response?.data?.message || "Signup failed");
        } finally {
            setLoading(false);
        }
    };

    const renderProgress = () => (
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
    );

    return (
        <div className="min-vh-100">
            <ToastContainer position="top-center" />
            <Navbar />
            <section className="container py-4 py-md-5">
                <div className="row justify-content-center">
                    <div className="col-lg-8 col-md-10">
                        <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
                            <div className="bg-primary text-white text-center p-4">
                                <h1 className="h4 mb-1">Create Student Account</h1>
                                <p className="mb-0 opacity-75 small">Complete each section to register</p>
                            </div>
                            <div className="card-body signup-form p-4 p-md-5">
                                {renderProgress()}
                                <form onSubmit={handleSubmit}>
                                    {step === 1 && (
                                        <section ref={currentStepRef}>
                                            <h2 className="h5 mb-3">Personal details</h2>
                                            <div className="row g-3">
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="student-username">Username</label>
                                                    <input id="student-username" className="form-control" name="username" value={form.username} onChange={handleChange} autoComplete="username" required />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="student-fullname">Full name</label>
                                                    <input id="student-fullname" className="form-control" name="fullname" value={form.fullname} onChange={handleChange} autoComplete="name" required />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="student-email">Email address</label>
                                                    <input id="student-email" type="email" className="form-control" name="email" value={form.email} onChange={handleChange} autoComplete="email" required />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="student-phone">Phone number</label>
                                                    <input id="student-phone" type="tel" className="form-control" name="phone" value={form.phone} onChange={handleChange} autoComplete="tel" maxLength={10} pattern="[0-9]{10}" title="Enter a 10-digit phone number" required />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="student-dob">Date of birth</label>
                                                    <input id="student-dob" type="date" className="form-control" name="dob" value={form.dob} onChange={handleChange} required />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="student-gender">Gender</label>
                                                    <select id="student-gender" className="form-select" name="gender" value={form.gender} onChange={handleChange} required>
                                                        <option value="">Select gender</option>
                                                        <option value="male">Male</option>
                                                        <option value="female">Female</option>
                                                    </select>
                                                </div>
                                                <div className="col-12">
                                                    <label className="form-label" htmlFor="student-address">Address</label>
                                                    <textarea id="student-address" className="form-control" name="address" rows="2" value={form.address} onChange={handleChange} autoComplete="street-address" required />
                                                </div>
                                            </div>
                                        </section>
                                    )}

                                    {step === 2 && (
                                        <section ref={currentStepRef}>
                                            <h2 className="h5 mb-3">Course and uploads</h2>
                                            <div className="row g-3">
                                                <div className="col-12">
                                                    <label className="form-label" htmlFor="student-course">Course</label>
                                                    <select id="student-course" className="form-select" name="course" value={form.course} onChange={handleChange} required>
                                                        <option value="">Select course</option>
                                                        {courses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                                                    </select>
                                                </div>
                                                <div className="col-12">
                                                    <label className="form-label" htmlFor="student-documents">12th marksheet / supporting document <span className="text-muted fw-normal">(optional)</span></label>
                                                    <input id="student-documents" type="file" className="form-control" accept=".pdf,.jpg,.jpeg,.png" onChange={(event) => setDocuments(event.target.files?.[0] || null)} />
                                                    {documents && <small className="text-muted d-block mt-1">Selected: {documents.name}</small>}
                                                </div>
                                                <div className="col-12">
                                                    <label className="form-label" htmlFor="student-photo">Profile photo <span className="text-muted fw-normal">(optional)</span></label>
                                                    <input id="student-photo" type="file" className="form-control" accept="image/*" capture="environment" onChange={(event) => setPhoto(event.target.files?.[0] || null)} />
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
                                                    <label className="form-label" htmlFor="student-password">Password</label>
                                                    <input id="student-password" type={showPassword ? "text" : "password"} className="form-control" name="password" value={form.password} onChange={handleChange} autoComplete="new-password" pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}" title="Use at least 8 characters, including an uppercase letter, a lowercase letter, and a number" required />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" htmlFor="student-confirm-password">Confirm password</label>
                                                    <input id="student-confirm-password" type={showPassword ? "text" : "password"} className="form-control" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}" title="Use at least 8 characters, including an uppercase letter, a lowercase letter, and a number" required />
                                                </div>
                                                <div className="col-12">
                                                    <div className="form-check">
                                                        <input id="student-show-password" type="checkbox" className="form-check-input" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} />
                                                        <label className="form-check-label" htmlFor="student-show-password">Show passwords</label>
                                                    </div>
                                                </div>
                                                <div className="col-12">
                                                    <label className="form-label" htmlFor="student-signup-otp">Email verification code</label>
                                                    {otpSent ? (
                                                        <>
                                                            <div className="input-group">
                                                                <input id="student-signup-otp" className="form-control" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Enter 6-digit code" disabled={Boolean(verificationToken)} />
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
                                                {loading ? "Creating account..." : "Create student account"}
                                            </button>
                                        )}
                                    </div>
                                </form>
                                <div className="text-center mt-4 small">
                                    <div>Already registered? <Link to="/login" className="fw-semibold text-decoration-none">Login</Link></div>
                                    <div>Signing up as staff? <Link to="/staffsignup" className="fw-semibold text-decoration-none">Create staff account</Link></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Index;
