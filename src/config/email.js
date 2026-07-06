import nodemailer from 'nodemailer';

/**
 * Nodemailer transporter.
 *
 * WHY: Moved dotenv.config() out of this file — it should only be called once
 * at the app entry point. Importing this module now correctly inherits env vars
 * already loaded by app.js.
 */
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export default transporter;
