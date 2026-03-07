import React, { useState, useEffect } from "react";
import axios from "axios";
import "../src/assets/index.css";
import Navbar from "../components/Navbar";

import UploadSubjects from "./UploadSubjects";
import AdminSubjects from "./AdminSubjects";
import Admintable from "./AdminUploadTimeTable";
import AdminViewTimetable from "./AdminViewTimetable";
import AdminManageAssignments from "./AdminManageAssignments";
import AdminUploadFees from "./AdminUploadFees";
import AdminGenerateFeesforStudents from "./AdminGenerateFeesforStudents";
import AdminPromotion from "./AdminPromotion";

import AdminUpdateUsers from "./AdminUpdateUsers";
import AdminResetAttendance from "./AdminResetAttendence";
import AdminGenerateFine from "./AdminGenerateFine";
import AdminSetFine from "./AdminSetFine";

const AdminDashboard = () => {

  const [activeComponent, setActiveComponent] = useState(null);

  const [counts, setCounts] = useState({
    totalStudents: 0,
    totalStaff: 0
  });

  const [staffData, setStaffData] = useState([]);
  const [studentData, setStudentData] = useState([]);

  const [loadingCounts, setLoadingCounts] = useState(true);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");

  const [statusFilter, setStatusFilter] = useState("active");

  // ================= FETCH DASHBOARD COUNTS =================
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const res = await axios.get(
          "http://localhost:3001/admin/dashboard-count",
          { withCredentials: true }
        );
        setCounts(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoadingCounts(false);
      }
    };
    fetchCounts();
  }, []);

  // ================= FETCH STAFF =================
  const fetchStaffList = async () => {
    try {
      setLoadingStaff(true);
      const res = await axios.get(
        "http://localhost:3001/stafflist",
        { withCredentials: true }
      );
      setStaffData(res.data);
      setActiveComponent("stafflist");
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingStaff(false);
    }
  };

  // ================= FETCH ACTIVE STUDENTS =================
  const fetchStudentsList = async () => {
    try {
      setLoadingStudents(true);
      const res = await axios.get(
        "http://localhost:3001/admin/all-students",
        { withCredentials: true }
      );
      setStudentData(res.data);
      setActiveComponent("studentlist");
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingStudents(false);
    }
  };

  // ================= GROUP STAFF =================
  const groupedStaff = staffData.reduce((acc, staff) => {
    if (!acc[staff.course]) acc[staff.course] = [];
    acc[staff.course].push(staff);
    return acc;
  }, {});

  // ================= GROUP ONLY ACTIVE STUDENTS =================
  const groupedStudents = studentData
    .filter(student => student.status === "active")
    .reduce((acc, student) => {
      if (!acc[student.course]) acc[student.course] = {};
      if (!acc[student.course][student.semester])
        acc[student.course][student.semester] = [];
      acc[student.course][student.semester].push(student);
      return acc;
    }, {});

  const renderComponent = () => {
    switch (activeComponent) {

      case "uploadsubjects":
        return <UploadSubjects />;

      case "uploadtimetable":
        return <Admintable />;

      case "showsubjects":
        return <AdminSubjects />;

      case "manageassign":
        return <AdminManageAssignments />;

      case "uploadfees":
        return <AdminUploadFees />;

      case "generatefees":
        return <AdminGenerateFeesforStudents/>;

      case "promotestudents":
        return <AdminPromotion />;

      case "updateusers":
        return <AdminUpdateUsers/>
      case "approveleave":
        return <AdminViewTimetable />;
      case "resetattendence":
        return <AdminResetAttendance/>
      case "attendencefine":
        return <AdminGenerateFine/>
      case "setattendencefine":
        return <AdminSetFine/>;

      // ================= STAFF LIST =================
      case "stafflist":
        return (
          <div>
            <h4 className="mb-4 text-center fw-bold">📚 Staff List</h4>

            {loadingStaff ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary"></div>
              </div>
            ) : Object.keys(groupedStaff).length === 0 ? (
              <div className="text-center">No staff found</div>
            ) : (
              Object.keys(groupedStaff).map((course, index) => (
                <div key={index} className="mb-5">

                  <h5 className="mb-3">
                    <span className="badge bg-primary px-3 py-2">
                      {course}
                    </span>
                  </h5>

                  <div className="row g-3">
                    {groupedStaff[course].map((staff) => (
                      <div key={staff._id} className="col-md-4">
                        <div className="card shadow-sm border-0">
                          <div className="card-body">
                            <h6 className="fw-bold">{staff.uname}</h6>
                            <p className="small text-muted mb-1">📧 {staff.email}</p>
                            <p className="small text-muted">📱 {staff.phone}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              ))
            )}
          </div>
        );

      // ================= STUDENT LIST =================
      case "studentlist":
        {
          const totalActive = studentData.filter(s => s.status === "active").length;
          const totalGraduated = studentData.filter(s => s.status === "graduated").length;

          const studentsByStatus = studentData.filter(
            student => student.status === statusFilter
          );

          const groupedStudents = studentsByStatus.reduce((acc, student) => {
            if (!acc[student.course]) acc[student.course] = {};
            if (!acc[student.course][student.semester])
              acc[student.course][student.semester] = [];
            acc[student.course][student.semester].push(student);
            return acc;
          }, {});

          const courses = Object.keys(groupedStudents);

          const semesters =
            selectedCourse && groupedStudents[selectedCourse]
              ? Object.keys(groupedStudents[selectedCourse])
              : [];

          const filteredStudents =
            selectedCourse &&
              selectedSemester &&
              groupedStudents[selectedCourse] &&
              groupedStudents[selectedCourse][selectedSemester]
              ? groupedStudents[selectedCourse][selectedSemester]
              : [];

          return (
            <div>

              <h4 className="mb-4 text-center fw-bold">
                🎓 Students List
              </h4>

              {/* STATUS TOGGLE */}
              <div className="text-center mb-4">
                <button
                  className={`btn me-2 ${statusFilter === "active"
                      ? "btn-primary"
                      : "btn-outline-primary"
                    }`}
                  onClick={() => {
                    setStatusFilter("active");
                    setSelectedCourse("");
                    setSelectedSemester("");
                  }}
                >
                  Active ({totalActive})
                </button>

                <button
                  className={`btn ${statusFilter === "graduated"
                      ? "btn-warning"
                      : "btn-outline-warning"
                    }`}
                  onClick={() => {
                    setStatusFilter("graduated");
                    setSelectedCourse("");
                    setSelectedSemester("");
                  }}
                >
                  Graduated ({totalGraduated})
                </button>
              </div>

              {/* FILTER DROPDOWN */}
              <div className="row mb-4">
                <div className="col-md-6">
                  <label className="form-label">Select Course</label>
                  <select
                    className="form-select"
                    value={selectedCourse}
                    onChange={(e) => {
                      setSelectedCourse(e.target.value);
                      setSelectedSemester("");
                    }}
                  >
                    <option value="">-- Select Course --</option>
                    {courses.map((course, index) => (
                      <option key={index} value={course}>
                        {course}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Select Semester</label>
                  <select
                    className="form-select"
                    value={selectedSemester}
                    onChange={(e) => setSelectedSemester(e.target.value)}
                    disabled={!selectedCourse}
                  >
                    <option value="">-- Select Semester --</option>
                    {semesters.map((semester, index) => (
                      <option key={index} value={semester}>
                        Semester {semester}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* STUDENT CARDS */}
              {filteredStudents.length > 0 ? (
                <div className="row g-3">
                  {filteredStudents.map((student) => (
                    <div key={student._id} className="col-md-4">
                      <div className="card shadow-sm border-0">
                        <div className="card-body">
                          <h6 className="fw-bold">{student.uname}</h6>
                          <p className="small mb-1">
                            📧 {student.email}
                          </p>
                          <p className="small mb-1">
                            📱 {student.phone}
                          </p>
                          <p className="small">
                            Roll No: {student.rno}
                          </p>

                          <span
                            className={`badge ${student.status === "active"
                                ? "bg-success"
                                : "bg-warning"
                              }`}
                          >
                            {student.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center mt-4">
                  <h6 className="text-muted">
                    No students found
                  </h6>
                </div>
              )}

            </div>
          );
        }

      default:
        return null;
    }
  };

  return (
    <>
      <h1 className="text-center my-4">Admin Dashboard</h1>
      <Navbar />

      <div className="container my-4">

        {!activeComponent && (
          <>
            <div className="row g-4 mb-4">

              <div className="col-md-6">
                <div
                  className="card text-center shadow-sm border-primary"
                  role="button"
                  onClick={fetchStudentsList}
                >
                  <div className="card-body">
                    <h5>Total Active Students</h5>
                    <h2 className="text-primary">
                      {loadingCounts ? "Loading..." : counts.totalStudents}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div
                  className="card text-center shadow-sm border-success"
                  role="button"
                  onClick={fetchStaffList}
                >
                  <div className="card-body">
                    <h5>Total Staff</h5>
                    <h2 className="text-success">
                      {loadingCounts ? "Loading..." : counts.totalStaff}
                    </h2>
                  </div>
                </div>
              </div>

            </div>

            {/* ACTION CARDS */}
            <div className="row g-4">
              {[
                ["Upload Subjects", "uploadsubjects"],
                ["Show Subjects", "showsubjects"],
                ["Upload Fees", "uploadfees"],
                ["Generate Fees", "generatefees"],
                ["Upload Time Table", "uploadtimetable"],
                ["Show Time Table", "viewtimetableadmin"],
                ["Manage Assignments", "manageassign"],
                ["Promote Students", "promotestudents"],
                ["Update Users","updateusers"],
                ["Reset Attendence","resetattendence"],
                ["Generate Attendence Fine","attendencefine"],
                ["upload Attendence Fine","setattendencefine"]
                
              ].map(([label, key], index) => (
                <div key={index} className="col-md-4">
                  <div
                    className="card text-center shadow-sm"
                    role="button"
                    onClick={() => setActiveComponent(key)}
                  >
                    <div className="card-body">
                      <h5>{label}</h5>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeComponent && (
          <div className="card shadow mt-4">
            <div className="card-header">
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => {
                  setActiveComponent(null);
                  setSelectedCourse("");
                  setSelectedSemester("");
                }}
              >
                ← Back to Dashboard
              </button>
            </div>
            <div className="card-body">
              {renderComponent()}
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default AdminDashboard;