const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
 host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendMail = async ({ to, subject, html }) => {

  try {

    const info = await transporter.sendMail({
      from: `"CMS" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });

    return {
      success: true,
      messageId: info.messageId
    };

  } catch (error) {

    console.error("Mail Error:", error);

    return {
      success: false,
      error
    };

  }

};

module.exports = sendMail;