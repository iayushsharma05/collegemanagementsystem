import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import API from "../src/api.js";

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
        `${API}/leave/balance`,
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
        `${API}/leave/apply`,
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

    <div className="container-fluid px-2 px-md-3 mt-3">

      <ToastContainer position="top-center" />

      <div className="row justify-content-center">

        <div className="col-12 col-md-8 col-lg-6">

          {/* ================= Leave Balance ================= */}

          <div className="card shadow-sm mb-3">

            <div className="card-header bg-dark text-white text-center">
              Leave Balance
            </div>

            <div className="card-body">

              <div className="row text-center g-2">

                <div className="col-4">
                  <div className="border rounded p-2 h-100">
                    <small className="text-muted">Total</small>
                    <h5 className="text-primary m-0">
                      {balance.total}
                    </h5>
                  </div>
                </div>

                <div className="col-4">
                  <div className="border rounded p-2 h-100">
                    <small className="text-muted">Used</small>
                    <h5 className="text-warning m-0">
                      {balance.used}
                    </h5>
                  </div>
                </div>

                <div className="col-4">
                  <div className="border rounded p-2 h-100">
                    <small className="text-muted">Remaining</small>
                    <h5 className="text-success m-0">
                      {balance.remaining}
                    </h5>
                  </div>
                </div>

              </div>

            </div>

          </div>

          {/* ================= Apply Leave ================= */}

          <div className="card shadow">

            <div className="card-header bg-success text-white text-center">
              Apply Leave
            </div>

            <div className="card-body">

              <form onSubmit={applyLeave}>

                <div className="mb-3">

                  <label className="form-label small">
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

                  <label className="form-label small">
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

                  <label className="form-label small">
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