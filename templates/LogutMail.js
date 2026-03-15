// ================= Logout EMAIL =================
const LogoutMail = (user) => {

return `
<div style="font-family:Arial;background:#f4f6f9;padding:20px">

<div style="max-width:650px;margin:auto;background:white;padding:30px;border-radius:8px">

<h2 style="color:#0d6efd;text-align:center">
Logout Alert
</h2>

<hr/>

<h3>Hello ${user.uname}</h3>

<p>You have successfully logged Out your account.</p>

<p><b>Email:</b> ${user.email}</p>
<p><b>Logout Time:</b> ${new Date().toLocaleString()}</p>

</div>
</div>
`;

};

module.exports = LogoutMail;