import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const MySubject = () => {
  const [studentInfo, setStudentInfo] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStudentAndSubjects = async () => {
    try {
      // 🔹 Fetch student details
      const studentRes = await api.get("/student/my-details", {
        withCredentials: true,
      });

      setStudentInfo(studentRes.data);

      // 🔹 Fetch subjects from DB (AUTO by course + semester)
      const subjectRes = await api.get("/student/my-subjects", {
        withCredentials: true,
      });

      setSubjects(subjectRes.data.subjects || []);
    } catch (error) {
      console.log(error);
      setSubjects([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentAndSubjects();
  }, []);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-dark"></div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <h3 className="mb-4">📘 My Subjects</h3>

      {/* Student Info */}
      {studentInfo && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h5 className="card-title">
              Course: <span className="text-primary">{studentInfo.course}</span>
            </h5>
            <p className="card-text mb-0">
              Semester: <strong>{studentInfo.semester}</strong>
            </p>
          </div>
        </div>
      )}

      {/* Subjects */}
      {subjects.length === 0 ? (
        <div className="alert alert-warning">
          No subjects available for this semester.
        </div>
      ) : (
        <div className="row">
          {subjects.map((subject, index) => (
            <div className="col-md-4 mb-3" key={index}>
              <div className="card shadow-sm h-100 border-0">
                <div className="card-body">
                  <h5 className="card-title">{subject}</h5>
                  <span className="badge bg-secondary">
                    Subject {index + 1}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MySubject;
