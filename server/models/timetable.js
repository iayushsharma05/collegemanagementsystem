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

  lectureId: {
    type: String,
    unique: true,
    required: true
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

module.exports = mongoose.model("TimeTable", timetableSchema);
