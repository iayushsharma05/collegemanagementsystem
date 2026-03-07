import { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";

const MySection = () => {
    const [teacher, setTeacher] = useState(null);
    const [course, setCourse] = useState("");
    const [semester, setSemester] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/student/my-teacher")
            .then(res => {
                setTeacher(res.data.teacher);
                setCourse(res.data.course);
                setSemester(res.data.semester);
            })
            .catch(err => console.log(err))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="container py-5">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold mb-0">Student Dashboard</h2>
                    <small className="">
                        Your academic overview
                    </small>
                </div>
                <i className="bi bi-mortarboard fs-1 text-primary"></i>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="row g-4">
                    {[1, 2, 3].map(i => (
                        <div className="col-md-4" key={i}>
                            <div className="card shadow-sm border-0 placeholder-glow">
                                <div className="card-body">
                                    <span className="placeholder col-6 mb-2"></span>
                                    <span className="placeholder col-8"></span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Data Loaded */}
            {!loading && teacher ? (
                <div className="row g-4">

                    {/* Teacher Card */}
                    <div className="col-md-6">
                        <div className="card h-100 shadow border-0">
                            <div className="card-body">
                                <div className="d-flex align-items-center mb-3">
                                    <div className="bg-primary text-white rounded-circle p-3 me-3">
                                        <i className="bi bi-person-fill fs-4"></i>
                                    </div>
                                    <div>
                                        <p className=" small mb-1">
                                            Assigned Teacher
                                        </p>
                                        <h5 className="fw-bold mb-0">
                                            {teacher.uname}
                                        </h5>
                                    </div>
                                </div>
                                <p className=" mb-0">
                                    <i className="bi bi-envelope me-2"></i>
                                    {teacher.email}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Course Info */}
                    <div className="col-md-3">
                        <div className="card h-100 shadow border-0 text-center">
                            <div className="card-body">
                                <i className="bi bi-journal-text fs-2 text-success mb-2"></i>
                                <p className=" small mb-1">Course</p>
                                <span className="badge bg-success fs-6">
                                    {course}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Semester & Section */}
                    <div className="col-md-3">
                        <div className="card h-100 shadow border-0 text-center">
                            <div className="card-body">
                                <i className="bi bi-calendar-event fs-2 text-warning mb-2"></i>
                                <p className=" small mb-2">Semester</p>
                                <span className="badge bg-warning text-dark fs-6 mb-2">
                                    {semester}
                                </span>
                            </div>
                        </div>
                    </div>

                </div>
            ) : (
                !loading && (
                    <div className="alert alert-info text-center shadow-sm">
                        <i className="bi bi-info-circle me-2"></i>
                        No teacher assigned yet
                    </div>
                )
            )}
        </div>
    );
};

export default MySection;
