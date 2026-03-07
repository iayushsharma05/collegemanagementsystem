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

const MyTimetable = () => {

  const [schedule, setSchedule] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [leaves, setLeaves] = useState([]);

  const today = new Date();

  // ================= FETCH =================

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {

    try {

      setLoading(true);

      const timetableRes = await axios.get(
        "http://localhost:3001/student/my-timetable",
        { withCredentials: true }
      );

      const attendanceRes = await axios.get(
        "http://localhost:3001/student/my-attendance",
        { withCredentials: true }
      );

      setSchedule(timetableRes.data.schedule || []);
      setLeaves(timetableRes.data.leaves);
      setCourse(timetableRes.data.course);
      setSemester(timetableRes.data.semester);
      setAttendance(attendanceRes.data || []);

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);

    }

  };

  const facultyOnLeave = (faculty, dateObj) => {

  return leaves.some(l => {

    if (l.userId.uname !== faculty) return false;

    const from = new Date(l.fromDate);
    const to = new Date(l.toDate);

    from.setHours(0,0,0,0);
    to.setHours(23,59,59,999);

    return dateObj >= from && dateObj <= to;

  });

};


  const studentOnLeave = (dateObj) => {

    return leaves.some(l => {

      if (l.role !== "student") return false;

      const from = new Date(l.fromDate);
      const to = new Date(l.toDate);

      from.setHours(0, 0, 0, 0);
      to.setHours(23, 59, 59, 999);

      return dateObj >= from && dateObj <= to;

    });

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

  const goToPreviousWeek = () => {

    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 7);

    setSelectedDate(prev);

  };

  const goToNextWeek = () => {

    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 7);

    setSelectedDate(next);

  };

  const goToToday = () => {

    setSelectedDate(new Date());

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
      currentTime.getHours() * 60 +
      currentTime.getMinutes();

    return (
      now >= toMinutes(start) &&
      now < toMinutes(end) &&
      dayName ===
      today.toLocaleDateString("en-US", {
        weekday: "long"
      })
    );

  };

  // ================= ATTENDANCE MATCH =================

  const getAttendanceStatus = (subject, time, dateObj) => {

    const record = attendance.find((a) => {

      const attendanceDate = new Date(a.date);

      return (
        a.subject === subject &&
        a.time === time &&
        attendanceDate.toDateString() ===
        dateObj.toDateString()
      );

    });

    if (!record) return null;

    return record.status;

  };

  // ================= SLOTS =================

  const getAllTimeSlots = () => {

    const times = new Set();

    schedule.forEach((d) => {
      d.periods.forEach((p) => times.add(p.time));
    });

    return Array.from(times);

  };

  const getPeriod = (day, time) => {

    const dayData = schedule.find((d) => d.day === day);

    return dayData?.periods.find(
      (p) => p.time === time
    ) || null;

  };

  const timeSlots = getAllTimeSlots();

  return (

    <div className="container mt-3">

      <div className="card-body">

        {/* HEADER */}

        <div className="text-center mb-4">

          <h4 className="fw-bold">
            📅 My Timetable
          </h4>

          <p className="badge bg-success">
            {course} • Semester {semester}
          </p>

          <div className="d-flex justify-content-center gap-2 mt-3">

            <button
              className="btn btn-outline-primary btn-sm"
              onClick={goToPreviousWeek}
            >
              ◀
            </button>

            <button
              className="btn btn-primary btn-sm"
              onClick={goToToday}
            >
              Today
            </button>

            <button
              className="btn btn-outline-primary btn-sm"
              onClick={goToNextWeek}
            >
              ▶
            </button>

          </div>

          <div className="mt-2 fw-bold">
            Week of {startOfWeek.toLocaleDateString()}
          </div>

        </div>

        {loading && (
          <p className="text-center">
            Loading...
          </p>
        )}

        {!loading && schedule.length === 0 && (
          <div className="alert alert-danger text-center">
            No timetable uploaded yet
          </div>
        )}

        {!loading && schedule.length > 0 && (

          <div className="table-responsive">

            <table className="table table-bordered text-center align-middle">

              <thead>

                <tr>

                  <th className="table-dark">
                    Time
                  </th>

                  {weekDates.map((dateObj, index) => {

                    const dayName =
                      days[dateObj.getDay()];

                    const isToday =
                      dateObj.toDateString() ===
                      today.toDateString();

                    return (

                      <th
                        key={index}
                        className={
                          isToday
                            ? "bg-success text-white"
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

                      const dayName =
                        days[dateObj.getDay()];

                      const period =
                        getPeriod(dayName, time);

                      const ongoing =
                        period &&
                        isOngoing(
                          period.time,
                          dayName,
                          dateObj
                        );

                      const status =
                        period &&
                        getAttendanceStatus(
                          period.subject,
                          period.time,
                          dateObj
                        );

                      return (

                        <td
                          key={index}
                          className={
                            ongoing
                              ? "table-danger fw-bold"
                              : ""
                          }
                        >

                          {period ? (

                            studentOnLeave(dateObj) ? (

                             <span class="badge bg-danger">On Leave</span>

                            ) :facultyOnLeave(period.faculty, dateObj) ? (

                              <span class="badge bg-danger">No class</span>

                            ) : (

                              <>
                                <div>{period.subject}</div>

                                <div className="small text-danger">
                                  {period.faculty}
                                </div>

                                <div>{period.roomNo}</div>

                                {status ? (
                                  <div className={`badge ${status === "Present"
                                      ? "bg-success"
                                      : "bg-danger"
                                    }`}>
                                    {status === "Present" ? "P" : "A"}
                                  </div>
                                ) : (
                                  <div className="small">
                                    Not Marked
                                  </div>
                                )}
                              </>

                            )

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

      </div>

    </div>

  );

};

export default MyTimetable;