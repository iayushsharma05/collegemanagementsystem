import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const Addnewstudent = () => {

    const [students, setStudents] = useState([]);
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true); // 🔹 loading state

    // 🔹 Fetch all students
    useEffect(() => {
        setLoading(true);
        api.get("/staff/all-students")
            .then((res) => {
                setStudents(res.data);
            })
            .catch((err) => {
                console.log(err);   
            })
            .finally(() => {
                setLoading(false); // 🔹 stop loading
            });
    }, []);

    // 🔹 Handle checkbox selection
    const handleSelect = (e) => {
        const id = e.target.value;

        if (e.target.checked) {
            setSelectedStudents([...selectedStudents, id]);
        } else {
            setSelectedStudents(
                selectedStudents.filter((studentId) => studentId !== id)
            );
        }
    };

    // 🔹 Assign students
    const assignStudents = () => {
        api.post("/staff/assign-students", {
            studentIds: selectedStudents
        })
            .then(() => {
                setMessage("Students assigned successfully!");
            })
            .catch(() => {
                setMessage("Error assigning students");
            });
    };

    return (
        <div className="container mt-4">
            <h4 className="mb-3">Select Students to Add</h4>

            {/* 🔹 Loading Spinner */}
            {loading && (
                <div className="text-center my-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2 text-muted">Fetching students...</p>
                </div>
            )}

            {/* 🔹 After Loading */}
            {!loading && students.length === 0 && (
                <p className="text-muted">No students found</p>
            )}

            {!loading && students.length > 0 && (
                <div className="table-responsive">
                    <table className="table table-bordered table-hover align-middle">
                        <thead className="table-dark">
                            <tr>
                                <th>Select</th>
                                <th>Roll No</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Course</th>
                                <th>Semester</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((student) => (
                                <tr key={student._id}>
                                    <td className="text-center">
                                        <input
                                            type="checkbox"
                                            value={student._id}
                                            onChange={handleSelect}
                                            checked={selectedStudents.includes(student._id)}
                                        />
                                    </td>
                                    <td>{student.rno}</td>
                                    <td>{student.uname}</td>
                                    <td>{student.email}</td>
                                    <td>{student.course}</td>
                                    <td>{student.semester}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <button
                className="btn btn-primary mt-3"
                onClick={assignStudents}
                disabled={selectedStudents.length === 0 || loading}
            >
                Save Selected Students
            </button>

            {message && <p className="mt-3 fw-bold">{message}</p>}
        </div>
    );
};

export default Addnewstudent;
