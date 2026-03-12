import React, { useEffect, useState } from "react";
import api from "../src/api/axiosConfig";
import { toast, ToastContainer } from "react-toastify";

const AdminUpdateUsers = () => {

    const [role, setRole] = useState("student");
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [updateLoading, setUpdateLoading] = useState(false);

    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({});
    const [search, setSearch] = useState("");

    const API = "http://localhost:3001";

    // ================= FETCH USERS =================
    const fetchUsers = async () => {

        try {

            setLoading(true);

            const res = await api.get(
                `${API}/admin/users/${role}`,
                { withCredentials: true }
            );

            setUsers(res.data || []);

        } catch (error) {

            console.log(error);
            toast.error("Error fetching users");

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {
        fetchUsers();
    }, [role]);



    // ================= EDIT USER =================
    const handleEdit = async (id) => {

        try {

            const res = await api.get(
                `${API}/admin/user/${id}`,
                { withCredentials: true }
            );

            window.scrollTo({
                top: 0,
                behavior: 'smooth' // For a smooth scrolling animation
            });

            setEditingUser(id);
            setFormData(res.data || {});

        } catch (error) {

            console.log(error);
            toast.error("Error loading user");

        }

    };



    // ================= UPDATE USER =================
    const handleUpdate = async () => {

        if (!formData.uname || !formData.email) {
            toast.warning("Name and Email are required");
            return;
        }

        try {

            setUpdateLoading(true);

            await api.put(
                `${API}/admin/user/${editingUser}`,
                {
                    uname: formData.uname,
                    email: formData.email,
                    course: formData.course,
                    semester: formData.semester,
                    status: formData.status
                },
                { withCredentials: true }
            );

            toast.success("User updated successfully");

            setEditingUser(null);
            setFormData({});

            fetchUsers();

        } catch (error) {

            console.log(error);
            toast.error(error?.response?.data?.message || "Update failed");

        } finally {

            setUpdateLoading(false);

        }

    };



    // ================= SEARCH FILTER =================
    const filteredUsers = users.filter((u) =>
        u?.uname?.toLowerCase().includes(search.toLowerCase())
    );



    return (

        <div className="container-fluid p-4">

            {/* EDIT FORM MODAL STYLE */}

            {editingUser && (

                <div className="card shadow mt-4 border-warning">

                    <div className="card-body">

                        <h5 className="mb-3">Edit User</h5>

                        <input
                            className="form-control mb-3"
                            placeholder="Name"
                            value={formData.uname || ""}
                            onChange={(e) =>
                                setFormData({ ...formData, uname: e.target.value })
                            }
                        />

                        <input
                            className="form-control mb-3"
                            placeholder="Email"
                            value={formData.email || ""}
                            onChange={(e) =>
                                setFormData({ ...formData, email: e.target.value })
                            }
                        />

                        <input
                            className="form-control mb-3"
                            placeholder="Course"
                            value={formData.course || ""}
                            onChange={(e) =>
                                setFormData({ ...formData, course: e.target.value })
                            }
                        />

                        <input
                            className="form-control mb-3"
                            placeholder="Semester"
                            value={formData.semester || ""}
                            disabled={!formData.semester}
                            onChange={(e) =>
                                setFormData({ ...formData, semester: e.target.value })
                            }
                        />

                        <select
                            className="form-select mb-3"
                            value={formData.status || "active"}
                            onChange={(e) =>
                                setFormData({ ...formData, status: e.target.value })
                            }
                        >
                            <option value="active">Active</option>
                            <option value="graduated">Graduated</option>
                        </select>

                        <div className="d-flex gap-2">

                            <button
                                className="btn btn-secondary"
                                onClick={() => setEditingUser(null)}
                            >
                                Cancel
                            </button>

                            <button
                                className="btn btn-success"
                                onClick={handleUpdate}
                                disabled={updateLoading}
                            >
                                {updateLoading ? "Updating..." : "Update"}
                            </button>

                        </div>

                    </div>

                </div>

            )}
            <hr />


            <ToastContainer position="top-center" />

            {/* HEADER */}

            <div className="d-flex justify-content-between align-items-center mb-4">

                <h3 className="fw-bold">User Management</h3>

                <select
                    className="form-select w-auto"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                >
                    <option value="student">Students</option>
                    <option value="staff">Staff</option>
                </select>

            </div>



            {/* SEARCH */}

            <div className="card shadow-sm mb-4">

                <div className="card-body">

                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search user by name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                </div>

            </div>



            {/* USERS TABLE */}

            <div className="card shadow-sm">

                <div className="card-body">

                    {loading ? (

                        <div className="text-center py-5">
                            <div className="spinner-border text-primary"></div>
                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table table-hover align-middle text-center">

                                <thead className="table-dark">

                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Course</th>
                                        <th>Semester</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {filteredUsers.length > 0 ? (

                                        filteredUsers.map((user) => (

                                            <tr key={user._id}>

                                                <td className="fw-semibold">{user.uname}</td>
                                                <td>{user.email}</td>
                                                <td>{user.course}</td>
                                                <td>{user.semester}</td>

                                                <td>

                                                    <span
                                                        className={`badge ${user.status === "graduated"
                                                                ? "bg-success"
                                                                : "bg-primary"
                                                            }`}
                                                    >
                                                        {user.status}
                                                    </span>

                                                </td>

                                                <td>

                                                    <button
                                                        className="btn btn-outline-warning btn-sm"
                                                        onClick={() => handleEdit(user._id)}
                                                    >
                                                        Edit
                                                    </button>

                                                </td>

                                            </tr>

                                        ))

                                    ) : (

                                        <tr>
                                            <td colSpan="6">No users found</td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>



        </div>

    );

};

export default AdminUpdateUsers;
