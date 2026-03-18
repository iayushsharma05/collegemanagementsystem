const mongoose = require("mongoose");

const marksSchema = new mongoose.Schema({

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

  maxMarks: {
    type: Number,
    required: true
  },
  examType: {
    type: String,
    enum: ["MST1", "MST2", "Final"],
    required: true
  },

  course: String,
  semester: Number,

  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Userauth"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }

});

marksSchema.index(
  { studentId: 1, subject: 1, semester: 1, examType: 1 },
  { unique: true }
);

module.exports = mongoose.model("Marks", marksSchema);