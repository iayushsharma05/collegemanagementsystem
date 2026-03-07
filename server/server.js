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

const staffsignup = require("");

app.use("/user", staffsignup);




const mongourl = 'mongodb+srv://ayush0123sh:lOqpnQy3MNzFUfJz@cluster0.fdxb8e7.mongodb.net/userdetails?retryWrites=true&w=majority&appName=Cluster0';
mongoose.connect(mongourl);


app.use(express.json());// bodyParser
app.use(cookieParser());


app.use(cors({
  origin: "http://localhost:5173", // fronteapp.use("/user", staffSignupRoute);nd URL
  credentials: true
}));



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




app.post("/user/logout", (req, res) => {
  res.clearCookie("mycookie", {
    httpOnly: true,
    samesite: "lax"
  });
  res.clearCookie("user");
  return res.status(200).json({
    success: true,
    message: "Logout Success !"
  });
})

app.post('/user/signupuser', async (req, res) => {
  try {
    const uname = req.body.usernameauth;
    const email = req.body.mailauth;
    const phone = req.body.phoneauth;

    let message = "";

    // 🔹 Check duplicates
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

    // 🔥 STEP 5: FIND ALL STAFF OF SAME COURSE
    const staffs = await Userauth.find({
      role: "staff",
      course: req.body.courseauth
    });

    let assignedStaffId = null;

    // 🔥 RANDOM ASSIGN LOGIC
    if (staffs.length > 0) {
      const randomIndex = Math.floor(Math.random() * staffs.length);
      assignedStaffId = staffs[randomIndex]._id;
    }

    // 🔥 CREATE STUDENT
    const authuser = new Userauth({
      uname: req.body.usernameauth,
      email: req.body.mailauth,
      phone: req.body.phoneauth,
      password: req.body.passwordauth,
      dob: req.body.dobauth,
      gender: req.body.genderauth,
      address: req.body.addressauth,
      course: req.body.courseauth,
      semester: req.body.semesterauth,
      role: "student",
      assignedStaff: assignedStaffId  // ✅ RANDOM STAFF ASSIGNED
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




// staff SignUp 
app.post('/user/signupstaff', async (req, res) => {
  try {

    // 1️⃣ Extract form data
    const { usernameauth, mailauth, phoneauth, passwordauth,
            dobauth, genderauth, addressauth,
            courseauth, semesterauth } = req.body;

    // 2️⃣ Check duplicates
    const existUser = await Userauth.findOne({
      $or: [
        { uname: usernameauth },
        { email: mailauth },
        { phone: phoneauth }
      ]
    });

    if (existUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists"
      });
    }

    // 3️⃣ Create staff user
    const staff = new Userauth({
      uname: usernameauth,
      email: mailauth,
      phone: phoneauth,
      password: passwordauth,
      dob: dobauth,
      gender: genderauth,
      address: addressauth,
      course: courseauth,
      semester: semesterauth,
      role: "staff"  // 🔥 VERY IMPORTANT
    });

    await staff.save();

    res.status(200).json({
      success: true,
      message: "Staff created successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating staff"
    });
  }
});



// login section 

app.post('/user/login', async (req, res) => {
  try {
    const { usernameauth, passwordauth } = req.body;

    const user = await Userauth.findOne({ $or: [{ email: usernameauth }, { uname: usernameauth }] });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }


    // 2️⃣ Compare password using schema method
    user.comparepassword(passwordauth, (err, isMatch) => {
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

      // 3️⃣ Login success
      user.generatetoken((err, user) => {
        if (err) throw err;

        res.cookie("mycookie", user.token, {
          httpOnly: true,
          secure: false, // true in HTTPS
          sameSite: "lax",
          maxAge: 60 * 60 * 1000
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
            rno:user.rno,
            dob: user.dob,
            gender: user.gender,
            address: user.address,
            course: user.course,
            semester: user.semester
          }
        });

      })

    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Server error"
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
      assignedStaff:null,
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




app.post("/staff/assign-section", authenticate, async (req, res) => {
  try {

    const { studentId, section } = req.body;
    const staffId = req.user.id;

    const student = await Userauth.findById(studentId);

    if (!student || student.role !== "student") {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    // 🔴 Very Important Check
    if (student.assignedStaff?.toString() !== staffId) {
      return res.status(403).json({
        message: "You can only update your own students"
      });
    }

    student.section = section;

    await student.save();

    res.json({
      success: true,
      message: "Section assigned successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error assigning section"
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
      section:student.IsVerified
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
      section: student.section
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching details"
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
app.use("/uploads", express.static("uploads"));
const upload = multer({ storage });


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