import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const MyClasses = () => {
  const [groupedData, setGroupedData] = useState({});
  const [openSemester, setOpenSemester] = useState(null);
  const [loading, setLoading] = useState(true); // 👈 NEW

  // Fetch students
  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await api.get("/staff/my-students");
      groupBySemester(res.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // Group only by semester
  const groupBySemester = (students) => {
    const grouped = {};
    students.forEach((student) => {
      const semester = student.semester || "Unknown";
      if (!grouped[semester]) grouped[semester] = [];
      grouped[semester].push(student);
    });
    setGroupedData(grouped);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const toggleSemester = (semester) => {
    setOpenSemester(openSemester === semester ? null : semester);
  };

  return (
    <div className="container mt-4">
      <h2 className="text-primary fw-bold mb-4">📚 My Classes</h2>

      {/* 🔹 BOOTSTRAP SKELETON LOADER */}
      {loading &&
        [1, 2, 3].map((_, i) => (
          <div key={i} className="card mb-3 shadow-sm">
            <div className="card-body placeholder-glow">
              <h5 className="card-title">
                <span className="placeholder col-4"></span>
              </h5>

              <span className="badge bg-secondary placeholder col-2 mb-3">
                &nbsp;
              </span>

              <p className="card-text">
                <span className="placeholder col-12 mb-2"></span>
                <span className="placeholder col-12 mb-2"></span>
                <span className="placeholder col-10"></span>
              </p>
            </div>
          </div>
        ))}

      {/* 🔹 NO DATA */}
      {!loading && Object.keys(groupedData).length === 0 && (
        <div className="alert alert-warning">No students assigned yet.</div>
      )}

      {/* 🔹 ACTUAL DATA */}
      {!loading &&
        Object.keys(groupedData).map((semester) => (
          <div key={semester} className="card mb-3 shadow-sm">
            {/* Header */}
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                🎓 Semester {semester}
                <span className="badge bg-info ms-2">
                  {groupedData[semester].length} Students
                </span>
              </h5>

              <button
                className="btn btn-sm btn-outline-primary"
                onClick={() => toggleSemester(semester)}
              >
                {openSemester === semester ? "Hide ▲" : "Show ▼"}
              </button>
            </div>

            {/* Table */}
            {openSemester === semester && (
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead className="table-dark">
                      <tr>
                        <th>Roll No</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Course</th>
                      </tr>
                    </thead>
                    <tbody>
                      {groupedData[semester].map((student) => (
                        <tr key={student._id}>
                          <td>{student.rno}</td>
                          <td>{student.uname}</td>
                          <td>{student.email}</td>
                          <td>{student.course}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ))}
    </div>
  );
};

export default MyClasses;