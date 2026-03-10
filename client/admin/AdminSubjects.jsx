import React, { useEffect, useState } from "react";
import axios from "axios";
import API from "../../src/api.js";

const AdminSubjects = () => {
  const [groupedData, setGroupedData] = useState({});
  const [loading, setLoading] = useState(true);
  const [openSemester, setOpenSemester] = useState(null);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const res = await axios.get(
        `${API}/subjects/all`,
        { withCredentials: true }
      );

      const grouped = {};
      res.data.forEach(({ course, semester, subjects }) => {
        if (!grouped[course]) grouped[course] = {};
        grouped[course][semester] = subjects;
      });

      setGroupedData(grouped);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const toggleSemester = (course, sem) => {
    const key = `${course}-${sem}`;
    setOpenSemester(openSemester === key ? null : key);
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <div className="card shadow border-0 rounded-4">
        <div className="card-header bg-dark text-white">
          <h5 className="mb-0">📚 Subjects (Nested Dropdown)</h5>
        </div>

        <div className="card-body">

          {Object.entries(groupedData).map(([course, semesters]) => (
            <div key={course} className="mb-4">

              {/* 🔵 COURSE TITLE */}
              <h4 className="fw-bold text-primary mb-3">{course}</h4>

              {/* 🔽 SEMESTER DROPDOWN */}
              {Object.entries(semesters).map(([sem, subjects]) => {
                const key = `${course}-${sem}`;
                const isOpen = openSemester === key;

                return (
                  <div key={sem} className="mb-2 ms-3">

                    {/* Semester Button */}
                    <div
                      className="d-flex justify-content-between align-items-center p-2 rounded"
                      style={{ cursor: "pointer" }}
                      onClick={() => toggleSemester(course, sem)}
                    >
                      <span className="fw-semibold">
                        Semester {sem}
                      </span>
                      <span>{isOpen ? "▲" : "▼"}</span>
                    </div>

                    {/* 🔽 SUBJECT DROPDOWN */}
                    {isOpen && (
                      <div className="mt-2 ms-3 border-start ps-3">
                        {subjects.map((sub, i) => (
                          <div
                            key={i}
                            className="border rounded p-2 mb-1"
                          >
                            {sub}
                          </div>
                        ))}
                      </div>
                    )}

                  </div>
                );
              })}

            </div>
          ))}

        </div>
      </div>
    </div>
  );
};

export default AdminSubjects;