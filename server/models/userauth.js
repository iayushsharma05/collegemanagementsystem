const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const Counter = require("./counter");


const SALT_I = 10;

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    uname: {
        type: String,
        required: true,
        trim: true,
        unique: 1
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: 1
    },
    phone: {
        type: String,
        required: true,
        trim: true,
        unique: 1
    },

    role: {
        type: String,
        enum: ["admin", "staff", "student"],
        default: "student"
    },

    password: {
        type: String,
        required: true,
        minlength: 8
    },

    dob: Date,

    gender: {
        type: String,
        enum: ["male", "female", "-"],
    },

    address: {
        type: String,
        required: true
    },

    course: {
        type: String,
        enum: ["BA",
            "BCA",
            "BCOM",
            "B.SC",
            "Bioinfo",
            "B.voc",
            "M.SC",
            "MCA",
            "M.Com"],
        required: true
    },
    semester: {
        type: Number,
        default: null
    },

    rno: {
        type: String,
        unique: true,
        sparse: true
    },

    profileImage: {
        type: String,
        default: ""
    },
    status: {
        type: String,
        enum: ["active", "graduated","pending","rejected"],
        default: "pending"
    },

    assignedStaff: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Userauth",
        default: null
    },
    otp: {
        type: String,
        default: null
    },

    otpExpire: {
        type: Date,
        default: null
    },
    otpAttempts: {
        type: Number,
        default: 0
    },

    otpBlockedUntil: {
        type: Date,
        default: null
    },
    forgotPasswordCount: {
        type: Number,
        default: 0
    },

    forgotPasswordDate: {
        type: Date,
        default: null
    }, 
    
    documents: {
        type: String,
        default: ""
    },

    photo: {
        type: String,
        default: ""
  },
    assignedStudents: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Userauth"
        }
    ]
},
    { timestamps: true }
);


userSchema.pre('save', async function (next) {
    const user = this;

    try {

        // 🔥 SAFE ROLL NUMBER GENERATION
        if (user.role === "student" && !user.rno) {

            const counter = await Counter.findOneAndUpdate(
                { id: "student_rno" },
                { $inc: { seq: 1 } },
                { new: true, upsert: true }
            );

            user.rno = "STU" + counter.seq;
        }

        // 🔐 HASH PASSWORD
        if (user.isModified('password')) {
            const salt = await bcrypt.genSalt(SALT_I);
            const hash = await bcrypt.hash(user.password, salt);
            user.password = hash;
        }

        next();

    } catch (error) {
        next(error);
    }
});



// LOGIN COMPARE PASS FUNCTION
userSchema.methods.comparepassword = function (passtocheck, cb) {
    bcrypt.compare(passtocheck, this.password, function (err, isMatch) {
        if (err) return cb(err);
        cb(null, isMatch);
    });
};

const secret = 'thisissecret';


// Generate JWT Token
userSchema.methods.generatetoken = async function (cb) {
    var user = this;

    const token = jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        secret,
        { expiresIn: "1d" }
    );

    user.token = token;

    try {
        await user.save();
        cb(null, user);
    } catch (error) {
        return cb(error);
    }
};


userSchema.statics.findByToken = function (token, cb) {
    var user = this;
    jwt.verify(token, 'thisissecret', async (err, decode) => {
        try {
            let userDoc = await user.findOne({ _id: decode.id });
            cb(null, userDoc);
        }
        catch (error) {
            return cb(error);
        }
    });
};


const Userauth = mongoose.model('Userauth', userSchema);
module.exports = { Userauth };
