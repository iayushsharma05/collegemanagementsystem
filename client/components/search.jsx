import { useEffect, useState } from "react";
import axios from 'axios';
import { Link } from "react-router-dom";
import { NavLink } from "react-router-dom";
import '../src/assets/index.css';
import Navbar from "./Navbar";

import api from "../src/api/axiosConfig";





const Search = () => {

    // check for loged in or not 


    const [addusers, setUsers] = useState([]);
    let [searchUser, SetSearchUser] = useState("");
    const [confirmation, setConfirmation] = useState("");
    const [isError, setIsError] = useState();
    const [isLoading, setisLoading] = useState(true);






    const filteredUsers = addusers.filter(user => {
        const key = searchUser.toLowerCase().trim();

        return (
            user.username?.toLowerCase().includes(key) ||
            user.fname?.toLowerCase().includes(key) ||
            user.mail?.toLowerCase().includes(key) ||
            user.phone?.includes(key) ||
            user.dob?.trim().includes(key)
        );
    });

    axios.defaults.withCredentials = true;

    const fetchUsers = async () => {
        try {
            setisLoading(true);
            const res = await api.post(
                "http://localhost:3001/user/getallusersnew",
                {},
                { withCredentials: true }
            );
            setUsers(res.data);
        } catch (err) {
            if (err?.response?.status === 401) {
                window.location.href = "/unauthorized";
            } else {
                console.log(err);
            }
        }
        finally {
            setisLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);




    const onDeleteUser = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this User ?"
        );

        if (!confirmDelete) return; //Stop if user clicks Cancel
        window.scrollTo(0, 0);

        console.log("User Id For Delete :" + id);
        try {
            await axios.post('/user/deleteuserbyid', { userid: id });
            setConfirmation("User Deleted Success");
            console.log("User With " + id + " Deleted !");
            setIsError(false);
            fetchUsers();
            SetSearchUser("");
        }
        catch (error) {
            setConfirmation("Failed to Delete User. Please try again");
            console.log("Error ! User Not deleted" + error);
            setIsError(true);
        }
    }


    const [newupdateUser, setNewUpdate] = useState(null);
    const [copiedFname, setCopiedFname] = useState('');
    const [Updateconfirmation, setUpadteConfirmation] = useState("");
    const [isUpdateError, setIsUpadteError] = useState();


    const openEditForm = (user) => {

        window.scrollTo(0, 0);
        setNewUpdate({
            id: user._id,
            username: user.username,
            fname: user.fname,
            gender: user.gender,
            mail: user.mail,
            dob: user.dob,
            phone: user.phone,
        })
        setCopiedFname(user.fname);
    }

    const changeUpdateForm = (field, value) => {
        setNewUpdate(prev => ({ ...prev, [field]: value }))
    }


    const submitEditForm = async (e) => {
        e.preventDefault();

        if (!newupdateUser) {
            return;
        }
        try {

            const formData = new FormData();
            formData.append("id", newupdateUser.id);
            formData.append("username", newupdateUser.username);
            formData.append("fname", newupdateUser.fname);
            formData.append("gender", newupdateUser.gender);
            formData.append("mail", newupdateUser.mail);
            formData.append("phone", newupdateUser.phone);
            formData.append("dob", newupdateUser.dob);

            if (newupdateUser.profileImage) {
                formData.append("profileImage", newupdateUser.profileImage);
            }

            await axios.post('/user/updateuser', formData, {
                headers: { "Content-Type": "multipart/form-data" },
                withCredentials: true
            });
            setNewUpdate(null);
            fetchUsers();
            setUpadteConfirmation("User Updated Success");
            setIsUpadteError(false);



        } catch (error) {
            console.log("Failed To Update User" + error);
            setUpadteConfirmation("Error User Not Updated");
            setIsUpadteError(true);
        }


    }


    // new function - to be called when the user clicks on cancel form
    const cancelForm = () => {
        // empty the state
        setNewUpdate(null);
    }



    let mybutton = document.getElementById("myBtn");

    // When the user scrolls down 20px from the top of the document, show the button
    window.onscroll = function () { scrollFunction() };

    function scrollFunction() {
        if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
            mybutton.style.display = "block";
        } else {
            mybutton.style.display = "none";
        }
    }

    // When the user clicks on the button, scroll to the top of the document
    function topFunction() {
        document.body.scrollTop = 0; // For Safari
        document.documentElement.scrollTop = 0; // For Chrome, Firefox, IE and Opera
    }



    const formatDateForInput = (dob) => {
        if (!dob) return "";
        return new Date(dob).toISOString().split("T")[0];
    };




    return (
        <div className="search container-fluid px-2 ">

            <h1 className="text-center my-3">All Clients</h1>

            <Navbar />

            {/* Alerts */}
            <div className="row">
                <div className="col-12">
                    {confirmation && (
                        <p
                            className={`alert ${isError ? "alert-danger" : "alert-success"
                                } text-center`}
                        >
                            {confirmation}
                        </p>
                    )}

                    {Updateconfirmation && (
                        <p
                            className={`alert ${isUpdateError ? "alert-danger" : "alert-success"
                                } text-center`}
                        >
                            {Updateconfirmation}
                        </p>
                    )}
                </div>
            </div>

            {/* UPDATE FORM */}
            {newupdateUser && (
                <div className="editform card shadow-sm my-3 z-0">
                    <div className="card-body">

                        <p className="text-center">
                            Update Form Username : <b>{copiedFname}</b>
                        </p>

                        <form onSubmit={(e) => submitEditForm(e)}>

                            <div className="row g-3">
                                <div className="col-12 col-md-6">
                                    <label>Username</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={newupdateUser.username}
                                        onChange={(e) =>
                                            changeUpdateForm("username", e.target.value)
                                        }
                                    />
                                </div>

                                <div className="col-12 col-md-6">
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={newupdateUser.fname}
                                        onChange={(e) =>
                                            changeUpdateForm("fname", e.target.value)
                                        }
                                    />
                                </div>

                                <div className="col-12 col-md-6">
                                    <label>Gender</label>
                                    <select
                                        className="form-select"
                                        value={newupdateUser.gender}
                                        onChange={(e) =>
                                            changeUpdateForm("gender", e.target.value)
                                        }
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="prefer not to answer">
                                            Prefer not to answer
                                        </option>
                                    </select>
                                </div>

                                <div className="col-12 col-md-6">
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        value={newupdateUser.mail}
                                        onChange={(e) =>
                                            changeUpdateForm("mail", e.target.value)
                                        }
                                    />
                                </div>

                                <div className="col-12 col-md-6">
                                    <label>Phone</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        value={newupdateUser.phone}
                                        onChange={(e) =>
                                            changeUpdateForm("phone", e.target.value)
                                        }
                                    />
                                </div>

                                <div className="col-12 col-md-6">
                                    <label>Date of Birth</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={formatDateForInput(newupdateUser.dob)}
                                        onChange={(e) =>
                                            changeUpdateForm("dob", e.target.value)
                                        }
                                    />
                                </div>

                                <div className="col-12">
                                    <label>Profile Image</label>
                                    <input
                                        type="file"
                                        className="form-control"
                                        accept="image/*"
                                        onChange={(e) =>
                                            setNewUpdate((prev) => ({
                                                ...prev,
                                                profileImage: e.target.files[0]
                                            }))
                                        }
                                    />
                                </div>

                                <div className="col-12 d-flex flex-column flex-md-row gap-2">
                                    <button type="submit" className="btn btn-success">
                                        Save Changes
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-danger"
                                        onClick={cancelForm}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Loading */}
            {isLoading && (
                <div className="text-center my-4">
                    <div className="spinner-border text-primary" />
                    <p className="mt-2">Please wait, loading users...</p>
                </div>
            )}

            {/* TABLE */}
            {!isLoading && filteredUsers.length > 0 && (
                <div className="table-responsive my-3">
                    <table className="table table-hover table-sm align-middle">
                        <thead>
                            <tr>
                                <th>Sr</th>
                                <th>Username</th>
                                <th>Delete</th>
                                <th>Update</th>
                                <th>Profile</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map((user, index) => (
                                <tr key={user._id}>
                                    <td>{index + 1}</td>
                                    <td>{user.username}</td>
                                    <td>
                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() => onDeleteUser(user._id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                    <td>
                                        <button
                                            className="btn btn-dark btn-sm"
                                            onClick={() => openEditForm(user)}
                                        >
                                            Update
                                        </button>
                                    </td>
                                    <td>
                                        <Link
                                            to={`/user/${user._id}`}
                                            className="btn btn-success btn-sm"
                                        >
                                            View
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* NO RESULTS */}
            {filteredUsers.length === 0 && searchUser && (
                <div className="text-center my-4">
                    <h4>
                        Oops! No results for <b>{searchUser}</b>
                    </h4>
                    <i>Search by username, name, email, phone, or DOB</i>
                </div>
            )}

            {/* SEARCH BAR */}
            <nav className="searchnav sticky-bottom p-2 ">
                <input
                    className="form-control"
                    type="search"
                    placeholder="Search user..."
                    value={searchUser}
                    title="Search Here using Name ,Username ,Phone ,EMail ,DOB......."
                    onChange={(e) => SetSearchUser(e.target.value)}
                />
            </nav>

            <button onClick={topFunction} id="myBtn">
                Top
            </button>
        </div>
    );
};

export default Search;
