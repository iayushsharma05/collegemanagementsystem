import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";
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
  const [savingAttendance, setSavingAttendance] = useState(false);

  const [attendanceDate, setAttendanceDate] = useState(getLocalDate());

  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchLecturesByDate();
  }, [attendanceDate]);

  const fetchLecturesByDate = async () => {

    try {

      setLoadingLectures(true);

      const res = await api.get(
        "/staff/today-lectures",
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

  const goToYesterday = () => {
    const date = new Date(attendanceDate);
    date.setDate(date.getDate() - 1);
    setAttendanceDate(date.toISOString().split("T")[0]);
  };

  const goToTomorrow = () => {
    const date = new Date(attendanceDate);
    date.setDate(date.getDate() + 1);
    setAttendanceDate(date.toISOString().split("T")[0]);
  };

  const goToToday = () => {
    setAttendanceDate(getLocalDate());
  };

  const loadStudents = async (lecture) => {

    setSelectedLecture(lecture);
    setLoadingStudents(true);

    try {

      const studentsRes = await api.get(
        "/staff/students-for-attendance",
        {
          params: {
            course: lecture.course,
            semester: lecture.semester
          },
          withCredentials: true
        }
      );

      const attendanceRes = await api.get(
        "/staff/get-attendance",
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
      const leaveRes = await api.get(
        "/leave/today",
        {
          params: { date: attendanceDate },
          withCredentials: true
        }
      );
      console.log(leaveRes);

      const leaveIds = leaveRes.data
        .map(l => l.userId?._id?.toString())
        .filter(Boolean);

      const previous = Array.isArray(attendanceRes.data?.students)
        ? attendanceRes.data.students
        : Array.isArray(attendanceRes.data)
          ? attendanceRes.data
          : [];

      const formattedStudents = studentsRes.data.map((s) => {

        const found = previous.find(
          (p) => p.studentId?.toString() === s._id.toString()
        );

        if (leaveIds.includes(s._id.toString())) {


          return {
            studentId: s._id.toString(),
            rollNo: s.rno,
            name: s.uname,
            status: "Leave"
          };

        }

        return {
          studentId: s._id.toString(),
          rollNo: s.rno,
          name: s.uname,
          status: found ? found.status : "NotMarked"
        };

      });

      setStudents(formattedStudents);

    } catch (error) {

      console.log(error);

    } finally {

      setLoadingStudents(false);

    }

  };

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

  const submitAttendance = async () => {

    try {

      setSavingAttendance(true);

      await api.post(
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
      setSearch("");

    } catch (error) {

      toast.error(error.response?.data?.message || "Error saving attendance");

    } finally {

      setSavingAttendance(false);

    }

  };

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNo.toString().includes(search)
  );

  const dayName = new Date(attendanceDate)
    .toLocaleDateString("en-US", { weekday: "long" });

  return (

    <div className="container py-4">

      <ToastContainer position="top-center" />

      {/* HEADER */}

      <div className="p-4 mb-4 text-white rounded-4 shadow"
        style={{ background: "linear-gradient(135deg,#667eea,#764ba2)" }}
      >
        <h3 className="fw-bold">📊 Staff Attendance</h3>
        <small>Mark and manage class attendance easily</small>
      </div>

      {/* DATE NAVIGATION */}

      <div className="d-flex flex-column flex-sm-row gap-2 mb-4">

        <div className="d-flex gap-2">

          <button className="btn btn-light" onClick={goToYesterday}>
            ◀
          </button>

          <button className="btn btn-primary" onClick={goToToday}>
            Today
          </button>

          <button className="btn btn-light" onClick={goToTomorrow}>
            ▶
          </button>

        </div>

        <input
          type="date"
          className="form-control"
          value={attendanceDate}
          onChange={(e) => setAttendanceDate(e.target.value)}
        />

      </div>

      {/* LECTURES */}

      <div className="row g-3">

        <div className="col-12">
          <h5 className="fw-bold">Lectures</h5>
          <span className="badge bg-success">{dayName}</span>
        </div>

        {loadingLectures ? (

          <div className="text-center py-5">
            <div className="spinner-border text-primary"></div>
            <p className="mt-2">Loading Lectures...</p>
          </div>

        ) : (

          lectures.map((lec, i) => (

            <div key={i} className="col-12 col-md-4">

              <div className="p-4 rounded-4 shadow-sm border">

                <h5 className="fw-bold text-primary">{lec.subject}</h5>

                <p className="mb-1">🎓 Semester {lec.semester}</p>
                <p className="mb-1">⏰ {lec.time}</p>
                <p className="mb-3">🏫 Room {lec.roomNo}</p>

                <button
                  className="btn btn-primary w-100"
                  disabled={new Date(attendanceDate) > new Date()}
                  onClick={() => loadStudents(lec)}
                >
                  Mark Attendance
                </button>
              </div>

            </div>

          ))

        )}

      </div>

      {/* STUDENTS */}

      {selectedLecture && (

        <div className="mt-4">

          <div className="card shadow border-0 rounded-4">

            <div className="card-header text-white"
              style={{ background: "linear-gradient(135deg,#667eea,#764ba2)" }}
            >
              {selectedLecture.subject} • {attendanceDate}
            </div>

            <div className="card-body">

              {loadingStudents ? (

                <div className="text-center py-4">
                  <div className="spinner-border text-primary"></div>
                </div>

              ) : (

                <>

                  {/* SEARCH */}

                  <div className="mb-3">

                    <input
                      type="text"
                      className="form-control"
                      placeholder="🔍 Search student by name or roll number"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />

                  </div>

                  <div className="d-flex flex-column flex-sm-row gap-2 mb-3">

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

                    <table className="table">

                      <thead>
                        <tr>
                          <th>Roll</th>
                          <th>Name</th>
                          <th>Attendance</th>
                        </tr>
                      </thead>

                      <tbody>

                        {filteredStudents.length === 0 && (
                          <tr>
                            <td colSpan="3" className="text-center text-muted">
                              No student found
                            </td>
                          </tr>
                        )}

                        {filteredStudents.map((s, i) => (

                          <tr key={i}>

                            <td>{s.rollNo}</td>
                            <td>{s.name}</td>

                            <td>

                              {s.status === "Leave" ? (

                                <span className="badge bg-warning text-dark">
                                  Leave
                                </span>

                              ) : (

                                <div className="btn-group flex-wrap">

                                  <button
                                    className={`btn btn-sm ${s.status === "Present"
                                      ? "btn-success"
                                      : "btn-outline-success"
                                      }`}
                                    onClick={() => toggleAttendance(i, "Present")}
                                  >
                                    Present
                                  </button>

                                  <button
                                    className={`btn btn-sm ${s.status === "Absent"
                                      ? "btn-danger"
                                      : "btn-outline-danger"
                                      }`}
                                    onClick={() => toggleAttendance(i, "Absent")}
                                  >
                                    Absent
                                  </button>

                                  {s.status === "NotMarked" && (
                                    <span className="badge bg-secondary">Not Marked</span>
                                  )}

                                </div>

                              )}

                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  </div>

                  <div className="mt-3">

                    <button
                      className="btn btn-success w-100"
                      onClick={submitAttendance}
                      disabled={savingAttendance}
                    >

                      {savingAttendance ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Saving...
                        </>
                      ) : (
                        "Save Attendance"
                      )}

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
