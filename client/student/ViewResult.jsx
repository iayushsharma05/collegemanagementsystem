import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const ViewResult = () => {

  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);
  const [openSemester, setOpenSemester] = useState(null);

  useEffect(() => {
    fetchMarks();
  }, []);

  const fetchMarks = async () => {

    try {

      const res = await api.get("/student/my-marks");

      const grouped = {};

      res.data.forEach((m) => {

        if (!grouped[m.semester]) {
          grouped[m.semester] = {};
        }

        if (!grouped[m.semester][m.examType]) {
          grouped[m.semester][m.examType] = [];
        }

        grouped[m.semester][m.examType].push({
          subject: m.subject,
          marks: m.marks,
          maxMarks: m.maxMarks
        });

      });

      setResults(grouped);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="container mt-5">

      <h3 className="text-center mb-4">
        My Result
      </h3>

      {/* Loading */}

      {loading && (

        <div className="text-center">

          <div className="spinner-border text-primary"></div>
          <p>Loading Result...</p>

        </div>

      )}

      {/* No Results */}

      {!loading && Object.keys(results).length === 0 && (

        <div className="text-center">

          <h5>No Result Available</h5>
          <p>Your marks have not been uploaded yet.</p>

        </div>

      )}

      {/* Semester Toggle */}

      {!loading && Object.keys(results).map((semester) => (

        <div key={semester} className="card shadow mb-3">

          <div
            className="card-header bg-dark text-white d-flex justify-content-between"
            style={{ cursor: "pointer" }}
            onClick={() =>
              setOpenSemester(openSemester === semester ? null : semester)
            }
          >

            <span>Semester {semester}</span>

            <span>
              {openSemester === semester ? "▲" : "▼"}
            </span>

          </div>

          {openSemester === semester && (

            <div className="card-body">

              {Object.keys(results[semester]).map((exam) => {

                let totalMarks = 0;
                let totalMax = 0;

                results[semester][exam].forEach((s) => {
                  totalMarks += s.marks;
                  totalMax += s.maxMarks;
                });

                return (

                  <div key={exam} className="mb-4">

                    <h5 className="text-primary mb-3">
                      {exam}
                    </h5>

                    <table className="table table-bordered">

                      <thead className="table-light">

                        <tr>
                          <th>Subject</th>
                          <th>Marks</th>
                          <th>Maximum</th>
                        </tr>

                      </thead>

                      <tbody>

                        {results[semester][exam].map((s, i) => (

                          <tr key={i}>

                            <td>{s.subject}</td>
                            <td>{s.marks}</td>
                            <td>{s.maxMarks}</td>

                          </tr>

                        ))}

                        {/* Total Row */}

                        <tr className="table-success fw-bold">

                          <td>Total</td>
                          <td>{totalMarks}</td>
                          <td>{totalMax}</td>

                        </tr>

                      </tbody>

                    </table>

                  </div>

                );

              })}

            </div>

          )}

        </div>

      ))}

    </div>

  );

};

export default ViewResult;