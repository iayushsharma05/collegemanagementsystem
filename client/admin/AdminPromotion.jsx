import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import api from "../src/api/axiosConfig";


const AdminPromotion = () => {

  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);

  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");

  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);

  // ================= FETCH COURSES & SEMESTERS =================
  useEffect(() => {
    fetchCourseSemester();
  }, []);

  const fetchCourseSemester = async () => {
    try {
      const res = await api.get(
        "http://localhost:3001/admin/course-semesters",
        { withCredentials: true }
      );

      setCourses(res.data.courses);
      setSemesters(res.data.semesters);

    } catch (error) {
      toast.error("Failed to load courses");
      console.log(error);
    }
  };

  // ================= PROMOTION =================
  const handlePromotion = async () => {
    if (!window.confirm("Are you sure you want to promote selected students?")) {
      return;
    }

    try {
      setLoading(true);

      const res = await api.post(
        "http://localhost:3001/admin/promote-students",
        {
          course: course || undefined,
          semester: semester || undefined
        },
        { withCredentials: true }
      );

      toast.success(res.data.message);

      setReport({
        promoted: res.data.promoted,
        graduated: res.data.graduated
      });

    } catch (error) {
      toast.error("Promotion Failed");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <ToastContainer position="top-center" />

      <div className="card shadow-lg border-0 p-4 rounded-4">

        <h3 className="text-center mb-4">
          🎓 Student Promotion System
        </h3>

        {/* FILTERS */}
        <div className="row mb-4">

          <div className="col-md-6">
            <label className="form-label">Course (Optional)</label>
            <select
              className="form-select"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
            >
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label">Semester (Optional)</label>
            <select
              className="form-select"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            >
              <option value="">All Semesters</option>
              {semesters.map((s) => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </div>

        </div>

        {/* BUTTON */}
        <div className="text-center">
          <button
            className="btn btn-success btn-lg px-5"
            onClick={handlePromotion}
            disabled={loading}
          >
            {loading ? (
              <span className="spinner-border spinner-border-sm"></span>
            ) : (
              "Promote Students"
            )}
          </button>
        </div>

        {/* REPORT */}
        {report && (
          <div className="mt-4">
            <div className="alert alert-info">
              ✅ Promoted Students: {report.promoted}
            </div>
            <div className="alert alert-warning">
              🎓 Graduated Students: {report.graduated}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminPromotion;
