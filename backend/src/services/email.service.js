import nodemailer from 'nodemailer';
import { MAIL_SETTINGS, OTP_DEBUG_MODE } from '../config/constants.js';

let transporter;

try {
  transporter = nodemailer.createTransport({
    host: MAIL_SETTINGS.server,
    port: MAIL_SETTINGS.port,
    secure: false,           // false for STARTTLS (port 587)
    requireTLS: true,        // force STARTTLS upgrade
    auth: {
      user: MAIL_SETTINGS.username,
      pass: MAIL_SETTINGS.password
    },
    tls: {
      rejectUnauthorized: false
    }
  });

  // Verify connection on startup
  transporter.verify((err) => {
    if (err) {
      console.error('Mail transporter verification failed:', err.message);
    } else {
      console.log('✅ Mail server ready — using', MAIL_SETTINGS.username);
    }
  });
} catch (error) {
  console.error('Nodemailer Initialization Error:', error.message);
}

export const sendEmail = async ({ to, subject, body, html }) => {
  if (OTP_DEBUG_MODE) {
    console.log(`>>> [MAIL DEBUG] To: ${to} | Subject: ${subject} | Body: ${body}`);
    return true;
  }

  if (!transporter) {
    console.warn('Mail transporter not available, skipping email send.');
    return false;
  }

  const mailOptions = {
    from: `"Smart Wedding" <${MAIL_SETTINGS.defaultSender}>`,
    to,
    subject,
    text: body,
    ...(html && { html })
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email successfully sent to ${to}`);
    return true;
  } catch (error) {
    console.error(`❌ Email Delivery Error for ${to}:`, error.message);
    return false;
  }
};
