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

  // ✅ SUMMARY STATES
  const [totalFine, setTotalFine] = useState(0);
  const [paidFine, setPaidFine] = useState(0);
  const [pendingFine, setPendingFine] = useState(0);

  // ✅ EXTRA DETAILS
  const [search, setSearch] = useState("");
  const [paidCount, setPaidCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [avgFine, setAvgFine] = useState(0);

  // ================= FETCH COURSES =================
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get("/admin/all-courses");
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
        const res = await api.get(`/admin/semesters-by-course?course=${course}`);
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
        "/admin/generate-attendance-fine",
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
        "/admin/generated-attendance-fines",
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

  // ================= SUMMARY CALCULATION =================
  useEffect(() => {

    let total = 0;
    let paid = 0;
    let pending = 0;
    let paidC = 0;
    let pendingC = 0;

    fineList.forEach(f => {
      const amt = f.dueAmount || 0;

      total += amt;

      if (f.status === "Paid") {
        paid += amt;
        paidC++;
      } else {
        pending += amt;
        pendingC++;
      }
    });

    setTotalFine(total);
    setPaidFine(paid);
    setPendingFine(pending);

    setPaidCount(paidC);
    setPendingCount(pendingC);

    setAvgFine(fineList.length ? (total / fineList.length).toFixed(2) : 0);

  }, [fineList]);

  // ================= SEARCH FILTER =================
  const filteredFines = fineList.filter(f =>
    f.studentId?.uname?.toLowerCase().includes(search.toLowerCase()) ||
    f.studentId?.rno?.toLowerCase().includes(search.toLowerCase()) ||
    f.studentId?.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mt-4">

      <ToastContainer />

      <div className="card shadow p-4">

        <h3 className="text-center mb-4">
          Generate Attendance Fine
        </h3>

        <div className="row">

          {/* COURSE */}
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
                <option value="">All Courses</option>
                {courses.map((c, i) => (
                  <option key={i} value={c}>{c}</option>
                ))}
              </select>
            )}
          </div>

          {/* SEMESTER */}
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
                <option value="">All Semesters</option>
                {semesters.map((s, i) => (
                  <option key={i} value={s}>Semester {s}</option>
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
            {loadingGenerate ? "Generating..." : "Generate Fine"}
          </button>

          <button
            className="btn btn-primary"
            onClick={viewFines}
            disabled={loadingView}
          >
            {loadingView ? "Loading..." : "View Generated Fines"}
          </button>

        </div>
      </div>

      {/* SUMMARY */}
      {fineList.length > 0 && (
        <div className="row mt-4 text-center">

          <div className="col-md-4">
            <div className="card shadow"><div className="card-body">
              <h6>Total Fine</h6>
              <h4 className="text-primary">₹{totalFine}</h4>
            </div></div>
          </div>

          <div className="col-md-4">
            <div className="card shadow"><div className="card-body">
              <h6>Paid Fine</h6>
              <h4 className="text-success">₹{paidFine}</h4>
            </div></div>
          </div>

          <div className="col-md-4">
            <div className="card shadow"><div className="card-body">
              <h6>Pending Fine</h6>
              <h4 className="text-danger">₹{pendingFine}</h4>
            </div></div>
          </div>

        </div>
      )}

      {/* DETAILS + SEARCH */}
      {fineList.length > 0 && (
        <div className="card mt-4 shadow">

          <div className="card-header bg-dark text-white d-flex justify-content-between">
            <span>Generated Attendance Fines</span>
            <span>Total Students: {fineList.length}</span>
          </div>

          <div className="card-body">

            <input
              type="text"
              className="form-control mb-3"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {/* EXTRA STATS */}
            <div className="row text-center mb-3">
              <div className="col-md-3">
                <h6>Paid</h6>
                <h5 className="text-success">{paidCount}</h5>
              </div>
              <div className="col-md-3">
                <h6>Pending</h6>
                <h5 className="text-danger">{pendingCount}</h5>
              </div>
              <div className="col-md-3">
                <h6>Average Fine</h6>
                <h5>₹{avgFine}</h5>
              </div>
              <div className="col-md-3">
                <h6>Records</h6>
                <h5>{fineList.length}</h5>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-bordered table-hover">

                <thead className="table-dark">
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
                  {filteredFines.map((f, i) => (
                    <tr key={i}>
                      <td>{f.studentId?.uname}</td>
                      <td>{f.studentId?.rno}</td>
                      <td>{f.studentId?.email}</td>
                      <td>{f.course}</td>
                      <td>{f.semester}</td>
                      <td>₹{f.dueAmount}</td>
                      <td>
                        <span className={f.status === "Paid" ? "badge bg-success" : "badge bg-danger"}>
                          {f.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminGenerateAttendanceFine;