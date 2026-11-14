const mongoose = require("mongoose");

const signupOtpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  otpHash: {
    type: String,
    required: true
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 }
  },
  attempts: {
    type: Number,
    default: 0
  },
  verifiedAt: {
    type: Date,
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model("SignupOtp", signupOtpSchema);
