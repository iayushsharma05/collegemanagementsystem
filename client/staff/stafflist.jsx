import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import API from "../src/api.js";

const StaffList = () => {

  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/stafflist`)
      .then(res => {
        setStaff(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.log(err);
        setLoading(false);
      });
  }, []);

  // Group Staff by Department
  const groupedStaff = staff.reduce((acc, member) => {
    const dept = member.course || "Others";
    if (!acc[dept]) acc[dept] = [];
    acc[dept].push(member);
    return acc;
  }, {});

  return (
    <>
                <h1 className="text-center">Faculty Directory</h1>
      <Navbar />
      <div className="min-vh-100 py-5">
        <div className="container">

          {/* Header Section */}
          <div className="text-center mb-5">
            <p className="text-muted">
              Browse faculty members department wise
            </p>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary"></div>
            </div>
          ) : Object.keys(groupedStaff).length === 0 ? (
            <div className="alert alert-warning text-center">
              No staff members found.
            </div>
          ) : (

            <div className="accordion" id="departmentAccordion">

              {Object.keys(groupedStaff).map((department, index) => (

                <div className="bg-dark accordion-item shadow-sm mb-3 border-2 rounded" key={department}>

                  <h2 className="accordion-header">
                    <button
                      className="accordion-button collapsed fw-bold"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#collapse${index}`}
                    >

                      <div className="d-flex align-items-center w-100">

                        <span className="fw-semibold">
                          {department}
                        </span>

                        <div className="ms-auto d-flex align-items-center">
                          <span className="badge bg-secondary me-3 px-3 py-2">
                            {groupedStaff[department].length} Staff
                          </span>
                        </div>

                      </div>

                    </button>
                  </h2>


                  <div
                    id={`collapse${index}`}
                    className="accordion-collapse collapse"
                    data-bs-parent="#departmentAccordion"
                  >
                    <div className="accordion-body">

                      <div className="row g-4">

                        {groupedStaff[department].map((member) => (
                          <div key={member._id} className="col-12 col-md-6 col-lg-4">

                            <div className="card border-0 shadow-sm h-100">

                              <div className="card-body">

                                <div className="d-flex align-items-center mb-3">

                                  <div
                                    className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3"
                                    style={{
                                      width: "55px",
                                      height: "55px",
                                      fontSize: "20px",
                                      fontWeight: "bold"
                                    }}
                                  >
                                    {member.uname?.charAt(0).toUpperCase()}
                                  </div>

                                  <div>
                                    <h6 className="fw-semibold mb-1">
                                      {member.uname}
                                    </h6>
                                    <small className="small">
                                      {member.email}
                                    </small>
                                  </div>

                                </div>

                                <div className="small">
                                  <strong>Phone:</strong> {member.phone || "N/A"}
                                </div>

                              </div>

                            </div>

                          </div>
                        ))}

                      </div>

                    </div>
                  </div>

                </div>

              ))}

            </div>

          )}

        </div>
      </div>
    </>
  );
};

export default StaffList;
