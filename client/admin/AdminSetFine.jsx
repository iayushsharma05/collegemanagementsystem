import React, { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import api from "../src/api/axiosConfig";


const AdminSetAttendanceFine = () => {

  const [rules, setRules] = useState([
    { minAttendance: "", maxAttendance: "", fineAmount: "" }
  ]);

  const [savedRules, setSavedRules] = useState([]);

  const addRule = () => {

    setRules([
      ...rules,
      { minAttendance: "", maxAttendance: "", fineAmount: "" }
    ]);

  };

  const handleChange = (index, field, value) => {

    const updated = [...rules];
    updated[index][field] = value;

    setRules(updated);

  };

  const saveRules = async () => {

    try {

      const res = await api.post(
        "/admin/set-attendance-fine",
        { rules },
        { withCredentials: true }
      );

      toast.success(res.data.message);

      fetchRules();

    } catch {

      toast.error("Error saving rules");

    }

  };

  const deleteRule = async (id) => {

  try {

    const res = await api.delete(
      `/admin/delete-attendance-fine/${id}`,
      { withCredentials: true }
    );

    toast.success(res.data.message);

    fetchRules();

  } catch {

    toast.error("Error deleting rule");

  }

};


  const fetchRules = async () => {

    try {

      const res = await api.get(
        "/admin/get-attendance-fine-rule",
        { withCredentials: true }
      );

      setSavedRules(res.data);

    } catch {

      toast.error("Error loading rules");

    }

  };

  useEffect(() => {
    fetchRules();
  }, []);

  return (

    <div className="container mt-4">

      <ToastContainer />

      <div className="card shadow p-4">

        <h3 className="text-center mb-4">
          Set Attendance Fine Rules
        </h3>

        <table className="table table-bordered">

          <thead>

            <tr>
              <th>Min Attendance %</th>
              <th>Max Attendance %</th>
              <th>Fine Amount</th>
            </tr>

          </thead>

          <tbody>

            {rules.map((rule, i) => (

              <tr key={i}>

                <td>
                  <input
                    type="number"
                    className="form-control"
                    value={rule.minAttendance}
                    onChange={(e) =>
                      handleChange(i, "minAttendance", e.target.value)
                    }
                  />
                </td>

                <td>
                  <input
                    type="number"
                    className="form-control"
                    value={rule.maxAttendance}
                    onChange={(e) =>
                      handleChange(i, "maxAttendance", e.target.value)
                    }
                  />
                </td>

                <td>
                  <input
                    type="number"
                    className="form-control"
                    value={rule.fineAmount}
                    onChange={(e) =>
                      handleChange(i, "fineAmount", e.target.value)
                    }
                  />
                </td>

              </tr>


            ))}

          </tbody>

        </table>

        <div className="text-center">

          <button
            className="btn btn-secondary me-2"
            onClick={addRule}
          >
            + Add Rule
          </button>

          <button
            className="btn btn-primary"
            onClick={saveRules}
          >
            Save Rules
          </button>

        </div>

      </div>

      <div className="card shadow p-4 mt-4">

        <h4 className="text-center mb-3">
          Current Fine Rules
        </h4>

        <table className="table table-bordered">

          <thead>
            <tr>
              <th>Min %</th>
              <th>Max %</th>
              <th>Fine</th>
              <th>Action</th>
            </tr>
          </thead>

         <tbody>

  {savedRules.map((r) => (

    <tr key={r._id}>
      <td>{r.minAttendance}</td>
      <td>{r.maxAttendance}</td>
      <td>₹{r.fineAmount}</td>

      <td>
        <button
          className="btn btn-danger btn-sm"
          onClick={() => deleteRule(r._id)}
        >
          Delete
        </button>
      </td>

    </tr>

  ))}

</tbody>

        </table>

      </div>

    </div>

  );

};

export default AdminSetAttendanceFine;
