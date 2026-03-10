import React, { useState } from "react";
import axios from "axios";
import API from "../../src/api.js";

const UploadSubjects = () => {
  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");
  const [subjectInput, setSubjectInput] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [type, setType] = useState("success");

  // 🔹 Add subject when pressing Enter
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();

      if (!subjectInput.trim()) return;

      // Prevent duplicate subjects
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

  // 🔹 Remove subject
  const removeSubject = (index) => {
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  // 🔹 Submit to backend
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

      const res = await axios.post(
        `${API}/subjects/upload`,
        {
          course,
          semester: Number(semester),
          subjects,
        },
        { withCredentials: true }
      );

      setType("success");
      setMessage(res.data.message);

      // Reset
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

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">

          <div className="card shadow border-0 rounded-4">
            <div className="card-header bg-success text-white text-center">
              <h4 className="mb-0">📚 Upload Subjects</h4>
            </div>

            <div className="card-body">

              {message && (
                <div className={`alert alert-${type}`}>{message}</div>
              )}

              <form onSubmit={handleSubmit}>

                {/* Course */}
                <div className="mb-3">
                  <label className="form-label">Course</label>
                  <select
                    className="form-select"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                  >
                    <option value="">Select Course</option>
                    <option value="BA">BA</option>
                    <option value="BCA">BCA</option>
                    <option value="BCOM">BCOM</option>
                    <option value="B.SC">B.SC</option>
                    <option value="Bioinfo">Bio Info</option>
                    <option value="B.Voc">B.Voc</option>
                    <option value="M.SC">M.SC</option>
                    <option value="MCA">MCA</option>
                    <option value="M.Com">M.Com</option>
                  </select>
                </div>

                {/* Semester */}
                <div className="mb-3">
                  <label className="form-label">Semester</label>
                  <select
                    className="form-select"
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
                </div>

                {/* Add Subject */}
                <div className="mb-3">
                  <label className="form-label">
                    Add Subject (Press Enter)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Type subject and press Enter"
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                </div>

                {/* Preview Subjects */}
                {subjects.length > 0 && (
                  <div className="mb-3">
                    <label className="form-label">Added Subjects</label>
                    <div className="d-flex flex-wrap gap-2">
                      {subjects.map((sub, index) => (
                        <span
                          key={index}
                          className="badge bg-secondary p-2"
                        >
                          {sub}
                          <button
                            type="button"
                            className="btn-close btn-close-white ms-2"
                            onClick={() => removeSubject(index)}
                          ></button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-success w-100"
                  disabled={loading}
                >
                  {loading ? "Uploading..." : "Upload Subjects"}
                </button>

              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default UploadSubjects;