const mongoose = require("mongoose");

const timetableSchema = new mongoose.Schema({
  course: String,
  semester: Number,

  type: {
    type: String,
    enum: ["weekly", "date"],
    default: "weekly"
  },

  date: {
    type: Date,
    default: null
  },

  schedule: [
    {
      day: String,
      periods: [
        {
          time: String,
          subject: String,
          faculty: String,
          roomNo: String
        }
      ]
    }
  ]
});

// ensure only one timetable per course + semester
timetableSchema.index({ course: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model("TimeTable", timetableSchema);