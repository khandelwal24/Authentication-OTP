import nodemailer from "nodemailer";
import "dotenv/config";

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: 587,
  auth:{
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  }
});

// export const mailSender = async ({ email, title, body }) => {
//   try {
//     let transporter = nodemailer.createTransport({
//       host: process.env.MAIL_HOST,
//       auth: {
//         user: process.env.MAIL_USER,
//         pass: process.env.MAIL_PASS,
//       },
//     });

//     let info = await transporter.sendMail({
//       from: "LMS-Infra-Solutions",
//       to: `${email}`,
//       subject: `${title}`,
//       html: `${body}`,
//     });
//     return info;

//   } catch (error) {
//   }
// };

