const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({

  course: String,

  semester: Number,

  subject: String,

  faculty: String,

  time: String,

  date: Date,

  students: [

    {
      studentId: mongoose.Schema.Types.ObjectId,

      name: String,

      status: {
        type: String,
        enum: ["Present", "Absent","Not-Marked","Leave"],
        default: "Not-Marked"
      }

    }

  ]

});

module.exports = mongoose.model("Attendance", attendanceSchema);
