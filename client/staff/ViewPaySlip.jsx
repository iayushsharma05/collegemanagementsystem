import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";
import { toast, ToastContainer } from "react-toastify";



const StaffPayslips = () => {

  const [payslips, setPayslips] = useState([]);
  const [loading, setLoading] = useState(false);

  const today = new Date();
  const defaultMonth =
    today.getFullYear() +
    "-" +
    String(today.getMonth() + 1).padStart(2, "0");

  const [filterMonth, setFilterMonth] = useState(defaultMonth);

  const fetchPayslips = async () => {

    try {

      setLoading(true);

      const [year, month] = filterMonth.split("-");

      const res = await api.get(
        "/staff/my-payslips",
        {
          params: { month, year },
          withCredentials: true
        }
      );

      setPayslips(res.data);

    } catch (error) {

      toast.error("Failed to load payslips"+error.message);

    }

    setLoading(false);

  };

  useEffect(() => {
    fetchPayslips();
  }, []);

  return (

    <div className="container py-4">

      <ToastContainer position="top-right" />

      {/* HEADER */}

      <div className="mb-4">

        <h3 className="fw-bold">My Payslips</h3>
        <p className="text-muted">
          View your monthly salary slips
        </p>

      </div>

      {/* MONTH FILTER */}

      <div className="card shadow-sm mb-4">

        <div className="card-body">

          <div className="row g-3 align-items-end">

            <div className="col-md-4">

              <label className="form-label fw-semibold">
                Select Month
              </label>

              <input
                type="month"
                className="form-control"
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
              />

            </div>

            <div className="col-md-2">

              <button
                className="btn btn-primary w-100"
                onClick={fetchPayslips}
              >
                View Payslip
              </button>

            </div>

          </div>

        </div>

      </div>

      {/* LOADING */}

      {loading ? (

        <div className="text-center py-5">

          <div className="spinner-border text-primary"></div>

          <p className="mt-2">Loading payslips...</p>

        </div>

      ) : payslips.length === 0 ? (

        <div className="alert alert-secondary text-center">
          No payslip available for this month
        </div>

      ) : (

        <>
          {/* DESKTOP TABLE */}

          <div className="card shadow-sm d-none d-md-block">

            <div className="card-body table-responsive">

              <table className="table table-hover">

                <thead className="table-light">

                  <tr>
                    <th>Month</th>
                    <th>Year</th>
                    <th>Basic</th>
                    <th>HRA</th>
                    <th>DA</th>
                    <th>Bonus</th>
                    <th>Deductions</th>
                    <th>Net Salary</th>
                  </tr>

                </thead>

                <tbody>

                  {payslips.map((p) => (

                    <tr key={p._id}>

                      <td>{p.month}</td>
                      <td>{p.year}</td>
                      <td>₹ {p.basicSalary}</td>
                      <td>₹ {p.hra}</td>
                      <td>₹ {p.da}</td>
                      <td className=" text-success">₹ {p.bonus}</td>
                      <td className=" text-danger">₹ {p.deductions}</td>

                      <td className="fw-bold text-success">
                        ₹ {p.netSalary}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

          {/* MOBILE CARDS */}

          <div className="d-md-none">

            {payslips.map((p) => (

              <div key={p._id} className="card shadow-sm mb-3">

                <div className="card-body">

                  <div className="d-flex justify-content-between">

                    <h6 className="fw-bold">
                      {p.month} / {p.year}
                    </h6>

                    <span className="badge bg-success">
                      ₹ {p.netSalary}
                    </span>

                  </div>

                  <hr/>

                  <div className="row small">

                    <div className="col-6">
                      Basic: ₹ {p.basicSalary}
                    </div>

                    <div className="col-6">
                      HRA: ₹ {p.hra}
                    </div>

                    <div className="col-6">
                      DA: ₹ {p.da}
                    </div>

                    <div className="col-6">
                      Bonus: ₹ {p.bonus}
                    </div>

                    <div className="col-12 text-danger">
                      Deductions: ₹ {p.deductions}
                    </div>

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

export default StaffPayslips;
