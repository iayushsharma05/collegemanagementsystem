const express = require("express");
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const multer = require("multer");
const path = require("path");

const app = express();




const mongourl = 'mongodb+srv://ayush0123sh:lOqpnQy3MNzFUfJz@cluster0.fdxb8e7.mongodb.net/userdetails?retryWrites=true&w=majority&appName=Cluster0';
mongoose.connect(mongourl);


app.use(express.json());// bodyParser
app.use(cookieParser());



app.set("Trust Proxy", 1);


const cors = require("cors");

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://ayushprojectcollege.vercel.app"
  ],
  credentials: true
}));




require("dotenv").config();

const { Cashfree, CFEnvironment } = require("cashfree-pg");

const cashfree = new Cashfree(
  CFEnvironment.SANDBOX,   // Use PRODUCTION when live
  process.env.CASHFREE_APP_ID,
  process.env.CASHFREE_SECRET_KEY
);


const nodemailer = require("nodemailer");

// ================= EMAIL SETUP =================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "coderboyz.05@gmail.com",        // your gmail
    pass: "medw ktkg rtut ipsc"           // gmail app password
  }
});




// // multer

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, "uploads/");
//   },
//   filename: (req, file, cb) => {
//     cb(null, Date.now() + "-" + file.originalname);
//   }
// });
// const upload = multer({
//   storage: storage,
//   limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
// });

// app.use("/uploads", express.static("uploads"));



//////////////////Multer/////////////////////
const storage = multer.diskStorage({

  destination: function (req, file, cb) {

    if (file.fieldname === "documents") {
      cb(null, "uploads/documents");
    }

    else if (file.fieldname === "photo") {
      cb(null, "uploads/photos");
    }
    else if (file.fieldname === "image") {
      cb(null, "uploads/announcements/images");
    }
    else if (file.fieldname === "pdf") {
      cb(null, "uploads/announcements/pdfs");
    }

  },

  filename: function (req, file, cb) {

    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1E9);

    cb(null, uniqueName + path.extname(file.originalname));
  }

});

const upload = multer({ storage });

app.use("/uploads", express.static(path.join(__dirname, "uploads")));



const { Userauth } = require('./server/models/userauth');

let authenticate = (req, res, next) => {

  let token = req.headers.authorization;

  if (token && token.startsWith("Bearer ")) {
    token = token.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      message: "Not Logged In"
    });
  }

  jwt.verify(token, "thisissecret", (err, decoded) => {

    if (err) {
      return res.status(401).json({
        message: "Invalid token"
      });
    }

    req.user = decoded;
    next();

  });

};


app.get("/user/check-auth", (req, res) => {

  let token = req.headers.authorization;

  if (token && token.startsWith("Bearer ")) {
    token = token.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      authenticated: false
    });
  }

  jwt.verify(token, "thisissecret", (err, decoded) => {

    if (err) {
      return res.status(401).json({
        authenticated: false
      });
    }

    return res.status(200).json({
      authenticated: true,
      user: decoded
    });

  });

});

app.post("/user/logout", async (req, res) => {
  try {

    const token = req.cookies.mycookie;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No user logged in"
      });
    }

    // find user by token
    const user = await Userauth.findOne({ token });

    if (user) {

      // 📧 Send logout email
      const mailOptions = {
        from: "yourgmail@gmail.com",
        to: user.email,
        subject: "Logout Alert",
        html: `
          <h2>Hello ${user.uname}</h2>
          <p>You have successfully logged out from your account.</p>
          <p><b>Time:</b> ${new Date().toLocaleString()}</p>
          <p>If this was not you, please secure your account immediately.</p>
        `
      };
      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.log("Logout Email Error:", error);
        } else {
          console.log("Logout Email Sent:", info.response);
        }
      });

      // remove token from DB (recommended)
      user.token = "";
      await user.save();

    }

    // clear cookies
    res.clearCookie("mycookie", {
      httpOnly: true,
      sameSite: "None"
    });

    res.clearCookie("user");

    return res.status(200).json({
      success: true,
      message: "Logout Success!"
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });

  }
});

app.post("/user/signupuser", upload.fields([{ name: "documents", maxCount: 2 }, { name: "photo", maxCount: 1 }]), async (req, res) => {
  try {

    const uname = req.body.usernameauth;
    const email = req.body.mailauth;
    const phone = req.body.phoneauth;
    const course = req.body.courseauth;
    const semester = Number(req.body.semesterauth);

    // ===== FILES =====

    const documents = req.files?.documents ? req.files.documents[0].filename
      : "";

    const photo = req.files?.photo ? req.files.photo[0].filename
      : "";

    // ================= SEMESTER VALIDATION =================

    const semesterLimits = {
      BA: 6,
      BCA: 6,
      BCOM: 6,
      Bioinfo: 6,
      "B.SC": 6,
      MCA: 4,
      "M.SC": 4,
      MSC: 4,
      "M.Com": 4
    };

    if (semesterLimits[course]) {

      if (semester < 1) {
        return res.status(400).json({
          success: false,
          message: "Semester must be at least 1"
        });
      }

      if (semester > semesterLimits[course]) {
        return res.status(400).json({
          success: false,
          message: `${course} maximum semester is ${semesterLimits[course]}`
        });
      }

    }

    // ================= DUPLICATE CHECK =================

    let message = "";

    const existuname = await Userauth.findOne({ uname });
    if (existuname) message += "Username ,";

    const existemail = await Userauth.findOne({ email });
    if (existemail) message += "Email ,";

    const existphone = await Userauth.findOne({ phone });
    if (existphone) message += "Phone ,";

    if (message !== "") {
      return res.status(409).json({
        success: false,
        message: message + " already registered!"
      });
    }

    // ================= RANDOM STAFF ASSIGN =================

    const staffs = await Userauth.find({
      role: "staff",
      course: course
    });

    let assignedStaffId = null;

    if (staffs.length > 0) {

      const randomIndex = Math.floor(Math.random() * staffs.length);
      assignedStaffId = staffs[randomIndex]._id;

    }

    // ================= CREATE STUDENT =================

    const authuser = new Userauth({

      uname: uname,
      name: req.body.nameauth,
      email: email,
      phone: phone,

      password: req.body.passwordauth,

      dob: req.body.dobauth,
      gender: req.body.genderauth,
      address: req.body.addressauth,

      course: course,
      semester: semester,

      documents: documents,
      photo: photo,

      role: "student",
      assignedStaff: assignedStaffId,
      status: "pending"

    });

    const doc = await authuser.save();

    // ================= SEND EMAIL =================

    const mailOptions = {

      from: "coderboys.05@gmail.com",

      to: email,

      subject: "Application Submitted Successfully",

      html: `
      <div style="font-family: Arial">

      <h2>Application Submitted Successfully</h2>

      <p>Hello <b>${uname}</b>,</p>

      <p>Your application form has been successfully submitted.</p>

      <h3>Application Details</h3>

      <ul>
        <li><b>Name:</b> ${uname}</li>
        <li><b>Email:</b> ${email}</li>
        <li><b>Course:</b> ${course}</li>
        <li><b>Semester:</b> ${semester}</li>
        <li><b>Roll Number:</b> ${doc.rno}</li>
      </ul>

      <p><b>Submission Time:</b> ${new Date().toLocaleString()}</p>

      <br/>

      <p>Our team will review your application shortly.</p>



      <br/>

      <p>Regards,<br/>
      College Administration</p>

      </div>
      `
    };

    await transporter.sendMail(mailOptions);

    console.log("Signup email sent to:", email);

    return res.status(200).json({
      success: true,
      message: "Success to Register ! Wait for admin approval. !",
      rollNumber: doc.rno
    });

  }

  catch (error) {

    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while signing up!"
    });

  }

});


// ================= STAFF SIGNUP =================
app.post("/staffsignup", async (req, res) => {
  try {

    const {
      username,
      fullname,
      email,
      phone,
      password,
      dob,
      gender,
      address,
      course
    } = req.body;

    // Check if already exists
    const existingUser = await Userauth.findOne({
      $or: [{ email }, { phone }, { uname: username }]
    });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists"
      });
    }

    // Create staff user
    const newStaff = new Userauth({
      uname: username,
      name: fullname,
      email,
      phone,
      password,
      dob,
      gender,
      address,
      course,
      role: "staff"
    });

    await newStaff.save();
    const mailOptions = {

      from: "coderboys.05@gmail.com",

      to: email,

      subject: "Welcome to Our College",

      html: `
      <div style="font-family: Arial">

      <h2>Welcome To Our College !</h2>

      <p>Hello <b>${fullname}</b>,</p>

      <p>.</p>

      <h3>Application Succesfully Submitted :</h3>

      <ul>
        <li><b>Name:</b> ${fullname}</li>
        <li><b>Email:</b> ${email}</li>
        <li><b>Department:</b> ${course}</li>
      </ul>

      <p><b>Submission Time:</b> ${new Date().toLocaleString()}</p>

      <br/>

      <p>Our team will review your application shortly.</p>


      <br/>

      <p>Regards,<br/>
      College Administration</p>

      </div>
      `
    };

    await transporter.sendMail(mailOptions);


    res.status(201).json({
      success: true,
      message: "Staff registered successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error"
    });
  }
});


// login section 

app.post('/user/login', async (req, res) => {
  try {

    const { usernameauth, passwordauth } = req.body;

    const user = await Userauth.findOne({
      $or: [{ email: usernameauth }, { uname: usernameauth }]
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    user.comparepassword(passwordauth, async (err, isMatch) => {

      if (err) {
        return res.status(500).json({
          success: false,
          message: "Error while comparing password"
        });
      }

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid password"
        });
      }

      if (user.status === "pending") {
        return res.status(403).json({
          message: "Your account is waiting for admin approval"
        });
      }

      if (user.status === "rejected") {
        return res.status(403).json({
          message: "Your account has been rejected by admin"
        });
      }

      // 📧 Send Login Email
      const mailOptions = {
        from: "yourgmail@gmail.com",
        to: user.email,
        subject: "Login Alert",
        html: `
          <h2>Hello, ${user.uname}</h2>
          <h3>You have successfully logged into your account.</h3>
          <h5><b>Time:</b> ${new Date().toLocaleString()}</h5>
          <p>If this was not you, please reset your password immediately.</p>
        `
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.log("Email error:", error);
        } else {
          console.log("Email sent:", info.response);
        }
      });

      const token = user.generatetoken();
      return res.status(200).json({
        success: true,
        message: "Login successful",
        token: token,
        user: {
          id: user._id,
          uname: user.uname,
          email: user.email,
          phone: user.phone,
          role: user.role,
          rno: user.rno,
          dob: user.dob,
          gender: user.gender,
          address: user.address,
          course: user.course,
          semester: user.semester
        }
      });

    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });

  }
});



///////////////////////forgetpassword/////////////////////
////////////////////////////////////////////////////////
const otpGenerator = require("otp-generator");

app.post("/forgot-password", async (req, res) => {

  try {

    const { email } = req.body;

    const user = await Userauth.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Email not registered"
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // reset counter if new day
    if (!user.forgotPasswordDate || user.forgotPasswordDate < today) {

      user.forgotPasswordCount = 0;
      user.forgotPasswordDate = today;

    }

    // allow only 2 times per day
    if (user.forgotPasswordCount >= 2) {

      return res.status(429).json({
        message: "You can only reset password 2 times per day."
      });

    }

    const otp = otpGenerator.generate(6, {

      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false

    });

    user.otp = otp;
    user.otpExpire = Date.now() + 5 * 60 * 1000;

    user.otpAttempts = 0;
    user.otpBlockedUntil = null;

    user.forgotPasswordCount += 1;

    await user.save();

    await transporter.sendMail({

      from: "coderboyz.05@gmail.com",
      to: email,
      subject: "Password Reset OTP",

      html: `
        <h2>Password Reset OTP</h2>
        <h1>${otp}</h1>
        <p>This OTP will expire in 5 minutes.</p>
        <p>You have used ${user.forgotPasswordCount}/2 attempts today.</p>
        <b><b>Time:</b> ${new Date().toLocaleString()}</b>
      `

    });

    res.json({
      success: true,
      message: `OTP sent to email. Attempts used today: ${user.forgotPasswordCount}/2`
    });

  }

  catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server error"
    });

  }

});


app.post("/reset-password", async (req, res) => {

  try {

    const { email, otp, newPassword } = req.body;

    const user = await Userauth.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    if (user.otp !== otp) {
      return res.status(400).json({
        message: "Invalid OTP"
      });
    }

    if (user.otpExpire < Date.now()) {
      return res.status(400).json({
        message: "OTP expired"
      });
    }

    // 🔐 SAME METHOD AS SIGNUP
    user.password = newPassword;

    user.otp = null;
    user.otpExpire = null;

    await user.save();

    // 📧 Send email notification
    const mailOptions = {
      from: "coderboys.05@gmail.com",
      to: user.email,
      subject: "Password Reset Successful",
      html: `
        <h2>Password Reset Successful</h2>

        <p>Hello ${user.uname},</p>

        <p>Your account password has been successfully reset.</p>

        <p>If you made this change, you can safely ignore this email.</p>

        <p>If you did NOT reset your password, please contact support immediately.</p>
        <p><b>Time:</b> ${new Date().toLocaleString()}</p>

        <br>
        <p>Regards,<br>College Management System</p>
      `
    };

    await transporter.sendMail(mailOptions);



    res.json({
      success: true,
      message: "Password reset successful"
    });

  }

  catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server error"
    });

  }

});



app.get("/admin/pending-students", async (req, res) => {
  try {

    const students = await Userauth.find({
      role: "student",
      status: "pending"
    });

    res.json(students);

  } catch (error) {
    res.status(500).json({ message: "Error fetching students" });
  }
});


app.get("/admin/pending-staff", async (req, res) => {
  try {

    const staff = await Userauth.find({
      role: "staff",
      status: "pending"
    });

    res.json(staff);

  } catch (error) {
    res.status(500).json({ message: "Error fetching staff" });
  }
});
app.put("/admin/approve-user/:id", async (req, res) => {
  try {

    const user = await Userauth.findByIdAndUpdate(
      req.params.id,
      { status: "active" },
      { new: true }
    );

    // EMAIL TO USER
    const mailOptions = {
      from: "coderboyz.05@gmail.com",
      to: user.email,
      subject: "Account Approved",
      html: `
        <h2>Account Approved</h2>

        <p>Hello ${user.uname},</p>

        <p>Your account has been <b>approved</b> by the admin.</p>

        <p>You can now login to the system.</p>

        <p><b>Course:</b> ${user.course || "-"}</p>

        <p><b>Date:</b> ${new Date().toLocaleString()}</p>

        <br>

        <p>Regards,<br>College Administration</p>
      `
    };

    await transporter.sendMail(mailOptions);

    res.json({
      success: true,
      message: "User approved and email sent"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error approving user"
    });

  }
});
app.put("/admin/reject-user/:id", async (req, res) => {
  try {

    const user = await Userauth.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    );

    // EMAIL TO USER
    const mailOptions = {
      from: "coderboyz.05@gmail.com",
      to: user.email,
      subject: "Account Request Rejected",
      html: `
        <h2>Account Request Rejected</h2>

        <p>Hello ${user.uname},</p>

        <p>We regret to inform you that your account request has been <b>rejected</b>.</p>

        <p>If you believe this was a mistake, please contact the administration.</p>

        <p><b>Date:</b> ${new Date().toLocaleString()}</p>

        <br>

        <p>Regards,<br>College Administration</p>
      `
    };

    await transporter.sendMail(mailOptions);

    res.json({
      success: true,
      message: "User rejected and email sent"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error rejecting user"
    });

  }
});

app.get("/user/my-profile", authenticate, async (req, res) => {

  try {

    const user = await Userauth.findById(req.user.id)
      .select("-password");

    res.json(user);

  } catch (error) {

    res.status(500).json({
      message: "Error fetching profile"
    });

  }

});





// ADMIN SUBJECTS UPLOAD AND SEE

const Subject = require("./server/models/subjects");

app.post("/subjects/upload", authenticate, async (req, res) => {
  try {
    const { course, semester, subjects } = req.body;
    if (!course || !semester || !subjects || subjects.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Course, semester and subjects are required",
      });
    }

    const data = await Subject.findOneAndUpdate(
      { course, semester },
      { subjects },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Subjects uploaded successfully",
      data,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error uploading subjects",
    });
  }
});


// get all subjects (admin)
app.get("/subjects/all", authenticate, async (req, res) => {
  try {
    const data = await Subject.find({});
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Error fetching subjects" });
  }
});



// total staff and students 

// 🔵 GET TOTAL COUNT OF STAFF & STUDENTS
app.get("/admin/dashboard-count", authenticate, async (req, res) => {
  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const totalStudents = await Userauth.countDocuments({ role: "student", status: "active" });
    const totalStaff = await Userauth.countDocuments({ role: "staff" });

    res.status(200).json({
      success: true,
      totalStudents,
      totalStaff
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error fetching counts"
    });
  }
});

app.get("/admin/all-students", authenticate, async (req, res) => {

  console.log("Admin requesting students:", req.user);

  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const students = await Userauth.find({
      role: "student",
      status: { $ne: "graduated" }
    })
      .populate("assignedStaff", "uname email")
      .select("-password");

    console.log("Students found:", students.length);

    res.json(students);

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching students" });
  }
});

app.get("/admin/graduated-students", authenticate, async (req, res) => {

  const students = await Userauth.find({
    role: "student",
    status: "graduated"
  }).select("-password");

  res.json(students);
});


// admin get all courses

app.get("/admin/all-courses", async (req, res) => {
  try {
    const courses = await Userauth.distinct("course", {
      role: "student"
    });

    res.json(courses);

  } catch (error) {
    res.status(500).json({
      message: "Error fetching courses"
    });
  }
});

// ////get semester by courses 

app.get("/admin/semesters-by-course", async (req, res) => {
  try {
    const { course } = req.query;

    if (!course) {
      return res.status(400).json({
        message: "Course is required"
      });
    }

    const semesters = await Userauth.distinct("semester", {
      role: "student",
      course: course
    });

    // Sort semesters properly
    semesters.sort((a, b) => a - b);

    res.json(semesters);

  } catch (error) {
    res.status(500).json({
      message: "Error fetching semesters"
    });
  }
});



// ===============================
// ADMIN → CHANGE STUDENT STAFF
// ===============================
app.put("/admin/change-student-staff", authenticate, async (req, res) => {
  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin allowed"
      });
    }

    const { studentId, newStaffId } = req.body;

    if (!studentId || !newStaffId) {
      return res.status(400).json({
        message: "Student ID and New Staff ID required"
      });
    }

    // 🔹 Find student
    const student = await Userauth.findById(studentId);
    if (!student || student.role !== "student") {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    // 🔹 Find new staff
    const newStaff = await Userauth.findById(newStaffId);
    if (!newStaff || newStaff.role !== "staff") {
      return res.status(404).json({
        message: "Staff not found"
      });
    }

    // 🔹 Remove student from old staff
    if (student.assignedStaff) {
      await Userauth.findByIdAndUpdate(
        student.assignedStaff,
        { $pull: { assignedStudents: studentId } }
      );
    }

    // 🔹 Assign new staff to student
    student.assignedStaff = newStaffId;
    await student.save();

    // 🔹 Add student to new staff
    await Userauth.findByIdAndUpdate(
      newStaffId,
      { $addToSet: { assignedStudents: studentId } }
    );

    res.status(200).json({
      success: true,
      message: "Student reassigned successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error updating assignment"
    });
  }
});





app.put("/admin/unassign-student", authenticate, async (req, res) => {
  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin allowed"
      });
    }

    const { studentId } = req.body;

    const student = await Userauth.findById(studentId);

    if (!student || student.role !== "student") {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    if (student.assignedStaff) {
      await Userauth.findByIdAndUpdate(
        student.assignedStaff,
        { $pull: { assignedStudents: studentId } }
      );
    }

    student.assignedStaff = null;
    await student.save();

    res.json({
      success: true,
      message: "Student unassigned successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Error unassigning student"
    });
  }
});



/////////////ADMIN CAN UPDATE ANYONE STUDENT OR STAFF//////////////////
// GET users by role

app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.get("/admin/users/:role", async (req, res) => {
  try {

    const { role } = req.params;

    if (!["student", "staff"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // FILTER ACTIVE STUDENTS ONLY
    let query = { role };

    if (role === "student") {
      query.status = "active";
    }

    const users = await Userauth.find(query)
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(users);

  } catch (error) {
    console.log("Fetch Users Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

app.get("/admin/user/:id", async (req, res) => {
  try {

    const user = await Userauth.findById(req.params.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json(user);

  } catch (error) {

    console.log("Fetch User Error:", error);

    res.status(500).json({
      message: "Error fetching user"
    });

  }
});


app.put("/admin/user/:id", async (req, res) => {
  try {

    const { uname, email, course, semester, status } = req.body;

    const updatedUser = await Userauth.findByIdAndUpdate(
      req.params.id,
      {
        uname,
        email,
        course,
        semester,
        status
      },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json({
      success: true,
      message: "User updated successfully",
      user: updatedUser
    });

  } catch (error) {

    console.log("Update Error:", error);

    res.status(500).json({
      message: "Error updating user"
    });

  }
});






app.post("/staff/assign-students", authenticate, async (req, res) => {
  try {

    const { studentIds } = req.body;
    const staffId = req.user.id;

    if (!studentIds || studentIds.length === 0) {
      return res.status(400).json({
        message: "No students selected"
      });
    }

    const staff = await Userauth.findById(staffId);

    if (!staff || staff.role !== "staff") {
      return res.status(403).json({
        message: "Only staff can assign students"
      });
    }

    // 🔴 STEP 1: Check if any student already assigned
    const alreadyAssigned = await Userauth.find({
      _id: { $in: studentIds },
      assignedStaff: { $ne: null }
    });

    if (alreadyAssigned.length > 0) {
      return res.status(400).json({
        message: "Some students are already assigned to another staff"
      });
    }

    // 🟢 STEP 2: Update students → assign staff
    await Userauth.updateMany(
      { _id: { $in: studentIds } },
      { $set: { assignedStaff: staffId } }
    );

    // 🟢 STEP 3: Update staff → add students
    await Userauth.findByIdAndUpdate(
      staffId,
      {
        $addToSet: { assignedStudents: { $each: studentIds } }
      }
    );

    res.json({
      success: true,
      message: "Students assigned successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error assigning students"
    });
  }
});












// =====================
// STUDENT → MY SUBJECTS
// =====================
app.get("/student/my-subjects", authenticate, async (req, res) => {
  try {
    // 🔹 Get logged-in student
    const student = await Userauth.findById(req.user.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    if (student.role !== "student") {
      return res.status(403).json({
        message: "Only students can access subjects",
      });
    }

    // 🔹 Fetch subjects from DB using course + semester
    const subjectDoc = await Subject.findOne({
      course: student.course,
      semester: student.semester,
    });

    // 🔹 If no subjects uploaded yet
    if (!subjectDoc) {
      return res.status(200).json({
        course: student.course,
        semester: student.semester,
        subjects: [],
      });
    }

    // 🔹 Success
    res.status(200).json({
      course: subjectDoc.course,
      semester: subjectDoc.semester,
      subjects: subjectDoc.subjects,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error fetching subjects",
    });
  }
});


// ===============================
// STAFF → MY CLASSES WITH STUDENTS
// ===============================

app.get("/staff/my-classes", authenticate, async (req, res) => {

  try {

    const staff = await Userauth.findById(req.user.id);

    if (!staff || staff.role !== "staff") {
      return res.status(403).json({
        message: "Only staff allowed"
      });
    }

    const timetables = await TimeTable.find({
      course: staff.course
    });

    let classes = [];

    for (let tt of timetables) {

      for (let day of tt.schedule) {

        for (let period of day.periods) {

          if (period.faculty === staff.uname) {

            const students = await Userauth.find({
              role: "student",
              course: tt.course,
              semester: tt.semester
            }).select("uname rno email");

            classes.push({
              course: tt.course,
              semester: tt.semester,
              subject: period.subject,
              day: day.day,
              time: period.time,
              roomNo: period.roomNo,
              students
            });

          }

        }

      }

    }

    res.json(classes);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching classes"
    });

  }

});

// app.get("/staff/all-students", authenticate, async (req, res) => {
//   try {

//     const staff = await Userauth.findById(req.user.id);

//     if (!staff || staff.role !== "staff") {
//       return res.status(403).json({
//         message: "Only staff allowed",
//       });
//     }

//     // Get students NOT already assigned
//     const students = await Userauth.find({
//       role: "student",
//       assignedStaff: null,
//       _id: { $nin: staff.assignedStudents }
//     }).select("uname course semester rno email");

//     res.json(students);

//   } catch (error) {
//     console.log(error);
//     res.status(500).json({
//       message: "Error fetching students"
//     });
//   }
// });


app.get("/student/my-teacher", authenticate, async (req, res) => {
  try {

    const student = await Userauth.findById(req.user.id)
      .populate("assignedStaff", "uname email");

    if (!student || student.role !== "student") {
      return res.status(403).json({
        message: "Only students can access this"
      });
    }

    res.json({
      teacher: student.assignedStaff,
      course: student.course,
      semester: student.semester,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error fetching teacher"
    });
  }
});


app.get("/student/my-details", authenticate, async (req, res) => {
  try {

    const student = await Userauth.findById(req.user.id)
      .populate("assignedStaff", "uname email");

    if (!student || student.role !== "student") {
      return res.status(403).json({
        message: "Only students allowed"
      });
    }

    res.json({
      teacher: student.assignedStaff,
      course: student.course,
      semester: student.semester,
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching details"
    });
  }
});


// fetch all staf members 
// 🔵 GET ALL STAFF MEMBERS
app.get("/stafflist", async (req, res) => {
  try {

    // Fetch only staff
    const staffMembers = await Userauth.find({ role: "staff" })
      .select("-password");   // hide password

    // 🔥 VERY IMPORTANT:
    // Return ARRAY directly (not object)
    res.status(200).json(staffMembers);

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error fetching staff members"
    });
  }
});













// =====================
// ADMIN → STAFF WITH STUDENTS ONLY
// =====================
app.get("/admin/staff-with-students", authenticate, async (req, res) => {
  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin allowed"
      });
    }

    // Find staff who have at least one assigned student
    const staffWithStudents = await Userauth.find({
      role: "staff",
      assignedStudents: { $exists: true, $not: { $size: 0 } }
    }).select("-password");

    res.json(staffWithStudents);

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error fetching staff"
    });
  }
});









// /////////////////TIME TABLE 
const TimeTable = require("./server/models/timetable");

app.post("/admin/upload-timetable", authenticate, async (req, res) => {
  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can upload timetable"
      });
    }

    const { course, semester, schedule } = req.body;

    if (!course || !semester || !schedule) {
      return res.status(400).json({
        message: "Course, semester and schedule required"
      });
    }

    const timetable = await TimeTable.findOneAndUpdate(
      { course, semester },
      { schedule },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Timetable saved successfully",
      timetable
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error saving timetable"
    });
  }
});





// fetch subjects for Uploadin timetable at admin level
app.get("/subjects/by-course-semester", authenticate, async (req, res) => {
  try {
    const { course, semester } = req.query;

    const subjectDoc = await Subject.findOne({
      course: course,
      semester: Number(semester),
    });

    if (!subjectDoc) {
      return res.json({ subjects: [] });
    }

    res.json({ subjects: subjectDoc.subjects });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching subjects" });
  }
});

app.get("/student/my-timetable", authenticate, async (req, res) => {

  try {

    const student = await Userauth.findById(req.user.id);

    if (!student || student.role !== "student") {
      return res.status(403).json({
        message: "Only students allowed"
      });
    }

    const timetable = await TimeTable.findOne({
      course: student.course,
      semester: student.semester
    });

    const leaves = await Leave.find({
      status: "Approved",
      $or: [
        { userId: student._id },
        { role: "staff" }
      ]
    }).populate("userId", "uname role");

    if (!timetable) {
      return res.status(200).json({
        message: "No timetable uploaded yet",
        schedule: [],
      });
    }

    res.status(200).json({
      course: timetable.course,
      semester: timetable.semester,
      schedule: timetable.schedule,
      leaves
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching timetable"
    });

  }

});








// =====================
// STAFF → MY SUBJECTS
// =====================
app.get("/staff/my-subjects", authenticate, async (req, res) => {
  try {

    const staff = await Userauth.findById(req.user.id);

    if (!staff || staff.role !== "staff") {
      return res.status(403).json({
        message: "Only staff allowed"
      });
    }

    // Get all timetables of staff course
    const timetables = await TimeTable.find({
      course: staff.course
    });

    if (!timetables.length) {
      return res.json({
        course: staff.course,
        subjects: []
      });
    }

    let subjectSet = new Set();

    timetables.forEach((tt) => {

      tt.schedule.forEach((day) => {

        day.periods.forEach((period) => {

          if (period.faculty === staff.uname) {

            subjectSet.add(
              JSON.stringify({
                subject: period.subject,
                semester: tt.semester
              })
            );

          }

        });

      });

    });

    const subjects = Array.from(subjectSet).map(s =>
      JSON.parse(s)
    );

    res.json({
      course: staff.course,
      subjects
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error fetching subjects"
    });
  }
});





// staff Timetable 
// =====================
// STAFF → MY TIMETABLE
// =====================
app.get("/staff/my-timetable", authenticate, async (req, res) => {
  try {

    const staff = await Userauth.findById(req.user.id);

    if (!staff || staff.role !== "staff") {
      return res.status(403).json({
        message: "Only staff allowed"
      });
    }

    // 🔹 Get timetable for staff course
    const timetables = await TimeTable.find({
      course: staff.course
    });

    // 🔹 Get staff approved leaves
    const leaves = await Leave.find({
      userId: staff._id,
      status: "Approved"
    });

    if (!timetables.length) {
      return res.json({
        course: staff.course,
        data: [],
        leaves
      });
    }

    let groupedData = [];

    timetables.forEach((tt) => {

      let semesterSchedule = [];

      tt.schedule.forEach((day) => {

        const filteredPeriods = day.periods.filter(
          (p) => p.faculty === staff.uname
        );

        if (filteredPeriods.length > 0) {

          semesterSchedule.push({
            day: day.day,
            periods: filteredPeriods
          });

        }

      });

      if (semesterSchedule.length > 0) {

        groupedData.push({
          semester: tt.semester,
          schedule: semesterSchedule
        });

      }

    });

    res.json({
      course: staff.course,
      data: groupedData,
      leaves
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching timetable"
    });

  }
});



// admin show timetable 
app.get("/admin/get-timetable", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin allowed" });
    }

    const { course, semester } = req.query;

    const timetable = await TimeTable.findOne({
      course,
      semester: Number(semester),
    });

    if (!timetable) {
      return res.json({ schedule: [] });
    }

    res.json(timetable);

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching timetable" });
  }
});








// ///////////fees //////////////////////////////


const FeeStructure = require("./server/models/FeesStructure");

// Admin sets fee structure
app.post("/admin/set-fee-structure", async (req, res) => {
  try {

    const {
      course,
      semester,
      tuitionFee,
      examFee,
      otherFee
    } = req.body;

    // Calculate total
    const totalFee =
      Number(tuitionFee) +
      Number(examFee) +
      Number(otherFee || 0);

    // Check if already exists
    const existing = await FeeStructure.findOne({
      course,
      semester
    });

    if (existing) {
      // Update existing
      existing.tuitionFee = tuitionFee;
      existing.examFee = examFee;
      existing.otherFee = otherFee;
      existing.totalFee = totalFee;

      await existing.save();

      return res.json({
        message: "Fee Structure Updated Successfully"
      });
    }

    // Create new
    const newFee = new FeeStructure({
      course,
      semester,
      tuitionFee,
      examFee,
      otherFee,
      totalFee
    });

    await newFee.save();

    res.json({
      message: "Fee Structure Created Successfully"
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get("/admin/fee-structure-by-course-semester", async (req, res) => {
  try {
    const { course, semester } = req.query;

    if (!course || !semester) {
      return res.status(400).json({
        message: "Course and semester required"
      });
    }

    const fee = await FeeStructure.findOne({
      course,
      semester: Number(semester)
    });

    if (!fee) {
      return res.json(null); // No data found
    }

    res.json(fee);

  } catch (error) {
    res.status(500).json({
      message: "Error fetching fee structure"
    });
  }
});

// 🔥 Generate Fees For ALL Students (ALL COURSES + SEMESTERS)

app.post("/admin/generate-fees-for-all", authenticate, async (req, res) => {

  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin allowed"
      });
    }

    const feeStructures = await FeeStructure.find({});

    if (feeStructures.length === 0) {
      return res.status(400).json({
        message: "No fee structures found"
      });
    }

    let generatedCount = 0;

    for (let structure of feeStructures) {

      const students = await Userauth.find({
        role: "student",
        course: structure.course,
        semester: structure.semester,
        status: "active"
      });

      for (let student of students) {

        const existing = await StudentFee.findOne({
          studentId: student._id,
          semester: structure.semester
        });

        if (!existing) {

          await StudentFee.create({
            studentId: student._id,
            course: structure.course,
            semester: structure.semester,
            totalFee: structure.totalFee,
            paidAmount: 0,
            dueAmount: structure.totalFee,
            status: "Pending"
          });

          generatedCount++;

        }

      }

    }

    res.json({
      success: true,
      message: `Fees generated for ${generatedCount} students`
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error generating fees"
    });

  }

});


app.get("/admin/all-fee-structures", async (req, res) => {
  try {
    const fees = await FeeStructure.find().sort({
      course: 1,
      semester: 1
    });

    res.json(fees);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==============================
// ADMIN → VIEW GENERATED FEES
// ==============================
app.get("/admin/generated-fees", async (req, res) => {
  try {
    const { course, semester } = req.query;

    const fees = await StudentFee.find({
      course,
      semester
    })
      .populate("studentId", "uname rno email")
      .sort({ createdAt: -1 });

    res.json(fees);

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});




const StudentFee = require("./server/models/StudentFee");

// ==========================
// STUDENT → MY FEES
// ==========================
app.get("/student/my-fees", authenticate, async (req, res) => {
  try {

    const student = await Userauth.findById(req.user.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    if (student.role !== "student") {
      return res.status(403).json({
        message: "Only students allowed"
      });
    }

    const fees = await StudentFee.find({
      studentId: student._id
    }).sort({ semester: 1 });

    res.status(200).json({
      course: student.course,
      fees
    });

  } catch (error) {
    console.log("ERROR:", error);
    res.status(500).json({
      message: "Server error"
    });
  }
});




////////////////////////Fees Payment///////////////////

app.post("/payment/create-order", authenticate, async (req, res) => {
  try {
    const { feeId } = req.body;

    // 1️⃣ Fetch Logged-in Student from DB
    const student = await Userauth.findById(req.user.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // 2️⃣ Find Fee Record
    const fee = await StudentFee.findById(feeId);

    if (!fee) {
      return res.status(404).json({ message: "Fee not found" });
    }

    if (fee.status === "Paid") {
      return res.status(400).json({ message: "Already Paid" });
    }

    // 3️⃣ Create Unique Order ID
    const orderId = `order_${Date.now()}`;

    // 4️⃣ Prepare Cashfree Order
    const orderRequest = {
      order_id: orderId,
      order_amount: fee.dueAmount,
      order_currency: "INR",

      customer_details: {
        customer_id: student._id.toString(),
        customer_name: student.uname,
        customer_email: student.email,
        customer_phone: student.phone
      },

      order_meta: {
        return_url: `/payment-success?order_id=${orderId}`
      }
    };

    // 5️⃣ Create Order
    const response = await cashfree.PGCreateOrder(orderRequest);

    // 6️⃣ Send Session ID to Frontend
    res.json({
      paymentSessionId: response.data.payment_session_id,
      orderId,
      feeId
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Order creation failed" });
  }
});


app.post("/payment/verify", authenticate, async (req, res) => {

  try {

    const { orderId, feeId } = req.body;

    // 1️⃣ Fetch Order from Cashfree
    const response = await cashfree.PGFetchOrder(orderId);

    // 2️⃣ Check Payment Status
    if (response.data.order_status === "PAID") {

      const fee = await StudentFee.findById(feeId)
        .populate("studentId");

      fee.paidAmount = fee.totalFee;
      fee.dueAmount = 0;
      fee.status = "Paid";

      await fee.save();

      /* ================= SEND EMAIL ================= */

      const student = fee.studentId;

      const mailOptions = {
        from: "coderboyz.05@gmail.com",
        to: student.email,
        subject: "Fee Payment Successful",
        html: `
          <h2>Payment Successful</h2>
          <h5>Fess Paid For : <b>${fee.description}</b></h5>

          <p>Hello ${student.uname},</p>
          <p>Your fee payment has been successfully completed.</p>

          <h3>Payment Details</h3>

          <p><b>Course:</b> ${fee.course}</p>
          <p><b>Semester:</b> ${fee.semester}</p>
          <p><b>Amount Paid:</b> ₹${fee.totalFee}</p>
          <p>You can download your receipt here:</p>

          <a href="/payment/receipt/${fee._id}">
          Download Receipt
          </a>

          <br><br>

          <p>Thank you.</p>

          <b>Sharma's College of Management</b>
        `
      };

      await transporter.sendMail(mailOptions);

      return res.json({
        success: true,
        message: "Payment successful & email sent"
      });
    }

    res.status(400).json({ message: "Payment not completed" });
    const mailOptions = {
      from: "coderboyz.05@gmail.com",
      to: student.email,
      subject: "Fee Payment Failed",
      html: `
          <h2>Payment Failed</h2>

          <p>Hello ${student.uname},</p>
          <h5>Fess Paid For : <b>${fee.description}</b></h5>

          <h3>Payment Details</h3>
          <p><b>Course:</b> ${fee.course}</p>
          <p><b>Semester:</b> ${fee.semester}</p>
          <p><b>Amount Paid:</b> ₹${fee.totalFee}</p>
          <br><br>

          <p>Thank you.</p>

          <b>Sharma's College of Management</b>
        `
    };
    await transporter.sendMail(mailOptions);
    consolel.log("mail Sent ");


  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Verification failed"
    });

  }

});


///////////////////////DOWNLOAD PAYMENT RECIEPT//////////////////////////

const PDFDocument = require("pdfkit");
const GeneratedFee = require("./server/models/StudentFee"); // adjust path


app.get("/payment/receipt/:feeId", async (req, res) => {
  try {

    const { feeId } = req.params;
    const { download } = req.query;

    const fee = await GeneratedFee.findById(feeId)
      .populate("studentId");

    if (!fee) {
      return res.status(404).json({ message: "Fee not found" });
    }

    const doc = new PDFDocument({ margin: 50 });

    if (download === "true") {
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=receipt-${fee.studentId.rno}.pdf`
      );
    } else {
      // Otherwise open in browser
      res.setHeader(
        "Content-Disposition",
        "inline"
      );
    }

    res.setHeader("Content-Type", "application/pdf");

    doc.pipe(res);

    /* ================= HEADER ================= */

    doc
      .fontSize(22)
      .fillColor("red")
      .text("Sharma's COLLEGE OF MANAGEMENT", { align: "center" });

    doc
      .fontSize(12)
      .fillColor("black")
      .text("Affiliated to Sharma's University", { align: "center" });

    doc.moveDown(0.5);

    doc
      .fontSize(14)
      .fillColor("#0000000000")
      .text("FEE PAYMENT RECEIPT", { align: "center" });

    doc.moveDown(2);

    /* ================= RECEIPT DETAILS ================= */

    const receiptNo = `RCPT-${Date.now()}`;
    const paymentDate = new Date().toLocaleString();

    doc
      .fontSize(12)
      .text(`Receipt No: ${receiptNo}`)
      .text(`Transaction ID: ${fee._id}`)
      .text(`Payment Date: ${paymentDate}`);

    doc.moveDown(1.5);

    /* ================= STUDENT DETAILS ================= */

    doc
      .fontSize(14)
      .fillColor("#0051ff")
      .text("Student Details", { underline: true });

    doc.moveDown(0.5);

    doc
      .fontSize(12)
      .fillColor("black")
      .text(`Name: ${fee.studentId.uname}`)
      .text(`Roll No: ${fee.studentId.rno}`)
      .text(`Email: ${fee.studentId.email}`)
      .text(`Course: ${fee.course}`)
      .text(`Semester: ${fee.semester}`)
      .text(`Fess Paid For :${fee.description}`);


    doc.moveDown(2);

    /* ================= PAYMENT TABLE ================= */

    const tableTop = doc.y;

    doc
      .fontSize(12)
      .text("Description", 50, tableTop)
      .text("Total", 250, tableTop)
      .text("Paid", 330, tableTop)
      .text("Due", 400, tableTop);

    doc.moveDown(0.5);

    const rowY = doc.y;

    doc
      .text(`Semester ${fee.semester} Fees`, 50, rowY)
      .text(`₹${fee.totalFee}`, 250, rowY)
      .text(`₹${fee.paidAmount}`, 330, rowY)
      .text(`₹${fee.dueAmount}`, 400, rowY);

    doc.moveDown(2);

    /* ================= STATUS ================= */

    doc
      .fontSize(15)
      .fillColor(fee.status === "Paid" ? "green" : "red")
      .text(`Payment Status: ${fee.status}`, { align: "center" });

    doc.moveDown(2);

    /* ================= FOOTER ================= */

    doc
      .fillColor("black")
      .fontSize(12)
      .text("Authorized Signature", 400, doc.y);

    doc.moveDown(4);

    doc
      .fontSize(10)
      .fillColor("gray")
      .text(
        "This is a computer generated receipt. No physical signature required.",
        { align: "center" }
      );

    doc.end();

  } catch (error) {
    console.log("Receipt Error:", error);
    res.status(500).json({
      message: "Error generating receipt"
    });
  }
});










const AttendanceFineRule = require("./server/models/AttendanceFineRule");

// ============================
// ADMIN → SAVE ATTENDANCE FINE RULES
// ============================

app.post("/admin/set-attendance-fine", authenticate, async (req, res) => {

  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const { rules } = req.body;

    if (!rules || rules.length === 0) {
      return res.status(400).json({
        message: "Rules required"
      });
    }

    await AttendanceFineRule.deleteMany({});

    await AttendanceFineRule.insertMany(rules);

    res.json({
      success: true,
      message: "Fine rules saved successfully"
    });

  }

  catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error saving rules"
    });

  }

});



// ============================
// ADMIN → GET ATTENDANCE FINE RULES
// ============================

app.get("/admin/get-attendance-fine-rule", authenticate, async (req, res) => {

  try {

    const rules = await AttendanceFineRule
      .find()
      .sort({ minAttendance: 1 });

    res.json(rules);

  }

  catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching rules"
    });

  }

});// ===============================
// ADMIN → GENERATE ATTENDANCE FINE
// ===============================

app.post("/admin/generate-attendance-fine", authenticate, async (req, res) => {

  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const { course, semester } = req.body;

    let filter = { role: "student" };

    if (course && course !== "") {
      filter.course = course;
    }

    if (semester && semester !== "") {
      filter.semester = Number(semester);
    }

    const students = await Userauth.find(filter);

    if (students.length === 0) {
      return res.json({
        message: "No students found"
      });
    }

    const rules = await AttendanceFineRule
      .find()
      .sort({ minAttendance: -1 });

    if (rules.length === 0) {
      return res.status(400).json({
        message: "Fine rules not set"
      });
    }

    let finedStudents = [];

    for (let student of students) {

      const records = await Attendance.find({
        course: student.course,
        semester: student.semester
      });

      let totalClasses = 0;
      let totalPresent = 0;

      records.forEach(record => {

        record.students.forEach(s => {

          if (s.studentId.toString() === student._id.toString()) {

            totalClasses++;

            if (s.status === "Present") {
              totalPresent++;
            }

          }

        });

      });

      if (totalClasses === 0) continue;

      const percentage = (totalPresent / totalClasses) * 100;

      let fineAmount = 0;

      for (let rule of rules) {

        if (
          percentage >= rule.minAttendance &&
          percentage <= rule.maxAttendance
        ) {
          fineAmount = rule.fineAmount;
          break;
        }

      }

      if (fineAmount > 0) {

        const existing = await StudentFee.findOne({

          studentId: student._id,

          type: "attendance",

          semester: student.semester

        });

        if (!existing) {

          await StudentFee.create({

            studentId: student._id,

            course: student.course,

            semester: student.semester,

            type: "attendance",

            description: "Attendance Fine",

            totalFee: fineAmount,

            paidAmount: 0,

            dueAmount: fineAmount,

            status: "Pending"

          });

        }

        finedStudents.push({

          name: student.uname,

          course: student.course,

          semester: student.semester,

          attendance: percentage.toFixed(1),

          fine: fineAmount

        });

      }

    }

    res.json({

      message: `Fine generated for ${finedStudents.length} students`,

      finedStudents

    });

  }

  catch (error) {

    console.log("FINE ERROR:", error);

    res.status(500).json({
      message: "Error generating fine"
    });

  }

});

// ===============================
// ADMIN → VIEW GENERATED FINES
// ===============================

app.get("/admin/generated-attendance-fines", authenticate, async (req, res) => {

  try {

    const { course, semester } = req.query;

    let filter = { type: "attendance" };

    if (course) filter.course = course;
    if (semester) filter.semester = semester;

    const fines = await StudentFee.find(filter)
      .populate("studentId", "uname rno email")
      .sort({ createdAt: -1 });

    res.json(fines);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching fines"
    });

  }

});










// ==============================
// ADMIN → PROMOTE STUDENTS
// ==============================
// ==============================
// ADMIN → PROMOTE STUDENTS (ADVANCED)

app.get("/admin/course-semesters", async (req, res) => {
  try {

    const courses = await Userauth.distinct("course", {
      role: "student"
    });

    const semesters = await Userauth.distinct("semester", {
      role: "student"
    });

    res.json({
      courses: courses.sort(),
      semesters: semesters.sort((a, b) => a - b)
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch data" });
  }
});

app.post("/admin/promote-students", authenticate, async (req, res) => {

  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin allowed" });
    }

    const { course, semester } = req.body;

    const semesterLimits = {
      BA: 6,
      BCA: 6,
      BCOM: 6,
      "B.SC": 6,
      MCA: 4,
      "M.Sc": 4,
      "M.Com": 4,
      "B.voc": 6
    };

    // 🔎 Build dynamic filter
    let filter = {
      role: "student",
      status: "active"
    };

    if (course) {
      filter.course = course;
    }

    if (semester) {
      filter.semester = Number(semester);
    }

    const students = await Userauth.find(filter);

    let promotedCount = 0;
    let graduatedCount = 0;

    for (let student of students) {

      const maxSemester = semesterLimits[student.course];
      if (!maxSemester) continue;

      if (student.semester < maxSemester) {

        student.semester += 1;
        await student.save();
        promotedCount++;

      } else {

        student.status = "graduated";
        await student.save();
        graduatedCount++;
      }
    }

    res.json({
      success: true,
      message: "Promotion Completed",
      promoted: promotedCount,
      graduated: graduatedCount
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Promotion failed" });
  }
});




//////////////////// ATTENDANCE SYSTEM ///////////////////

const Attendance = require("./server/models/attendence");


// =======================================
// STAFF → GET TODAY LECTURES
// =======================================
app.get("/staff/today-lectures", authenticate, async (req, res) => {

  try {

    const staff = await Userauth.findById(req.user.id);

    const date = req.query.date
      ? new Date(req.query.date)
      : new Date();

    const dayName = date.toLocaleDateString("en-US", {
      weekday: "long"
    });

    const timetables = await TimeTable.find({
      course: staff.course
    });

    let lectures = [];

    timetables.forEach((tt) => {

      tt.schedule.forEach((day) => {

        if (day.day === dayName) {

          day.periods.forEach((p) => {

            if (p.faculty === staff.uname) {

              lectures.push({
                course: tt.course,
                semester: tt.semester,
                subject: p.subject,
                time: p.time,
                roomNo: p.roomNo
              });

            }

          });

        }

      });

    });

    res.json(lectures);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching lectures"
    });

  }

});


// =======================================
// STAFF → GET STUDENTS FOR ATTENDANCE
// =======================================
app.get("/staff/students-for-attendance", authenticate, async (req, res) => {

  try {

    const { course, semester } = req.query;

    const students = await Userauth.find({
      role: "student",
      course: course,
      semester: Number(semester),
      status: "active"
    }).select("uname rno email _id");

    res.json(students);
  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching students"
    });

  }

});



// =======================================
// STAFF → GET ATTENDANCE BY DATE
// =======================================
app.get("/staff/get-attendance", authenticate, async (req, res) => {

  try {

    const {
      course,
      semester,
      subject,
      time,
      date
    } = req.query;

    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      course,
      semester,
      subject,
      time,
      date: attendanceDate
    });

    if (!attendance) {
      return res.json({ students: [] });
    }
    console.log({ students: [] });
    console.log(attendance);
    res.json(attendance);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching attendance"
    });

  }

});
// =======================================
// =======================================
// STAFF → MARK / UPDATE ATTENDANCE
// =======================================
app.post("/staff/mark-attendance", authenticate, async (req, res) => {

  try {

    const staff = await Userauth.findById(req.user.id);

    if (!staff || staff.role !== "staff") {
      return res.status(403).json({
        message: "Only staff allowed"
      });
    }

    const {
      course,
      semester,
      subject,
      time,
      date,
      students
    } = req.body;

    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    // 🔴 CHECK LEAVE FOR EACH STUDENT
    const updatedStudents = [];

    for (let s of students) {

      const leave = await Leave.findOne({

        userId: s.studentId,
        status: "Approved",

        fromDate: { $lte: attendanceDate },
        toDate: { $gte: attendanceDate }

      });

      if (leave) {

        updatedStudents.push({
          studentId: s.studentId,
          status: "Leave"
        });

      } else {

        updatedStudents.push(s);

      }

    }

    await Attendance.findOneAndUpdate(
      {
        course,
        semester,
        subject,
        time,
        date: attendanceDate
      },
      {
        course,
        semester,
        subject,
        faculty: staff.uname,
        time,
        date: attendanceDate,
        students: updatedStudents
      },
      {
        new: true,
        upsert: true
      }
    );

    res.json({
      success: true,
      message: "Attendance saved / updated successfully"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error saving attendance"
    });

  }

});




// =======================================
// STUDENT → VIEW MY ATTENDANCE
// =======================================
app.get("/student/my-attendance", authenticate, async (req, res) => {

  try {

    const student = await Userauth.findById(req.user.id);

    if (!student || student.role !== "student") {
      return res.status(403).json({
        message: "Only students allowed"
      });
    }

    const attendanceRecords = await Attendance.find({
      course: student.course,
      semester: student.semester
    });

    let result = [];

    attendanceRecords.forEach(record => {

      record.students.forEach(s => {

        if (s.studentId.toString() === student._id.toString()) {

          result.push({
            subject: record.subject,
            date: record.date,
            time: record.time,
            status: s.status
          });

        }

      });

    });
    res.json(result);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching attendance"
    });

  }

});




// ==============================
// STUDENT ATTENDANCE SUMMARY
// ==============================

app.get("/student/attendance-summary", authenticate, async (req, res) => {

  try {

    const student = await Userauth.findById(req.user.id);

    if (!student || student.role !== "student") {
      return res.status(403).json({
        message: "Only students allowed"
      });
    }

    const attendanceRecords = await Attendance.find({
      course: student.course,
      semester: student.semester
    });

    let totalClasses = 0;
    let totalPresent = 0;
    let totalAbsent = 0;

    attendanceRecords.forEach(record => {

      record.students.forEach(s => {

        if (s.studentId.toString() === student._id.toString()) {

          totalClasses++;

          if (s.status === "Present") totalPresent++;

          if (s.status === "Absent") totalAbsent++;

        }

      });

    });

    const percentage =
      totalClasses > 0
        ? ((totalPresent / totalClasses) * 100).toFixed(1)
        : 0;


    // ================= RESPONSE =================

    res.json({
      totalClasses,
      totalPresent,
      totalAbsent,
      percentage
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching attendance summary"
    });

  }

});



//////////////////Reset Attendence/////////////////////////
// ================= RESET ATTENDANCE =================
app.delete("/admin/reset-all-attendance", authenticate, async (req, res) => {

  try {

    const admin = await Userauth.findById(req.user.id);

    if (!admin || admin.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const result = await Attendance.deleteMany({});

    res.json({
      success: true,
      deletedCount: result.deletedCount
    });

  } catch (error) {

    res.status(500).json({ message: "Server error" });

  }

});


app.delete("/admin/reset-course-attendance", authenticate, async (req, res) => {

  try {

    const { course, semester } = req.body;

    const result = await Attendance.deleteMany({
      course,
      semester
    });

    res.json({
      success: true,
      deletedCount: result.deletedCount
    });

  } catch (error) {

    res.status(500).json({ message: "Error resetting course attendance" });

  }

});





const Leave = require("./server/models/Leave")
////////////////////Apply Leave /////////////////

// ================= APPLY LEAVE =================
app.post("/leave/apply", authenticate, async (req, res) => {

  try {

    const { fromDate, toDate, reason } = req.body;

    const start = new Date(fromDate);
    const end = new Date(toDate);

    // ❌ Check if leave starts or ends on Sunday
    if (start.getDay() === 0 || end.getDay() === 0) {
      return res.status(400).json({
        message: "Leave cannot be applied on Sunday"
      });
    }

    // ❌ Check if any date between the range is Sunday
    let checkDate = new Date(start);

    while (checkDate <= end) {

      if (checkDate.getDay() === 0) {
        return res.status(400).json({
          message: "Leave cannot include Sunday"
        });
      }

      checkDate.setDate(checkDate.getDate() + 1);

    }

    const days =
      Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    if (days <= 0) {
      return res.status(400).json({
        message: "Invalid dates"
      });
    }

    let status = "Pending";

    if (req.user.role === "staff") {
      status = "Approved";
    }

    const leave = new Leave({
      userId: req.user.id,
      role: req.user.role,
      fromDate,
      toDate,
      days,
      reason,
      status
    });

    await leave.save();

    const student = await Userauth.findById(req.user.id);

    // ✅ RETURN RESPONSE FIRST
    res.json({
      success: true,
      message:
        req.user.role === "staff"
          ? "Leave applied and automatically approved"
          : "Leave applied successfully"
    });

    // ================= EMAILS IN BACKGROUND =================
    setImmediate(async () => {

      try {

        // 🔹 Email to Student
        const studentMail = {
          from: "coderboys.05@gmail.com",
          to: student.email,
          subject: "Leave Request Applied",
          html: `
            <h2>Leave Request Submitted</h2>

            <p>Hello ${student.uname},</p>

            <p>Your leave request has been submitted successfully.</p>

            <ul>
              <li><b>From:</b> ${fromDate}</li>
              <li><b>To:</b> ${toDate}</li>
              <li><b>Total Days:</b> ${days}</li>
              <li><b>Reason:</b> ${reason}</li>
              <li><b>Status:</b> ${status}</li>
            </ul>

            <p>You will be notified when it is reviewed.</p>

            <p>College Management System</p>
          `
        };

        await transporter.sendMail(studentMail);

        // 🔹 Email to Staff
        if (student.assignedStaff) {

          const staff = await Userauth.findById(student.assignedStaff);

          if (staff) {

            const staffMail = {
              from: "coderboys.05@gmail.com",
              to: staff.email,
              subject: "Student Leave Request Received",
              html: `
                <h2>New Leave Request</h2>

                <p>Dear ${staff.uname},</p>

                <p>A student has applied for leave.</p>

                <h3>Student Details</h3>
                <ul>
                  <li><b>Name:</b> ${student.uname}</li>
                  <li><b>Email:</b> ${student.email}</li>
                </ul>

                <h3>Leave Details</h3>
                <ul>
                  <li><b>From:</b> ${fromDate}</li>
                  <li><b>To:</b> ${toDate}</li>
                  <li><b>Days:</b> ${days}</li>
                  <li><b>Reason:</b> ${reason}</li>
                  <li><b>Status:</b> ${status}</li>
                </ul>

                <p>Please review this leave request in the system.</p>

                <p>College Management System</p>
              `
            };

            await transporter.sendMail(staffMail);

          }

        }

      } catch (mailError) {

        console.log("Email sending failed:", mailError.message);

      }

    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error"
    });
  }
});



// ================= MY LEAVES =================
app.get("/leave/my-leaves", authenticate, async (req, res) => {

  try {

    const leaves = await Leave.find({
      userId: req.user.id
    }).sort({ createdAt: -1 });

    res.json(leaves);

  } catch {

    res.status(500).json({
      message: "Error fetching leaves"
    });

  }

});

// ================= STAFF → LEAVES OF ASSIGNED STUDENTS =================
app.get("/leave/staff-leaves", authenticate, async (req, res) => {

  try {

    const staff = await Userauth.findById(req.user.id);

    if (!staff || staff.role !== "staff") {
      return res.status(403).json({
        message: "Only staff allowed"
      });
    }

    // find students assigned to this staff
    const students = await Userauth.find({
      assignedStaff: staff._id,
      role: "student"
    }).select("_id");

    const studentIds = students.map(s => s._id);

    // get leaves of those students
    const leaves = await Leave.find({
      userId: { $in: studentIds }
    })
      .populate("userId", "uname email course semester")
      .sort({ createdAt: -1 });

    res.json(leaves);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching staff leaves"
    });

  }

});


// ================= UPDATE LEAVE =================
app.put("/leave/update/:id", authenticate, async (req, res) => {

  try {

    const staff = await Userauth.findById(req.user.id);

    if (!staff || staff.role !== "staff") {
      return res.status(403).json({
        message: "Only staff can approve leave"
      });
    }

    const { status } = req.body;

    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({
        message: "Leave not found"
      });
    }

    // check student belongs to this teacher
    const student = await Userauth.findById(leave.userId);

    if (!student.assignedStaff || student.assignedStaff.toString() !== staff._id.toString()) {
      return res.status(403).json({
        message: "You can only approve your assigned students leave"
      });
    }

    leave.status = status;
    await leave.save();

    res.json({
      success: true,
      message: "Leave updated",
      leave
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Update failed"
    });

  }

});


// ================= LEAVE BALANCE =================
app.get("/leave/balance", authenticate, async (req, res) => {

  try {

    const leaves = await Leave.find({
      userId: req.user.id,
      status: { $in: ["Approved", "Pending"] }
    });

    let usedDays = 0;

    leaves.forEach(l => {
      usedDays += l.days;
    });

    const total = 10;

    res.json({
      total,
      used: usedDays,
      remaining: total - usedDays
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching leave balance"
    });

  }

});

app.get("/leave/today", authenticate, async (req, res) => {

  try {

    const { date } = req.query;

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const leaves = await Leave.find({
      status: "Approved",
      fromDate: { $lte: end },
      toDate: { $gte: start }
    }).populate("userId", "_id uname role");

    res.json(leaves);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching leave data"
    });

  }

});
// ================= DELETE LEAVE (ONLY PENDING) =================
app.delete("/leave/delete/:id", authenticate, async (req, res) => {

  try {

    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({
        message: "Leave not found"
      });
    }

    // only owner can delete
    if (leave.userId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You cannot delete this leave"
      });
    }

    // only pending leaves can be deleted
    if (leave.status !== "Pending") {
      return res.status(400).json({
        message: "Only pending leaves can be deleted"
      });
    }

    await Leave.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Leave request deleted successfully"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error deleting leave"
    });

  }

});



app.post(
  "/admin/send-mail",
  authenticate,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "pdf", maxCount: 1 }
  ]),
  async (req, res) => {

    try {

      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Admin only" });
      }

      const { subject, heading, message, course, semester, sendTo } = req.body;

      let filter = {};
      let users = [];

      // ================= STUDENTS =================

      if (sendTo === "allStudents") {
        filter = { role: "student" };
        users = await Userauth.find(filter);
      }

      if (sendTo === "courseStudents") {
        filter = { role: "student", course };
        users = await Userauth.find(filter);
      }

      if (sendTo === "semesterStudents") {
        filter = { role: "student", course, semester };
        users = await Userauth.find(filter);
      }

      // ================= STAFF =================

      if (sendTo === "allStaff") {
        filter = { role: "staff" };
        users = await Userauth.find(filter);
      }

      if (sendTo === "courseStaff") {
        filter = { role: "staff", course };
        users = await Userauth.find(filter);
      }

      if (!users.length) {
        return res.status(404).json({
          message: "No users found"
        });
      }

      let attachments = [];

      if (req.files?.image) {
        attachments.push({
          filename: req.files.image[0].originalname,
          path: path.resolve(req.files.image[0].path),
          cid: "announcementImage"
        });
      }

      if (req.files?.pdf) {
        attachments.push({
          filename: req.files.pdf[0].originalname,
          path: path.resolve(req.files.pdf[0].path)
        });
      }

      const emails = users.map(u => u.email);

      const mailOptions = {
        from: "coderboys.05@gmail.com",
        bcc: emails,
        subject: subject,
        html: `
<div style="font-family: Arial, Helvetica, sans-serif; background:#f4f6f9; padding:20px">

  <div style="max-width:700px;margin:auto;background:white;padding:30px;border-radius:8px">

    <h2 style="color:#0d6efd;text-align:center;">
      📢 Official College Announcement
    </h2>

     <p style="font-size:14px;color:#666">
      <b>Subject:</b> ${subject}
    </p>

    <hr style="margin:20px 0"/>

    <h1 style="color:#333;">
      ${heading || subject}
    </h1>

    <p style="font-size:16px;color:#555;">
      ${message}
    </p>

    ${req.files?.image ? `
      <div style="text-align:center;margin-top:20px">
        <img src="cid:announcementImage" 
             style="max-width:100%;border-radius:6px"/>
      </div>
    ` : ""}

    <br/>

    <hr style="margin:20px 0"/>

    <p style="font-size:15px">
      Regards,<br/>
      <b>Administration Office</b><br/>
      Sharma's College
    </p>

  </div>

</div>
`,
        attachments
      };

      await transporter.sendMail(mailOptions);

      res.json({
        success: true,
        message: `Email sent to ${users.length} users`
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({
        message: "Server error"
      });

    }

  }
);

app.get("/admin/staff-list", authenticate, async (req, res) => {

  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Admin only"
      });
    }

    const staff = await Userauth.find({ role: "staff" })
      .select("_id uname email course");

    res.json(staff);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }

});




const Payslip = require("./server/models/Payslip");

app.post("/admin/generate-payslip", authenticate, async (req, res) => {

  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Admin only"
      });
    }

    const {
      staffId,
      staffName,
      email,
      month,
      year,
      basicSalary,
      hra,
      da,
      bonus,
      deductions
    } = req.body;

    // prevent duplicate payslip
    const existing = await Payslip.findOne({
      staffId,
      month,
      year
    });


    const netSalary =
      Number(basicSalary) +
      Number(hra) +
      Number(da) +
      Number(bonus) -
      Number(deductions);

    if (existing) {
      return res.status(400).json({
        message: "Payslip already generated for this month"
      });
    }

    const payslip = new Payslip({

      staffId,
      staffName,
      email,
      month,
      year,
      basicSalary,
      hra,
      da,
      bonus,
      deductions,
      netSalary,
      generatedBy: req.user.id

    });

    await payslip.save();

    res.json({
      success: true,
      message: "Payslip generated",
      payslip
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

});

app.get("/admin/payslips", authenticate, async (req, res) => {

  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Admin only"
      });
    }

    const { month, year } = req.query;

    let filter = {};

    if (month && year) {
      filter = { month, year };
    }

    const payslips = await Payslip.find(filter)
      .sort({ createdAt: -1 });

    res.json(payslips);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

});
app.get("/staff/my-payslips", authenticate, async (req, res) => {

  try {

    const staff = await Userauth.findById(req.user.id);

    if (!staff || staff.role !== "staff") {
      return res.status(403).json({
        message: "Only staff allowed"
      });
    }

    const { month, year } = req.query;

    let filter = {
      staffId: req.user.id
    };

    // If month & year provided → filter month wise
    if (month && year) {
      filter.month = month;
      filter.year = year;
    }

    const payslips = await Payslip.find(filter)
      .sort({ createdAt: -1 });

    res.json(payslips);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

});



const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
// mongodb+srv://ayush0123sh:lOqpnQy3MNzFUfJz@cluster0.fdxb8e7.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0

// Password:  lOqpnQy3MNzFUfJz
