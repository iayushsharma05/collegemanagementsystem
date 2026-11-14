import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import api from "../src/api/axiosConfig";

const AdminPendingUsers = () => {

  const [students, setStudents] = useState([]);
  const [staff, setStaff] = useState([]);
  const [view, setView] = useState("students");
  const [loading, setLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState(null);
  const [actionError, setActionError] = useState("");

  const fetchStudents = async () => {
    const res = await api.get("/admin/pending-students");
    setStudents(res.data);
  };

  const fetchStaff = async () => {
    const res = await api.get("/admin/pending-staff");
    setStaff(res.data);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchStudents(), fetchStaff()]);
    } catch (error) {
      console.log(error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const approveUser = async (id) => {
    await updateUserStatus(id, "approve");
  };

  const rejectUser = async (id) => {
    await updateUserStatus(id, "reject");
  };

  const updateUserStatus = async (id, action) => {
    setPendingAction(id);
    setActionError("");
    try {
      await api.put(`/admin/${action}-user/${id}`);
      await fetchData();
    } catch (error) {
      setActionError(error.response?.data?.message || `Unable to ${action} user.`);
    } finally {
      setPendingAction(null);
    }
  };

  // DOWNLOAD STUDENT EXCEL
  const downloadStudentsExcel = () => {

    const studentData = students.map((u) => ({
      Name: u.name,
      Username: u.uname,
      Email: u.email,
      Course: u.course,
      Semester: u.semester,
      Photo: u.photo ? `${u.photo}` : "No Photo",
      Document: u.documents ? `${u.documents}` : "No Document"
    }));

    const worksheet = XLSX.utils.json_to_sheet(studentData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array"
    });

    const data = new Blob([excelBuffer], {
      type: "application/octet-stream"
    });

    saveAs(data, "Pending_Students.xlsx");
  };

  // DOWNLOAD STAFF EXCEL
  const downloadStaffExcel = () => {

    const staffData = staff.map((u) => ({
      Name: u.name,
      Username: u.uname,
      Email: u.email,
      Department: u.course,
      Photo: u.photo ? `${u.photo}` : "No Photo"
    }));

    const worksheet = XLSX.utils.json_to_sheet(staffData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Staff");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array"
    });

    const data = new Blob([excelBuffer], {
      type: "application/octet-stream"
    });

    saveAs(data, "Pending_Staff.xlsx");
  };

  return (

    <div className="container-fluid p-4">

      <div className="d-flex justify-content-between align-items-center mb-4">

        <div>
          <h3 className="fw-bold">Pending User Approvals</h3>
          <p className="text-muted mb-0">Approve or reject new registrations</p>
        </div>

        <div className="d-flex gap-2">

          <button
            className="btn btn-primary shadow-sm"
            onClick={downloadStudentsExcel}
          >
            🎓 Students Excel
          </button>

          <button
            className="btn btn-warning shadow-sm"
            onClick={downloadStaffExcel}
          >
            👨‍🏫 Staff Excel
          </button>

        </div>

      </div>

      <div className="card border-0 shadow-lg rounded-4">

        <div className="card-body">

          {actionError && <div className="alert alert-danger" role="alert">{actionError}</div>}

          <div className="d-flex gap-3 mb-4">

            <button
              className={`btn ${view === "students" ? "btn-primary" : "btn-light"} shadow-sm`}
              onClick={() => setView("students")}
            >
              🎓 Students ({students.length})
            </button>

            <button
              className={`btn ${view === "staff" ? "btn-warning text-dark" : "btn-light"} shadow-sm`}
              onClick={() => setView("staff")}
            >
              👨‍🏫 Staff ({staff.length})
            </button>

          </div>

          {loading && (
            <div className="text-center p-5">
              <div className="spinner-border text-primary"></div>
              <p className="mt-3 text-muted">Loading pending users...</p>
            </div>
          )}

          {/* STUDENTS */}
          {!loading && view === "students" && (

            students.length === 0 ? (

              <div className="alert alert-info text-center">
                No pending student requests
              </div>

            ) : (

              <div className="table-responsive">

                <table className="table align-middle">

                  <thead className="table-light">
                    <tr>
                      <th>Student</th>
                      <th>Email</th>
                      <th>Course</th>
                      <th>Semester</th>
                      <th>Document</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>

                    {students.map((user) => (

                      <tr key={user._id}>

                        <td className="d-flex align-items-center gap-3">

                          {user.photo ? (
                            <img
                              src={user.photo}
                              style={{
                                width: 50,
                                height: 50,
                                objectFit: "cover",
                                borderRadius: "50%"
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 50,
                                height: 50,
                                borderRadius: "50%",
                                background: "#ddd",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                              }}
                            >
                              👤
                            </div>
                          )}

                          <div>
                            <div className="fw-semibold">{user.name}</div>
                            <small className="text-muted">@{user.uname}</small>
                          </div>

                        </td>

                        <td>{user.email}</td>

                        <td>
                          <span className="badge bg-info">
                            {user.course}
                          </span>
                        </td>

                        <td>{user.semester}</td>

                        <td>
                          {user.documents ? (
                            <a
                              href={user.documents}
                              target="_blank"
                              className="btn btn-sm btn-outline-primary"
                            >
                              View
                            </a>
                          ) : "-"}
                        </td>

                        <td>

                          <div className="d-flex gap-2">

                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => approveUser(user._id)}
                              disabled={pendingAction === user._id}
                            >
                              {pendingAction === user._id ? "Saving..." : "Approve"}
                            </button>

                            <button
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => rejectUser(user._id)}
                              disabled={pendingAction === user._id}
                            >
                              {pendingAction === user._id ? "Saving..." : "Reject"}
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )

          )}

          {/* STAFF */}
          {!loading && view === "staff" && (

            staff.length === 0 ? (

              <div className="alert alert-info text-center">
                No pending staff requests
              </div>

            ) : (

              <div className="table-responsive">

                <table className="table align-middle">

                  <thead className="table-light">
                    <tr>
                      <th>Staff</th>
                      <th>Email</th>
                      <th>Department</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>

                    {staff.map((user) => (

                      <tr key={user._id}>

                        <td className="d-flex align-items-center gap-3">

                          {user.photo ? (
                            <img
                              src={user.photo}
                              style={{
                                width: 50,
                                height: 50,
                                objectFit: "cover",
                                borderRadius: "50%"
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 50,
                                height: 50,
                                borderRadius: "50%",
                                background: "#ddd",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                              }}
                            >
                              👤
                            </div>
                          )}

                          <div>
                            <div className="fw-semibold">{user.name}</div>
                            <small className="text-muted">@{user.uname}</small>
                          </div>

                        </td>

                        <td>{user.email}</td>

                        <td>
                          <span className="badge bg-warning text-dark">
                            {user.course}
                          </span>
                        </td>

                        <td>

                          <div className="d-flex gap-2">

                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => approveUser(user._id)}
                              disabled={pendingAction === user._id}
                            >
                              {pendingAction === user._id ? "Saving..." : "Approve"}
                            </button>

                            <button
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => rejectUser(user._id)}
                              disabled={pendingAction === user._id}
                            >
                              {pendingAction === user._id ? "Saving..." : "Reject"}
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )

          )}

        </div>
      </div>

    </div>

  );
};

export default AdminPendingUsers;
