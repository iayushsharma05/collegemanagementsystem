import { useState } from "react";
import "../src/assets/index.css"


import MyProfile from "./MyProfile";
import MySection from "./MySection";
import MySubject from "./MySubject";
import MyTimetable from "./MyTimetable";
import MyAttendance from "./MyAttendance";
import Fees from "./Fees";
import ApplyLeave from "../components/ApplyLeave";
import MyLeaves from "../components/MyLeaves";
import ViewMarks from "./ViewResult";

import Navbar from "../components/Navbar";


const Dashboard = () => {
  const [activeComponent, setActiveComponent] = useState(() =>
    new URLSearchParams(window.location.search).has("order_id") ? "fees" : null
  );

  const renderComponent = () => {
    switch (activeComponent) {
      case "profile":
        return <MyProfile />;
      case "section":
        return <MySection />;
      case "subject":
        return <MySubject />;
      case "timetable":
        return <MyTimetable />;
      case "attendance":
        return <MyAttendance />;
      case "fees":
        return <Fees />;
      case "leave":
        return <ApplyLeave />;
      case "myleaves":
        return <MyLeaves/>;
      case "viewresult":
        return <ViewMarks/>;
      default:
        return null;
    }
  };

  

  return (
    <>
      <h1 className="text-center my-3">Student Dashboard </h1>
      <Navbar />
        <div className="dashboard">
      {/* Cards Section */}
      {!activeComponent && (
        <div className="card-grid">
          <div className="dashboard-card" onClick={() => setActiveComponent("profile")}>
            👤 My Profile
          </div>

          <div className="dashboard-card" onClick={() => setActiveComponent("section")}>
            🏫 My Class
          </div>

          <div className="dashboard-card" onClick={() => setActiveComponent("subject")}>
            📚 My Subject
          </div>

          <div className="dashboard-card" onClick={() => setActiveComponent("timetable")}>
            🗓️ My Timetable
          </div>

          <div className="dashboard-card" onClick={() => setActiveComponent("attendance")}>
            📊 My Attendance
          </div>

          <div className="dashboard-card" onClick={() => setActiveComponent("fees")}>
            💰 Fees
          </div>

          <div className="dashboard-card" onClick={() => setActiveComponent("leave")}>
            📝 Apply Leave
          </div>
          <div className="dashboard-card" onClick={() => setActiveComponent("myleaves")}>
            📝 My Leaves
          </div>
          <div className="dashboard-card" onClick={() => setActiveComponent("viewresult")}>
            📝 View Result
          </div>
        </div>
      )}

      {/* Component View */}
      {activeComponent && (
        <div className="content-box">
          <button className="btn btn-success" onClick={() => setActiveComponent(null)}>
            ← Back to Dashboard
          </button>
          {renderComponent()}
        </div>
      )}
    </div>
    </>
  );
};

export default Dashboard;
