import { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const CourseManager = () => {
  const [activeTab, setActiveTab] = useState("upload");

  const [courseName, setCourseName] = useState("");
  const [totalSemesters, setTotalSemesters] = useState("");
  const [courses, setCourses] = useState([]);

  // ================= FETCH =================
  const fetchCourses = async () => {
    try {
      const res = await api.get("/course/all");

      // ✅ SORT ASC
      const sorted = [...res.data].sort(
        (a, b) => Number(a.totalSemesters) - Number(b.totalSemesters)
      );

      setCourses(sorted);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchCourses(); // ✅ fetch always (important for validation)
  }, []);

  // ================= ADD COURSE =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!courseName || !totalSemesters) {
      alert("Please fill all fields");
      return;
    }

    // ✅ FRONTEND DUPLICATE CHECK
    const alreadyExists = courses.find(
      (c) =>
        c.courseName.toLowerCase().trim() ===
        courseName.toLowerCase().trim()
    );

    if (alreadyExists) {
      alert("⚠️ Course already exists!");
      return;
    }

    try {
      await api.post("/course/upload", {
        courseName,
        totalSemesters,
      });

      alert("Course added successfully");

      setCourseName("");
      setTotalSemesters("");

      fetchCourses(); // refresh
    } catch (err) {
      alert("Error adding course"+err);
    }
  };

  // ================= DELETE =================
  const deleteCourse = async (id) => {
    if (!window.confirm("Delete this course?")) return;

    await api.delete(`/course/${id}`);
    fetchCourses();
  };

  return (
    <div className="container py-4">

      {/* Header */}
      <div className="text-center mb-4">
        <h2 className="fw-bold">Course Manager</h2>
        <p className="text-muted">Manage courses</p>
      </div>

      {/* Toggle */}
      <div className="d-flex justify-content-center gap-2 mb-4">
        <button
          className={`btn ${
            activeTab === "upload" ? "btn-primary" : "btn-outline-primary"
          }`}
          onClick={() => setActiveTab("upload")}
        >
          Add Course
        </button>

        <button
          className={`btn ${
            activeTab === "view" ? "btn-dark" : "btn-outline-dark"
          }`}
          onClick={() => setActiveTab("view")}
        >
          View Courses
        </button>
      </div>

      {/* FORM */}
      {activeTab === "upload" && (
        <div className="card p-4 shadow mx-auto" style={{ maxWidth: "400px" }}>
          <h5>Add Course</h5>

          <form onSubmit={handleSubmit}>
            <input
              className="form-control mb-3"
              placeholder="Course Name"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
            />

            <input
              type="number"
              className="form-control mb-3"
              placeholder="Total Semesters"
              value={totalSemesters}
              onChange={(e) => setTotalSemesters(e.target.value)}
            />

            <button className="btn btn-success w-100">
              Add Course
            </button>
          </form>
        </div>
      )}

      {/* LIST */}
      {activeTab === "view" && (
        <div>
          <h5>All Courses</h5>

          <div className="row g-3">
            {courses.map((course) => (
              <div key={course._id} className="col-md-3">
                <div className="card p-3 shadow-sm">
                  <h6>{course.courseName}</h6>
                  <span className="badge bg-primary">
                    {course.totalSemesters} Sem
                  </span>

                  <button
                    className="btn btn-sm btn-danger mt-2"
                    onClick={() => deleteCourse(course._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseManager;