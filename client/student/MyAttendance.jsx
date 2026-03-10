import React, { useEffect, useState } from "react";
import axios from "axios";
import API from "../src/api.js";

const StudentAttendanceSummary = () => {

  const [summary, setSummary] = useState(null);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {

    try {

      const res = await axios.get(
        `${API}/student/attendance-summary`,
        { withCredentials: true }
      );

      setSummary(res.data);

    } catch (error) {

      console.log(error);

    }

  };

  if (!summary) return null;

  return (

    <div className="row mb-4 text-center mt-4">
      <div className="col-md-3 col-6 mb-2">
        <div className="card shadow border-0 bg-primary text-white">
          <div className="card-body">
            <h6>Total Classes</h6>
            <h4>{summary.totalClasses}</h4>
          </div>
        </div>
      </div>

      <div className="col-md-3 col-6 mb-2">
        <div className="card shadow border-0 bg-success text-white">
          <div className="card-body">
            <h6>Present</h6>
            <h4>{summary.totalPresent}</h4>
          </div>
        </div>
      </div>

      <div className="col-md-3 col-6 mb-2">
        <div className="card shadow border-0 bg-danger text-white">
          <div className="card-body">
            <h6>Absent</h6>
            <h4>{summary.totalAbsent}</h4>
          </div>
        </div>
      </div>

      <div className="col-md-3 col-6 mb-2">
        <div className="card shadow border-0 bg-dark text-white">
          <div className="card-body">
            <h6>Attendance %</h6>
            <h4>{summary.percentage}%</h4>
          </div>
        </div>
      </div>

    </div>

  );

};

export default StudentAttendanceSummary;