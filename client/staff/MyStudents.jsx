import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const MyStudents = () => {
  const [myStudents, setMyStudents] = useState([]);
  const [groupedStudents, setGroupedStudents] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 🔹 Fetch Students
  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await api.get("/staff/my-students", {
        withCredentials: true, // IMPORTANT
      });

      setMyStudents(res.data);

      // 🔹 Group by semester properly
      const grouped = res.data.reduce((acc, student) => {
        const sem = student.semester || "Not Assigned";
        if (!acc[sem]) acc[sem] = [];
        acc[sem].push(student);
        return acc;
      }, {});

      setGroupedStudents(grouped);
      setError("");
    } catch (err) {
      console.log(err);
      setError(
        err.response?.data?.message || "Failed to fetch students"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);


  // 🔹 Loading
  if (loading) {
    return (
      <div className="text-center mt-4">
        <div className="spinner-border text-dark"></div>
      </div>
    );
  }

  return (
    <>
      <h3 className="mb-4">My Assigned Students</h3>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {myStudents.length === 0 ? (
        <p className="text-muted text-center">
          No students assigned yet
        </p>
      ) : (
        <div className="accordion" id="semesterAccordion">
          {Object.keys(groupedStudents).map((semester, index) => (
            <div
              key={semester}
              className="accordion-item shadow-sm mb-3 border-0 rounded"
            >
              {/* 🔹 Accordion Header */}
              <h2 className="accordion-header">
                <button
                  className={`accordion-button ${
                    index !== 0 ? "collapsed" : ""
                  } fw-bold`}
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target={`#collapse${index}`}
                >
                  <span className="me-auto">
                    Semester {semester}
                  </span>

                  <span className="badge bg-dark ms-3">
                    {groupedStudents[semester].length} Students
                  </span>
                </button>
              </h2>

              {/* 🔹 Body */}
              <div
                id={`collapse${index}`}
                className={`accordion-collapse collapse ${
                  index === 0 ? "show" : ""
                }`}
                data-bs-parent="#semesterAccordion"
              >
                <div className="accordion-body">
                  <div className="table-responsive">
                    <table className="table table-bordered table-striped table-hover align-middle">
                      <thead className="table-dark">
                        <tr>
                          <th>#</th>
                          <th>Name</th>
                          <th>Roll No</th>
                          <th>Email</th>
                          <th>Course</th>
                          
                        </tr>
                      </thead>
                      <tbody>
                        {groupedStudents[semester].map(
                          (student, i) => (
                            <tr key={student._id}>
                              <td>{i + 1}</td>
                              <td>{student.uname}</td>
                              <td>{student.rno}</td>
                              <td>{student.email}</td>
                              <td>{student.course}</td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default MyStudents;
