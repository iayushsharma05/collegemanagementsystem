const sendMail = require("../utils/Mailer");
const LoginMail = require("../templates/LoginMail");
const LogoutMail = require("../templates/LogoutMail");



module.exports = async function handler(req, res) {

  try {

    const { type, user } = req.body;

    if (!user || !user.email) {
      return res.status(400).json({
        success: false,
        message: "User email required"
      });
    }

    let subject = "";
    let html = "";

    const sendMail = require("../utils/Mailer");
    const LoginMail = require("../templates/LoginMail");
    const LogoutMail = require("../templates/LogoutMail");

    module.exports = async function handler(req, res) {

      try {

        const { type, user } = req.body;

        if (!user || !user.email) {
          return res.status(400).json({
            success: false,
            message: "User email required"
          });
        }

        let subject = "";
        let html = "";

        switch (type) {

          case "login":
            subject = "Login Alert";
            html = LoginMail(user);
            break;

          case "logout":
            subject = "Logout Alert";
            html = LogoutMail(user);
            break;

          default:
            return res.status(400).json({
              success: false,
              message: "Invalid email type"
            });

        }

        const result = await sendMail({
          to: user.email,
          subject,
          html
        });

        if (!result.success) {
          return res.status(500).json({
            success: false,
            message: "Email sending failed"
          });
        }

        return res.status(200).json({
          success: true,
          message: "Email sent successfully"
        });

      } catch (error) {

        console.error("Email error:", error);

        return res.status(500).json({
          success: false,
          message: "Server error"
        });

      }

    };

    console.log("EMAIL_USER:", process.env.EMAIL_USER);
    const result = await sendMail({
      to: user.email,
      subject,
      html
    });

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: "Email sending failed"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Email sent successfully"
    });

  } catch (error) {

    console.error("Email error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });

  }

};