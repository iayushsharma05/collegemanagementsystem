import nodemailer from "nodemailer";

export const sendLeaveEmail = async (leave, user) => {

  try {

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      connectionTimeout: 10000
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Leave Application Submitted",
      html: `
        <h3>Leave Applied Successfully</h3>
        <p><b>Name:</b> ${user.uname}</p>
        <p><b>From:</b> ${leave.fromDate}</p>
        <p><b>To:</b> ${leave.toDate}</p>
        <p><b>Reason:</b> ${leave.reason}</p>
      `
    };

    await transporter.sendMail(mailOptions);

    console.log("Leave email sent");

  } catch (error) {

    console.log("Email failed but API already responded:", error.message);

  }

};