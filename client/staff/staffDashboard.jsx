import { useState } from "react";
import "../src/assets/index.css"

import StaffProfile from "./StaffProfile";
import MyStudents from "./MyStudents";
import Addnewstudent from "./Addnewstudent";
import MyClasses from "./Myclasses";
import AttendenceMark from "./AttendenceMark";
import StaffTimetable from "./StaffTimetable";
import MySubjects from "./MySubjcts";


import Navbar from "../components/Navbar";
import ApplyLeave from "../components/ApplyLeave";
import MyLeaves from "../components/MyLeaves";
import ApproveLeave from "./ApproveLeave";



const StaffDashboard = () => {

  const [activeComponent, setActiveComponent] = useState(null);



  const renderComponent = () => {
    switch (activeComponent) {
      case "profile":
        return <StaffProfile />;
      case "mystudents":
        return <MyStudents />;
      case "addnewstudent":
        return <Addnewstudent />;
      case "myclasses":
        return <MyClasses />;
      case "attendencemark":
        return <AttendenceMark />
      case "stafftimetable":
        return <StaffTimetable />
      case "subjects":
        return <MySubjects />
      case "leave":
        return <ApplyLeave />
      case "myleaves":
        return <MyLeaves />;
      case "approveleave":
        return <ApproveLeave />;
      default:
        return null;
    }
  };


  return (
    <>
      <h1 className="text-center my-4">Staff Dashboard</h1>
      <Navbar />

      <div className="container my-4">

        {/* Cards Section */}
        {!activeComponent && (
          <div className="row g-4">

            <div className="col-md-4">
              <div
                className="card text-center h-100 shadow-sm"
                role="button"
                onClick={() => setActiveComponent("profile")}
              >
                <div className="card-body">
                  <h5 className="card-title">👨‍🏫 My Profile</h5>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div
                className="card text-center h-100 shadow-sm"
                role="button"
                onClick={() => setActiveComponent("myclasses")}
              >
                <div className="card-body">
                  <h5 className="card-title">🏫 My Classes</h5>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div
                className="card text-center h-100 shadow-sm"
                role="button"
                onClick={() => setActiveComponent("subjects")}
              >
                <div className="card-body">
                  <h5 className="card-title">📚 My Subjects</h5>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div
                className="card text-center h-100 shadow-sm"
                role="button"
                onClick={() => setActiveComponent("stafftimetable")}
              >
                <div className="card-body">
                  <h5 className="card-title">🗓️ My Timetable</h5>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div
                className="card text-center h-100 shadow-sm"
                role="button"
                onClick={() => setActiveComponent("attendencemark")}
              >
                <div className="card-body">
                  <h5 className="card-title">📊 Student Attendance</h5>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div
                className="card text-center h-100 shadow-sm"
                role="button"
                onClick={() => setActiveComponent("marks")}
              >
                <div className="card-body">
                  <h5 className="card-title">📝 Upload Marks</h5>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div
                className="card text-center h-100 shadow-sm"
                role="button"
                onClick={() => setActiveComponent("leave")}
              >
                <div className="card-body">
                  <h5 className="card-title">✉️ Apply Leave</h5>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div
                className="card text-center h-100 shadow-sm"
                role="button"
                onClick={() => setActiveComponent("myleaves")}
              >
                <div className="card-body">
                  <h5 className="card-title">📩My Leave </h5>
                </div>
              </div>
            </div>



            <div className="col-md-4">
              <div
                className="card text-center h-100 shadow-sm"
                role="button"
                onClick={() => setActiveComponent("approveleave")}
              >
                <div className="card-body">
                  <h5 className="card-title">Approve Leave </h5>
                </div>
              </div>
            </div>




            <div className="col-md-4">
              <div
                className="card text-center h-100 shadow-sm"
                role="button"
                onClick={() => setActiveComponent("mystudents")}
              >
                <div className="card-body">
                  <h5 className="card-title">🧑‍🎓 My Students</h5>
                </div>
              </div>
            </div>


            <div className="col-md-4">
              <div
                className="card text-center h-100 shadow-sm"
                role="button"
                onClick={() => setActiveComponent("addnewstudent")}
              >
                <div className="card-body">
                  <h5 className="card-title">🧑‍🎓 Add New Student</h5>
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
                className="btn btn-outline-secondary btn-sm"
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
