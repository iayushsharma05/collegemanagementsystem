import React, { useEffect, useState } from "react";
import axios from "axios";
import API from "../../src/api.js";

const MySubjects = () => {

  const [subjects, setSubjects] = useState([]);
  const [course, setCourse] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const res = await axios.get(
        `${API}/staff/my-subjects`,
        { withCredentials: true }
      );

      setSubjects(res.data.subjects || []);
      setCourse(res.data.course || "");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">

      <div className="text-center mb-4">
        <h4 className="fw-bold">📚 My Subjects</h4>
        {course && (
          <p className="badge bg-success">
            Course: {course}
          </p>
        )}
      </div>

      {loading ? (
        <div className="text-center">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : subjects.length === 0 ? (
        <div className="alert alert-warning text-center">
          No subjects assigned
        </div>
      ) : (

        <div className="row">

          {subjects.map((item, index) => (
            <div key={index} className="col-md-4 col-sm-6 mb-4">

              <div className="card shadow-sm h-100 border-0">
                <div className="card-body">

                  <h5 className="fw-bold text-primary">
                    {item.subject}
                  </h5>

                  <div className="mt-2 text-muted">
                    Semester {item.semester}
                  </div>

                  <div className="badge bg-light text-dark mt-3">
                    {course}
                  </div>

                </div>
              </div>

            </div>
          ))}

        </div>

      )}

    </div>
  );
};

export default MySubjects;