import React, { useEffect, useState } from "react";
import axios from "axios";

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
        "http://localhost:3001/leave/staff-leaves",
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
        `http://localhost:3001/leave/update/${id}`,
        { status },
        { withCredentials: true }
      );

      fetchLeaves();

    } catch (error) {

      console.log(error);

    }

  };

  return (

    <div className="container mt-4">

      <h3 className="mb-3">Leave Requests</h3>

      {loading ? (

        <div className="text-center mt-5">

          <div className="spinner-border text-primary" role="status"></div>

          <p className="mt-2">Loading leave requests...</p>

        </div>

      ) : (

        <table className="table table-bordered">

          <thead>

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

            {leaves.length === 0 ? (

              <tr>
                <td colSpan="5" className="text-center">
                  No leave requests found
                </td>
              </tr>

            ) : (

              leaves.map(l => (

                <tr key={l._id}>

                  <td>{l.userId?.uname}</td>

                  <td>{l.fromDate?.substring(0, 10)}</td>

                  <td>{l.toDate?.substring(0, 10)}</td>

                  <td>{l.reason}</td>



                  <td>

                    <span className={`badge 
                      ${l.status === "Approved" ? "bg-success" :
                        l.status === "Rejected" ? "bg-danger" :
                          "bg-warning text-dark"}`}>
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

              ))

            )}

          </tbody>

        </table>

      )}

    </div>

  );

};

export default ApproveLeave;