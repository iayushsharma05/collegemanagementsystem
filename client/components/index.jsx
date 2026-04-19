import { useNavigate } from "react-router-dom";
import api from "../src/api/axiosConfig";
import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "../src/assets/index.css";
import Navbar from "./Navbar";
import { Link } from "react-router-dom";

import { useEffect } from "react";


const Index = () => {



    const navigate = useNavigate();

    useEffect(() => {

        const token = localStorage.getItem("user");

        if (token) {
            navigate("/staffdashboard");
        }

    }, []);

    const [step, setStep] = useState(1);

    const [authusername, setauthusername] = useState("");
    const [authname, setauthname] = useState("");
    const [authmail, setauthmail] = useState("");
    const [authphone, setauthphone] = useState("");
    const [authdob, setauthdob] = useState("");
    const [authgender, setauthgender] = useState("");
    const [authaddress, setauthaddress] = useState("");
    const [authcourse, setauthcourse] = useState("");

    const [authpassword, setauthpassword] = useState("");
    const [authcpassword, setauthcpassword] = useState("");

    const [documents, setDocuments] = useState(null);
    const [photo, setPhoto] = useState(null);

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const nextStep = () => setStep(step + 1);
    const prevStep = () => setStep(step - 1);

    const onUserAuth = (e) => {

        e.preventDefault();
        setLoading(true);

        if (authpassword !== authcpassword) {
            toast.error("Password Mismatched!");
            setLoading(false);
            return;
        }

        const formData = new FormData();

        formData.append("usernameauth", authusername);
        formData.append("nameauth", authname);
        formData.append("mailauth", authmail);
        formData.append("phoneauth", authphone);
        formData.append("dobauth", authdob);
        formData.append("genderauth", authgender);
        formData.append("addressauth", authaddress);
        formData.append("courseauth", authcourse);
        formData.append("semesterauth", 1);
        formData.append("passwordauth", authpassword);

        if (documents) formData.append("documents", documents);
        if (photo) formData.append("photo", photo);

        api.post("/user/signupuser", formData, { headers: { "Content-Type": "multipart/form-data" } }).then(response => {

            toast.success("Success to Register ! Wait for admin approval. !");
            console.log(response.data);

            setTimeout(() => {
                navigate("/login", { replace: true });
            }, 1500);

            setLoading(false);
            console.log("Signup Response:");

        }).catch(error => {

            console.log("Signup Error:", error);

            const message =
                error.response?.data?.message ||
                error.message ||
                "Signup failed";
            toast.error(message);
            setLoading(false);
        });

    };


    return (

        <>
            <div className="px-2 min-vh-100">

                <ToastContainer position="top-center" />

                <h2 className="text-center">Signup Here !</h2>

                <Navbar />

                <section className="container py-5">

                    <div className="row justify-content-center">

                        <div className="col-lg-8 ">

                            <div className="card shadow-lg border-0 rounded-5">

                                <div className="bg-primary text-white text-center rounded-top p-4">
                                    <h2>Create Student Account</h2>
                                </div>

                                <div className="card-body p-4">

                                    {/* STEP INDICATOR */}

                                    <div className="text-center mb-4">

                                        <span className={step >= 1 ? "badge bg-primary me-2" : "badge bg-secondary me-2"}>1</span>
                                        Personal Info

                                        <span className="mx-2">→</span>

                                        <span className={step >= 2 ? "badge bg-primary me-2" : "badge bg-secondary me-2"}>2</span>
                                        Documents

                                        <span className="mx-2">→</span>

                                        <span className={step >= 3 ? "badge bg-primary me-2" : "badge bg-secondary me-2"}>3</span>
                                        Photo

                                    </div>

                                    <form onSubmit={onUserAuth}>

                                        <div className="row g-3">

                                            {/* STEP 1 */}

                                            {step === 1 && (

                                                <>

                                                    <div className="col-md-6">
                                                        <input
                                                            type="text"
                                                            className="form-control form-control-lg"
                                                            placeholder="Username"
                                                            required
                                                            value={authusername}
                                                            onChange={(e) => setauthusername(e.target.value)}
                                                        />
                                                    </div>

                                                    <div className="col-md-6">
                                                        <input
                                                            type="text"
                                                            className="form-control form-control-lg"
                                                            placeholder="Enter Your Name"
                                                            required
                                                            value={authname}
                                                            onChange={(e) => setauthname(e.target.value)}
                                                        />
                                                    </div>

                                                    <div className="col-md-6">
                                                        <input
                                                            type="mail"
                                                            className="form-control form-control-lg"
                                                            placeholder="Email"
                                                            required
                                                            value={authmail}
                                                            onChange={(e) => setauthmail(e.target.value)}
                                                        />
                                                    </div>

                                                    <div className="col-md-6">
                                                        <input
                                                            type="tel"
                                                            className="form-control form-control-lg"
                                                            placeholder="Phone"
                                                            maxLength={10}
                                                            required
                                                            value={authphone}
                                                            onChange={(e) => setauthphone(e.target.value)}
                                                        />
                                                    </div>

                                                    <div className="col-md-6">
                                                        <input
                                                            type="date"
                                                            className="form-control form-control-lg"
                                                            required
                                                            value={authdob}
                                                            onChange={(e) => setauthdob(e.target.value)}
                                                        />
                                                    </div>

                                                    <div className="col-md-6">
                                                        <select
                                                            className="form-select form-select-lg"
                                                            value={authgender}
                                                            onChange={(e) => setauthgender(e.target.value)}
                                                            required
                                                        >
                                                            <option value="">Select Gender</option>
                                                            <option value="male">Male</option>
                                                            <option value="female">Female</option>
                                                        </select>
                                                    </div>

                                                    <div className="col-md-6">
                                                        <textarea
                                                            className="form-control form-control-lg"
                                                            placeholder="Address"
                                                            required
                                                            rows={1}
                                                            value={authaddress}
                                                            onChange={(e) => setauthaddress(e.target.value)}
                                                        />
                                                    </div>

                                                    <div className="col-md-6">
                                                        <select
                                                            className="form-select form-select-lg"
                                                            value={authcourse}
                                                            onChange={(e) => setauthcourse(e.target.value)}
                                                            required
                                                        >
                                                            <option value="">Select Course</option>
                                                            <option value="BA">BA</option>
                                                            <option value="BCA">BCA</option>
                                                            <option value="BCOM">BCOM</option>
                                                            <option value="B.SC">B.SC</option>
                                                            <option value="Bioinfo">Bio Info</option>
                                                            <option value="MCA">MCA</option>
                                                            <option value="M.SC">M.SC</option>
                                                            <option value="MA">MA</option>
                                                        </select>
                                                    </div>


                                                    {/* Password */}

                                                    <div className="col-md-6">
                                                        <input
                                                            type={showPassword ? "text" : "password"}
                                                            className="form-control form-control-lg"
                                                            placeholder="Password"
                                                            required
                                                            value={authpassword}
                                                            onChange={(e) => setauthpassword(e.target.value)}
                                                        />
                                                    </div>

                                                    {/* Confirm Password */}

                                                    <div className="col-md-6">
                                                        <input
                                                            type={showPassword ? "text" : "password"}
                                                            className="form-control form-control-lg"
                                                            placeholder="Confirm Password"
                                                            required
                                                            value={authcpassword}
                                                            onChange={(e) => setauthcpassword(e.target.value)}
                                                        />
                                                    </div>

                                                    {/* Show Password Button */}

                                                    <div className="col-12 text-end">

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-secondary"
                                                            onClick={togglePasswordVisibility}
                                                        >
                                                            {showPassword ? "Hide Password" : "Show Password"}
                                                        </button>

                                                    </div>

                                                </>

                                            )}

                                            {/* STEP 2 */}

                                            {step === 2 && (

                                                <div className="col-12">

                                                    <p className="text-bold">Upload 12th Marksheet</p>
                                                    <small className="text-bold">
                                                        Please upload all required documents.
                                                    </small>

                                                    <input
                                                        type="file"
                                                        className="form-control"
                                                        onChange={(e) => setDocuments(e.target.files[0])}
                                                    />

                                                </div>

                                            )}

                                            {/* STEP 3 */}

                                            {step === 3 && (

                                                <div className="col-12">
                                                    <label className="form-label">Upload Passport Photo</label>
                                                    <input
                                                        type="file"
                                                        className="form-control"
                                                        accept="image/*"
                                                        capture="enviorment"
                                                        onChange={(e) => setPhoto(e.target.files[0])}
                                                    />
                                                </div>


                                            )}

                                        </div>

                                        {/* BUTTONS */}

                                        <div className="text-center mt-4">

                                            {step > 1 && (

                                                <button
                                                    type="button"
                                                    className="btn btn-secondary me-3"
                                                    onClick={prevStep}
                                                >
                                                    Back
                                                </button>

                                            )}

                                            {step < 3 && (

                                                <button
                                                    type="button"
                                                    className="btn btn-primary"
                                                    onClick={nextStep}
                                                >
                                                    Next
                                                </button>

                                            )}

                                            {step === 3 && (

                                                <button
                                                    type="submit"
                                                    className="btn btn-success"
                                                    disabled={loading}
                                                >
                                                    {loading ? "Registering..." : "Register"}
                                                </button>

                                            )}

                                        </div>

                                    </form>

                                    <div className="text-center mt-4">
                                        <small className="">
                                            Already Signup?{" "}
                                            <Link to="/login" className="fw-semibold text-decoration-none text-success">
                                                Login
                                            </Link>
                                        </small>
                                        <br />
                                        <small className="">
                                            Signup As a Staff  ?{" "}
                                            <Link to="/staffsignup" className="fw-semibold text-decoration-none text-success">
                                                Staff Signup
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
    );
};

export default Index;
