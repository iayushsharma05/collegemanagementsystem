import "../src/assets/index.css";
import Cookies from "js-cookie";

import { useAuth } from "../src/context/AuthContext";


const MyProfile = () => {

    const { user } = useAuth();

     const formatDOB = (dob) => {
        if (!dob) return "N/A";
        return new Date(dob).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };


    if (!user) return <div className="text-center my-4">
        <div className="spinner-border text-primary" />
        <p className="mt-2">Please wait, loading users...</p>
    </div>;

  const savedUser = user || JSON.parse(Cookies.get("user") || "{}");


    return (
        <div className="profile-page">

            {/* Left Card */}
            <div className="profile-left">
                <div className="avatar-circle">  {savedUser?.uname?.charAt(0).toUpperCase() || "-"}</div>
                <h2>{user.uname}</h2>
                <p className="role badge bg-success">{savedUser?.role}</p>

                <div className="quick-info">
                    <div>
                        <h4>Course</h4>
                        <p>{savedUser?.course}</p>
                    </div>
                    <div>
                        <h4>Semester</h4>
                        <p>{savedUser?.semester}st</p>
                    </div>
                </div>
            </div>

            {/* Right Card */}
            <div className="profile-right">
                <h3>Personal Information</h3>

                <div className="info-grid">
                    <div>
                        <label>Roll Number</label>
                        <p>{savedUser?.rno}</p>
                    </div>

                    <div>
                        <label>Email</label>
                        <p>{savedUser?.email}</p>
                    </div>

                    <div>
                        <label>Phone</label>
                        <p>{savedUser?.phone}</p>
                    </div>

                    <div>
                        <label>Date of Birth</label>
                        <p> {formatDOB(savedUser?.dob)}</p>
                    </div>

                    <div>
                        <label>Gender</label>
                        <p>{savedUser?.gender}</p>
                    </div>

                    <div>
                        <label>Address</label>
                        <p>{savedUser?.address}</p>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default MyProfile;
