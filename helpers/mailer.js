const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail", 
  auth: {
    user: process.env.EMAIL_USER, 
    pass: process.env.EMAIL_PASS  
  }
});

async function sendMail(to, subject, html) {
  try {
    let info = await transporter.sendMail({
      from: `"Foodies App 👨‍🍳" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });
    console.log("Email terkirim: %s", info.messageId);
  } catch (err) {
    console.error("Gagal kirim email:", err);
  }
}

module.exports = sendMail;