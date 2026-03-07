import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "./Navbar";



const UserProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                setIsLoading(true);

                const res = await axios.post(
                    "/user/showuserbyid",
                    { userid: id },
                    { withCredentials: true }
                );

                if (!res.data) {
                    setNotFound(true);
                } else {
                    setUser(res.data);
                }

            } catch (error) {
                if (error?.response?.status === 401) {
                    navigate("/unauthorized");
                } else {
                    setNotFound(true);
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchUser();
    }, [id, navigate]);


    const formatDOB = (dob) => {
        if (!dob) return "N/A";
        return new Date(dob).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };


    /*  LOADING STATE */
    if (isLoading) {
        return (
            <>
                <Navbar />
                <div className="text-center mt-5">
                    <div className="spinner-border text-primary" role="status" />
                    <p className="mt-2">Loading user profile...</p>
                </div>
            </>
        );
    }


    if (notFound) {
        return (
            <>
                <div className="error-container">
                    <div className="container">
                        <div className="row justify-content-center">
                            <div className="col-md-6">
                                <div className="card shadow-lg">
                                    <div className="card-header bg-danger text-white">
                                        <h1 className="card-title">Oops!</h1>
                                    </div>
                                    <div className="card-body">
                                        <h2 className="card-subtitle mb-2 text-muted">User Not Found (404 Error)</h2>
                                        <p className="card-text">We couldn't find the user you're looking for. The profile may have been removed, or the link is incorrect.</p>

                                        <a href="/" className="btn btn-primary mt-3">Go to Homepage</a>
                                        <a href="/searchuser" className="btn btn-outline-secondary mt-3">Go Back</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    return (
        <div className="Profile px-2">
            <h1 className="text-center">User Profile</h1>
            <Navbar />

            {/* loading start */}


            <div className="profile-container">
                <div className="profile-card">

                    <div className="profile-header">

                        {user.profileImage ? (
                            <img
                                src={`http://localhost:3001/uploads/${user.profileImage}`}
                                alt="Profile"
                                className="profile-img"
                            />
                        ) : (
                            <div className="avatar">
                                {user.fname.charAt(0).toUpperCase()}
                            </div>
                        )}

                        <h3>{user.fname}</h3>
                        <p className="username">@{user.username}</p>

                    </div>

                    <div className="profile-body">
                        <div className="info-row">
                            <b>Email</b>
                            <span>{user.mail}</span>
                        </div>
                        <div className="info-row">
                            <b>Gender</b>
                            <span>{user.gender}</span>
                        </div>
                        <div className="info-row">
                            <b>Phone</b>
                            <span>{user.phone}</span>
                        </div>
                        <div className="info-row">
                            <b>Born On </b>
                            <span>{formatDOB(user.dob)}</span>
                        </div>
                    </div>

                    <div className="profile-actions">
                        <Link to="/searchuser" className="btn btn-outline-dark btnback">
                            ← Back to Users
                        </Link>
                    </div>

                </div>
            </div>

        </div>
    );
};



export default UserProfile;
