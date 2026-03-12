const mongoose = require("mongoose");

const MarksSchema = new mongoose.Schema({

  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Userauth",
    required: true
  },

  subject: {
    type: String,
    required: true
  },

  marks: {
    type: Number,
    required: true
  },

  examType: {
    type: String,
    enum: ["Internal", "Midterm", "Final"],
    default: "Internal"
  },

  course: String,
  semester: Number,

  staffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Userauth"
  }

}, { timestamps: true });

module.exports = mongoose.model("Marks", MarksSchema);
