import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Fees = () => {

  const [fees, setFees] = useState([]);
  const [course, setCourse] = useState("");
  const [loading, setLoading] = useState(true);
  const [payLoading, setPayLoading] = useState(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  const [paymentStatus, setPaymentStatus] = useState(null);
  const [paidFeeId, setPaidFeeId] = useState(null);

  useEffect(() => {

    if (!window.Cashfree) {

      const script = document.createElement("script");
      script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
      script.async = true;

      script.onload = () => setScriptLoaded(true);

      document.body.appendChild(script);

    } else {
      setScriptLoaded(true);
    }

    fetchFees();

  }, []);

  const fetchFees = async () => {

    try {

      setLoading(true);

      const res = await api.get("/student/my-fees", {
        withCredentials: true
      });

      setFees(res.data.fees || []);
      setCourse(res.data.course || "");

    } catch (error) {

      toast.error("Unable to load fees"+error);

    } finally {

      setLoading(false);

    }

  };

  const handlePayment = async (fee) => {

    try {

      if (!scriptLoaded) {
        toast.warning("Payment system loading...");
        return;
      }

      setPayLoading(fee._id);

      const { data } = await api.post("/payment/create-order", {
        feeId: fee._id
      });

      const cashfree = window.Cashfree({
        mode: "sandbox"
      });

      const result = await cashfree.checkout({
        paymentSessionId: data.paymentSessionId,
        redirectTarget: "_modal"
      });

      if (result.error) {
        setPaymentStatus("failed");
        return;
      }

      await new Promise(r => setTimeout(r, 2000));

      const verify = await api.post("/payment/verify", {
        orderId: data.orderId,
        feeId: fee._id
      });

      if (verify.data.success) {

        setPaymentStatus("success");
        setPaidFeeId(fee._id);

        toast.success("Payment Successful!");

        fetchFees();

      } else {

        setPaymentStatus("failed");

      }

    } catch (err) {

      setPaymentStatus("failed"+err);

    } finally {

      setPayLoading(null);

    }

  };

  const downloadReceipt = (feeId) => {

    window.open(
      `${import.meta.env.VITE_API_URL}/payment/receipt/${feeId}`,
      "_blank"
    );

  };

  const closeStatus = () => {

    setPaymentStatus(null);
    setPaidFeeId(null);

  };

  if (loading) {

    return (

      <div className="d-flex flex-column justify-content-center align-items-center vh-75">

        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading Fees...</p>

      </div>

    );

  }

  return (

    <div className="container py-4">

      <ToastContainer position="top-center" />

      <div className="mb-4">

        <h3 className="fw-bold">My Fees</h3>
        <p className="text-muted">{course} • Payment Timeline</p>

      </div>

      {fees.length === 0 ? (

        <div className="card shadow-sm text-center p-4">

          <h5 className="text-success">All dues cleared 🎉</h5>
          <p className="text-muted mb-0">No pending fees right now.</p>

        </div>

      ) : (

        <div className="row g-4">

          {fees.map((fee) => (

            <div className="col-md-6 col-lg-4" key={fee._id}>

              <div className="card shadow-sm h-100">

                <div className="card-body">

                  <div className="d-flex justify-content-between mb-3">

                    <h6 className="fw-bold mb-0">

                      {fee.type === "attendance"
                        ? "Attendance Fine"
                        : `Semester ${fee.semester}`}

                    </h6>

                    <span className={`badge ${
                      fee.status === "Paid"
                        ? "bg-success"
                        : fee.status === "Pending"
                        ? "bg-danger"
                        : "bg-warning text-dark"
                    }`}>

                      {fee.status}

                    </span>

                  </div>

                  {fee.type === "attendance" && (

                    <div className="alert alert-danger py-1 small">

                      Low attendance detected. Fine applied.

                    </div>

                  )}

                  <div className="mb-3 small">

                    <div className="d-flex justify-content-between">
                      <span>Total</span>
                      <strong>₹{fee.totalFee}</strong>
                    </div>

                    <div className="d-flex justify-content-between">
                      <span>Paid</span>
                      <strong className="text-success">
                        ₹{fee.paidAmount}
                      </strong>
                    </div>

                    <div className="d-flex justify-content-between">
                      <span>Due</span>
                      <strong className="text-danger">
                        ₹{fee.dueAmount}
                      </strong>
                    </div>

                  </div>

                  {fee.status === "Paid" ? (

                    <button
                      className="btn btn-success w-100"
                      onClick={() => downloadReceipt(fee._id)}
                    >
                      Download Receipt
                    </button>

                  ) : (

                    <button
                      className="btn btn-primary w-100"
                      disabled={payLoading === fee._id}
                      onClick={() => handlePayment(fee)}
                    >

                      {payLoading === fee._id
                        ? "Processing..."
                        : `Pay ₹${fee.dueAmount}`}

                    </button>

                  )}

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

      {paymentStatus && (

        <div className="modal show fade d-block">

          <div className="modal-dialog modal-dialog-centered">

            <div className="modal-content text-center p-4">

              {paymentStatus === "success" ? (

                <>

                  <h3 className="text-success">✓</h3>
                  <h5 className="mt-2">Payment Successful</h5>

                  <p className="text-muted">
                    Your payment has been completed.
                  </p>

                  <div className="d-flex gap-2 justify-content-center">

                    <button
                      className="btn btn-success"
                      onClick={() => downloadReceipt(paidFeeId)}
                    >
                      Download Receipt
                    </button>

                    <button
                      className="btn btn-outline-dark"
                      onClick={closeStatus}
                    >
                      Close
                    </button>

                  </div>

                </>

              ) : (

                <>

                  <h3 className="text-danger">✕</h3>
                  <h5 className="mt-2">Payment Failed</h5>

                  <p className="text-muted">
                    Please try again.
                  </p>

                  <button
                    className="btn btn-dark"
                    onClick={closeStatus}
                  >
                    Close
                  </button>

                </>

              )}

            </div>

          </div>

        </div>

      )}

    </div>

  );

};

export default Fees;