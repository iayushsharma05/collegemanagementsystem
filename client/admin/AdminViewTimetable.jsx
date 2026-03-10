import React, { useState, useEffect } from "react";
import axios from "axios";
import API from "../../src/api.js";

const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
];

// Fixed grid time slots
const timeSlots = [
  "08:00 - 09:00",
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "12:00 - 13:00",
  "13:00 - 14:00",
  "14:00 - 15:00",
  "15:00 - 16:00",
  "16:00 - 17:00",
];

const AdminViewTimetable = () => {

  const courseSemesterMap = {
    BA: 6,
    BCA: 6,
    BCOM: 6,
    "B.SC": 6,
    MCA: 4,
    "M.Sc": 4,
    "M.Com": 4,
    "B.voc":6
  };

  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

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
      const res = await axios.get(
        `${API}/admin/get-timetable`,
        {
          params: { course, semester },
          withCredentials: true,
        }
      );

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
    const now =
      currentTime.getHours() * 60 + currentTime.getMinutes();

    return (
      now >= toMinutes(start) &&
      now < toMinutes(end) &&
      day === todayName
    );
  };

  const getPeriod = (day, time) => {
    const dayData = schedule.find((d) => d.day === day);
    return dayData?.periods.find((p) => p.time === time) || null;
  };

  return (
    <div className="container mt-4">

      <h3 className="text-center fw-bold mb-4">
        📅 View Timetable
      </h3>

      {/* Course & Semester */}
      <div className="row mb-4">
        <div className="col-md-5">
          <select
            className="form-select"
            value={course}
            onChange={(e) => {
              setCourse(e.target.value);
              setSemester("");
              setSchedule([]);
            }}
          >
            <option value="">Select Course</option>
            {Object.keys(courseSemesterMap).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="col-md-5">
          <select
            className="form-select"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            disabled={!course}
          >
            <option value="">Select Semester</option>
            {semesterOptions.map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-2">
          <button
            className="btn btn-primary w-100"
            onClick={fetchTimetable}
          >
            View
          </button>
        </div>
      </div>

      {loading && <p className="text-center">Loading...</p>}

      {!loading && schedule.length === 0 && (
        <p className="text-center">
          No timetable found
        </p>
      )}

      {!loading && schedule.length > 0 && (
        <div className="table-responsive">
          <table className="table table-bordered text-center align-middle">
            <thead>
              <tr>
                <th className="table-dark">Time</th>

                {days.map((day) => (
                  <th
                    key={day}
                    className={
                      day === todayName
                        ? "bg-success text-white fw-bold"
                        : "table-primary"
                    }
                  >
                    {day}
                    {day === todayName && (
                      <div className="small">(Today)</div>
                    )}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {timeSlots.map((time) => (
                <tr key={time}>
                  <th className="table-light">{time}</th>

                  {days.map((day) => {
                    const period = getPeriod(day, time);
                    const ongoing =
                      period && isOngoing(period.time, day);

                    return (
                      <td
                        key={day}
                        className={
                          ongoing
                            ? "table-danger fw-bold"
                            : day === todayName
                            ? "table-success"
                            : ""
                        }
                      >
                        {period ? (
                          <>
                            <div className="fw-bold">
                              {period.subject}
                            </div>
                            <div className="small text-danger">
                              {period.faculty}
                            </div>
                            <div className="badge bg-light text-dark mt-1">
                              🏫 {period.roomNo}
                            </div>

                            {ongoing && (
                              <div className="badge bg-success mt-1">
                                🟢 Ongoing
                              </div>
                            )}
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};

export default AdminViewTimetable;