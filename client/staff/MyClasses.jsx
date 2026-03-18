import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const MyClasses = () => {

  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {

    try {

      setLoading(true);

      const res = await api.get(
        "/staff/my-classes",
        { withCredentials: true }
      );

      // 🔥 GROUP SAME CLASSES
      const grouped = {};

      res.data.forEach((c) => {

        const key = `${c.course}-${c.semester}-${c.subject}`;

        if (!grouped[key]) {

          grouped[key] = {
            course: c.course,
            semester: c.semester,
            subject: c.subject,
            students: c.students,
            schedule: []
          };

        }

        grouped[key].schedule.push({
          day: c.day,
          time: c.time
        });

      });

      setClasses(Object.values(grouped));

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="container mt-3">

      <h4 className="text-center mb-3">
        📚 My Classes
      </h4>

      {/* ================= LOADING ================= */}

      {loading && (

        <div className="text-center mt-5">

          <div className="spinner-border text-primary"></div>

          <p className="mt-2">Loading classes...</p>

        </div>

      )}

      {/* ================= NO CLASSES ================= */}

      {!loading && classes.length === 0 && (

        <div className="text-center mt-5">

          <h5 className="text-muted">
            No Classes Assigned
          </h5>

          <p className="small">
            Your timetable has no classes yet.
          </p>

        </div>

      )}

      {/* ================= CLASSES ================= */}

      {!loading && classes.length > 0 && (

        <div className="row">

          {classes.map((c, index) => (

            <div className="col-md-4 mb-3" key={index}>

              <div className="card shadow-sm">

                <div className="card-body">

                  <h6 className="fw-bold">
                    {c.subject}
                  </h6>

                  <p className="small text-muted">
                    {c.course} • Semester {c.semester}
                  </p>

                  {/* Schedule */}

                  <div className="small mb-2">

                    {c.schedule.map((s, i) => (

                      <div key={i}>
                        {s.day} | {s.time}
                      </div>

                    ))}

                  </div>

                  <button
                    className="btn btn-primary btn-sm w-100"
                    onClick={() => setSelectedClass(c)}
                  >
                    View Students
                  </button>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

      {/* ================= STUDENTS ================= */}

      {selectedClass && (

        <div className="card mt-4 shadow">

          <div className="card-header bg-dark text-white">
            {selectedClass.subject} Students
          </div>

          <div className="card-body">

            <div className="table-responsive">

              <table className="table table-bordered table-hover">

                <thead>

                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Roll No</th>
                    <th>Email</th>
                  </tr>

                </thead>

                <tbody>

                  {selectedClass.students.map((s, i) => (

                    <tr key={i}>

                      <td>{i + 1}</td>
                      <td>{s.uname}</td>
                      <td>{s.rno}</td>
                      <td>{s.email}</td>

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

export default MyClasses;