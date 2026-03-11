import api from "../src/api/axiosConfig";
import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";

import Cropper from "react-easy-crop";
import { getCroppedImg } from "../src/utils/cropimage";



const Adduser = () => {


    // form Upload 

    const [formUsername, setFormUsername] = useState("");
    const [formFname, setFormFname] = useState("");
    const [formGender, setFormGender] = useState("");
    const [formMail, setFormMail] = useState("");
    const [formDate, setFormDate] = useState("");
    const [formPhone, setFormPhone] = useState("");
    const [profileImage, setProfileImage] = useState(null);


    // Image crop states
    const [imageSrc, setImageSrc] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedPixels, setCroppedPixels] = useState(null);
    const [showCropper, setShowCropper] = useState(false);

    const fileRef = useRef(null);


    // Image Selection

    // ---------------- IMAGE SELECTION ----------------
    const onImageSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            setImageSrc(reader.result);
            setShowCropper(true);
        };
        reader.readAsDataURL(file);
    };

    const onCropComplete = (_, croppedAreaPixels) => {
        setCroppedPixels(croppedAreaPixels);
    };

    const saveCroppedImage = async () => {
        const croppedFile = await getCroppedImg(imageSrc, croppedPixels);
        setProfileImage(croppedFile);
        setShowCropper(false);
    };





    const [confirmation, setConfirmation] = useState("");
    const [isError, setIsError] = useState(false);


    const formReset = () => {
        setFormUsername("");
        setFormFname("");
        setFormGender("");
        setFormMail("");
        setFormDate("");
        setFormPhone("");
        setProfileImage(null);
        if (fileRef.current) {
            fileRef.current.value = "";
        }
    }

    const onUserSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append("username", formUsername);
        formData.append("fname", formFname);
        formData.append("gender", formGender);
        formData.append("mail", formMail);
        formData.append("dob", formDate);
        formData.append("phone", formPhone);

        if (profileImage) {
            formData.append("profileImage", profileImage);
        }

        try {
            await api.post("/user/adduser", formData, {
                headers: { "Content-Type": "multipart/form-data" },
                withCredentials: true
            });

            setConfirmation("User Added Successfully");
            setIsError(false);
            setFormUsername("");
            setFormFname("");
            setFormGender("");
            setFormMail("");
            setFormDate("");
            setFormPhone("");
            formReset();

        } catch (error) {
            setIsError(true);
            if (error && error.response.status === 401) {
                setConfirmation("Failed to add User! You Are Unauthorized !");
            }
            else {
                setConfirmation("Failed to add User. Please try again.");
            }
        }
    };

    return (
        <>
            <div className="px-2">
                <h1 className="text-center my-3">Add Users</h1>
                <Navbar />

                <div className="container" >
                    <br />

                    <form onSubmit={onUserSubmit} className="container">

                        {/* ALERT */}
                        {confirmation && (
                            <div className={`alert ${isError ? "alert-danger" : "alert-success"} text-center`}>
                                {confirmation}
                            </div>
                        )}

                        <div className="row g-3">

                            {/* Username */}
                            <div className="col-12 col-md-6">
                                <label className="form-label">Username</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter username"
                                    value={formUsername}
                                    onChange={(e) => setFormUsername(e.target.value)}
                                    required
                                />
                            </div>

                            {/* Full Name */}
                            <div className="col-12 col-md-6">
                                <label className="form-label">Full Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter full name"
                                    value={formFname}
                                    onChange={(e) => setFormFname(e.target.value)}
                                    required
                                />
                            </div>

                            {/* Gender */}
                            <div className="col-12 col-md-6">
                                <label className="form-label">Gender</label>
                                <select
                                    className="form-select"
                                    value={formGender}
                                    onChange={(e) => setFormGender(e.target.value)}
                                    required
                                >
                                    <option value="">Select Gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="prefer not to answer">Prefer not to answer</option>
                                </select>
                            </div>

                            {/* Email */}
                            <div className="col-12 col-md-6">
                                <label className="form-label">Email</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    placeholder="name@example.com"
                                    value={formMail}
                                    onChange={(e) => setFormMail(e.target.value)}
                                    required
                                />
                            </div>

                            {/* Phone */}
                            <div className="col-12 col-md-6">
                                <label className="form-label">Phone</label>
                                <input
                                    type="tel"
                                    className="form-control"
                                    placeholder="Enter phone"
                                    maxLength="10"
                                    value={formPhone}
                                    onChange={(e) => setFormPhone(e.target.value)}
                                    required
                                />
                            </div>

                            {/* DOB */}
                            <div className="col-12 col-md-6">
                                <label className="form-label">Date of Birth</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={formDate}
                                    onChange={(e) => setFormDate(e.target.value)}
                                    required
                                />
                            </div>

                            {/* Profile Image (FULL WIDTH) */}
                            <div className="col-12">
                                <label className="form-label">Profile Image</label>
                                <input
                                    type="file"
                                    className="form-control"
                                    accept="image/*"
                                    onChange={onImageSelect}
                                    required
                                />
                            </div>

                            {/* BUTTONS */}
                            <div className="col-12 text-center mt-3">
                                <button type="submit" className="btn btn-primary me-2">
                                    Submit
                                </button>
                                <button type="button" className="btn btn-danger" onClick={formReset}>
                                    Clear
                                </button>
                            </div>

                        </div>
                    </form>


                    {/* ----------- CROPPER MODAL ----------- */}
                    {showCropper && (
                        <div className="cropper-overlay">
                            <div className="cropper-container">
                                <Cropper
                                    image={imageSrc}
                                    crop={crop}
                                    zoom={zoom}
                                    aspect={1}
                                    onCropChange={setCrop}
                                    onZoomChange={setZoom}
                                    onCropComplete={onCropComplete}
                                />

                                <div className="cropper-actions">
                                    <button
                                        type="button"
                                        className="btn btn-success"
                                        onClick={saveCroppedImage}
                                    >
                                        Crop & Save
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-danger ms-2"
                                        onClick={() => setShowCropper(false)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>

    )
}
export default Adduser;