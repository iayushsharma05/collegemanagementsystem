const mongoose = require("mongoose");

const feeStructureSchema = new mongoose.Schema({
  course: {
    type: String,
    required: true
  },

  semester: {
    type: Number,
    required: true
  },

  tuitionFee: {
    type: Number,
    required: true
  },

  examFee: {
    type: Number,
    required: true
  },

  otherFee: {
    type: Number,
    default: 0
  },

  totalFee: {
    type: Number,
    required: true
  }

}, { timestamps: true });

module.exports = mongoose.model("FeeStructure", feeStructureSchema);
