import "../src/assets/index.css";
import { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";
import API from "../src/api.js";

const MyProfile = () => {

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const formatDOB = (dob) => {
        if (!dob) return "N/A";
        return new Date(dob).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };

    // 🔹 Fetch profile from database
    useEffect(() => {

        const fetchProfile = async () => {

            try {

                const res = await api.get("/user/my-profile", {
                    withCredentials: true
                });

                setProfile(res.data);

            } catch (error) {

                console.log("Profile fetch error:", error);

            } finally {

                setLoading(false);

            }

        };
        fetchProfile();


    }, []);

    // Loading spinner
    if (loading) {
        return (
            <div className="text-center my-4">
                <div className="spinner-border text-primary" />
                <p className="mt-2">Loading profile...</p>
            </div>
        );
    }

    if (!profile) {
        return <p className="text-center">Profile not found</p>;
    }

    console.log("Profile data:", profile.photo);

    return (
        <div className="profile-page">

            {/* LEFT CARD */}
            <div className="profile-left">

                {/* Profile Photo */}
                <div className="profile-photo-container">

                    {profile?.photo ? (

                        <img
                            src={`${API}/uploads/photos/${profile.photo}`}
                            alt="Profile"
                            className="profile-photo"
                        />

                    ) : (

                        <div className="avatar-circle">
                            {profile?.uname?.charAt(0).toUpperCase()}
                        </div>

                    )}

                </div>

                <h2>{profile.uname}</h2>

                <p className="role badge bg-danger">
                    {profile.role}
                </p>

                <div className="quick-info">

                    <div>
                        <h4>Course</h4>
                        <p>{profile.course}</p>
                    </div>

                    <div>
                        <h4>Semester</h4>
                        <p>{profile.semester}st</p>
                    </div>

                </div>

            </div>

            {/* RIGHT CARD */}
            <div className="profile-right">

                <h3>Personal Information</h3>

                <div className="info-grid">

                    <div>
                        <label>Roll Number</label>
                        <p>{profile.rno}</p>
                    </div>

                    <div>
                        <label>Email</label>
                        <p>{profile.email}</p>
                    </div>

                    <div>
                        <label>Phone</label>
                        <p>{profile.phone}</p>
                    </div>

                    <div>
                        <label>Date of Birth</label>
                        <p>{formatDOB(profile.dob)}</p>
                    </div>

                    <div>
                        <label>Gender</label>
                        <p>{profile.gender}</p>
                    </div>

                    <div>
                        <label>Address</label>
                        <p>{profile.address}</p>
                    </div>

                </div>

            </div>

        </div>
    );
};

export default MyProfile;