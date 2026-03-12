const mongoose = require("mongoose");

const SubjectSchema = new mongoose.Schema(
  {
    course: {
      type: String,
      required: true, // BCA, MCA, BSC etc
    },
    semester: {
      type: Number,
      required: true, // 1–6
    },
    subjects: {
      type: [String],
      required: true,
    },
  },
  { timestamps: true }
);

// 🔒 Prevent duplicate course + semester
SubjectSchema.index({ course: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model("Subject", SubjectSchema);
