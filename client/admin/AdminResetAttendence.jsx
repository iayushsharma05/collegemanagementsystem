import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import api from "../src/api/axiosConfig";


const AdminAttendanceReset = () => {

    const [courses, setCourses] = useState([]);
    const [semesters, setSemesters] = useState([]);

    const [course, setCourse] = useState("");
    const [semester, setSemester] = useState("");

    const [deletedCount, setDeletedCount] = useState(null);

    // ================= FETCH COURSES + SEMESTERS =================

    useEffect(() => {

        const fetchData = async () => {

            try {

                const res = await api.get(
                    "http://localhost:3001/admin/course-semesters",
                    { withCredentials: true }
                );

                setCourses(res.data.courses || []);
                setSemesters(res.data.semesters || []);

            } catch (error) {

                console.log(error);

            }

        };

        fetchData();

    }, []);

    // ================= RESET ALL =================

    const resetAll = async () => {

        if (!window.confirm("Delete ALL attendance?")) return;

        try {

            const res = await api.delete(
                "http://localhost:3001/admin/reset-all-attendance",
                { withCredentials: true }
            );

            setDeletedCount(res.data.deletedCount);

           toast.success(`Deleted ${res.data.deletedCount} attendance records`);

        } catch {

            toast.error("Error deleting attendance");

        }

    };

    // ================= RESET COURSE =================

    const resetCourse = async () => {

        try {

            const res = await api.delete(
                "http://localhost:3001/admin/reset-course-attendance",
                {
                    data: { course, semester },
                    withCredentials: true
                }
            );

            setDeletedCount(res.data.deletedCount);

            toast.success(`Deleted ${res.data.deletedCount} attendance records`);

        } catch {

            toast.error("Error resetting course");

        }

    };

    return (

        <div className="container py-5">

            <ToastContainer position="top-center" />

            <h3 className="fw-bold mb-4">
                Admin Attendance Reset
            </h3>

            {/* RESET ALL */}

            <div className="card shadow p-4 mb-4">

                <h5 className="text-danger">
                    Reset Entire Attendance
                </h5>

                <button
                    className="btn btn-danger"
                    onClick={resetAll}
                >
                    Delete All Attendance
                </button>

            </div>

            {/* RESET COURSE */}

            <div className="card shadow p-4 mb-4">

                <h5>Reset Course Attendance</h5>

                <div className="row g-2">

                    <div className="col-md-4">

                        <select
                            className="form-select"
                            value={course}
                            onChange={(e) => setCourse(e.target.value)}
                        >
                            <option value="">Select Course</option>

                            {courses.map((c, i) => (
                                <option key={i} value={c}>
                                    {c}
                                </option>
                            ))}

                        </select>

                    </div>

                    <div className="col-md-4">

                        <select
                            className="form-select"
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

                    <div className="col-md-4">

                        <button
                            className="btn btn-warning w-100"
                            onClick={resetCourse}
                        >
                            Reset Course
                        </button>

                    </div>

                </div>

            </div>

            {/* SHOW RESET COUNT */}

            {deletedCount !== null && (

                <div className="alert alert-success">

                    <b>{deletedCount}</b> attendance records were deleted.

                </div>

            )}

        </div>

    );

};

export default AdminAttendanceReset;
