const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"${process.env.FROM_NAME || 'OptiCore'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
    to,
    subject,
    html,
    text,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    throw new Error('Failed to send email');
  }
};

// OTP Email Template
const sendOTPEmail = async (to, otp, type = 'verification') => {
  const subjects = {
    verification: 'Verify your OptiCore account',
    'college-verification': 'Verify your college registration',
    'password-reset': 'Reset your OptiCore password',
  };

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #f0f2f7; margin: 0; padding: 20px; }
        .container { max-width: 520px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #1a237e, #7c3aed); padding: 32px; text-align: center; }
        .header h1 { color: #fff; margin: 0; font-size: 26px; letter-spacing: -0.5px; }
        .header h1 span { color: #a5b4fc; }
        .body { padding: 32px; }
        .otp-box { background: #f0f2f7; border: 2px dashed #7c3aed; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0; }
        .otp { font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #1a237e; }
        .footer { background: #f8f9fc; padding: 20px 32px; text-align: center; color: #94a3b8; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Opti<span>Core</span></h1>
        </div>
        <div class="body">
          <h2 style="color: #0f172a; margin-top: 0;">Your Verification Code</h2>
          <p style="color: #475569;">Use the OTP below to verify your ${type === 'college-verification' ? 'college registration' : 'account'}. This code expires in <strong>10 minutes</strong>.</p>
          <div class="otp-box">
            <div class="otp">${otp}</div>
          </div>
          <p style="color: #475569; font-size: 13px;">If you didn't request this code, please ignore this email.</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} OptiCore · College Events Platform</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to, subject: subjects[type] || subjects.verification, html });
};

// Registration Confirmation Email
const sendRegistrationConfirmation = async (to, studentName, event, registrationId) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #f0f2f7; margin: 0; padding: 20px; }
        .container { max-width: 520px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #1a237e, #7c3aed); padding: 32px; text-align: center; }
        .header h1 { color: #fff; margin: 0; font-size: 26px; }
        .header h1 span { color: #a5b4fc; }
        .body { padding: 32px; }
        .id-box { background: #ede9fe; border-radius: 8px; padding: 16px; text-align: center; font-family: monospace; font-size: 18px; font-weight: 700; color: #6d28d9; letter-spacing: 2px; }
        .detail-row { display: flex; padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
        .label { color: #94a3b8; font-size: 13px; width: 140px; flex-shrink: 0; }
        .value { color: #0f172a; font-weight: 600; font-size: 13px; }
        .footer { background: #f8f9fc; padding: 20px 32px; text-align: center; color: #94a3b8; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header"><h1>Opti<span>Core</span></h1></div>
        <div class="body">
          <h2 style="color: #0f172a; margin-top: 0;">🎉 Registration Confirmed!</h2>
          <p style="color: #475569;">Hey <strong>${studentName}</strong>, you're registered for:</p>
          <h3 style="color: #1a237e;">${event.eventName}</h3>
          <div class="id-box">${registrationId}</div>
          <div style="margin-top: 20px;">
            <div class="detail-row"><span class="label">College</span><span class="value">${event.collegeName}</span></div>
            <div class="detail-row"><span class="label">Date</span><span class="value">${new Date(event.startDate).toLocaleDateString('en-IN', { dateStyle: 'long' })}</span></div>
            <div class="detail-row"><span class="label">Location</span><span class="value">${event.location?.city || 'TBD'}</span></div>
            <div class="detail-row"><span class="label">Entry Fee</span><span class="value">${event.entryFee === 0 ? 'FREE' : '₹' + event.entryFee}</span></div>
          </div>
          <p style="color: #475569; font-size: 13px; margin-top: 20px;">Keep your registration ID handy for check-in at the event.</p>
        </div>
        <div class="footer"><p>© ${new Date().getFullYear()} OptiCore · College Events Platform</p></div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to, subject: `Registration Confirmed: ${event.eventName}`, html });
};

module.exports = { sendEmail, sendOTPEmail, sendRegistrationConfirmation };
