import React, { useState, useEffect } from "react";
import api from "../src/api/axiosConfig";
import { toast, ToastContainer } from "react-toastify";

const AdminGeneratePayslip = () => {

    const [viewMode, setViewMode] = useState("generate");

    const [staffList, setStaffList] = useState([]);
    const [selectedStaff, setSelectedStaff] = useState([]);
    const [search, setSearch] = useState("");

    const [loadingStaff, setLoadingStaff] = useState(false);
    const [generating, setGenerating] = useState(false);

    const [payslips, setPayslips] = useState([]);
    const [loadingPayslips, setLoadingPayslips] = useState(false);

    const today = new Date();
    const defaultMonth =
        today.getFullYear() +
        "-" +
        String(today.getMonth() + 1).padStart(2, "0");

    const [filterMonth, setFilterMonth] = useState(defaultMonth);

    const [form, setForm] = useState({
        payslipMonth: defaultMonth,
        basicSalary: "",
        hra: "",
        da: "",
        bonus: "",
        deductions: ""
    });

    useEffect(() => {
        fetchStaff();
    }, []);

    const fetchStaff = async () => {

        try {

            setLoadingStaff(true);

            const res = await api.get(
                "http://localhost:3001/admin/staff-list",
                { withCredentials: true }
            );

            setStaffList(res.data);

        } catch (error) {

            alert("Failed to load staff list" + error);

        }

        setLoadingStaff(false);

    };

    const fetchPayslips = async () => {

        try {

            setLoadingPayslips(true);

            const [year, month] = filterMonth.split("-");

            const res = await api.get(
                "http://localhost:3001/admin/payslips",
                {
                    params: { month, year },
                    withCredentials: true
                }
            );

            setPayslips(res.data);

        } catch (error) {
            if (error.response?.data?.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error("Something went wrong");
            }
        }

        setLoadingPayslips(false);

    };

    const filteredStaff = staffList.filter((staff) =>
        staff.uname.toLowerCase().includes(search.toLowerCase()) ||
        staff.email.toLowerCase().includes(search.toLowerCase())
    );

    const handleCheckbox = (staff) => {

        if (selectedStaff.includes(staff._id)) {

            setSelectedStaff(
                selectedStaff.filter(id => id !== staff._id)
            );

        } else {

            setSelectedStaff([...selectedStaff, staff._id]);

        }

    };

    const selectAll = () => {

        const ids = filteredStaff.map(s => s._id);
        setSelectedStaff(ids);

    };

    const deselectAll = () => {
        setSelectedStaff([]);
    };

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });

    };

    const generatePayslip = async () => {

        if (selectedStaff.length === 0) {
            alert("Select at least one staff");
            return;
        }

        const confirmGenerate = window.confirm(
            `Generate payslips for ${selectedStaff.length} staff?`
        );

        if (!confirmGenerate) return;

        try {

            setGenerating(true);

            const [year, month] = form.payslipMonth.split("-");

            for (let id of selectedStaff) {

                const staff = staffList.find(s => s._id === id);

                await api.post(
                    "http://localhost:3001/admin/generate-payslip",
                    {
                        staffId: staff._id,
                        staffName: staff.uname,
                        email: staff.email,
                        month,
                        year,
                        basicSalary: form.basicSalary,
                        hra: form.hra,
                        da: form.da,
                        bonus: form.bonus,
                        deductions: form.deductions
                    },
                    { withCredentials: true }
                );

            }

            toast.success("Payslip generated successfully");

        } catch (error) {
            if (error.response?.data?.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error("Something went wrong");
            }
        }

        setGenerating(false);

    };

    return (

        <div className="container py-5">

            <ToastContainer position="top-center" hideProgressBar/>

            <div className="mb-4">
                <h2 className="fw-bold">Payroll Management</h2>
                <p className="text-muted">
                    Generate and manage staff payslips
                </p>
            </div>

            <div className="mb-4 d-flex gap-2">

                <button
                    className={`btn ${viewMode === "generate" ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => setViewMode("generate")}
                >
                    Generate Payslips
                </button>

                <button
                    className={`btn ${viewMode === "list" ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => {
                        setViewMode("list");
                        fetchPayslips();
                    }}
                >
                    View Generated Payslips
                </button>

            </div>

            {viewMode === "generate" && (

                <>

                    <div className="card shadow-sm mb-4">

                        <div className="card-header d-flex justify-content-between align-items-center">

                            <h5 className="mb-0">
                                Select Staff ({selectedStaff.length})
                            </h5>

                            <div>

                                <button
                                    className="btn btn-sm btn-outline-primary me-2"
                                    onClick={selectAll}
                                >
                                    Select All
                                </button>

                                <button
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={deselectAll}
                                >
                                    Deselect All
                                </button>

                            </div>

                        </div>

                        <div className="card-body">

                            <div className="mb-3">

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search staff..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />

                            </div>

                            {loadingStaff ? (

                                <div className="text-center py-4">

                                    <div className="spinner-border text-primary"></div>

                                    <p className="mt-2">Loading staff...</p>

                                </div>

                            ) : (

                                <div className="table-responsive">

                                    <table className="table table-hover align-middle">

                                        <thead className="table-light">

                                            <tr>
                                                <th width="60">Select</th>
                                                <th>Name</th>
                                                <th>Email</th>
                                            </tr>

                                        </thead>

                                        <tbody>

                                            {filteredStaff.map((staff) => (

                                                <tr key={staff._id}>

                                                    <td>

                                                        <input
                                                            type="checkbox"
                                                            className="form-check-input"
                                                            checked={selectedStaff.includes(staff._id)}
                                                            onChange={() => handleCheckbox(staff)}
                                                        />

                                                    </td>

                                                    <td className="fw-semibold">
                                                        {staff.uname}
                                                    </td>

                                                    <td className="text-muted">
                                                        {staff.email}
                                                    </td>

                                                </tr>

                                            ))}

                                        </tbody>

                                    </table>

                                </div>

                            )}

                        </div>

                    </div>

                    <div className="card shadow-sm mb-4">

                        <div className="card-header">
                            <h5 className="mb-0">Payslip Settings</h5>
                        </div>

                        <div className="card-body">

                            <div className="col-md-4">

                                <label className="form-label fw-semibold">
                                    Payslip Month
                                </label>

                                <input
                                    type="month"
                                    name="payslipMonth"
                                    value={form.payslipMonth}
                                    className="form-control"
                                    onChange={handleChange}
                                />

                            </div>

                        </div>

                    </div>

                    <div className="card shadow-sm mb-4">

                        <div className="card-header">
                            <h5 className="mb-0">Salary Breakdown</h5>
                        </div>

                        <div className="card-body">

                            <div className="row g-3">

                                <div className="col-md-4">
                                    <input name="basicSalary" className="form-control" placeholder="Basic Salary" onChange={handleChange} />
                                </div>

                                <div className="col-md-4">
                                    <input name="hra" className="form-control" placeholder="HRA" onChange={handleChange} />
                                </div>

                                <div className="col-md-4">
                                    <input name="da" className="form-control" placeholder="DA" onChange={handleChange} />
                                </div>

                                <div className="col-md-6">
                                    <input name="bonus" className="form-control" placeholder="Bonus" onChange={handleChange} />
                                </div>

                                <div className="col-md-6">
                                    <input name="deductions" className="form-control" placeholder="Deductions" onChange={handleChange} />
                                </div>

                            </div>

                        </div>

                    </div>

                    <div className="text-end">

                        <button
                            className="btn btn-success btn-lg px-5 shadow-sm"
                            onClick={generatePayslip}
                            disabled={generating}
                        >

                            {generating ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                    Generating...
                                </>
                            ) : (
                                "Generate Payslip"
                            )}

                        </button>

                    </div>

                </>

            )}

            {viewMode === "list" && (

                <div className="card shadow-sm">

                    <div className="card-header">
                        <h5 className="mb-0">Generated Payslips</h5>
                    </div>

                    <div className="card-body">

                        <div className="row mb-3">

                            <div className="col-md-3">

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

                            <div className="col-md-2 d-flex align-items-end">

                                <button
                                    className="btn btn-primary w-100"
                                    onClick={fetchPayslips}
                                >
                                    Fetch Payslips
                                </button>

                            </div>

                        </div>

                        {loadingPayslips ? (

                            <div className="text-center">
                                <div className="spinner-border"></div>
                            </div>

                        ) : (

                            <div className="table-responsive">

                                <table className="table table-bordered">

                                    <thead className="table-light">

                                        <tr>
                                            <th>Staff</th>
                                            <th>Email</th>
                                            <th>Month</th>
                                            <th>Year</th>
                                            <th>Net Salary</th>
                                        </tr>

                                    </thead>

                                    <tbody>

                                        {payslips.map((p) => (

                                            <tr key={p._id}>

                                                <td>{p.staffName}</td>
                                                <td>{p.email}</td>
                                                <td>{p.month}</td>
                                                <td>{p.year}</td>
                                                <td className="fw-bold text-success">
                                                    ₹{p.netSalary}
                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>

                </div>

            )}

        </div>

    );

};

export default AdminGeneratePayslip;
