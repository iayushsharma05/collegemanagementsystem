import React, { useEffect, useMemo, useState } from "react";
import api from "../src/api/axiosConfig";
import { toast, ToastContainer } from "react-toastify";

const UploadMarks = () => {

  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [marks, setMarks] = useState({});
  const [maxMarks, setMaxMarks] = useState("");
  const [loading, setLoading] = useState(true);
  const [examType, setExamType] = useState("");

  const [isUploading, setIsUploading] = useState(false);
  const [isFetchingMarks, setIsFetchingMarks] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  // fetch marks when examType changes
  useEffect(() => {

    if (selectedClass && examType) {
      fetchExistingMarks(selectedClass);
    }

  }, [examType]);

  // 🔥 Faster subject rendering
  const uniqueSubjects = useMemo(() => {

    return [
      ...new Map(
        classes.map(item => [
          item.subject + "-" + item.course + "-" + item.semester,
          item
        ])
      ).values()
    ];

  }, [classes]);

  const fetchClasses = async () => {

    try {

      setLoading(true);

      const res = await api.get("/staff/my-classes");

      setClasses(res.data);

    } catch (err) {

      console.log(err);

    } finally {

      setLoading(false);

    }

  };

  const handleMarksChange = (studentId, value) => {

    setMarks(prev => ({
      ...prev,
      [studentId]: value
    }));

  };

  const fetchExistingMarks = async (cls) => {

    try {

      setIsFetchingMarks(true);

      const res = await api.get("/marks/by-class", {
        params: {
          subject: cls.subject,
          course: cls.course,
          semester: cls.semester,
          examType: examType
        }
      });

      const marksObj = {};
      let max = "";

      res.data.forEach((m) => {

        marksObj[m.studentId] = m.marks;

        if (!max) max = m.maxMarks;

      });

      setMarks(marksObj);
      setMaxMarks(max);

    } catch (error) {

      console.log(error);

    } finally {

      setIsFetchingMarks(false);

    }

  };

  const submitMarks = async () => {

    if (!maxMarks) {
      toast.error("Enter maximum marks");
      return;
    }

    if (!examType) {
      toast.error("Please select exam type");
      return;
    }

    try {

      setIsUploading(true);

      const payload = selectedClass.students.map(student => ({
        studentId: student._id,
        subject: selectedClass.subject,
        course: selectedClass.course,
        semester: selectedClass.semester,
        examType: examType,
        marks: marks[student._id] || 0,
        maxMarks
      }));

      await api.post("/marks/upload/bulk", payload);

      toast.success("Marks uploaded successfully");

    } catch (error) {

      toast.error("Upload failed");
      console.log(error);

    } finally {

      setIsUploading(false);

    }

  };

  return (

    <div className="container mt-5">

      <ToastContainer position="top-center" />

      <h3 className="text-center mb-4">
        Upload Student Marks
      </h3>

      {/* Loading Classes */}

      {loading && (

        <div className="text-center mt-5">

          <div className="spinner-border text-primary"></div>
          <p>Loading classes...</p>

        </div>

      )}

      {/* No Classes */}

      {!loading && uniqueSubjects.length === 0 && (

        <div className="text-center mt-5">

          <h5 className="text-muted">
            No Classes Assigned
          </h5>

        </div>

      )}

      {/* Subject Cards */}

      {!loading && uniqueSubjects.length > 0 && (

        <div className="row">

          {uniqueSubjects.map((cls, i) => (

            <div className="col-md-4 mb-3" key={i}>

              <div
                className={`card p-3 shadow btn-success text-light ${
                  selectedClass?.subject === cls.subject
                    ? "border-primary border-3"
                    : ""
                }`}
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setSelectedClass(cls);
                  setMarks({});
                  setMaxMarks("");
                  setExamType("");
                }}
              >

                <h5>{cls.subject}</h5>

                <small>
                  {cls.course} Semester {cls.semester}
                </small>

              </div>

            </div>

          ))}

        </div>

      )}

      {/* Student List */}

      {selectedClass && (

        <div className="card shadow p-4 mt-4">

          <h5 className="mb-3 text-center">
            {selectedClass.subject} Students
          </h5>

          <div className="mb-3">

            <small>Maximum Marks</small>

            <input
              type="number"
              className="form-control"
              value={maxMarks}
              onChange={(e) => setMaxMarks(e.target.value)}
            />

          </div>

          <div className="mb-3">

            <small>Exam Type</small>

            <select
              className="form-control"
              value={examType}
              onChange={(e) => {
                setExamType(e.target.value);
                setMarks({});
              }}
            >

              <option value="" disabled>Select Exam Type</option>
              <option value="MST1">MST 1</option>
              <option value="MST2">MST 2</option>
              <option value="Final">Final Exam</option>

            </select>

          </div>

          {/* Fetching Previous Marks Loader */}

          {isFetchingMarks && (

            <div className="text-center mb-3">

              <div className="spinner-border text-info"></div>
              <p>Loading marks...</p>

            </div>

          )}

          {!isFetchingMarks && (

            <table className="table table-bordered">

              <thead>

                <tr>
                  <th>Roll No</th>
                  <th>Name</th>
                  <th>Marks</th>
                </tr>

              </thead>

              <tbody>

                {selectedClass.students.map(student => (

                  <tr key={student._id}>

                    <td>{student.rno}</td>
                    <td>{student.uname}</td>

                    <td>

                      <input
                        type="number"
                        className="form-control"
                        value={marks[student._id] || ""}
                        onChange={(e) =>
                          handleMarksChange(
                            student._id,
                            e.target.value
                          )
                        }
                      />

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          )}

          <button
            className="btn btn-success w-100"
            onClick={submitMarks}
            disabled={isUploading}
          >

            {isUploading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Uploading...
              </>
            ) : (
              "Upload All Marks"
            )}

          </button>

        </div>

      )}

    </div>

  );

};

export default UploadMarks;