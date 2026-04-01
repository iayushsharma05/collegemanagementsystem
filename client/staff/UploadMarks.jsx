import React, { useEffect, useMemo, useState } from "react";
import api from "../src/api/axiosConfig";
import { toast, ToastContainer } from "react-toastify";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const UploadMarks = () => {

  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [marks, setMarks] = useState({});
  const [maxMarks, setMaxMarks] = useState("");
  const [loading, setLoading] = useState(true);
  const [examType, setExamType] = useState("");

  const [isUploading, setIsUploading] = useState(false);
  const [isFetchingMarks, setIsFetchingMarks] = useState(false);

  const [isDirty, setIsDirty] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass && examType) {
      fetchExistingMarks(selectedClass);
    }
  }, [examType]);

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

    setIsDirty(true); // 🔥 mark as unsaved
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

      const payload = selectedClass.students.map(student => {
        let studentMarks = Number(marks[student._id] || 0);

        if (maxMarks && studentMarks > Number(maxMarks)) {
          studentMarks = Number(maxMarks); // clamp value
        }

        return {
          studentId: student._id,
          subject: selectedClass.subject,
          course: selectedClass.course,
          semester: selectedClass.semester,
          examType: examType,
          marks: studentMarks,
          maxMarks
        };
      });

      await api.post("/marks/upload/bulk", payload);

      toast.success("Marks uploaded successfully");

      setIsDirty(false); // ✅ no unsaved changes
      setLastSaved(new Date()); // ✅ save timestamp

    } catch (error) {
      toast.error("Upload failed");
      console.log(error);
    } finally {
      setIsUploading(false);
    }
  };

  const downloadExcel = () => {

    if (!selectedClass) {
      toast.error("Select class first");
      return;
    }

    if (!examType) {
      toast.error("Select exam type");
      return;
    }

    const data = selectedClass.students.map((student) => ({
      "Roll No": student.rno,
      "Name": student.uname,
      "Marks":
        marks[student._id] === "" || marks[student._id] === undefined
          ? ""
          : Number(marks[student._id]),
      "Max Marks": maxMarks || "",
      "Exam Type": examType,
      "Subject": selectedClass.subject,
      "Course": selectedClass.course,
      "Semester": selectedClass.semester
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Marks");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array"
    });

    const fileData = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });

    saveAs(
      fileData,
      `${selectedClass.subject}_${examType}_Marks.xlsx`
    );
  };

  return (

    <div className="container mt-5">

      <ToastContainer position="top-center" />

      <h3 className="text-center mb-4">
        Upload Student Marks
      </h3>

      {loading && (
        <div className="text-center mt-5">
          <div className="spinner-border text-primary"></div>
          <p>Loading classes...</p>
        </div>
      )}

      {!loading && uniqueSubjects.length === 0 && (
        <div className="text-center mt-5">
          <h5 className="text-muted">No Classes Assigned</h5>
        </div>
      )}

      {!loading && uniqueSubjects.length > 0 && (
        <div className="row">
          {uniqueSubjects.map((cls, i) => (
            <div className="col-md-4 mb-3" key={i}>
              <div
                className={`card p-3 shadow btn-success text-light ${selectedClass?.subject === cls.subject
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

      {selectedClass && (

        <div className="card shadow p-4 mt-4">

          {/* ✅ UPDATED HEADING WITH COUNT */}
          <div className="row align-items-center mb-3">

            <div className="col-12 col-md-6 text-center text-md-start">
              <h5 className="mb-2 mb-md-0 fw-bold">
                {selectedClass.subject} Students
                <span className="text-muted ms-2">
                  ({selectedClass.students.length})
                </span>
              </h5>
            </div>

            <div className="col-12 col-md-6 text-center text-md-end">
              <button
                className="btn btn-primary"
                onClick={downloadExcel}
              >
                📥 Download Excel
              </button>
            </div>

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

          <div className="mb-3">
            <small>Maximum Marks</small>
            <input
              type="number"
              className="form-control"
              value={maxMarks}
              onChange={(e) => setMaxMarks(e.target.value)}
            />
          </div>

          {!isFetchingMarks && (

            <div style={{ maxHeight: "400px", overflowY: "auto" }}>
              <table className="table table-bordered align-middle">

                <thead
                  className="table-light"
                  style={{
                    position: "sticky",
                    top: 0,
                    zIndex: 2
                  }}
                >
                  <tr>
                    <th>Sr No</th> {/* ✅ NEW */}
                    <th>Roll No</th>
                    <th>Name</th>
                    <th>Marks</th>
                  </tr>
                </thead>

                <tbody>
                  {selectedClass.students.map((student, index) => (
                    <tr key={student._id}>
                      <td>{index + 1}</td> {/* ✅ NEW */}
                      <td>{student.rno}</td>
                      <td>{student.uname}</td>
                      <td>
                        <input
                          type="number"
                          className="form-control"
                          min="0"
                          max={maxMarks || ""}
                          value={marks[student._id] || ""}
                          onChange={(e) => {
                            let value = e.target.value;

                            // Allow empty
                            if (value === "") {
                              handleMarksChange(student._id, "");
                              return;
                            }

                            value = Number(value);

                            // ❌ Prevent > maxMarks
                            if (maxMarks && value > Number(maxMarks)) {
                              toast.error("Marks cannot exceed maximum marks");
                              return;
                            }

                            handleMarksChange(student._id, value);
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          )}

          <hr />
          <div className="row align-items-center mt-3 g-2">

            {/* Status (Left) */}
            <div className="col-12 col-md-6 text-center text-md-start">

              {isDirty && (
                <span className="badge bg-warning text-dark px-3 py-2">
                  ● Unsaved changes
                </span>
              )}

              {!isDirty && lastSaved && (
                <span className="badge bg-success px-3 py-2">
                  ✔ Saved at {lastSaved.toLocaleTimeString()}
                </span>
              )}

            </div>

            {/* Button (Right) */}
            <div className="col-12 col-md-6 text-center text-md-end">

              <button
                className="btn btn-success px-4 py-2 w-100 w-md-auto"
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

          </div>
        </div>
      )}

    </div>
  );
};

export default UploadMarks;