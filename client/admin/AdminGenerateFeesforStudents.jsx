import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";

const AdminGenerateFeesforStudents = () => {

  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");
  const [generatedFees, setGeneratedFees] = useState([]);

  const [generateLoading, setGenerateLoading] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);

  // 🔎 SEARCH + FILTER
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    const res = await axios.get(
      "http://localhost:3001/admin/all-courses"
    );
    setCourses(res.data);
  };

  const fetchSemesters = async (selectedCourse) => {
    const res = await axios.get(
      `http://localhost:3001/admin/semesters-by-course?course=${selectedCourse}`
    );
    setSemesters(res.data);
  };

  const fetchGeneratedFees = async () => {

    if (!course || !semester) {
      toast.warning("Please select course and semester");
      return;
    }

    try {

      setViewLoading(true);

      const res = await axios.get(
        `http://localhost:3001/admin/generated-fees?course=${course}&semester=${semester}`
      );

      setGeneratedFees(res.data);

    } catch (error) {

      toast.error("Error fetching generated fees");
      console.log(error);

    } finally {

      setViewLoading(false);

    }
  };

  

  const handleGenerate = async () => {

    if (!course || !semester) {
      toast.warning("Please select course and semester");
      return;
    }

  


    try {

      setGenerateLoading(true);

      const res = await axios.post(
        "http://localhost:3001/admin/generate-fees-for-course",
        { course, semester }
      );

      toast.success(res.data.message);

      fetchGeneratedFees();

    } catch (error) {

      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Error generating fees");
      }

    } finally {

      setGenerateLoading(false);

    }

  };

  // 🔎 FILTER LOGIC

  const filteredFees = generatedFees.filter((fee) => {

    const name = fee.studentId?.uname?.toLowerCase() || "";
    const email = fee.studentId?.email?.toLowerCase() || "";
    const phone = fee.studentId?.phone?.toLowerCase() || "";

    const searchText = search.toLowerCase();

    const matchesSearch =
      name.includes(searchText) ||
      email.includes(searchText) ||
      phone.includes(searchText);

    const matchesStatus =
      statusFilter === "All" || fee.status === statusFilter;

    return matchesSearch && matchesStatus;

  });

  // COUNTS

  const totalStudents = filteredFees.length;

  const unpaidCount = filteredFees.filter(
    (fee) => fee.status !== "Paid"
  ).length;

  const paidCount = filteredFees.filter(
    (fee) => fee.status === "Paid"
  ).length;


  const handleGenerateAll = async () => {

  try {

    setGenerateLoading(true);

    const res = await axios.post(
      "http://localhost:3001/admin/generate-fees-for-all",
      {},
      { withCredentials: true }
    );

    toast.success(res.data.message);

  } catch (error) {

    console.log(error);

    toast.error(
      error.response?.data?.message ||
      "Error generating fees for all students"
    );

  } finally {

    setGenerateLoading(false);

  }

};

  return (

    <div className="container mt-5">

      <ToastContainer position="top-center" />

      {/* GENERATE CARD */}

      <div className="card shadow p-4 mb-4">

        <h3 className="text-center mb-4">
          Generate Fees For Course
        </h3>

        <div className="row">

          <div className="col-md-6 mb-3">

            <label>Course</label>

            <select
              className="form-control"
              value={course}
              onChange={(e) => {
                setCourse(e.target.value);
                fetchSemesters(e.target.value);
              }}
            >

              <option value="">Select Course</option>

              {courses.map((c, i) => (
                <option key={i} value={c}>{c}</option>
              ))}

            </select>

          </div>

          <div className="col-md-6 mb-3">

            <label>Semester</label>

            <select
              className="form-control"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            >

              <option value="">Select Semester</option>

              {semesters.map((s, i) => (
                <option key={i} value={s}>
                  Semester {s}
                </option>
              ))}

            </select>

          </div>

        </div>

       <div className="row mt-3">

  <div className="col-md-4 mb-2">

    <button
      className="btn btn-success w-100"
      onClick={handleGenerate}
      disabled={generateLoading}
    >

      {generateLoading ? (
        <>
          <span className="spinner-border spinner-border-sm me-2"></span>
          Generating...
        </>
      ) : (
        "Generate Fees"
      )}

    </button>

  </div>

  <div className="col-md-4 mb-2">

    <button
      className="btn btn-dark w-100"
      onClick={handleGenerateAll}
      disabled={generateLoading}
    >

      {generateLoading ? (
        <>
          <span className="spinner-border spinner-border-sm me-2"></span>
          Generating...
        </>
      ) : (
        "Generate Fees For ALL Students"
      )}

    </button>

  </div>

  <div className="col-md-4 mb-2">

    <button
      className="btn btn-primary w-100"
      onClick={fetchGeneratedFees}
      disabled={viewLoading}
    >

      {viewLoading ? (
        <>
          <span className="spinner-border spinner-border-sm me-2"></span>
          Loading...
        </>
      ) : (
        "View Generated Fees"
      )}

    </button>

  </div>

</div>

      </div>

      {/* TABLE CARD */}

      <div className="card shadow p-4">

        <h4 className="text-center mb-3">
          Student Fees Data :
        </h4>

        {/* SEARCH + FILTER */}

        <div className="row mb-3">

          <div className="col-md-6">

            <input
              type="text"
              className="form-control"
              placeholder="Search by Name / Email / Phone"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

          <div className="col-md-3">

            <select
              className="form-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >

              <option value="All">All Status</option>
              <option value="paid">Paid</option>
              <option value="Pending">Unpaid</option>

            </select>

          </div>

        </div>

        {/* COUNTS */}

        <div className="d-flex justify-content-between mb-3">

          <span className="badge bg-dark p-2">
            Total Students: {totalStudents}
          </span>

          <span className="badge bg-danger p-2">
            Not Paid: {unpaidCount}
          </span>

          <span className="badge bg-success p-2">
            Paid: {paidCount}
          </span>

        </div>

        <table className="table table-bordered table-responsive text-center">

          <thead className="table-dark">

            <tr>
              <th>Student Name</th>
              <th>Roll No</th>
              <th>Email</th>
              <th>Semester</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Due</th>
              <th>Status</th>
            </tr>

          </thead>

          <tbody>

            {filteredFees.length > 0 ? (

              filteredFees.map((fee) => (

                <tr key={fee._id}>

                  <td>{fee.studentId?.uname}</td>
                  <td>{fee.studentId?.rno}</td>
                  <td>{fee.studentId?.email}</td>
                  <td>{fee.semester}</td>
                  <td>₹{fee.totalFee}</td>
                  <td>₹{fee.paidAmount}</td>
                  <td>₹{fee.dueAmount}</td>

                  <td>

                    <span className={
                      fee.status === "Paid"
                        ? "badge bg-success"
                        : fee.status === "Partial"
                          ? "badge bg-warning"
                          : "badge bg-danger"
                    }>

                      {fee.status}

                    </span>

                  </td>

                </tr>

              ))

            ) : (

              <tr>
                <td colSpan="8">
                  No Students Found
                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

    </div>

  );

};

export default AdminGenerateFeesforStudents;