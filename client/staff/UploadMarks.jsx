import React, { useEffect, useState } from "react";
import axios from "axios";
import API from "../../src/api.js";

const UploadMarks = () => {

  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [subject, setSubject] = useState("");
  const [marks, setMarks] = useState("");
  const [examType, setExamType] = useState("Internal");

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {

    try {

      const res = await axios.get(
        `${API}/staff/my-students`,
        { withCredentials: true }
      );

      setStudents(res.data);

    } catch (error) {
      console.log(error);
    }

  };

  const uploadMarks = async () => {

    if (!studentId || !subject || !marks) {
      alert("Please fill all fields");
      return;
    }

    try {

      const res = await axios.post(
        `${API}/staff/upload-marks`,
        {
          studentId,
          subject,
          marks,
          examType
        },
        { withCredentials: true }
      );

      alert(res.data.message);

      setStudentId("");
      setSubject("");
      setMarks("");

    } catch (error) {

      alert(error.response?.data?.message || "Error uploading marks");

    }

  };

  return (

    <div style={{ padding: "30px" }}>

      <h2>Upload Student Marks</h2>

      <div style={{ marginTop: "20px" }}>

        <label>Select Student</label>
        <br />

        <select
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
        >
          <option value="">Select</option>

          {students.map((s) => (
            <option key={s._id} value={s._id}>
              {s.uname} ({s.rno})
            </option>
          ))}

        </select>

      </div>

      <div style={{ marginTop: "15px" }}>

        <label>Subject</label>
        <br />

        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />

      </div>

      <div style={{ marginTop: "15px" }}>

        <label>Marks</label>
        <br />

        <input
          type="number"
          value={marks}
          onChange={(e) => setMarks(e.target.value)}
        />

      </div>

      <div style={{ marginTop: "15px" }}>

        <label>Exam Type</label>
        <br />

        <select
          value={examType}
          onChange={(e) => setExamType(e.target.value)}
        >

          <option value="Internal">Internal</option>
          <option value="Midterm">Midterm</option>
          <option value="Final">Final</option>

        </select>

      </div>

      <button
        onClick={uploadMarks}
        style={{ marginTop: "20px", padding: "10px 20px" }}
      >
        Upload Marks
      </button>

    </div>

  );

};

export default UploadMarks;