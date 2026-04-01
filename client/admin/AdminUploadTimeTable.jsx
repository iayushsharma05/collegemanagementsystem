import React, { useState, useEffect } from "react";
import api from "../src/api/axiosConfig";
import { toast, ToastContainer } from "react-toastify";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const AdminUploadTimetable = () => {

  const courseSemesterMap = {
    BA: 6,
    BCA: 6,
    BCOM: 6,
    "B.SC": 6,
    MCA: 4,
    "M.Sc": 4,
    "M.Com": 4,
    "B.voc": 6
  };

  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");
  const [selectedDays, setSelectedDays] = useState([]);
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState(1);
  const [subject, setSubject] = useState("");
  const [faculty, setFaculty] = useState("");
  const [roomNo, setRoomNo] = useState("");
  const [schedule, setSchedule] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [teacherSearch, setTeacherSearch] = useState("");
  const [subjectsList, setSubjectsList] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // ================= TIME HELPERS =================

  const toMinutes = (time) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  };

  const filteredStaff = staffList.filter((staff) =>
    staff.uname.toLowerCase().includes(teacherSearch.toLowerCase())
  );

  const calculateEndTime = (start, durationHours) => {

    if (!start) return "";

    const [h, m] = start.split(":").map(Number);
    const totalMinutes = h * 60 + m + durationHours * 60;

    const newH = Math.floor(totalMinutes / 60) % 24;
    const newM = totalMinutes % 60;

    return `${String(newH).padStart(2, "0")}:${String(newM).padStart(2, "0")}`;

  };

  const isTimeOverlapping = (start1, end1, start2, end2) => {

    return toMinutes(start1) < toMinutes(end2) &&
      toMinutes(start2) < toMinutes(end1);

  };

  // ================= DELETE PERIOD =================

  const deletePeriod = (day, time) => {

    const updatedSchedule = schedule.map((d) => {

      if (d.day !== day) return d;

      return {
        ...d,
        periods: d.periods.filter((p) => p.time !== time)
      };

    });

    const cleaned = updatedSchedule.filter(
      (d) => d.periods.length > 0
    );

    setSchedule(cleaned);

    toast.info("Lecture removed");

  };

  // ================= FETCH STAFF =================
  useEffect(() => {
    api.get("/allstafflist", { withCredentials: true })
      .then(res => setStaffList(res.data))
      .catch(err => console.log(err));
  }, []);


  // ================= FETCH SUBJECTS =================

  useEffect(() => {

    if (!course || !semester) {
      setSubjectsList([]);
      return;
    }

    api.get("/subjects/by-course-semester", {
      params: { course, semester },
      withCredentials: true
    })
      .then(res => setSubjectsList(res.data.subjects || []))
      .catch(err => console.log(err));

  }, [course, semester]);


  const semesterOptions = course
    ? Array.from({ length: courseSemesterMap[course] }, (_, i) => i + 1)
    : [];

  const handleDayChange = (day) => {

    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }

  };

  // ================= ADD LECTURE =================

  const addPeriod = () => {

    const endTime = calculateEndTime(startTime, duration);

    if (!course || !semester || selectedDays.length === 0 || !startTime || !subject || !faculty || !roomNo) {
      alert("Fill all fields and select at least one day");
      return;
    }

    const formattedTime = `${startTime} - ${endTime}`;
    let updatedSchedule = [...schedule];

    selectedDays.forEach((day) => {

      let existingDay = updatedSchedule.find(d => d.day === day);

      if (!existingDay) {
        existingDay = { day, periods: [] };
        updatedSchedule.push(existingDay);
      }

      for (let period of existingDay.periods) {

        const [existingStart, existingEnd] = period.time.split(" - ");

        if (isTimeOverlapping(startTime, endTime, existingStart, existingEnd)) {

          toast.error(`Time conflict on ${day}`);
          return;

        }

      }

      existingDay.periods.push({
        time: formattedTime,
        subject,
        faculty,
        roomNo
      });

    });

    setSchedule(updatedSchedule);

    toast.success("Lecture Added!");

    setStartTime("");
    setSubject("");
    setFaculty("");
    setRoomNo("");

  };

  // ================= PREVIEW HELPERS =================

  const getAllTimeSlots = () => {

    const times = new Set();

    schedule.forEach(day =>
      day.periods.forEach(p => times.add(p.time))
    );

    return Array.from(times).sort((a, b) => {

      const getStart = (t) => toMinutes(t.split(" - ")[0]);
      return getStart(a) - getStart(b);

    });

  };

  const getPeriod = (day, time) => {

    const dayData = schedule.find(d => d.day === day);
    return dayData?.periods.find(p => p.time === time) || null;

  };

  const timeSlots = getAllTimeSlots();

  // ================= SAVE TIMETABLE =================

  const uploadTimetable = async () => {

    try {

      await api.post(
        "/admin/upload-timetable",
        { course, semester, schedule },
        { withCredentials: true }
      );

      toast.success("Timetable Saved Successfully!");

      setSchedule([]);
      setStartTime("");
      setSubject("");
      setFaculty("");
      setRoomNo("");
      setSelectedDays([]);

    } catch (error) {

      console.log(error);
      { console.log({ showDropdown }) }


    }

  };

  return (

    <div className="container mt-5">

      <ToastContainer position="top-center" />

      <h3 className="text-center fw-bold mb-4">
        📅 Weekly Timetable Builder
      </h3>

      {/* COURSE + SEMESTER */}

      <div className="row mb-4">

        <div className="col-md-6">

          <select
            className="form-select"
            value={course}
            onChange={e => {
              setCourse(e.target.value);
              setSemester("");
              setSchedule([]);
            }}
          >
            <option value="">Select Course</option>
            {Object.keys(courseSemesterMap).map(c => (
              <option key={c}>{c}</option>
            ))}
          </select>

        </div>

        <div className="col-md-6">

          <select
            className="form-select"
            value={semester}
            onChange={e => setSemester(e.target.value)}
            disabled={!course}
          >
            <option value="">Select Semester</option>
            {semesterOptions.map(sem => (
              <option key={sem}>{sem}</option>
            ))}
          </select>

        </div>

      </div>

      {/* SELECT DAYS */}

      <div className="mb-3">

        <small className="fw-bold">Select Days</small>

        <div className="d-flex flex-wrap gap-3">

          {days.map(d => (

            <div key={d} className="form-check">

              <input
                type="checkbox"
                className="form-check-input"
                checked={selectedDays.includes(d)}
                onChange={() => handleDayChange(d)}
              />

              <small>{d}</small>

            </div>

          ))}

        </div>

      </div>

      <div className="row g-3">

        <div className="col-md-2">
          <input
            type="time"
            className="form-control"
            value={startTime}
            onChange={e => setStartTime(e.target.value)}
          />
        </div>

        <div className="col-md-2">

          <select
            className="form-select"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
          >
            <option value={1}>1 Hour</option>
            <option value={2}>2 Hours</option>
            <option value={3}>3 Hours</option>
          </select>

        </div>

        <div className="col-md-2">

          <input
            className="form-control"
            readOnly
            value={calculateEndTime(startTime, duration)}
          />

        </div>

        <div className="col-md-2">

          <select
            className="form-select"
            value={subject}
            onChange={e => setSubject(e.target.value)}
          >
            <option value="">Subject</option>
            {subjectsList.map((s, i) => (
              <option key={i}>{s}</option>
            ))}
          </select>

        </div>


    <div className="col-md-3 position-relative">

  {/* Selected Value Box */}
  <div
    className="form-control d-flex justify-content-between align-items-center"
    style={{ cursor: "pointer" }}
    onClick={() => setShowDropdown(!showDropdown)}
  >
    <span>
      {faculty || "Select Teacher"}
    </span>
    <span>▼</span>
  </div>

  {/* Dropdown */}
  {showDropdown && (
    <div
      className="position-absolute w-100 bg-white border rounded shadow mt-1"
      style={{
        maxHeight: "250px",
        overflowY: "auto",
        zIndex: 1000
      }}
    >

      {/* 🔍 Search Input inside dropdown */}
      <div className="p-2">
        <input
          type="text"
          className="form-control"
          placeholder="Search Teacher..."
          value={teacherSearch}
          onChange={(e) => setTeacherSearch(e.target.value)}
        />
      </div>

      {/* 👇 List */}
      {filteredStaff.length > 0 ? (
        filteredStaff.map((s) => (
          <div
            key={s._id}
            className="dropdown-item"
            style={{ cursor: "pointer" }}
            onClick={() => {
              setFaculty(s.uname);
              setTeacherSearch("");
              setShowDropdown(false);
            }}
          >
            {s.uname}{" "}
            <small className="text-muted">({s.course})</small>
          </div>
        ))
      ) : (
        <div className="p-2 text-muted">No teacher found</div>
      )}

    </div>
  )}

</div>



        <div className="col-md-2">

          <input
            type="text"
            className="form-control"
            placeholder="Room"
            value={roomNo}
            onChange={e => setRoomNo(e.target.value)}
          />

        </div>

        <div className="col-12">

          <button
            className="btn btn-primary w-100"
            onClick={addPeriod}
          >
            Add Lecture
          </button>

        </div>

      </div>

      {/* PREVIEW TABLE */}

      {schedule.length > 0 && (

        <div className="table-responsive mt-4">

          <h5 className="mb-3">📋 Weekly Preview</h5>

          <table className="table table-bordered text-center align-middle">

            <thead className="table-primary">
              <tr>
                <th>Time</th>
                {days.map(d => <th key={d}>{d}</th>)}
              </tr>
            </thead>

            <tbody>

              {timeSlots.map(time => (

                <tr key={time}>

                  <th>{time}</th>

                  {days.map(d => {

                    const period = getPeriod(d, time);

                    return (

                      <td key={d}>

                        {period ? (

                          <div>

                            <strong>{period.subject}</strong><br />

                            <small className="text-danger">
                              {period.faculty}
                            </small><br />

                            <span className="badge bg-light text-dark">
                              Room {period.roomNo}
                            </span>

                            <div className="mt-2">

                              <button
                                className="btn btn-sm btn-danger"
                                onClick={() => deletePeriod(d, time)}
                              >
                                Delete
                              </button>

                            </div>

                          </div>

                        ) : "-"}

                      </td>

                    );

                  })}

                </tr>

              ))}

            </tbody>

          </table>

          <button
            className="btn btn-success mt-3"
            onClick={uploadTimetable}
          >
            Save Timetable
          </button>

        </div>

      )}

    </div>

  );

};

export default AdminUploadTimetable;
