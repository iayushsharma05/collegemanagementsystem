import React, { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";

import api from "../src/api/axiosConfig";


const AdminGenerateAttendanceFine = () => {

  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);

  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");

  const [result, setResult] = useState([]);
  const [fineList, setFineList] = useState([]);

  const [loadingGenerate, setLoadingGenerate] = useState(false);
  const [loadingView, setLoadingView] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingSemesters, setLoadingSemesters] = useState(false);

  // ================= FETCH COURSES =================

  useEffect(() => {

    const fetchCourses = async () => {

      try {

        const res = await api.get(
          "http://localhost:3001/admin/all-courses"
        );

        setCourses(res.data);

      } catch {

        toast.error("Error loading courses");

      }

      setLoadingCourses(false);

    };

    fetchCourses();

  }, []);


  // ================= FETCH SEMESTERS =================

  useEffect(() => {

    if (!course) {
      setSemesters([]);
      return;
    }

    const fetchSemesters = async () => {

      try {

        setLoadingSemesters(true);

        const res = await api.get(
          `http://localhost:3001/admin/semesters-by-course?course=${course}`
        );

        setSemesters(res.data);

      } catch {

        toast.error("Error loading semesters");

      }

      setLoadingSemesters(false);

    };

    fetchSemesters();

  }, [course]);


  // ================= GENERATE FINE =================

  const generateFine = async () => {

    try {

      setLoadingGenerate(true);

      const res = await api.post(
        "http://localhost:3001/admin/generate-attendance-fine",
        { course, semester },
        { withCredentials: true }
      );

      toast.success(res.data.message);

      setResult(res.data.finedStudents);

    } catch {

      toast.error("Error generating fine");

    }

    setLoadingGenerate(false);

  };


  // ================= VIEW FINES =================

  const viewFines = async () => {

    try {

      setLoadingView(true);

      const res = await api.get(
        "http://localhost:3001/admin/generated-attendance-fines",
        {
          params: { course, semester },
          withCredentials: true
        }
      );

      setFineList(res.data);

    } catch {

      toast.error("Error loading fines");

    }

    setLoadingView(false);

  };


  return (

    <div className="container mt-4">

      <ToastContainer />

      <div className="card shadow p-4">

        <h3 className="text-center mb-4">
          Generate Attendance Fine
        </h3>

        <div className="row">

          {/* COURSE SELECT */}

          <div className="col-md-6">

            <label>Course</label>

            {loadingCourses ? (

              <div className="text-center mt-2">
                <div className="spinner-border text-primary"></div>
              </div>

            ) : (

              <select
                className="form-control"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
              >

                <option value="">
                  All Courses
                </option>

                {courses.map((c, i) => (
                  <option key={i} value={c}>
                    {c}
                  </option>
                ))}

              </select>

            )}

          </div>


          {/* SEMESTER SELECT */}

          <div className="col-md-6">

            <label>Semester</label>

            {loadingSemesters ? (

              <div className="text-center mt-2">
                <div className="spinner-border text-warning"></div>
              </div>

            ) : (

              <select
                className="form-control"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              >

                <option value="">
                  All Semesters
                </option>

                {semesters.map((s, i) => (
                  <option key={i} value={s}>
                    Semester {s}
                  </option>
                ))}

              </select>

            )}

          </div>

        </div>


        {/* BUTTONS */}

        <div className="text-center mt-4">

          <button
            className="btn btn-danger me-3"
            onClick={generateFine}
            disabled={loadingGenerate}
          >

            {loadingGenerate ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Generating...
              </>
            ) : (
              "Generate Fine"
            )}

          </button>


          <button
            className="btn btn-primary"
            onClick={viewFines}
            disabled={loadingView}
          >

            {loadingView ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Loading...
              </>
            ) : (
              "View Generated Fines"
            )}

          </button>

        </div>

      </div>


      {/* ================= FINED STUDENTS ================= */}

      {loadingGenerate && (

        <div className="text-center mt-4">
          <div className="spinner-border text-danger"></div>
          <p className="mt-2">Calculating fines...</p>
        </div>

      )}


      {result.length > 0 && (

        <div className="card mt-4 shadow">

          <div className="card-header bg-danger text-white">
            Students Fined
          </div>

          <div className="card-body">

            <table className="table table-bordered">

              <thead>

                <tr>
                  <th>Name</th>
                  <th>Course</th>
                  <th>Semester</th>
                  <th>Attendance %</th>
                  <th>Fine</th>
                </tr>

              </thead>

              <tbody>

                {result.map((s, i) => (

                  <tr key={i}>
                    <td>{s.name}</td>
                    <td>{s.course}</td>
                    <td>{s.semester}</td>
                    <td>{s.attendance}%</td>
                    <td>₹{s.fine}</td>
                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      )}


      {/* ================= VIEW FINES ================= */}

      {loadingView && (

        <div className="text-center mt-4">
          <div className="spinner-border text-dark"></div>
          <p className="mt-2">Fetching generated fines...</p>
        </div>

      )}


      {fineList.length > 0 && (

        <div className="card mt-4 shadow">

          <div className="card-header bg-dark text-white">
            Generated Attendance Fines
          </div>

          <div className="card-body">

            <table className="table table-bordered">

              <thead>

                <tr>
                  <th>Name</th>
                  <th>Roll</th>
                  <th>Email</th>
                  <th>Course</th>
                  <th>Semester</th>
                  <th>Fine</th>
                  <th>Status</th>
                </tr>

              </thead>

              <tbody>

                {fineList.map((f, i) => (

                  <tr key={i}>

                    <td>{f.studentId?.uname}</td>
                    <td>{f.studentId?.rno}</td>
                    <td>{f.studentId?.email}</td>
                    <td>{f.course}</td>
                    <td>{f.semester}</td>
                    <td>₹{f.dueAmount}</td>

                    <td>

                      <span
                        className={
                          f.status === "Paid"
                            ? "badge bg-success"
                            : "badge bg-danger"
                        }
                      >
                        {f.status}
                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      )}

    </div>

  );

};

export default AdminGenerateAttendanceFine;
