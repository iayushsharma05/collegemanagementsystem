const mongoose = require("mongoose");

const StudentFeeSchema = new mongoose.Schema({

  studentId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"Userauth",
    required:true
  },

  course:String,
  semester:Number,

  type:{
    type:String,
    enum:["semester","attendance"],
    default:"semester"
  },

  description:{
    type:String,
    default:"Semester Fee"
  },

  totalFee:Number,

  paidAmount:{
    type:Number,
    default:0
  },

  dueAmount:Number,

  status:{
    type:String,
    enum:["Pending","Paid"],
    default:"Pending"
  },
  cashfreeOrderId: {
  type: String
}

},{timestamps:true});

module.exports = mongoose.model("StudentFee",StudentFeeSchema);
