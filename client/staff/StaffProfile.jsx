import { useAuth } from "../src/context/AuthContext";
import Cookies from "js-cookie";

const StaffProfile = () => {

  const { user } = useAuth();
  const savedUser = user || JSON.parse(Cookies.get("user") || "{}");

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

      {/* Page Header */}
      <div className="mb-4">
        <h4 className="fw-bold text-dark mb-1">Staff Profile</h4>
        <p className="text-muted small mb-0">
          View your professional and account details
        </p>
      </div>

      {/* Profile Card */}
      <div className="card border shadow-sm rounded-3">

        {/* Top Basic Info */}
        <div className="card-body border-bottom">
          <div className="d-flex align-items-center">

            {/* Avatar */}
            <div
              className="me-4 d-flex align-items-center justify-content-center"
              style={{
                width: "70px",
                height: "70px",
                borderRadius: "50%",
                background: "#f1f3f5",
                fontSize: "26px",
                fontWeight: "600",
                color: "#495057"
              }}
            >
              {savedUser?.uname?.charAt(0).toUpperCase() || "S"}
            </div>

            {/* Name + Role */}
            <div>
              <h5 className="fw-semibold mb-1">
                {savedUser?.uname || "Staff Member"}
              </h5>
              <span className="badge bg-secondary text-capitalize">
                {savedUser?.role}
              </span>
            </div>

          </div>
        </div>

        {/* Professional Details */}
        <div className="card-body">

          <h6 className="text-uppercase text-muted small mb-3">
            Professional Information
          </h6>

          <div className="row mb-4">

            <div className="col-md-6 mb-3">
              <label className="form-label text-muted small">
                Department
              </label>
              <div className="fw-medium">
                {savedUser?.course || "N/A"}
              </div>
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label text-muted small">
                Staff ID
              </label>
              <div className="fw-medium">
                {savedUser?.rno || "N/A"}
              </div>
            </div>

          </div>

          <hr />

          <h6 className="text-uppercase text-muted small mb-3">
            Personal Information
          </h6>

          <div className="row">

            <div className="col-md-6 mb-3">
              <label className="form-label text-muted small">
                Email Address
              </label>
              <div className="fw-medium">
                {savedUser?.email || "N/A"}
              </div>
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label text-muted small">
                Phone Number
              </label>
              <div className="fw-medium">
                {savedUser?.phone || "N/A"}
              </div>
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label text-muted small">
                Gender
              </label>
              <div className="fw-medium text-capitalize">
                {savedUser?.gender || "N/A"}
              </div>
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label text-muted small">
                Date of Birth
              </label>
              <div className="fw-medium">
                {formatDOB(savedUser?.dob)}
              </div>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
};

export default StaffProfile;
