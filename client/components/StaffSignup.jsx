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
        cpassword: "",
        dob: "",
        gender: "",
        address: "",
        course: ""
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);

        if (form.password !== form.confirmPassword) {
            toast.error("Passwords do not match!");
            return;
        }

        api.post("/staffsignup", form)
            .then(() => {
                toast.success("Success to Register Staff Account !");
                setForm({
                    username: "",
                    fullname: "",
                    email: "",
                    phone: "",
                    confirmPassword: "",
                    password: "",
                    dob: "",
                    gender: "",
                    address: "",
                    course: "",
                });
                setLoading(false);
                setTimeout(() => {
                    navigate("/login");
                }, 1000);
            })
            .catch(error => {
                console.log(error);
                toast.error("Failed to Signup !" + error.response?.data?.message);
                setLoading(false);
            });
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
            confirmPassword: "",
            password: "",
            dob: "",
            gender: "",
            address: "",
            course: "",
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

                                {/* Gradient Header */}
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
                                                <small htmlFor="">Username  :</small>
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
                                                <small htmlFor="">Name  :</small>
                                                <input
                                                    type="text"
                                                    className="form-control form-control-lg"
                                                    placeholder="Enter Your Name : "
                                                    name="fullname"
                                                    value={form.fullname}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>


                                            <div className="col-md-6">
                                                <small htmlFor="">Email :</small>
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

                                            <div className="col-md-6">
                                                <small htmlFor="">Contact No. :</small>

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
                                                <small htmlFor="">Date Of Birth :</small>
                                                <input
                                                    type="date"
                                                    className="form-control form-control-lg text-secondary"
                                                    name="dob"
                                                    value={form.dob}
                                                    onChange={handleChange}
                                                />
                                            </div>

                                            <div className="col-md-6">
                                                <small htmlFor="">Gender :</small>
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
                                                <small htmlFor="">Department :</small>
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
                                                </select>
                                            </div>

                                            <div className="col-6">
                                                <small htmlFor="">Address :</small>
                                                <textarea
                                                    className="form-control form-control-lg"
                                                    rows="1"
                                                    placeholder="Address"
                                                    name="address"
                                                    value={form.address}
                                                    onChange={handleChange}
                                                ></textarea>
                                            </div>

                                            <div className="col-md-6">
                                                <small htmlFor="">Password :</small>
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    className="form-control form-control-lg"
                                                    placeholder="Password"
                                                    name="password"
                                                    value={form.password}
                                                    onChange={handleChange}
                                                    pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                                                    title="Must contain at least one number and one uppercase and lowercase letter, and at least 8 or more characters"
                                                    required
                                                />
                                            </div>

                                            <div className="col-md-6">
                                                <small htmlFor="">Confirm Password :</small>
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    className="form-control form-control-lg"
                                                    placeholder="Confirm Password"
                                                    name="confirmPassword"
                                                    value={form.confirmPassword}
                                                    onChange={handleChange}
                                                    pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                                                    title="Must contain at least one number and one uppercase and lowercase letter, and at least 8 or more characters"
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

                                        <div className="d-grid gap-3 d-md-flex justify-content-md-center mt-4">                                            <button
                                            type="submit"
                                            className="btn btn-success btn-lg rounded"
                                        >
                                            {loading ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                    Registering...
                                                </>
                                            ) : (
                                                "Register Staff"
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
                                        <small className="text-bold">
                                            Already Registered ?{" "}
                                            <Link href="/login" className="fw-semibold text-decoration-none text-success">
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
