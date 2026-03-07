import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import '../src/assets/index.css';
import Navbar from "./Navbar";


const Index = () => {

    const navigate = useNavigate();
    const [authusername, setauthusername] = useState("");
    const [authmail, setauthmail] = useState("");
    const [authphone, setauthphone] = useState("");
    const [authdob, setauthdob] = useState("");
    const [authgender, setauthgender] = useState("");
    const [authaddress, setauthaddress] = useState("");
    const [authcourse, setauthcourse] = useState("");
    const [authsemester, setauthsemester] = useState("");
    const [authrno, setauthrno] = useState("");



    const [authpassword, setauthpassword] = useState("");


    const [authcpassword, setauthcpassword] = useState("");
    const [existingmessage, setexistingmessage] = useState("");
    const [passwordMismatchError, setPasswordMismatchError] = useState(true);
    const [passwordMismatchMessage, setPasswordMismatchMessage] = useState("");
    const [authconfirmation, setauthconfirmation] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };


    const onUserAuth = (e) => {
        e.preventDefault();
        setLoading(true);


        if (authpassword == authcpassword) {
            axios.post('/user/signupuser', {
                usernameauth: authusername,
                mailauth: authmail,
                phoneauth: authphone,
                dobauth: authdob,
                genderauth: authgender,
                addressauth: authaddress,
                courseauth: authcourse,
                semesterauth: authsemester,
                passwordauth: authpassword,
                rnoauth:authrno,


            }).then(response => {
                setauthusername("");
                setauthmail("");
                setauthphone("");
                setauthdob(""),
                setauthgender(""),
                setauthaddress("");
                setauthcourse("");
                setauthsemester("");
                setauthrno("");
                setauthpassword("");
                setauthcpassword("");
                setPasswordMismatchError(false);
                console.log(response);
                setauthconfirmation("Success to Register !");
                setPasswordMismatchMessage("");
                toast.success("Success to Register !");
                setLoading(false);
                setTimeout(() => {
                    navigate("/login");
                }, 1500);
            }).catch(error => {
                setPasswordMismatchError(true);
                toast.error(error.response.data.message);
                setexistingmessage(error.response.data.message);
                setPasswordMismatchMessage("");
                setLoading(false);
            });

        }
        else {
            setPasswordMismatchError(true);
            setPasswordMismatchMessage("Password Mismatched! Please enter Same password! ");
            setexistingmessage(" ");
            toast.error("Password Mismatched! Please enter Same password! ");
            setauthconfirmation("");

            setLoading(false);
        }
    };

    const resetform = () => {
        setauthusername("");
        setauthmail("");
        setauthphone("");
        setauthdob("");
        setauthgender("");
        setauthaddress("");
        setauthcourse("");
        setauthsemester("");
        setauthpassword("");
        setauthcpassword("");
        setauthconfirmation("");
        setexistingmessage("");
        setPasswordMismatchError(true);
    }




    return (
        <>
            <div className="px-2 min-vh-100">
                <h2 className="text-center ">Signup Here !</h2>
                <Navbar />

                <section className="container py-5">
                    <div className="row justify-content-center align-items-center">

                        <div className="col-12 col-md-10 col-lg-9 col-xl-8">
                            <div className="card shadow-lg border-0 rounded-4 overflow-hidden">

                                {/* Header */}
                                <div className="bg-success text-white text-center py-4">
                                    <h2 className="fw-bold mb-0">Create an Account</h2>
                                    <small className="opacity-75">
                                        Join us and get started today
                                    </small>
                                </div>

                                <div className="card-body p-4 p-md-5">

                                    <ToastContainer position="top-center" />

                                    {
                                        passwordMismatchMessage === "" &&
                                            authconfirmation === "" &&
                                            existingmessage === ""
                                            ? null
                                            : (
                                                passwordMismatchError === true
                                                    ? (
                                                        <div className="alert alert-danger text-center py-2">
                                                            {authconfirmation}{passwordMismatchMessage}{existingmessage}
                                                        </div>
                                                    )
                                                    : (
                                                        <div className="alert alert-success text-center py-2">
                                                            {authconfirmation}
                                                        </div>
                                                    )
                                            )
                                    }

                                    <form onSubmit={onUserAuth}>

                                        <div className="row g-3">

                                            {/* Username */}
                                            <div className="col-12 col-md-6">
                                                <input
                                                    type="text"
                                                    className="form-control form-control-lg"
                                                    placeholder="Username"
                                                    minLength="2"
                                                    maxLength="16"
                                                    required
                                                    value={authusername}
                                                    onChange={(e) => setauthusername(e.target.value)}
                                                    disabled={loading}
                                                />
                                            </div>

                                            {/* Email */}
                                            <div className="col-12 col-md-6">
                                                <input
                                                    type="email"
                                                    className="form-control form-control-lg"
                                                    placeholder="Email Address"
                                                    required
                                                    value={authmail}
                                                    onChange={(e) => setauthmail(e.target.value)}
                                                    disabled={loading}
                                                />
                                            </div>

                                            {/* Phone */}
                                            <div className="col-12 col-md-6">
                                                <input
                                                    type="tel"
                                                    className="form-control form-control-lg"
                                                    placeholder="Phone Number"
                                                    required
                                                    value={authphone}
                                                    maxLength={10}
                                                    onChange={(e) => setauthphone(e.target.value)}
                                                    disabled={loading}
                                                />
                                            </div>

                                            {/* DOB */}
                                            <div className="col-12 col-md-6">
                                                <input
                                                    type="date"
                                                    className="form-control form-control-lg text-secondary"
                                                    required
                                                    value={authdob}
                                                    onChange={(e) => setauthdob(e.target.value)}
                                                    disabled={loading}
                                                />
                                            </div>

                                            {/* Gender */}
                                            <div className="col-12 col-md-6">
                                                <select
                                                    className="form-select form-select-lg text-secondary"
                                                    value={authgender}
                                                    onChange={(e) => setauthgender(e.target.value)}
                                                    required
                                                >
                                                    <option value="" disabled hidden>
                                                        Select Gender
                                                    </option>
                                                    <option value="male">Male</option>
                                                    <option value="female">Female</option>
                                                    <option value="-">
                                                        Prefer not to answer
                                                    </option>
                                                </select>
                                            </div>

                                            {/* address */}
                                             <div className="col-12 col-md-6">
                                                <textarea
                                                    type="text"
                                                    className="form-control form-control-lg"
                                                    placeholder="Address"
                                                    required
                                                    maxLength={180}
                                                    rows={1}
                                                    value={authaddress}
                                                    onChange={(e) => setauthaddress(e.target.value)}
                                                    disabled={loading}
                                                />
                                            </div>




                                            {/* Course */}
                                            <div className="col-12 col-md-6">
                                                <select
                                                    className="form-select form-select-lg text-secondary"
                                                    value={authcourse}
                                                    onChange={(e) => setauthcourse(e.target.value)}
                                                    required
                                                >
                                                    <option value="" disabled hidden>
                                                        Select Course
                                                    </option>
                                                    <option value="BA">BA</option>
                                                    <option value="BCA">BCA</option>
                                                    <option value="BCOM">BCOM</option>
                                                    <option value="B.SC">B.sc</option>
                                                    <option value="Bioinfo">Bio Info</option>
                                                    <option value="B.voc">B. Voc</option>
                                                    <option value="M.SC">M.sc</option>
                                                    <option value="MCA">MCA</option>
                                                    <option value="M.Com">MCOM</option>

                                                </select>
                                            </div>

                                             {/* semester */}
                                            <div className="col-12 col-md-6">
                                                <select
                                                    className="form-select form-select-lg text-secondary"
                                                    value={authsemester}
                                                    onChange={(e) => setauthsemester(e.target.value)}
                                                    required
                                                >
                                                    <option value="" disabled hidden>
                                                        Select Semester
                                                    </option>
                                                    <option value="1">1st</option>
                                                    <option value="2">2nd</option>
                                                    <option value="3">3rd</option>     
                                                    <option value="4">4th</option>
                                                    <option value="5">5th</option>
                                                    <option value="6">6th</option>
                                                    
                                                </select>
                                            </div>


                                            
                                            {/* Password */}
                                            <div className="col-12 col-md-6">
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    className="form-control form-control-lg"
                                                    placeholder="Password"
                                                    required
                                                    value={authpassword}
                                                    onChange={(e) => setauthpassword(e.target.value)}
                                                    pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                                                    title="Must contain at least one number and one uppercase and lowercase letter, and at least 8 or more characters"

                                                    disabled={loading}
                                                />
                                            </div>

                                            {/* Confirm Password */}
                                            <div className="col-12 col-md-6">
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    className="form-control form-control-lg"
                                                    placeholder="Confirm Password"
                                                    required
                                                    value={authcpassword}
                                                    onChange={(e) => setauthcpassword(e.target.value)}
                                                    pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                                                    title="Must contain at least one number and one uppercase and lowercase letter, and at least 8 or more characters"

                                                    disabled={loading}
                                                />
                                            </div>

                                        </div>

                                        {/* Show / Hide Password */}
                                        <div className="text-end mt-2">
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary"
                                                onClick={togglePasswordVisibility}
                                            >
                                                {showPassword ? "Hide Passwords" : "Show Passwords"}
                                            </button>
                                        </div>

                                        {/* Buttons */}
                                        <div className="d-grid gap-3 d-md-flex justify-content-md-center mt-4">
                                            <button
                                                type="submit"
                                                className="btn btn-success btn-lg px-5"
                                                disabled={loading}
                                            >
                                                {loading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                                        Registering...
                                                    </>
                                                ) : (
                                                    "Register"
                                                )}
                                            </button>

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
                                            <a href="/login" className="fw-semibold text-decoration-none">
                                                Login
                                            </a>
                                        </small>
                                    </div>

                                     <div className="text-center mt-4">
                                        <small>
                                            SignIn As Staff ?{" "}
                                            <a href="/staffsignup" className="fw-semibold text-decoration-none">
                                                Staff SignUp
                                            </a>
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

export default Index