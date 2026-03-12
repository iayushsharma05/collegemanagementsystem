const mongoose = require("mongoose");

const AttendanceFineRuleSchema = new mongoose.Schema({

  minAttendance: {
    type: Number,
    required: true
  },

  maxAttendance: {
    type: Number,
    required: true
  },

  fineAmount: {
    type: Number,
    required: true
  }

});

module.exports = mongoose.model(
  "AttendanceFineRule",
  AttendanceFineRuleSchema
);
