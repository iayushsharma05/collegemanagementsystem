import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";
import API from "../src/api";


const MyLeaves = () => {

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {

    try {

      setLoading(true);

      const res = await api.get(`${API}/leave/my-leaves`);

      setLeaves(res.data);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }

  };

  // ================= DELETE LEAVE =================
  const deleteLeave = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this leave request?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`${API}/leave/delete/${id}`);

      fetchLeaves();

    } catch (error) {

      console.error(error);

      alert("Failed to delete leave");

    }

  };

  const getBadge = (status) => {

    if (status === "Approved") return "badge bg-success";

    if (status === "Rejected") return "badge bg-danger";

    return "badge bg-warning text-dark";

  };


  return (

    <div className="container mt-3">

      <div className="card shadow border-0">

        {/* Header */}

        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">

          <h6 className="mb-0">My Leave Requests</h6>

          <span className="badge bg-light text-dark">
            {leaves.length} Requests
          </span>

        </div>

        <div className="card-body">

          {loading ? (

            <div className="text-center py-5">
              <div className="spinner-border text-primary"></div>
              <p className="mt-2">Loading leave requests...</p>
            </div>

          ) : leaves.length === 0 ? (

            <div className="text-center text-muted py-4">
              No leave requests found
            </div>

          ) : (

            <>
              {/* ================= DESKTOP TABLE ================= */}

              <div className="table-responsive d-none d-md-block">

                <table className="table table-hover align-middle">

                  <thead className="table-light">

                    <tr>
                      <th>#</th>
                      <th>From</th>
                      <th>To</th>
                      <th>Days</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>

                  </thead>

                  <tbody>

                    {leaves.map((l, index) => (

                      <tr key={l._id}>

                        <td>{index + 1}</td>

                        <td>
                          {new Date(l.fromDate).toLocaleDateString()}
                        </td>

                        <td>
                          {new Date(l.toDate).toLocaleDateString()}
                        </td>

                        <td>
                          <span className="fw-bold">{l.days}</span>
                        </td>

                        <td>
                          <span className={getBadge(l.status)}>
                            {l.status}
                          </span>
                        </td>

                        <td>

                          {l.status === "Pending" ? (

                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => deleteLeave(l._id)}
                            >
                              Delete
                            </button>

                          ) : (

                            <small className="text-muted">
                              Not Applicable
                            </small>

                          )}

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>


              {/* ================= MOBILE CARDS ================= */}

              <div className="d-md-none">

                {leaves.map((l, index) => (

                  <div
                    key={l._id}
                    className="card mb-3 border shadow-sm"
                  >

                    <div className="card-body">

                      <div className="d-flex justify-content-between">

                        <strong>Request #{index + 1}</strong>

                        <span className={getBadge(l.status)}>
                          {l.status}
                        </span>

                      </div>

                      <hr />

                      <p className="mb-1">
                        <strong>From:</strong>{" "}
                        {new Date(l.fromDate).toLocaleDateString()}
                      </p>

                      <p className="mb-1">
                        <strong>To:</strong>{" "}
                        {new Date(l.toDate).toLocaleDateString()}
                      </p>

                      <p className="mb-2">
                        <strong>Days:</strong> {l.days}
                      </p>

                      {l.status === "Pending" && (

                        <button
                          className="btn btn-danger btn-sm w-100"
                          onClick={() => deleteLeave(l._id)}
                        >
                          Delete Leave
                        </button>

                      )}

                    </div>

                  </div>

                ))}

              </div>

            </>
          )}

        </div>

      </div>

    </div>

  );

};

export default MyLeaves;