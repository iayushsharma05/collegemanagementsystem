import React, { useEffect, useState } from "react";
import axios from "axios";

const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
];

const StaffTimetable = () => {

  const [timetableData, setTimetableData] = useState([]);
  const [course, setCourse] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [activeDayIndex, setActiveDayIndex] = useState(new Date().getDay());
  const [animateDirection, setAnimateDirection] = useState("");

  const today = new Date();

  // ================= FETCH =================

  useEffect(() => {
    fetchTimetable();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchTimetable = async () => {
    try {
      const res = await axios.get(
        "http://localhost:3001/staff/my-timetable",
        { withCredentials: true }
      );

      setTimetableData(res.data.data || []);
      setCourse(res.data.course || "");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // ================= WEEK LOGIC =================

  const getStartOfWeek = (date) => {
    const newDate = new Date(date);
    const day = newDate.getDay();
    const diff = newDate.getDate() - day;
    return new Date(newDate.setDate(diff));
  };

  const startOfWeek = getStartOfWeek(selectedDate);

  const getWeekDates = () => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      return d;
    });
  };

  const weekDates = getWeekDates();

  // ================= NAVIGATION =================

  const goToPreviousWeek = () => {
    setAnimateDirection("slide-right");
    setTimeout(() => {
      const prev = new Date(selectedDate);
      prev.setDate(prev.getDate() - 7);
      setSelectedDate(prev);
      setAnimateDirection("");
    }, 150);
  };

  const goToNextWeek = () => {
    setAnimateDirection("slide-left");
    setTimeout(() => {
      const next = new Date(selectedDate);
      next.setDate(next.getDate() + 7);
      setSelectedDate(next);
      setAnimateDirection("");
    }, 150);
  };

  const goToToday = () => {
    setAnimateDirection("fade");
    setTimeout(() => {
      setSelectedDate(new Date());
      setActiveDayIndex(new Date().getDay());
      setAnimateDirection("");
    }, 150);
  };

  // ================= TIME HELPERS =================

  const toMinutes = (time) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  };

  const isOngoing = (timeRange, dayName, dateObj) => {

    const isToday =
      dateObj.toDateString() === today.toDateString();

    if (!isToday) return false;

    const [start, end] = timeRange.split(" - ");
    const now =
      currentTime.getHours() * 60 + currentTime.getMinutes();

    return (
      now >= toMinutes(start) &&
      now < toMinutes(end) &&
      dayName === today.toLocaleDateString("en-US", { weekday: "long" })
    );
  };

  const getAllTimeSlots = () => {
    const times = new Set();

    timetableData.forEach(semester =>
      semester.schedule.forEach(day =>
        day.periods.forEach(p => times.add(p.time))
      )
    );

    return Array.from(times).sort((a, b) =>
      toMinutes(a.split(" - ")[0]) - toMinutes(b.split(" - ")[0])
    );
  };

  const getPeriod = (day, time) => {
    for (let sem of timetableData) {
      const dayData = sem.schedule.find(d => d.day === day);
      const period = dayData?.periods.find(p => p.time === time);
      if (period) return { ...period, semester: sem.semester };
    }
    return null;
  };

  const timeSlots = getAllTimeSlots();

  return (
    <div className="container mt-3">
      <div className="card-body">

        {/* HEADER */}
        <div className="text-center mb-4">
          <h4 className="fw-bold">📅 My Teaching Timetable</h4>

          {course && (
            <p className="badge bg-success">
              Course: {course}
            </p>
          )}

          <div className="d-flex justify-content-center gap-2 mt-3 flex-wrap">
            <button className="btn btn-outline-primary btn-sm" onClick={goToPreviousWeek}>◀</button>
            <button className="btn btn-primary btn-sm" onClick={goToToday}>Today</button>
            <button className="btn btn-outline-primary btn-sm" onClick={goToNextWeek}>▶</button>
          </div>

          <div className="mt-2 fw-bold">
            Week of {startOfWeek.toLocaleDateString()}
          </div>
        </div>

        {loading && <p className="text-center">Loading...</p>}

        {!loading && timetableData.length === 0 && (
          <div className="text-center text-muted">
            No lectures assigned
          </div>
        )}

        {!loading && timetableData.length > 0 && (
          <div className={`week-container ${animateDirection}`}>

            {/* ================= MOBILE VIEW ================= */}
            <div className="d-md-none">

              {/* Day Selector */}
              <div className="d-flex overflow-auto mb-3">
                {weekDates.map((dateObj, index) => {
                  const dayName = days[dateObj.getDay()];
                  return (
                    <button
                      key={index}
                      className={`btn btn-sm me-2 ${
                        index === activeDayIndex
                          ? "btn-primary"
                          : "btn-outline-secondary"
                      }`}
                      onClick={() => setActiveDayIndex(index)}
                    >
                      {dayName.slice(0, 3)} <br />
                      {dateObj.getDate()}
                    </button>
                  );
                })}
              </div>

              {/* Cards */}
              {timeSlots.map((time) => {
                const dateObj = weekDates[activeDayIndex];
                const dayName = days[dateObj.getDay()];
                const period = getPeriod(dayName, time);

                if (!period) return null;

                const ongoing = isOngoing(period.time, dayName, dateObj);

                return (
                  <div
                    key={time}
                    className={`card mb-3 shadow-sm ${
                      ongoing ? "border-success border-3" : ""
                    }`}
                  >
                    <div className="card-body">
                      <div className="badge bg-primary">
                        ⏰ {period.time}
                      </div>

                      <h6 className="fw-bold mt-2">
                        {period.subject}
                      </h6>

                      <div className="small">
                        Semester {period.semester}
                      </div>

                      <div className="badge bg-light text-dark mt-2">
                        🏫 {period.roomNo}
                      </div>

                      {ongoing && (
                        <div className="badge bg-success mt-2">
                          🟢 Ongoing
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ================= DESKTOP VIEW ================= */}
            <div className="table-responsive d-none d-md-block">
              <table className="table table-bordered text-center align-middle">
                <thead>
                  <tr>
                    <th className="table-dark">Time</th>
                    {weekDates.map((dateObj, index) => {
                      const dayName = days[dateObj.getDay()];
                      const isToday =
                        dateObj.toDateString() === today.toDateString();

                      return (
                        <th
                          key={index}
                          className={
                            isToday
                              ? "bg-success text-white fw-bold"
                              : "table-primary"
                          }
                        >
                          {dayName}
                          <div className="small">
                            {dateObj.getDate()}/
                            {dateObj.getMonth() + 1}
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>

                <tbody>
                  {timeSlots.map((time) => (
                    <tr key={time}>
                      <th>{time}</th>
                      {weekDates.map((dateObj, index) => {
                        const dayName = days[dateObj.getDay()];
                        const period = getPeriod(dayName, time);
                        const ongoing =
                          period &&
                          isOngoing(period.time, dayName, dateObj);

                        return (
                          <td key={index} className={ongoing ? "table-danger fw-bold" : ""}>
                            {period ? (
                              <>
                                <div>{period.subject}</div>
                                <div className="small">Semester {period.semester}</div>
                                <div className="badge bg-light text-dark mt-1">
                                  🏫 {period.roomNo}
                                </div>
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

          </div>
        )}

      </div>
    </div>
  );
};

export default StaffTimetable;