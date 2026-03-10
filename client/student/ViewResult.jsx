import React, { useEffect, useState } from "react";
import axios from "axios";
import API from "../src/api.js";

const MyMarks = () => {

  const [marks, setMarks] = useState([]);

  useEffect(() => {
    fetchMarks();
  }, []);

  const fetchMarks = async () => {

    try {

      const res = await axios.get(
        `${API}/student/my-marks`,
        { withCredentials: true }
      );

      setMarks(res.data);

    } catch (error) {

      console.log(error);

    }

  };

  return (

    <div style={{ padding: "30px" }}>

      <h2>My Marks</h2>

      <table
        border="1"
        cellPadding="10"
        style={{ marginTop: "20px", width: "100%" }}
      >

        <thead>

          <tr>
            <th>Subject</th>
            <th>Marks</th>
            <th>Exam Type</th>
            <th>Uploaded By</th>
            <th>Date</th>
          </tr>

        </thead>

        <tbody>

          {marks.length === 0 ? (

            <tr>
              <td colSpan="5">No marks uploaded yet</td>
            </tr>

          ) : (

            marks.map((m) => (

              <tr key={m._id}>

                <td>{m.subject}</td>
                <td>{m.marks}</td>
                <td>{m.examType}</td>
                <td>{m.staffId?.uname}</td>
                <td>
                  {new Date(m.createdAt).toLocaleDateString()}
                </td>

              </tr>

            ))

          )}

        </tbody>

      </table>

    </div>

  );

};

export default MyMarks;