import React, { useState, useEffect } from "react";
import api from "../src/api/axiosConfig";

const days = [
  "Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"
];

const timeSlots = [
  "08:00 - 09:00","09:00 - 10:00","10:00 - 11:00",
  "11:00 - 12:00","12:00 - 13:00","13:00 - 14:00",
  "14:00 - 15:00","15:00 - 16:00","16:00 - 17:00",
];

const AdminViewTimetable = () => {

  const courseSemesterMap = {
    BA: 6, BCA: 6, BCOM: 6, "B.SC": 6,
    MCA: 4, "M.Sc": 4, "M.Com": 4, "B.voc": 6
  };

  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [viewMode, setViewMode] = useState("table"); // NEW
  const [search, setSearch] = useState(""); // NEW

  const todayName = new Date().toLocaleDateString("en-US", {
    weekday: "long"
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const semesterOptions = course
    ? Array.from({ length: courseSemesterMap[course] }, (_, i) => i + 1)
    : [];

  const fetchTimetable = async () => {
    if (!course || !semester) {
      alert("Select course and semester");
      return;
    }

    try {
      setLoading(true);
      const res = await api.get("/admin/get-timetable", {
        params: { course, semester },
        withCredentials: true,
      });
      setSchedule(res.data.schedule || []);
    } catch (error) {
      console.error(error);
      alert("Error fetching timetable");
    } finally {
      setLoading(false);
    }
  };

  const toMinutes = (time) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  };

  const isOngoing = (timeRange, day) => {
    const [start, end] = timeRange.split(" - ");
    const now = currentTime.getHours() * 60 + currentTime.getMinutes();
    return now >= toMinutes(start) && now < toMinutes(end) && day === todayName;
  };

  const getPeriod = (day, time) => {
    const dayData = schedule.find((d) => d.day === day);
    const period = dayData?.periods.find((p) => p.time === time);
    
    if (!period) return null;

    // 🔍 SEARCH FILTER
    if (
      search &&
      !period.subject.toLowerCase().includes(search.toLowerCase()) &&
      !period.faculty.toLowerCase().includes(search.toLowerCase())
    ) {
      return null;
    }

    return period;
  };

  return (
    <div className="container mt-4">

      <h3 className="text-center fw-bold mb-2">
        📅 Smart Timetable
      </h3>

      {/* ⏰ LIVE TIME */}
      <p className="text-center text-muted">
        {currentTime.toLocaleTimeString()}
      </p>

      {/* CONTROLS */}
      <div className="row mb-3 g-2">
        <div className="col-md-3">
          <select className="form-select" value={course}
            onChange={(e) => {
              setCourse(e.target.value);
              setSemester("");
              setSchedule([]);
            }}>
            <option value="">Select Course</option>
            {Object.keys(courseSemesterMap).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="col-md-3">
          <select className="form-select"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            disabled={!course}>
            <option value="">Select Semester</option>
            {semesterOptions.map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-2">
          <button className="btn btn-primary w-100" onClick={fetchTimetable}>
            View
          </button>
        </div>

        {/* 🔍 SEARCH */}
        <div className="col-md-2">
          <input
            className="form-control"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* 🔄 VIEW SWITCH */}
        <div className="col-md-2">
          <button
            className="btn btn-dark w-100"
            onClick={() => setViewMode(viewMode === "table" ? "calendar" : "table")}
          >
            {viewMode === "table" ? "📅 Calendar" : "📊 Table"}
          </button>
        </div>
      </div>

      {loading && <p className="text-center">Loading...</p>}

      {/* ================= TABLE VIEW ================= */}
      {!loading && schedule.length > 0 && viewMode === "table" && (
        <div className="table-responsive">
          <table className="table table-bordered text-center align-middle">
            <thead>
              <tr>
                <th className="table-dark">Time</th>
                {days.map((day) => (
                  <th key={day}
                    className={day === todayName ? "bg-success text-white" : "table-primary"}>
                    {day}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {timeSlots.map((time) => (
                <tr key={time}>
                  <th>{time}</th>

                  {days.map((day) => {
                    const period = getPeriod(day, time);
                    const ongoing = period && isOngoing(period.time, day);

                    return (
                      <td key={day}
                        className={ongoing ? "table-danger" : ""}>
                        {period ? (
                          <>
                            <div className="fw-bold">{period.subject}</div>
                            <small>{period.faculty}</small>
                            <div className="badge bg-secondary mt-1">
                              {period.roomNo}
                            </div>
                            {ongoing && (
                              <div className="badge bg-success mt-1">
                                Ongoing
                              </div>
                            )}
                          </>
                        ) : "—"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= CALENDAR VIEW ================= */}
      {!loading && schedule.length > 0 && viewMode === "calendar" && (
        <div className="row">
          {days.map((day) => (
            <div key={day} className="col-md-4 col-sm-6 mb-3">
              <div className={`card shadow-sm ${day === todayName ? "border-success" : ""}`}>
                <div className="card-header text-center fw-bold">
                  {day} {day === todayName && "⭐"}
                </div>

                <div className="card-body">
                  {timeSlots.map((time) => {
                    const period = getPeriod(day, time);
                    const ongoing = period && isOngoing(period.time, day);

                    return (
                      <div key={time}
                        className={`mb-2 p-2 rounded ${ongoing ? "bg-danger text-white" : "bg-light"}`}>
                        <small>{time}</small>

                        {period && (
                          <>
                            <div className="fw-bold">{period.subject}</div>
                            <small>{period.faculty}</small>
                            <div>🏫 {period.roomNo}</div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && schedule.length === 0 && (
        <p className="text-center">No timetable found</p>
      )}

    </div>
  );
};

export default AdminViewTimetable;