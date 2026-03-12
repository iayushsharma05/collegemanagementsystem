const mongoose = require("mongoose");

const payslipSchema = new mongoose.Schema({
    staffId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Userauth",
        required: true
    },

    staffName: String,
    email: String,

    month: String,
    year: Number,

    basicSalary: Number,
    hra: Number,
    da: Number,
    bonus: Number,

    deductions: Number,

    netSalary: Number,

    generatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Userauth"
    },

    createdAt: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model("Payslip", payslipSchema);
