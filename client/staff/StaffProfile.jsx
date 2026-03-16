import { useAuth } from "../src/context/useAuth";
import Cookies from "js-cookie";
import { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const StaffProfile = () => {

  const { user } = useAuth();
  const savedUser = user || JSON.parse(Cookies.get("user") || "{}");

  const [profile, setProfile] = useState(savedUser);

  useEffect(() => {

    const fetchProfile = async () => {

      try {

        const res = await api.get("/user/my-profile");
        setProfile(res.data);

      } catch (error) {

        console.log("Profile fetch error:", error);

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

  return (
    <div className="container py-5">

      <div className="row justify-content-center">

        <div className="col-lg-8">

          <div className="card shadow-lg border-0 rounded-4 overflow-hidden">

            {/* Profile Header */}
            <div className="bg-primary text-white text-center p-4">

              {profile?.photo ? (
                <img
                  src={profile.photo}
                  alt="profile"
                  style={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "4px solid white"
                  }}
                />
              ) : (
                <div
                  className="mx-auto d-flex align-items-center justify-content-center"
                  style={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "50%",
                    background: "white",
                    fontSize: "40px",
                    color: "#6c757d"
                  }}
                >
                  👤
                </div>
              )}

              <h4 className="mt-3 mb-1">
                {profile?.uname || "Staff Member"}
              </h4>

              <span className="badge bg-light text-dark text-capitalize">
                {profile?.role}
              </span>

            </div>

            {/* Profile Details */}
            <div className="card-body p-4">

              <div className="row g-4">

                <div className="col-md-6">
                  <div className="border rounded-3 p-3 h-100">
                    <small className="text-muted">Department</small>
                    <div className="fw-semibold">
                      {profile?.course || "N/A"}
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="border rounded-3 p-3 h-100">
                    <small className="text-muted">Staff ID</small>
                    <div className="fw-semibold">
                      {profile?.rno || "N/A"}
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="border rounded-3 p-3 h-100">
                    <small className="text-muted">Email Address</small>
                    <div className="fw-semibold">
                      {profile?.email || "N/A"}
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="border rounded-3 p-3 h-100">
                    <small className="text-muted">Phone Number</small>
                    <div className="fw-semibold">
                      {profile?.phone || "N/A"}
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="border rounded-3 p-3 h-100">
                    <small className="text-muted">Gender</small>
                    <div className="fw-semibold text-capitalize">
                      {profile?.gender || "N/A"}
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="border rounded-3 p-3 h-100">
                    <small className="text-muted">Date of Birth</small>
                    <div className="fw-semibold">
                      {formatDOB(profile?.dob)}
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default StaffProfile;