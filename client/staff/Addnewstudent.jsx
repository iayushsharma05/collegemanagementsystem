import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const Addnewstudent = () => {

    const [students, setStudents] = useState([]);
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const staffId = localStorage.getItem("userId");

    // 🔹 Fetch students (same course only)
    useEffect(() => {
        setLoading(true);

        api.get("/staff/all-students")
            .then((res) => {
                setStudents(res.data);

                // ✅ Preselect current staff students
                const assigned = res.data
                    .filter(s => s.assignedStaff?._id === staffId)
                    .map(s => s._id);

                setSelectedStudents(assigned);
            })
            .catch((err) => console.log(err))
            .finally(() => setLoading(false));

    }, [staffId]);

    // 🔹 Checkbox
    const handleSelect = (e) => {
        const id = e.target.value;

        if (e.target.checked) {
            setSelectedStudents(prev => [...prev, id]);
        } else {
            setSelectedStudents(prev =>
                prev.filter(studentId => studentId !== id)
            );
        }
    };

    // 🔹 Assign / Change teacher
    const assignStudents = () => {
        setSaving(true);

        api.post("/staff/assign-students", {
            studentIds: selectedStudents
        })
            .then((res) => {
                setMessage(res.data.message);
            })
            .catch(() => {
                setMessage("Error updating students");
            })
            .finally(() => setSaving(false));
    };

    return (
        <div className="container mt-4">
            <h4 className="mb-3">Manage Students (Same Course)</h4>

            {/* 🔄 Loading */}
            {loading && (
                <div className="text-center my-5">
                    <div className="spinner-border text-primary"></div>
                    <p>Loading students...</p>
                </div>
            )}

            {/* ❌ Empty */}
            {!loading && students.length === 0 && (
                <p>No students found</p>
            )}

            {/* ✅ Table */}
            {!loading && students.length > 0 && (
                <div className="table-responsive">
                    <table className="table table-bordered table-hover">
                        <thead className="table-dark">
                            <tr>
                                <th>Select</th>
                                <th>Roll No</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Course</th>
                                <th>Semester</th>
                                <th>Assigned Teacher</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {students.map((student) => (
                                <tr key={student._id}>
                                    <td>
                                        <input
                                            type="checkbox"
                                            value={student._id}
                                            checked={selectedStudents.includes(student._id)}
                                            onChange={handleSelect}
                                        />
                                    </td>

                                    <td>{student.rno}</td>
                                    <td>{student.uname}</td>
                                    <td>{student.email}</td>
                                    <td>{student.course}</td>
                                    <td>{student.semester}</td>

                                    {/* 👇 Assigned teacher */}
                                    <td>
                                        {student.assignedStaff
                                            ? student.assignedStaff.uname
                                            : "None"}
                                    </td>

                                    {/* 👇 Status */}
                                    <td>
                                        {student.assignedStaff ? (
                                            <span className="badge bg-success">
                                                Assigned
                                            </span>
                                        ) : (
                                            <span className="badge bg-danger">
                                                Not Assigned
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* 🔘 Button */}
            <button
                className="btn btn-primary mt-3"
                onClick={assignStudents}
                disabled={saving || loading}
            >
                {saving ? "Updating..." : "Update Students"}
            </button>

            {/* 💬 Message */}
            {message && (
                <div className="alert alert-info mt-3">
                    {message}
                </div>
            )}
        </div>
    );
};

export default Addnewstudent;