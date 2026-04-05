import React, { useState, useEffect } from "react";
import api from "../src/api/axiosConfig";
import { toast, ToastContainer } from "react-toastify";
import * as XLSX from "xlsx";

const FeesManager = () => {
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);

  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");

  const [generatedFees, setGeneratedFees] = useState([]);

  const [generateLoading, setGenerateLoading] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);

  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    const res = await api.get("/admin/all-courses");
    setCourses(res.data);
  };

  const fetchSemesters = async (course) => {
    const res = await api.get(
      `/admin/semesters-by-course?course=${course}`
    );
    setSemesters(res.data);
  };

  const fetchGeneratedFees = async () => {
    if (!course || !semester) return toast.warning("Select course & semester");

    try {
      setViewLoading(true);
      const res = await api.get(
        `/admin/generated-fees?course=${course}&semester=${semester}`
      );
      setGeneratedFees(res.data);
    } finally {
      setViewLoading(false);
    }
  };

  const fetchAllFees = async () => {
    try {
      setViewLoading(true);
      const res = await api.get("/admin/generated-fees-all");
      setGeneratedFees(res.data);
    } finally {
      setViewLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!course || !semester) return toast.warning("Select course & semester");

    try {
      setGenerateLoading(true);
      await api.post("/admin/generate-fees-for-course", {
        course,
        semester,
      });
      toast.success("Generated");
      fetchGeneratedFees();
    } finally {
      setGenerateLoading(false);
    }
  };

  const handleGenerateAll = async () => {
    try {
      setGenerateLoading(true);
      await api.post("/admin/generate-fees-for-all");
      toast.success("Generated All");
    } finally {
      setGenerateLoading(false);
    }
  };

  const filteredFees = generatedFees.filter((f) => {
    const t = search.toLowerCase();
    return (
      f.studentId?.uname?.toLowerCase().includes(t) ||
      f.studentId?.email?.toLowerCase().includes(t)
    );
  });

  const downloadExcel = () => {
    const data = filteredFees.map((f, i) => ({
      SNo: i + 1,
      Name: f.studentId?.uname,
      Email: f.studentId?.email,
      Semester: f.semester,
      Total: f.totalFee,
      Status: f.status,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Fees");
    XLSX.writeFile(wb, "Fees.xlsx");
  };

  return (
    <div className="container-fluid mt-3 px-2">
      <ToastContainer position="top-center" />

      {/* CONTROLS */}
      <div className="card p-3 shadow-sm mb-3">
        <h5 className="text-center">Generate Fees</h5>

        <div className="row g-2">
          <div className="col-12 col-md-6">
            <select
              className="form-control"
              value={course}
              onChange={(e) => {
                setCourse(e.target.value);
                fetchSemesters(e.target.value);
              }}
            >
              <option>Select Course</option>
              {courses.map((c, i) => (
                <option key={i}>{c}</option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <select
              className="form-control"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            >
              <option>Select Semester</option>
              {semesters.map((s, i) => (
                <option key={i}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="d-flex flex-wrap justify-content-end gap-2 mt-3">
          <button className="btn btn-success" onClick={handleGenerate}>
            Generate
          </button>
          <button className="btn btn-dark" onClick={handleGenerateAll}>
            Generate All
          </button>
          <button className="btn btn-primary" onClick={fetchGeneratedFees}>
            View
          </button>
          <button className="btn btn-info" onClick={fetchAllFees}>
            View All
          </button>
        </div>
      </div>

      {/* DATA */}
      <div className="card p-3 shadow-sm">

        {/* TOP BAR */}
        <div className="d-flex flex-column flex-md-row justify-content-between gap-2 mb-2">
          <input
            className="form-control"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button className="btn btn-warning" onClick={downloadExcel}>
            Export
          </button>
        </div>

        {/* DESKTOP TABLE */}
        <div className="table-responsive d-none d-md-block">
          <table className="table table-bordered text-center">
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Sem</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredFees.map((f, i) => (
                <tr key={f._id}>
                  <td>{i + 1}</td>
                  <td>{f.studentId?.uname}</td>
                  <td>{f.studentId?.email}</td>
                  <td>{f.semester}</td>
                  <td>₹{f.totalFee}</td>
                  <td>
                    <span className={`badge ${f.status === "Paid" ? "bg-success" : "bg-danger"}`}>
                      {f.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* MOBILE CARDS */}
        <div className="d-block d-md-none">
          {filteredFees.map((f, i) => (
            <div key={f._id} className="card mb-2 shadow-sm p-2">
              <div><strong>{i + 1}. {f.studentId?.uname}</strong></div>
              <div>{f.studentId?.email}</div>
              <div>Sem: {f.semester}</div>
              <div>₹{f.totalFee}</div>
              <span className={`badge ${f.status === "Paid" ? "bg-success" : "bg-danger"}`}>
                {f.status}
              </span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default FeesManager;