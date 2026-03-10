import React, { useState, useEffect } from "react";
import axios from "axios";
import "../src/assets/index.css";
import Navbar from "../components/Navbar";
import API from "../src/api";

import AdminPendingUsers from "./AdminPendingUsers";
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
import AdminSendMail from "./AdminSendEmail";

import AdminGeneratePayslip from "./GeneratePaySlip";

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

  const [staffSearch, setStaffSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("active");
  
  const API = import.meta.env.VITE_API_URL;


  // ================= FETCH DASHBOARD COUNTS =================
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const res = await axios.get(
          `${API}/admin/dashboard-count`,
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
        "${API}/stafflist",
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
        "${API}/admin/all-students",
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


  const filteredStaff = staffData.filter((staff) =>
    staff.uname.toLowerCase().includes(staffSearch.toLowerCase()) ||
    staff.email.toLowerCase().includes(staffSearch.toLowerCase()) ||
    staff.course.toLowerCase().includes(staffSearch.toLowerCase())
  );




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
        return <AdminGenerateFeesforStudents />;

      case "promotestudents":
        return <AdminPromotion />;
      case "pendingusers":
        return <AdminPendingUsers />;

      case "updateusers":
        return <AdminUpdateUsers />
      case "approveleave":
        return <AdminViewTimetable />;
      case "resetattendence":
        return <AdminResetAttendance />
      case "attendencefine":
        return <AdminGenerateFine />
      case "setattendencefine":
        return <AdminSetFine />;
      case "sendmail":
        return <AdminSendMail />;
      case "generatepayslip":
        return <AdminGeneratePayslip />;

      // ================= STAFF LIST =================
      case "stafflist":
        return (
          <div>

            <h4 className="mb-4 text-center fw-bold">📚 Staff List</h4>

            {/* SEARCH BOX */}
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Search by name, email, or course..."
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
              />
            </div>

            <div className="table-responsive">
              <table className="table table-striped table-bordered">

                <thead className="table-dark">
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Course</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStaff.map((staff, index) => (
                    <tr key={staff._id}>
                      <td>{index + 1}</td>
                      <td>{staff.uname}</td>
                      <td>{staff.email}</td>
                      <td>{staff.phone}</td>
                      <td>{staff.course}</td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          </div>
        );  // ================= STUDENT LIST =================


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

          // 🔍 SEARCH FILTER
          const searchedStudents = filteredStudents.filter(student =>
            student.uname.toLowerCase().includes(studentSearch.toLowerCase()) ||
            student.email.toLowerCase().includes(studentSearch.toLowerCase()) ||
            student.rno.toString().includes(studentSearch)
          );

          return (
            <div>

              <h4 className="mb-4 text-center fw-bold">
                🎓 Students List
              </h4>

              {/* STATUS TOGGLE */}
              <div className="text-center mb-4">
                <button
                  className={`btn me-2 ${statusFilter === "active"
                    ? "themebutton"
                    : "btn-outline-success"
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
                    ? "btn-success"
                    : "btn-outline-success"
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

              {/* FILTERS */}
              <div className="row mb-3">

                <div className="col-md-4">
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

                <div className="col-md-4">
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

                {/* SEARCH */}
                <div className="col-md-4">
                  <label className="form-label">Search Student</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search by name, email, roll no..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                  />
                </div>

              </div>

              {/* TABLE */}
              {searchedStudents.length > 0 ? (

                <div className="table-responsive">

                  <table className="table table-striped table-bordered table-hover">

                    <thead className="table-dark">

                      <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Roll No</th>
                        <th>Course</th>
                        <th>Semester</th>
                        <th>Status</th>
                      </tr>

                    </thead>

                    <tbody>

                      {searchedStudents.map((student, index) => (

                        <tr key={student._id}>

                          <td>{index + 1}</td>
                          <td>{student.uname}</td>
                          <td>{student.email}</td>
                          <td>{student.phone}</td>
                          <td>{student.rno}</td>
                          <td>{student.course}</td>
                          <td>{student.semester}</td>

                          <td>
                            <span
                              className={`badge ${student.status === "active"
                                ? "bg-success"
                                : "bg-warning"
                                }`}
                            >
                              {student.status}
                            </span>
                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              ) : (

                <div className="text-center mt-4">
                  <h6 className="text-muted">No students found</h6>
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
            <div className="row g-2">
              {[
                ["Pending Users", "pendingusers"],
                ["Upload Subjects", "uploadsubjects"],
                ["Show Subjects", "showsubjects"],
                ["Upload Fees", "uploadfees"],
                ["Generate Fees", "generatefees"],
                ["Upload Time Table", "uploadtimetable"],
                ["Show Time Table", "viewtimetableadmin"],
                ["Manage Assignments", "manageassign"],
                ["Promote Students", "promotestudents"],
                ["Update Users", "updateusers"],
                ["Reset Attendence", "resetattendence"],
                ["Generate Attendence Fine", "attendencefine"],
                ["upload Attendence Fine", "setattendencefine"],
                ["Send Email", "sendmail"],
                ["Staff Payslip", "generatepayslip"]

              ].map(([label, key], index) => (
                <div key={index} className="col-md-4">
                  <div
                    className="card text-center shadow-sm"
                    role="button"
                    onClick={() => setActiveComponent(key)}
                  >
                    <div className="card-body">
                      <h5 className="themetextcolor">{label}</h5>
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
                className="btn btn-sm themebutton "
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