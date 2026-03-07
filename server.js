const axios = require('axios');
const bodyParser = require('body-parser');
const express = require("express");
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const multer = require("multer");

const app = express();
const cors = require("cors");




const mongourl = 'mongodb+srv://ayush0123sh:lOqpnQy3MNzFUfJz@cluster0.fdxb8e7.mongodb.net/userdetails?retryWrites=true&w=majority&appName=Cluster0';
mongoose.connect(mongourl);


app.use(express.json());// bodyParser
app.use(cookieParser());


app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:3000",
    process.env.FRONTEND_URL || ""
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




const { Userauth } = require('./server/models/userauth');


// define a middleware for token verification 
let authenticate = (req, res, next) => {
  const token = req.cookies.mycookie;

  if (!token) {
    return res.status(401).json({ message: "Not Logged In !" });
  }

  jwt.verify(token, 'thisissecret', (err, userDoc) => {
    if (err) {
      return res.status(401).json({ message: "Invalid token" });
    }

    req.user = userDoc;
    next();
  });
};



app.get("/user/check-auth", (req, res) => {
  const token = req.cookies.mycookie;

  if (!token) {
    return res.status(401).json({ authenticated: false });
  }

  jwt.verify(token, "thisissecret", (err, userDoc) => {
    if (err) {
      return res.status(401).json({ authenticated: false });
    }

    return res.status(200).json({
      authenticated: true,
      user: userDoc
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
      sameSite: "lax"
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


app.post('/user/signupuser', async (req, res) => {
  try {

    const uname = req.body.usernameauth;
    const email = req.body.mailauth;
    const phone = req.body.phoneauth;
    const course = req.body.courseauth;
    const semester = Number(req.body.semesterauth);

    // ================= SEMESTER VALIDATION =================

    const semesterLimits = {
      "BA": 6,
      "BCA": 6,
      "BCOM": 6,
      "Bioinfo": 6,
      "B.SC": 6,
      "MCA": 4,
      "M.SC": 4,
      "MSC": 4,
      "M.Com": 4,
    };

    // Check if course exists in limits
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
      email: email,
      phone: phone,
      password: req.body.passwordauth,
      dob: req.body.dobauth,
      gender: req.body.genderauth,
      address: req.body.addressauth,
      course: course,
      semester: semester,
      role: "student",
      assignedStaff: assignedStaffId
    });

    const doc = await authuser.save();

    return res.status(200).json({
      success: true,
      message: "User created!",
      rollNumber: doc.rno
    });

  } catch (error) {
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

      user.generatetoken(async (err, user) => {

        if (err) throw err;

        res.cookie("mycookie", user.token, {
          httpOnly: true,
          secure: false,
          sameSite: "lax",
          maxAge: 60 * 60 * 1000
        });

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

        return res.status(200).json({
          success: true,
          message: "Login successful",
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

    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server error"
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

app.use(express.urlencoded({ extended: true }));

app.get("/admin/users/:role", async (req, res) => {
  try {

    const { role } = req.params;

    if (!["student", "staff"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const users = await Userauth.find({ role })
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



app.get("/staff/my-students", authenticate, async (req, res) => {
  try {
    const students = await Userauth.find({
      role: "student",
      assignedStaff: req.user.id
    }).select("-password");  // hide password

    res.status(200).json(students);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching students" });
  }
});


app.get("/staff/all-students", authenticate, async (req, res) => {
  try {

    const staff = await Userauth.findById(req.user.id);

    if (!staff || staff.role !== "staff") {
      return res.status(403).json({
        message: "Only staff allowed",
      });
    }

    // Get students NOT already assigned
    const students = await Userauth.find({
      role: "student",
      assignedStaff: null,
      _id: { $nin: staff.assignedStudents }
    }).select("uname course semester rno email");

    res.json(students);

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error fetching students"
    });
  }
});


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
      userId: student._id,
      status: "Approved"
    });

    if (!timetable) {
      return res.status(200).json({
        message: "No timetable uploaded yet",
        schedule: [],
        leaves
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

    const timetables = await TimeTable.find({
      course: staff.course
    });

    if (!timetables.length) {
      return res.json({ data: [] });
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
      data: groupedData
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


// 🔥 Generate Fees for ALL Students
app.post("/admin/generate-fees-for-course", async (req, res) => {
  try {

    const { course, semester } = req.body;

    if (!course || !semester) {
      return res.status(400).json({
        message: "Course and Semester required"
      });
    }

    // 🔥 CHECK FEE STRUCTURE FIRST
    const feeStructure = await FeeStructure.findOne({
      course,
      semester: Number(semester)
    });

    if (!feeStructure) {
      return res.status(400).json({
        message: "Fee structure not uploaded. Please upload first."
      });
    }

    const students = await Userauth.find({
      role: "student",
      course,
      semester: Number(semester)
    });

    if (students.length === 0) {
      return res.status(404).json({
        message: "No students found"
      });
    }

    let generatedCount = 0;

    for (let student of students) {

      const existing = await StudentFee.findOne({
        studentId: student._id,
        semester: Number(semester)
      });

      if (!existing) {

        await StudentFee.create({
          studentId: student._id,
          course,
          semester,
          totalFee: feeStructure.totalFee,
          dueAmount: feeStructure.totalFee
        });

        generatedCount++;
      }
    }

    res.json({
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

    console.log("User from token:", req.user);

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
        return_url: `http://localhost:5173/payment-success?order_id=${orderId}`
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

          <a href="http://localhost:3001/payment/receipt/${fee._id}">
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

app.get("/admin/generated-attendance-fines", authenticate, async (req,res)=>{

try{

const {course,semester} = req.query;

let filter = { type:"attendance" };

if(course) filter.course = course;
if(semester) filter.semester = semester;

const fines = await StudentFee.find(filter)
.populate("studentId","uname rno email")
.sort({createdAt:-1});

res.json(fines);

}catch(error){

console.log(error);

res.status(500).json({
message:"Error fetching fines"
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
      course,
      semester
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
// STAFF → MARK ATTENDANCE
// =======================================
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

    const days =
      Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    if (days <= 0) {
      return res.status(400).json({
        message: "Invalid dates"
      });
    }

    // 🔹 Get student info
    const student = await Userauth.findById(req.user.id)
      .populate("assignedStaff", "uname email");

    const leave = new Leave({
      userId: req.user.id,
      role: req.user.role,
      fromDate,
      toDate,
      days,
      reason
    });

    await leave.save();

    /* =========================
       EMAIL TO STUDENT
    ========================= */

    const studentMail = {
      from: "College ERP <coderboyz.05@gmail.com>",
      to: student.email,
      subject: "Leave Application Submitted",
      html: `
        <h2>Hello ${student.uname}</h2>

        <p>Your leave application has been submitted successfully.</p>

        <h3>Leave Details</h3>

        <p><b>From:</b> ${fromDate}</p>
        <p><b>To:</b> ${toDate}</p>
        <p><b>Total Days:</b> ${days}</p>
        <p><b>Reason:</b> ${reason}</p>

        <p>Status: <b>Pending Approval</b></p>

        <br>

        <p>College ERP System</p>
      `
    };

    await transporter.sendMail(studentMail);

    /* =========================
       EMAIL TO STAFF
    ========================= */

    if (student.assignedStaff) {

      const staffMail = {
        from: "College ERP <coderboyz.05@gmail.com>",
        to: student.assignedStaff.email,
        subject: "New Leave Request",
        html: `
          <h2>Hello ${student.assignedStaff.uname}</h2>

          <p>A student has applied for leave.</p>

          <h3>Student Details</h3>

          <p><b>Name:</b> ${student.uname}</p>
          <p><b>Email:</b> ${student.email}</p>

          <h3>Leave Details</h3>

          <p><b>From:</b> ${fromDate}</p>
          <p><b>To:</b> ${toDate}</p>
          <p><b>Total Days:</b> ${days}</p>
          <p><b>Reason:</b> ${reason}</p>

          <br>

          <p>Please login to the ERP system to approve or reject the leave.</p>
        `
      };

      await transporter.sendMail(staffMail);

    }

    res.json({
      success: true,
      message: "Leave Applied Successfully"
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


// ================= GET TODAY LEAVES =================
app.get("/leave/today", authenticate, async (req, res) => {

  try {

    // today's date (start of day)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // tomorrow for comparison
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const leaves = await Leave.find({

      status: "Approved",

      fromDate: { $lte: tomorrow },

      toDate: { $gte: today }

    }).populate("userId", "uname role");

    res.json(leaves);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Error fetching today's leaves"
    });

  }

});








const UserSchema = mongoose.Schema({
  username: String,
  fname: String,
  gender: String,
  mail: String,
  dob: Date,
  phone: String,
  profileImage: String
})


// multer

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

app.use("/uploads", express.static("uploads"));




// =====================
// UPLOAD PROFILE PHOTO
// =====================
app.post(
  "/user/upload-profile-photo",
  authenticate,
  upload.single("profileImage"),
  async (req, res) => {
    try {

      if (!req.file) {
        return res.status(400).json({
          message: "No file uploaded"
        });
      }

      const user = await Userauth.findByIdAndUpdate(
        req.user.id,
        { profileImage: req.file.filename },
        { new: true }
      ).select("-password");

      res.status(200).json({
        success: true,
        message: "Profile photo updated",
        user
      });

    } catch (error) {
      console.log(error);
      res.status(500).json({
        message: "Error uploading image"
      });
    }
  }
);


app.post(
  "/user/adduser",
  upload.single("profileImage"),
  async (req, res) => {
    try {
      const addUser = new User({
        username: req.body.username,
        fname: req.body.fname,
        gender: req.body.gender,
        mail: req.body.mail,
        dob: req.body.dob,
        phone: req.body.phone,
        profileImage: req.file ? req.file.filename : null
      });

      await addUser.save();
      res.status(200).json({ success: true, message: "User added" });

    }
    catch (error) {
      console.log(error);
      if (error && error.response.status === 401) {
        res.status(500).json({ message: "You Are Not Authorized" });
      }
      else {
        res.status(500).json({ message: "FAILED To Save User" });
      }
    }
  });

const User = mongoose.model('User', UserSchema)


app.post('/user/getallusersnew', authenticate, async (req, res) => {
  try {
    const searched_user_name = (req.body.user_name || '').toLowerCase();
    let docs;

    if (!searched_user_name) {
      docs = await User.find({});
    } else {
      docs = await User.find({
        username: { $regex: searched_user_name, $options: "i" }
      });
    }

    return res.status(200).json(docs);
  } catch (error) {
    console.log(error);
    return res.status(404).json({ message: 'error fetching users' });
  }
});






app.post('/user/deleteuserbyid', async (req, res) => {
  try {
    const id = req.body.userid;
    let doc = await User.findByIdAndDelete({ _id: id });
    if (!doc) {
      return res.status(404).json({ message: "User Not Found " });
    }
    return res.json({ message: " deleted ", id });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Error Deteting User" });
  }
})



app.post(
  "/user/updateuser",
  upload.single("profileImage"),
  async (req, res) => {

    const update = {
      username: req.body.username,
      fname: req.body.fname,
      gender: req.body.gender,
      mail: req.body.mail,
      phone: req.body.phone,
      dob: req.body.dob
    };

    if (req.file) {
      update.profileImage = req.file.filename;
    }

    const user = await User.findByIdAndUpdate(
      req.body.id,
      { $set: update },
      { new: true }
    );
    res.json(user);
  }
);

app.post("/user/showuserbyid", async (req, res) => {


  const user = await User.findById(req.body.userid);
  res.json(user);
});








const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
// mongodb+srv://ayush0123sh:lOqpnQy3MNzFUfJz@cluster0.fdxb8e7.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0

// Password:  lOqpnQy3MNzFUfJz