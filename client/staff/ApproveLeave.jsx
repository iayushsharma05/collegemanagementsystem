import React, { useEffect, useState } from "react";
import axios from "axios";
import API from "../../src/api.js";

const ApproveLeave = () => {

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {

    try {

      setLoading(true);

      const res = await axios.get(
        `${API}/leave/staff-leaves`,
        { withCredentials: true }
      );

      setLeaves(res.data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }

  };

  const updateLeave = async (id, status) => {

    try {

      await axios.put(
        `${API}/leave/update/${id}`,
        { status },
        { withCredentials: true }
      );

      fetchLeaves();

    } catch (error) {

      console.log(error);

    }

  };

  const getBadge = (status) => {

    if (status === "Approved") return "badge bg-success";
    if (status === "Rejected") return "badge bg-danger";
    return "badge bg-warning text-dark";

  };

  return (

    <div className="container-fluid px-2 px-md-4 mt-4">

      <h4 className="mb-3">Leave Requests</h4>

      {loading ? (

        <div className="text-center mt-5">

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

            <table className="table table-bordered align-middle">

              <thead className="table-light">

                <tr>
                  <th>User</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {leaves.map(l => (

                  <tr key={l._id}>

                    <td>{l.userId?.uname}</td>

                    <td>{l.fromDate?.substring(0, 10)}</td>

                    <td>{l.toDate?.substring(0, 10)}</td>

                    <td>{l.reason}</td>

                    <td>
                      <span className={getBadge(l.status)}>
                        {l.status}
                      </span>
                    </td>

                    <td>

                      <button
                        className="btn btn-success btn-sm me-2"
                        onClick={() => updateLeave(l._id, "Approved")}
                        disabled={l.status === "Approved"}
                      >
                        Approve
                      </button>

                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => updateLeave(l._id, "Rejected")}
                        disabled={l.status === "Rejected"}
                      >
                        Reject
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>


          {/* ================= MOBILE CARDS ================= */}

          <div className="d-md-none">

            {leaves.map((l, index) => (

              <div key={l._id} className="card mb-3 shadow-sm border-0">

                <div className="card-body p-3">

                  <div className="d-flex justify-content-between align-items-center mb-2">

                    <strong className="text-primary">
                      {l.userId?.uname}
                    </strong>

                    <span className={getBadge(l.status)}>
                      {l.status}
                    </span>

                  </div>

                  <hr className="my-2" />

                  <p className="mb-1">
                    <strong>From:</strong> {l.fromDate?.substring(0, 10)}
                  </p>

                  <p className="mb-1">
                    <strong>To:</strong> {l.toDate?.substring(0, 10)}
                  </p>

                  <p className="mb-2">
                    <strong>Reason:</strong> {l.reason}
                  </p>

                  <div className="d-flex gap-2">

                    <button
                      className="btn btn-success btn-sm flex-fill"
                      onClick={() => updateLeave(l._id, "Approved")}
                      disabled={l.status === "Approved"}
                    >
                      Approve
                    </button>

                    <button
                      className="btn btn-danger btn-sm flex-fill"
                      onClick={() => updateLeave(l._id, "Rejected")}
                      disabled={l.status === "Rejected"}
                    >
                      Reject
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        </>
      )}

    </div>

  );

};

export default ApproveLeave;