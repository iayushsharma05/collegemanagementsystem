import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Fees = () => {

  const [fees, setFees] = useState([]);
  const [course, setCourse] = useState("");
  const [loading, setLoading] = useState(true);
  const [payLoading, setPayLoading] = useState(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  const [showSuccess, setShowSuccess] = useState(false);
  const [showFail, setShowFail] = useState(false);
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

      const res = await api.get(
        `/student/my-fees`,
        { withCredentials: true }
      );

      setFees(res.data.fees || []);
      setCourse(res.data.course || "");

    } catch {

      toast.error("Failed to load fees");

    } finally {

      setLoading(false);

    }

  };

  // ================= PAYMENT =================
const handlePayment = async (fee) => {

  if (!scriptLoaded) {
    toast.warning("Payment gateway loading...");
    return;
  }

  try {

    setPayLoading(fee._id);

    const { data } = await api.post(
      `${import.meta.env.VITE_API_URL}/payment/create-order`,
      { feeId: fee._id },
      { withCredentials: true }
    );

    const cashfree = new window.Cashfree({
      mode: "sandbox"
    });

    // OPEN PAYMENT MODAL
    await cashfree.checkout({
      paymentSessionId: data.paymentSessionId,
      redirectTarget: "_modal"
    });

    // WAIT 2 seconds before verification
    await new Promise(resolve => setTimeout(resolve, 2000));

    const verify = await api.post(
      `${import.meta.env.VITE_API_URL}/payment/verify`,
      {
        orderId: data.orderId,
        feeId: fee._id
      },
      { withCredentials: true }
    );

    if (verify.data.success) {

      setPaidFeeId(fee._id);
      setShowSuccess(true);

      toast.success("Payment Successful!");

      fetchFees();

    } else {

      setShowFail(true);

    }

  } catch (error) {

    console.log(error);

    setShowFail(true);
    toast.error("Payment failed");

  } finally {

    setPayLoading(null);

  }

};

  const downloadReceipt = (feeId) => {
    window.open(`${import.meta.env.VITE_API_URL}/payment/receipt/${feeId}`, "_blank");
  };

  const goBack = () => {
    setShowSuccess(false);
    setShowFail(false);
  };

  /* ---------------- SUCCESS SCREEN ---------------- */

  if (showSuccess) {

    return (

      <div className="payment-screen">

        <div className="payment-card success">

          <div className="checkmark">✓</div>

          <h2>Payment Successful</h2>
          <p>Your payment was completed successfully.</p>

          <div className="mt-4">

            <button
              className="btn btn-success me-3"
              onClick={() => downloadReceipt(paidFeeId)}
            >
              Download Receipt
            </button>

            <button
              className="btn btn-outline-dark"
              onClick={goBack}
            >
              Go Back
            </button>

          </div>

        </div>

        <style>{successStyles}</style>

      </div>

    );

  }

  /* ---------------- FAIL SCREEN ---------------- */

  if (showFail) {

    return (

      <div className="payment-screen">

        <div className="payment-card fail">

          <div className="crossmark">✕</div>

          <h2>Payment Failed</h2>
          <p>Please try again.</p>

          <button
            className="btn btn-dark mt-3"
            onClick={goBack}
          >
            Go Back
          </button>

        </div>

        <style>{successStyles}</style>

      </div>

    );

  }

  return (

    <div className="min-vh-100 py-4">

      <ToastContainer position="top-center" />

      <div className="container">

        <div className="mb-5">

          <h2 className="fw-bold">My Fees</h2>
          <p className="text-bold">
            {course} • Payment Timeline
          </p>

        </div>

        {loading ? (

          <div className="text-center py-5">
            <div className="spinner-border text-primary"></div>
          </div>

        ) : fees.length === 0 ? (

          <div className="text-center py-5">

            <h3 className="text-success fw-bold">
              ✅ All Dues are clear Right Now
            </h3>

            <p className="text-bold mt-2">
              No pending fees available.
            </p>

          </div>

        ) : (

          <div className="timeline">

            {fees.map((fee) => (

              <div key={fee._id} className="timeline-item">

                <div className={`timeline-dot ${fee.status === "Paid"
                  ? "bg-success"
                  : fee.status === "Partial"
                    ? "bg-warning"
                    : "bg-danger"
                  }`} />

                <div className="timeline-card shadow-sm">

                  <div className="d-flex justify-content-between mb-2">

                    {/* TITLE */}

                    <h5 className="fw-bold mb-0">

                      {fee.type === "attendance"
                        ? "⚠ Attendance Fine"
                        : `Semester ${fee.semester}`}

                    </h5>

                    <span className={`badge ${fee.status === "Paid"
                      ? "bg-success"
                      : fee.status === "Partial"
                        ? "bg-warning text-dark"
                        : "bg-danger"
                      }`}>
                      {fee.status}
                    </span>

                  </div>

                  {/* SHOW REASON */}

                  {fee.type === "attendance" && (

                    <div className="mb-2 text-danger small">

                      Low attendance detected. Fine applied.

                    </div>

                  )}

                  <div className="row mb-3">

                    <div className="col">
                      <small className="text-bold">Total</small>
                      <div className="fw-bold">₹{fee.totalFee}</div>
                    </div>

                    <div className="col">
                      <small className="text-bold">Paid</small>
                      <div className="fw-bold text-success">₹{fee.paidAmount}</div>
                    </div>

                    <div className="col">
                      <small className="text-bold">Due</small>
                      <div className="fw-bold text-danger">₹{fee.dueAmount}</div>
                    </div>

                  </div>

                  {fee.status === "Paid" ? (

                    <button
                      className="btn btn-outline-success"
                      onClick={() => downloadReceipt(fee._id)}
                    >
                      Download Receipt
                    </button>

                  ) : (

                    <button
                      className="btn btn-primary"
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

            ))}

          </div>

        )}

      </div>

      <style>{timelineStyles}</style>

    </div>

  );

};

/* ---------- STYLES ---------- */

const successStyles = `
.payment-screen{
  min-height:100vh;
  display:flex;
  align-items:center;
  justify-content:center;
  background:#f5f7fb;
}

.payment-card{
  background:white;
  padding:40px;
  border-radius:16px;
  text-align:center;
  box-shadow:0 10px 30px rgba(0,0,0,0.1);
  animation:pop 0.5s ease;
}

.checkmark{
  font-size:70px;
  color:#28a745;
}

.crossmark{
  font-size:70px;
  color:#dc3545;
}

@keyframes pop{
  0%{transform:translateY(40px);opacity:0}
  100%{transform:translateY(0);opacity:1}
}
`;

const timelineStyles = `
.timeline {
  position: relative;
  margin-left: 20px;
}

.timeline::before {
  content: "";
  position: absolute;
  left: 8px;
  top: 0;
  bottom: 0;
  width: 3px;
}

.timeline-item {
  position: relative;
  margin-bottom: 30px;
  padding-left: 30px;
}

.timeline-dot {
  position: absolute;
  left: 0;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  top: 6px;
}

.timeline-card {
  border-radius: 14px;
  padding: 18px;
}

@media (max-width:768px){
.timeline::before{display:none}
.timeline-item{padding-left:0}
.timeline-dot{display:none}
}
`;

export default Fees;
