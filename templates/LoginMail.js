// ================= LOGIN EMAIL =================
const LoginMail = (user) => {

    const resetLink = `${process.env.FRONTEND_URL}/forgetpassword`;
    return `
<div style="font-family:Arial;background:#f4f6f9;padding:20px">

<div style="max-width:650px;margin:auto;background:white;padding:30px;border-radius:8px">

<h2 style="color:#0d6efd;text-align:center">
Login Alert
</h2>

<hr/>

<h3>Hello ${user.uname}</h3>

<p>You have successfully logged into your account.</p>

<p><b>Email:</b> ${user.email}</p>
<p><b>Login Time:</b> ${new Date().toLocaleString()}</p>

</div>
        <a href="${resetLink}" 
              style="background:#dc3545;color:white;padding:12px 25px;
              text-decoration:none;border-radius:6px;font-size:16px;
              display:inline-block;">

              Reset Password

            </a>

</div>
`;

};

module.exports = LoginMail;