import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const MyLeaves = () => {

  const [leaves, setLeaves] = useState([]);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const res = await api.get("/leave/my-leaves");
      setLeaves(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const getBadge = (status) => {
    if (status === "Approved") return "badge bg-success";
    if (status === "Rejected") return "badge bg-danger";
    return "badge bg-warning text-dark";
  };

  return (

    <div className="container mt-4">

      <div className="card shadow border-0">

        {/* Header */}

        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <h5 className="mb-0">My Leave Requests</h5>
          <span className="badge bg-light text-dark">
            {leaves.length} Requests
          </span>
        </div>

        {/* Body */}

        <div className="card-body">

          {leaves.length === 0 ? (

            <div className="text-center text-muted py-4">
              No leave requests found
            </div>

          ) : (

            <div className="table-responsive">

              <table className="table table-hover align-middle">

                <thead className="table-light">

                  <tr>
                    <th>#</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Days</th>
                    <th>Status</th>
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
                        <span className="fw-bold">
                          {l.days}
                        </span>
                      </td>

                      <td>
                        <span className={getBadge(l.status)}>
                          {l.status}
                        </span>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </div>

  );

};

export default MyLeaves;