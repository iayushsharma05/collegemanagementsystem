import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ApplyLeave = () => {

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");

  const [balance, setBalance] = useState({
    total: 0,
    used: 0,
    remaining: 0
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {

    try {

      const res = await axios.get(
        "http://localhost:3001/leave/balance",
        { withCredentials: true }
      );

      setBalance(res.data);

    } catch (error) {
      console.error(error);
    }

  };

  const applyLeave = async (e) => {

    e.preventDefault();

    if (!fromDate || !toDate || !reason) {
      toast.error("All fields required");
      return;
    }

    if (balance.remaining <= 0) {
      toast.error("No leave remaining");
      return;
    }

    try {

      setLoading(true);

      const res = await axios.post(
        "http://localhost:3001/leave/apply",
        { fromDate, toDate, reason },
        { withCredentials: true }
      );

      toast.success(res.data.message);

      setFromDate("");
      setToDate("");
      setReason("");

      fetchBalance();

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Error applying leave"
      );

    } finally {
      setLoading(false);
    }

  };

  return (

    <div className="container mt-4">

      <ToastContainer position="top-center"/>

      <div className="row justify-content-center">

        <div className="col-lg-6 col-md-8">

          {/* Leave Balance */}

          <div className="card shadow-sm mb-4">

            <div className="card-header bg-dark text-white">
              <h5 className="mb-0">Leave Balance</h5>
            </div>

            <div className="card-body">

              <div className="row text-center">

                <div className="col-4">
                  <div className="p-2 border rounded">
                    <h6>Total</h6>
                    <h4 className="text-primary">
                      {balance.total}
                    </h4>
                  </div>
                </div>

                <div className="col-4">
                  <div className="p-2 border rounded">
                    <h6>Used</h6>
                    <h4 className="text-warning">
                      {balance.used}
                    </h4>
                  </div>
                </div>

                <div className="col-4">
                  <div className="p-2 border rounded ">
                    <h6>Remaining</h6>
                    <h4 className="text-success">
                      {balance.remaining}
                    </h4>
                  </div>
                </div>

              </div>

            </div>

          </div>

          {/* Apply Leave Form */}

          <div className="card shadow">

            <div className="card-header bg-success text-white">
              <h5 className="mb-0">Apply Leave</h5>
            </div>

            <div className="card-body">

              <form onSubmit={applyLeave}>

                <div className="mb-3">
                  <label className="form-label">
                    From Date
                  </label>

                  <input
                    type="date"
                    className="form-control"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    onClick={(e) => e.target.showPicker()}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    To Date
                  </label>

                  <input
                    type="date"
                    className="form-control"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    onClick={(e) => e.target.showPicker()}
                    required
                  />
                </div>

                <div className="mb-3">

                  <label className="form-label">
                    Reason
                  </label>

                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Enter leave reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    required
                    maxLength={120}
                  />

                </div>

                <button
                  className="btn btn-primary w-100"
                  disabled={loading}
                >

                  {loading && (
                    <span className="spinner-border spinner-border-sm me-2"></span>
                  )}

                  {loading ? "Applying..." : "Apply Leave"}

                </button>

              </form>

            </div>

          </div>

        </div>

      </div>

    </div>

  );

};

export default ApplyLeave;