import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import api from "../src/api/axiosConfig";

const AdminManageAssignments = () => {

  const [students, setStudents] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");   // 🔥 Search State

  // ================= FETCH STUDENTS =================
  const fetchStudents = async () => {
    try {
      setLoading(true);

      const res = await api.get(
        "http://localhost:3001/admin/all-students",
        { withCredentials: true }
      );

      setStudents(res.data);

    } catch (error) {
      console.log(error);
      toast.error("Error fetching students");
    } finally {
      setLoading(false);
    }
  };

  // ================= FETCH STAFF =================
  const fetchStaff = async () => {
    try {
      const res = await api.get(
        "http://localhost:3001/stafflist"
      );
      setStaffList(res.data);
    } catch (error) {
      console.log(error);
      toast.error("Error fetching staff");
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchStaff();
  }, []);

  // ================= SEARCH FILTER =================
  const filteredStudents = students.filter((student) => {

    const search = searchTerm.toLowerCase();

    return (
      student.rno?.toString().toLowerCase().includes(search) ||
      student.phone?.toLowerCase().includes(search) ||
      student.email?.toLowerCase().includes(search) ||
      student.course?.toLowerCase().includes(search) ||
      student.uname?.toLowerCase().includes(search)
    );
  });

  // ================= CHANGE STAFF =================
  const changeStaff = async (studentId, newStaffId) => {
    try {

      await api.put(
        "http://localhost:3001/admin/change-student-staff",
        { studentId, newStaffId },
        { withCredentials: true }
      );

      toast.success("Staff updated successfully");
      fetchStudents();

    } catch (error) {
      console.log(error);
      toast.error("Error updating staff");
    }
  };

  // ================= UNASSIGN =================
  const unassignStudent = async (studentId) => {
    try {

      await api.put(
        "http://localhost:3001/admin/unassign-student",
        { studentId },
        { withCredentials: true }
      );

      toast.success("Student unassigned");
      fetchStudents();

    } catch (error) {
      console.log(error);
      toast.error("Error unassigning student");
    }
  };

  return (
    <div className="container mt-4">

      <h3 className="fw-bold text-center mb-4">
        👨‍🎓 Manage Student Assignments
      </h3>

      <ToastContainer position="top-center" />

      {/* 🔍 SEARCH BAR */}
      <div className="row mb-4">
        <div className="col-md-6 mx-auto">
          <input
            type="text"
            className="form-control shadow-sm"
            placeholder="🔍 Search by Roll No, Phone, Email, Course, Name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* 🔄 LOADING */}
      {loading && (
        <div className="text-center mb-3">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      )}

      {!loading && (
        <div className="table-responsive">
          <table className="table table-bordered text-center align-middle">
            <thead className="table-dark">
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Course</th>
                <th>Semester</th>
                <th>Current Staff</th>
                <th>Change Staff</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student._id}>

                    <td>{student.rno}</td>
                    <td>{student.uname}</td>
                    <td>{student.email}</td>
                    <td>{student.phone}</td>
                    <td>{student.course}</td>
                    <td>{student.semester}</td>

                    <td>
                      {student.assignedStaff
                        ? student.assignedStaff.uname
                        : "Not Assigned"}
                    </td>

                    <td>
                      <select
                        className="form-select"
                        onChange={(e) =>
                          changeStaff(student._id, e.target.value)
                        }
                        defaultValue=""
                      >
                        <option value="" disabled>
                          Select Staff
                        </option>

                        {staffList
                          .filter(
                            (staff) =>
                              staff.course === student.course
                          )
                          .map((staff) => (
                            <option
                              key={staff._id}
                              value={staff._id}
                              disabled={student.assignedStaff?._id === staff._id}
                            >
                              {staff.uname}
                            </option>
                          ))}
                      </select>
                    </td>

                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() =>
                          unassignStudent(student._id)
                        }
                      >
                        Unassign
                      </button>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9">
                    No students found
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      )}

    </div>
  );
};

export default AdminManageAssignments;
