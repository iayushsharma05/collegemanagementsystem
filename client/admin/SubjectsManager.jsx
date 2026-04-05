import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const SubjectsManager = () => {
  const [activeTab, setActiveTab] = useState("upload");

  // ================= UPLOAD STATES =================
  const [course, setCourse] = useState("");
  const [courses, setCourses] = useState([]);

  const [semester, setSemester] = useState("");
  const [subjectInput, setSubjectInput] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [type, setType] = useState("success");

  // ================= VIEW STATES =================
  const [groupedData, setGroupedData] = useState({});
  const [viewLoading, setViewLoading] = useState(false);
  const [openSemester, setOpenSemester] = useState(null);

  // ================= FETCH SUBJECTS =================
  const fetchSubjects = async () => {
    try {
      setViewLoading(true);

      const res = await api.get("/subjects/all", {
        withCredentials: true,
      });

      const grouped = {};
      res.data.forEach(({ course, semester, subjects }) => {
        if (!grouped[course]) grouped[course] = {};
        grouped[course][semester] = subjects;
      });

      setGroupedData(grouped);
    } catch (err) {
      console.error(err);
    } finally {
      setViewLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "view") {
      fetchSubjects();
    }
    api.get("/course/all", { withCredentials: true })
      .then(res => {
        setCourses(res.data || []);
      })
      .catch(err => console.log(err));
  }, [activeTab]);

  // ================= ADD SUBJECT =================
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();

      if (!subjectInput.trim()) return;

      if (subjects.includes(subjectInput.trim())) {
        setType("danger");
        setMessage("Subject already added");
        return;
      }

      setSubjects([...subjects, subjectInput.trim()]);
      setSubjectInput("");
      setMessage("");
    }
  };

  const removeSubject = (index) => {
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!course || !semester || subjects.length === 0) {
      setType("danger");
      setMessage("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const res = await api.post(
        "/subjects/upload",
        {
          course,
          semester: Number(semester),
          subjects,
        },
        { withCredentials: true }
      );

      setType("success");
      setMessage(res.data.message);

      setCourse("");
      setSemester("");
      setSubjects([]);
      setSubjectInput("");

    } catch (error) {
      setType("danger");
      setMessage(error.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  // ================= TOGGLE =================
  const toggleSemester = (course, sem) => {
    const key = `${course}-${sem}`;
    setOpenSemester(openSemester === key ? null : key);
  };

  return (
    <div className="container mt-4">

      {/* 🔥 TOGGLE BUTTONS */}
      <div className="d-flex justify-content-center gap-2 mb-4">
        <button
          className={`btn ${activeTab === "upload" ? "btn-success" : "btn-outline-success"
            }`}
          onClick={() => setActiveTab("upload")}
        >
          Upload Subjects
        </button>

        <button
          className={`btn ${activeTab === "view" ? "btn-primary" : "btn-outline-primary"
            }`}
          onClick={() => setActiveTab("view")}
        >
          View Subjects
        </button>
      </div>

      {/* ================= UPLOAD ================= */}
      {activeTab === "upload" && (
        <div className="row justify-content-center">
          <div className="col-md-6">

            <div className="card shadow border-0 rounded-4">
              <div className="card-header btn-success text-white text-center">
                <h4>📚 Upload Subjects</h4>
              </div>

              <div className="card-body">

                {message && (
                  <div className={`alert alert-${type}`}>{message}</div>
                )}

                <form onSubmit={handleSubmit}>

                  <select
                    className="form-select"
                    value={course}
                    onChange={e => {
                      setCourse(e.target.value);
                    }}
                  >
                    <option value="">Select Course</option>

                    {courses.map((c) => (
                      <option key={c._id} value={c.courseName}>
                        {c.courseName}
                      </option>
                    ))}
                  </select>

                  <select
                    className="form-select mb-3"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                  >
                    <option value="">Select Semester</option>
                    {[1, 2, 3, 4, 5, 6].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Add subject and press Enter"
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />

                  {/* SUBJECT TAGS */}
                  <div className="mb-3">
                    {subjects.map((sub, i) => (
                      <span key={i} className="badge bg-secondary me-2">
                        {sub}
                        <button
                          type="button"
                          className="btn-close btn-close-white ms-2"
                          onClick={() => removeSubject(i)}
                        />
                      </span>
                    ))}
                  </div>

                  <button className="btn btn-success w-100">
                    {loading ? "Uploading..." : "Upload"}
                  </button>

                </form>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ================= VIEW ================= */}
      {activeTab === "view" && (
        <div className="card shadow border-0 rounded-4">
          <div className="card-header btn-primary text-white">
            <h5>📚 Subjects</h5>
          </div>

          <div className="card-body">

            {viewLoading ? (
              <div className="text-center">
                <div className="spinner-border text-primary" />
              </div>
            ) : (
              Object.entries(groupedData).map(([course, semesters]) => (
                <div key={course} className="mb-4">

                  <h4 className="text-primary">{course}</h4>

                  {Object.entries(semesters).map(([sem, subjects]) => {
                    const key = `${course}-${sem}`;
                    const isOpen = openSemester === key;

                    return (
                      <div key={sem} className="ms-3 mb-2">

                        <div
                          className="d-flex justify-content-between"
                          style={{ cursor: "pointer" }}
                          onClick={() => toggleSemester(course, sem)}
                        >
                          <span>Semester {sem}</span>
                          <span>{isOpen ? "▲" : "▼"}</span>
                        </div>

                        {isOpen && (
                          <div className="ms-3 mt-2">
                            {subjects.map((s, i) => (
                              <div key={i} className="border p-2 mb-1">
                                {s}
                              </div>
                            ))}
                          </div>
                        )}

                      </div>
                    );
                  })}
                </div>
              ))
            )}

          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectsManager;