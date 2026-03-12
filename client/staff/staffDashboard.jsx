import { useState } from "react";
import "../src/assets/index.css";

import StaffProfile from "./StaffProfile";
import Addnewstudent from "./Addnewstudent";
import MyClasses from "./MyClasses";
import AttendenceMark from "./AttendenceMark";
import StaffTimetable from "./StaffTimetable";
import MySubjects from "./MySubjcts";

import Navbar from "../components/Navbar";
import ApplyLeave from "../components/ApplyLeave";
import MyLeaves from "../components/MyLeaves";
import ApproveLeave from "./ApproveLeave";
import UploadMarks from "./UploadMarks";

import StaffPayslips from "./ViewPaySlip";

const StaffDashboard = () => {

  const [activeComponent, setActiveComponent] = useState(null);

  const renderComponent = () => {
    switch (activeComponent) {
      case "profile":
        return <StaffProfile />;
      case "addnewstudent":
        return <Addnewstudent />;
      case "myclasses":
        return <MyClasses />;
      case "attendencemark":
        return <AttendenceMark />;
      case "stafftimetable":
        return <StaffTimetable />;
      case "subjects":
        return <MySubjects />;
      case "leave":
        return <ApplyLeave />;
      case "myleaves":
        return <MyLeaves />;
      case "approveleave":
        return <ApproveLeave />;
      case "uploadmarks":
        return <UploadMarks />;
      case "mypayslips":
        return <StaffPayslips />;
      default:
        return null;
    }
  };

  return (
    <>
      <h1 className="text-center my-4">Staff Dashboard</h1>
      <Navbar />

      <div className="container my-5">

        {/* Cards Section */}
        {!activeComponent && (
          <div className="row g-4">

            {/* Profile */}
            <div className="col-md-3">
              <div
                className="dashboard-card shadow-sm"
                onClick={() => setActiveComponent("profile")}
              >
                <div className="card-body">
                  <h5 className="card-title">👨‍🏫 My Profile</h5>
                </div>
              </div>
            </div>

            {/* Classes */}
            <div className="col-md-3">
              <div
                className="dashboard-card shadow-sm"
                onClick={() => setActiveComponent("myclasses")}
              >
                <div className="card-body">
                  <h5 className="card-title">🏫 My Classes</h5>
                </div>
              </div>
            </div>

            {/* Subjects */}
            <div className="col-md-3">
              <div
                className="dashboard-card shadow-sm"
                onClick={() => setActiveComponent("subjects")}
              >
                <div className="card-body">
                  <h5 className="card-title">📚 My Subjects</h5>
                </div>
              </div>
            </div>

            {/* Timetable */}
            <div className="col-md-3">
              <div
                className="dashboard-card shadow-sm"
                onClick={() => setActiveComponent("stafftimetable")}
              >
                <div className="card-body">
                  <h5 className="card-title">🗓️ My Timetable</h5>
                </div>
              </div>
            </div>

            {/* Attendance */}
            <div className="col-md-3">
              <div
                className="dashboard-card shadow-sm"
                onClick={() => setActiveComponent("attendencemark")}
              >
                <div className="card-body">
                  <h5 className="card-title">📊 Student Attendance</h5>
                </div>
              </div>
            </div>

            {/* Upload Marks */}
            <div className="col-md-3">
              <div
                className="dashboard-card shadow-sm"
                onClick={() => setActiveComponent("uploadmarks")}
              >
                <div className="card-body">
                  <h5 className="card-title">📝 Upload Marks</h5>
                </div>
              </div>
            </div>

            {/* Apply Leave */}
            <div className="col-md-3">
              <div
                className="dashboard-card shadow-sm"
                onClick={() => setActiveComponent("leave")}
              >
                <div className="card-body">
                  <h5 className="card-title">✉️ Apply Leave</h5>
                </div>
              </div>
            </div>

            {/* My Leaves */}
            <div className="col-md-3">
              <div
                className="dashboard-card shadow-sm"
                onClick={() => setActiveComponent("myleaves")}
              >
                <div className="card-body">
                  <h5 className="card-title">📩 My Leaves</h5>
                </div>
              </div>
            </div>

            {/* Approve Leave */}
            <div className="col-md-3">
              <div
                className="dashboard-card shadow-sm"
                onClick={() => setActiveComponent("approveleave")}
              >
                <div className="card-body">
                  <h5 className="card-title">✔ Approve Leave</h5>
                </div>
              </div>
            </div>


            {/* Add Student */}
            <div className="col-md-3">
              <div
                className="dashboard-card shadow-sm"
                onClick={() => setActiveComponent("addnewstudent")}
              >
                <div className="card-body">
                  <h5 className="card-title">➕ Add New Student</h5>
                </div>
              </div>
            </div>


             {/* PaySlip */}
            <div className="col-md-3">
              <div
                className="dashboard-card shadow-sm"
                onClick={() => setActiveComponent("mypayslips")}
              >
                <div className="card-body">
                  <h5 className="card-title">➕ View Payslips</h5>
                </div>
              </div>
            </div>

            

          </div>
        )}

        {/* Component View */}
        {activeComponent && (
          <div className="card shadow mt-4">
            <div className="card-header">
              <button
                className="btn btn-success"
                onClick={() => setActiveComponent(null)}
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

export default StaffDashboard;
