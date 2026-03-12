const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Userauth",
    required: true
  },

  role: {
    type: String,
    enum: ["student", "staff"],
    required: true
  },

  fromDate: Date,
  toDate: Date,

  days: Number,

  reason: String,

  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending"
  }

}, { timestamps: true });

module.exports = mongoose.model("Leave", leaveSchema);
