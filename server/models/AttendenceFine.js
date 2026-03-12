const mongoose = require("mongoose");

const AttendanceFineSchema = new mongoose.Schema({

  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Userauth"
  },

  course: String,
  semester: Number,

  fineAmount: Number,

  reason: {
    type: String,
    default: "Low Attendance"
  },

  status: {
    type: String,
    default: "Unpaid"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }

});

module.exports = mongoose.model("AttendanceFine", AttendanceFineSchema);
