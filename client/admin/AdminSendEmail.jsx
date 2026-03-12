import React, { useState, useEffect } from "react";
import api from "../src/api/axiosConfig";



const AdminSendMail = () => {

  const [receiverType, setReceiverType] = useState("");
  const [sendTo, setSendTo] = useState("allStudents");

  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);

  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");

  const [subject, setSubject] = useState("");
  const [heading, setHeading] = useState("");
  const [message, setMessage] = useState("");

  const [image, setImage] = useState(null);
  const [pdf, setPdf] = useState(null);   // ⭐ NEW

  const [loading, setLoading] = useState(false);

  // ================= FETCH COURSES =================
  useEffect(() => {

    const fetchCourses = async () => {

      try {

        const res = await api.get(
          "http://localhost:3001/admin/all-courses",
          { withCredentials: true }
        );

        setCourses(res.data);

      } catch (error) {

        console.error(error);

      }

    };

    fetchCourses();

  }, []);

  // ================= FETCH SEMESTERS =================
  useEffect(() => {

    if (!course) return;

    const fetchSemesters = async () => {

      try {

        const res = await api.get(
          `http://localhost:3001/admin/semesters-by-course?course=${course}`,
          { withCredentials: true }
        );

        setSemesters(res.data);

      } catch (error) {

        console.error(error);

      }

    };

    fetchSemesters();

  }, [course]);

  // ================= SEND EMAIL =================
  const sendMail = async (e) => {

    e.preventDefault();

    try {

      setLoading(true);

      const formData = new FormData();

      formData.append("sendTo", sendTo);
      formData.append("course", course);
      formData.append("semester", semester);

      formData.append("subject", subject);
      formData.append("heading", heading);
      formData.append("message", message);

      if (image) {
        formData.append("image", image);
      }

      if (pdf) {               // ⭐ NEW
        formData.append("pdf", pdf);
      }

      await api.post(
        "http://localhost:3001/admin/send-mail",
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      alert("Email sent successfully");

      setSubject("");
      setHeading("");
      setMessage("");
      setImage(null);
      setPdf(null);

    } catch (error) {

      console.error(error);
      alert("Error sending email " + error);

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="container">

      <h3 className="text-center mb-4">
        📧 Send Official Announcement
      </h3>

      {/* ================= SELECT RECEIVER TYPE ================= */}

      {!receiverType && (

        <div className="text-center mb-4">

          <button
            className="btn btn-primary me-3"
            onClick={() => {
              setReceiverType("student");
              setSendTo("allStudents");
            }}
          >
            Send to Students
          </button>

          <button
            className="btn btn-success"
            onClick={() => {
              setReceiverType("staff");
              setSendTo("allStaff");
            }}
          >
            Send to Staff
          </button>

        </div>

      )}

      {/* ================= EMAIL FORM ================= */}

      {receiverType && (

        <form onSubmit={sendMail} className="card p-4 shadow">

          {/* SEND TO OPTIONS */}

          <div className="mb-3">

            <small>Send To</small>

            <select
              className="form-select"
              value={sendTo}
              onChange={(e) => setSendTo(e.target.value)}
            >

              {receiverType === "student" && (
                <>
                  <option value="allStudents">All Students</option>
                  <option value="courseStudents">Students by Course</option>
                  <option value="semesterStudents">
                    Students by Course + Semester
                  </option>
                </>
              )}

              {receiverType === "staff" && (
                <>
                  <option value="allStaff">All Staff</option>
                  <option value="courseStaff">Staff by Course</option>
                </>
              )}

            </select>

          </div>

          {/* COURSE */}

          {(sendTo === "courseStudents" ||
            sendTo === "semesterStudents" ||
            sendTo === "courseStaff") && (

            <div className="mb-3">

              <small>Select Course</small>

              <select
                className="form-select"
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  setSemester("");
                }}
              >

                <option value="">Select Course</option>

                {courses.map((c, index) => (

                  <option key={index} value={c}>
                    {c}
                  </option>

                ))}

              </select>

            </div>

          )}

          {/* SEMESTER */}

          {sendTo === "semesterStudents" && (

            <div className="mb-3">

              <small>Select Semester</small>

              <select
                className="form-select"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              >

                <option value="">Select Semester</option>

                {semesters.map((sem, index) => (

                  <option key={index} value={sem}>
                    Semester {sem}
                  </option>

                ))}

              </select>

            </div>

          )}

          {/* SUBJECT */}

          <div className="mb-3">

            <small>Email Subject</small>

            <input
              type="text"
              className="form-control"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />

          </div>

          {/* HEADING */}

          <div className="mb-3">

            <small>Email Heading</small>

            <input
              type="text"
              className="form-control"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
            />

          </div>

          {/* MESSAGE */}

          <div className="mb-3">

            <small>Email Message</small>

            <textarea
              className="form-control"
              rows="6"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />

          </div>

          {/* IMAGE */}

          <div className="mb-3">

            <small>Attach Image (Optional)</small>

            <input
              type="file"
              className="form-control"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
            />

          </div>

          {/* PDF ATTACHMENT */}

          <div className="mb-3">

            <small>Attach PDF (Optional)</small>

            <input
              type="file"
              className="form-control"
              accept="application/pdf"
              onChange={(e) => setPdf(e.target.files[0])}
            />

          </div>

          {/* SEND BUTTON */}

          <button
            className="btn btn-primary w-100"
            disabled={loading}
          >

            {loading ? "Sending..." : "Send Email"}

          </button>

        </form>

      )}

    </div>

  );

};

export default AdminSendMail;
