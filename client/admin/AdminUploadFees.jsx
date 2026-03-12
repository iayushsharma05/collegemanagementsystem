import React, { useState, useEffect } from "react";
import api from "../src/api/axiosConfig";
import { toast,ToastContainer } from "react-toastify";

const AdminSetFeeStructure = () => {

  const [formData, setFormData] = useState({
    course: "",
    semester: "",
    tuitionFee: "",
    examFee: "",
    otherFee: ""
  });

  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [feeList, setFeeList] = useState([]);

  useEffect(() => {
    fetchCourses();
    fetchAllFees();
  }, []);

  // Fetch courses
  const fetchCourses = async () => {
    try {
      const res = await api.get(
        "http://localhost:3001/admin/all-courses"
      );
      setCourses(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  // Fetch semesters
  const fetchSemesters = async (course) => {
    try {
      const res = await api.get(
        `http://localhost:3001/admin/semesters-by-course?course=${course}`
      );
      setSemesters(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  // Fetch existing fee for preview
  const fetchExistingFee = async (course, semester) => {
    try {
      const res = await api.get(
        `http://localhost:3001/admin/fee-structure-by-course-semester?course=${course}&semester=${semester}`
      );

      if (res.data) {
        setFormData({
          course,
          semester,
          tuitionFee: res.data.tuitionFee,
          examFee: res.data.examFee,
          otherFee: res.data.otherFee || ""
        });
      }

    } catch (err) {
      console.log(err);
    }
  };

  // 🔥 Fetch all saved fee structures
  const fetchAllFees = async () => {
    try {
      const res = await api.get(
        "http://localhost:3001/admin/all-fee-structures"
      );
      setFeeList(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });

    if (name === "course") {
      fetchSemesters(value);
      setFormData(prev => ({
        ...prev,
        semester: "",
        tuitionFee: "",
        examFee: "",
        otherFee: ""
      }));
    }

    if (name === "semester" && formData.course) {
      fetchExistingFee(formData.course, value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post(
        "http://localhost:3001/admin/set-fee-structure",
        formData
      );

      toast.success(res.data.message);

      fetchAllFees(); // refresh preview table

    } catch (err) {
      toast.danger("Error saving fee structure");
      console.log(err);
    }
  };

  return (
    <div className="container mt-5">

        <ToastContainer position="top-center" />

      {/* FORM CARD */}
      <div className="card shadow p-4 mb-4">
        <h3 className="text-center mb-4">
          Set / Update Fee Structure
        </h3>

        <form onSubmit={handleSubmit}>
          <div className="row">

            <div className="col-md-6 mb-3">
              <small>Course</small>
              <select
                name="course"
                className="form-control"
                value={formData.course}
                onChange={handleChange}
                required
              >
                <option value="">Select Course</option>
                {courses.map((course, index) => (
                  <option key={index} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-6 mb-3">
              <small>Semester</small>
              <select
                name="semester"
                className="form-control"
                value={formData.semester}
                onChange={handleChange}
                required
              >
                <option value="">Select Semester</option>
                {semesters.map((sem, index) => (
                  <option key={index} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-4 mb-3">
              <small>Tuition Fee</small>
              <input
                type="number"
                name="tuitionFee"
                className="form-control"
                value={formData.tuitionFee}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-4 mb-3">
              <small>Exam Fee</small>
              <input
                type="number"
                name="examFee"
                className="form-control"
                value={formData.examFee}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-4 mb-3">
              <small>Other Fee</small>
              <input
                type="number"
                name="otherFee"
                className="form-control"
                value={formData.otherFee}
                onChange={handleChange}
              />
            </div>

          </div>

          <button className="btn btn-primary w-100">
            Save / Update Fee Structure
          </button>

        </form>
      </div>

      {/* PREVIEW TABLE */}
      <div className="card shadow p-4">
        <h4 className="mb-3">Fee Structures</h4>

        <table className="table table-bordered">
          <thead className="table-dark">
            <tr>
              <th>Course</th>
              <th>Semester</th>
              <th>Tuition</th>
              <th>Exam</th>
              <th>Other</th>
              <th>Total</th>
            </tr>
          </thead>

          <tbody>
            {feeList.length > 0 ? (
              feeList.map((fee) => (
                <tr key={fee._id}>
                  <td>{fee.course}</td>
                  <td>{fee.semester}</td>
                  <td>₹{fee.tuitionFee}</td>
                  <td>₹{fee.examFee}</td>
                  <td>₹{fee.otherFee}</td>
                  <td>₹{fee.totalFee}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center">
                  No Fee Structures Found
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
};

export default AdminSetFeeStructure;
