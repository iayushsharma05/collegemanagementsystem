import { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const StaffProfile = () => {

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const fetchProfile = async () => {

      try {

        const res = await api.get("/user/my-profile");
        setProfile(res.data);

      } catch (error) {

        console.log("Profile fetch error:", error);

      } finally {

        setLoading(false);

      }

    };

    fetchProfile();

  }, []);


  const formatDOB = (dob) => {
    if (!dob) return "N/A";
    return new Date(dob).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };


  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  return (

    <div className="container py-5">

      <div className="row g-4">

        {/* LEFT PROFILE PANEL */}
        <div className="col-lg-4">

          <div className="p-4 rounded-4 shadow bg-white text-center h-100">

            {profile?.photo ? (
              <img
                src={profile.photo}
                alt="profile"
                className="img-fluid mb-3"
                style={{
                  width: "130px",
                  height: "130px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "4px solid #0d6efd"
                }}
              />
            ) : (
              <div
                className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                style={{
                  width: "130px",
                  height: "130px",
                  borderRadius: "50%",
                  background: "#e9ecef",
                  fontSize: "50px"
                }}
              >
                👤
              </div>
            )}

            <h4 className="fw-bold">{profile?.uname}</h4>

            <p className="text-muted mb-1">{profile?.email}</p>

            <span className="badge bg-primary px-3 py-2 text-capitalize">
              {profile?.role}
            </span>

            <hr />

            <div className="text-start">

              <p className="mb-2">
                <strong>ID:</strong> {profile?.rno || "N/A"}
              </p>

              <p className="mb-2">
                <strong>Department:</strong> {profile?.course || "N/A"}
              </p>

              <p className="mb-2">
                <strong>Phone:</strong> {profile?.phone || "N/A"}
              </p>

            </div>

          </div>

        </div>


        {/* RIGHT DETAILS PANEL */}
        <div className="col-lg-8">

          <div className="p-4 rounded-4 shadow bg-white">

            <h5 className="fw-bold mb-4">
              Personal Information
            </h5>

            <div className="row g-4">

              <Detail label="Full Name" value={profile?.uname} />
              <Detail label="Email Address" value={profile?.email} />
              <Detail label="Phone Number" value={profile?.phone} />
              <Detail label="Gender" value={profile?.gender} />
              <Detail label="Date of Birth" value={formatDOB(profile?.dob)} />
              <Detail label="Department" value={profile?.course} />

            </div>

          </div>

        </div>

      </div>

    </div>

  );
};


const Detail = ({ label, value }) => {

  return (

    <div className="col-md-6">

      <div className="border rounded-3 p-3 h-100">

        <small className="text-muted">
          {label}
        </small>

        <div className="fw-semibold mt-1">
          {value || "N/A"}
        </div>

      </div>

    </div>

  );

};

export default StaffProfile;