import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";

const StaffAttendance = () => {


    const getLocalDate = () => {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

  };


  const [lectures, setLectures] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedLecture, setSelectedLecture] = useState(null);

  const [loadingLectures, setLoadingLectures] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const [attendanceDate, setAttendanceDate] = useState(getLocalDate());

  const [leaveStudents, setLeaveStudents] = useState([]);

  // ================= FETCH LECTURES =================

  useEffect(() => {
    fetchLecturesByDate();
  }, [attendanceDate]);

  const fetchLecturesByDate = async () => {

    try {

      setLoadingLectures(true);

      const res = await axios.get(
        "http://localhost:3001/staff/today-lectures",
        {
          params: { date: attendanceDate },
          withCredentials: true
        }
      );

      setLectures(res.data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoadingLectures(false);

    }

  };

  // ================= DATE NAVIGATION =================

  const goToYesterday = () => {
    const date = new Date(attendanceDate);
    date.setDate(date.getDate() - 1);
    setAttendanceDate(
      date.getFullYear() +
      "-" +
      String(date.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(date.getDate()).padStart(2, "0")
    );
  };

  const goToTomorrow = () => {
    const date = new Date(attendanceDate);
    date.setDate(date.getDate() + 1);
    setAttendanceDate(
      date.getFullYear() +
      "-" +
      String(date.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(date.getDate()).padStart(2, "0")
    );
  };

  const goToToday = () => {
    setAttendanceDate(getLocalDate());
  };

  // ================= LOAD STUDENTS =================

  const loadStudents = async (lecture) => {

    setSelectedLecture(lecture);
    setLoadingStudents(true);

    try {

      const studentsRes = await axios.get(
        "http://localhost:3001/staff/students-for-attendance",
        {
          params: {
            course: lecture.course,
            semester: lecture.semester
          },
          withCredentials: true
        }
      );

      const attendanceRes = await axios.get(
        "http://localhost:3001/staff/get-attendance",
        {
          params: {
            course: lecture.course,
            semester: lecture.semester,
            subject: lecture.subject,
            time: lecture.time,
            date: attendanceDate
          },
          withCredentials: true
        }
      );

      const leaveRes = await axios.get(
        "http://localhost:3001/leave/today",
        { withCredentials: true }
      );

      const leaveIds = leaveRes.data
        .filter(l => l.role === "student")
        .map(l => l.userId._id);

      setLeaveStudents(leaveIds);

      const previous = attendanceRes.data.students || [];

      const formattedStudents = studentsRes.data.map((s) => {

        const found = previous.find(
          (p) => p.studentId === s._id
        );

        if (leaveIds.includes(s._id)) {

          return {
            studentId: s._id,
            rollNo: s.rno,
            name: s.uname,
            status: "Leave"
          };

        }

        return {
          studentId: s._id,
          rollNo: s.rno,
          name: s.uname,
          status: found ? found.status : "Absent"
        };

      });

      setStudents(formattedStudents);

    } catch (error) {

      console.log(error);

    } finally {

      setLoadingStudents(false);

    }

  };

  // ================= TOGGLE =================

  const toggleAttendance = (index, status) => {

    if (students[index].status === "Leave") return;

    const updated = [...students];
    updated[index].status = status;

    setStudents(updated);

  };

  const markAllPresent = () => {

    const updated = students.map(s => {

      if (s.status === "Leave") return s;

      return { ...s, status: "Present" };

    });

    setStudents(updated);

  };

  const markAllAbsent = () => {

    const updated = students.map(s => {

      if (s.status === "Leave") return s;

      return { ...s, status: "Absent" };

    });

    setStudents(updated);

  };

  // ================= SAVE ATTENDANCE =================

  const submitAttendance = async () => {

    try {

      await axios.post(
        "http://localhost:3001/staff/mark-attendance",
        {
          ...selectedLecture,
          date: attendanceDate,
          students
        },
        { withCredentials: true }
      );

      toast.success("Attendance Saved Successfully");

      setStudents([]);
      setSelectedLecture(null);

    } catch (error) {

      toast.error(error.response?.data?.message || "Error saving attendance");

    }

  };

  const dayName = new Date(attendanceDate)
    .toLocaleDateString("en-US", { weekday: "long" });

  return (

    <div className="container py-5">

      <ToastContainer position="top-center" />

      {/* HEADER */}

      <div
        className="p-4 mb-5 text-white rounded-4 shadow-lg"
        style={{
          background: "linear-gradient(135deg,#667eea,#764ba2)"
        }}
      >
        <h2 className="fw-bold mb-1">📊 Staff Attendance</h2>
        <small>Mark and manage class attendance easily</small>
      </div>


      {/* DATE NAVIGATION */}

      <div className="d-flex flex-wrap align-items-center gap-2 mb-4">

        <button className="btn btn-light shadow-sm" onClick={goToYesterday}>
          ◀
        </button>

        <button className="btn btn-primary shadow-sm" onClick={goToToday}>
          Today
        </button>

        <button className="btn btn-light shadow-sm" onClick={goToTomorrow}>
          ▶
        </button>

        <input
          type="date"
          className="form-control w-auto shadow-sm"
          value={attendanceDate}
          onChange={(e) => setAttendanceDate(e.target.value)}
        />

      </div>


      {/* LECTURES */}

      <div className="row g-4">

        <h4 className="fw-bold">
          Lectures
        </h4>

        <span className="text-bold">
          {attendanceDate}
          <br />
          <span className="badge bg-success">
            {dayName}
          </span>
        </span>

        {!loadingLectures && lectures.map((lec, i) => (

          <div key={i} className="col-md-4">

            <div
              className="p-4 rounded-4 shadow-sm h-100"
              style={{
                border: "2px solid #f1f1f1"
              }}
            >

              <h5 className="fw-bold text-primary mb-3">
                {lec.subject}
              </h5>

              <p className="mb-1">
                🎓 Semester {lec.semester}
              </p>

              <p className="mb-1">
                ⏰ {lec.time}
              </p>

              <p className="mb-3">
                🏫 Room {lec.roomNo}
              </p>

              <button
                className="btn btn-primary w-100"
                onClick={() => loadStudents(lec)}
              >
                Mark Attendance
              </button>

            </div>

          </div>

        ))}

      </div>


      {/* STUDENTS TABLE */}

      {selectedLecture && (

        <div className="mt-5">

          <div className="card border-0 shadow-lg rounded-4">

            <div
              className="card-header text-white"
              style={{
                background: "linear-gradient(135deg,#667eea,#764ba2)"
              }}
            >
              <h5 className="mb-0">
                {selectedLecture.subject} • {attendanceDate}
              </h5>
            </div>

            <div className="card-body">

              {loadingStudents ? (

                <p>Loading Students...</p>

              ) : (

                <>

                  <div className="d-flex gap-2 mb-3">

                    <button
                      className="btn btn-success"
                      onClick={markAllPresent}
                    >
                      ✔ Select All
                    </button>

                    <button
                      className="btn btn-danger"
                      onClick={markAllAbsent}
                    >
                      ✖ Deselect All
                    </button>

                  </div>

                  <div className="table-responsive">

                    <table className="table align-middle">

                      <thead className="table-light">

                        <tr>
                          <th>Roll</th>
                          <th>Name</th>
                          <th>Attendance</th>
                        </tr>

                      </thead>

                      <tbody>

                        {students.map((s, i) => (

                          <tr key={i}>

                            <td className="fw-semibold">{s.rollNo}</td>

                            <td>{s.name}</td>

                            <td>

                              {s.status === "Leave" ? (

                                <span className="badge bg-warning text-dark">
                                  On Leave
                                </span>

                              ) : (

                                <div className="btn-group">

                                  <button
                                    className={`btn btn-sm ${s.status === "Present"
                                      ? "btn-success"
                                      : "btn-outline-success"
                                      }`}
                                    onClick={() =>
                                      toggleAttendance(i, "Present")
                                    }
                                  >
                                    Present
                                  </button>

                                  <button
                                    className={`btn btn-sm ${s.status === "Absent"
                                      ? "btn-danger"
                                      : "btn-outline-danger"
                                      }`}
                                    onClick={() =>
                                      toggleAttendance(i, "Absent")
                                    }
                                  >
                                    Absent
                                  </button>

                                </div>

                              )}

                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  </div>

                  <div className="text-end mt-4">

                    <button
                      className="btn btn-sm btn-success px-5 pt-2"
                      onClick={submitAttendance}
                    >
                      Save Attendance
                    </button>

                  </div>

                </>

              )}

            </div>

          </div>

        </div>

      )}

    </div>

  );

};

export default StaffAttendance;