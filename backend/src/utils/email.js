import nodemailer from 'nodemailer';

// Helper to get transporter
const getTransporter = () => {
  if (
    !process.env.EMAIL_USER ||
    !process.env.EMAIL_PASS ||
    process.env.EMAIL_USER.includes('placeholder')
  ) {
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail', // Standard gmail setup, can be modified for other SMTP
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

export const sendVerificationEmail = async (email, token, req) => {
  const protocol = req.secure ? 'https' : 'http';
  const host = req.get('host');
  const verifyUrl = `${protocol}://${host}/api/auth/verify/${token}`;

  const transporter = getTransporter();

  const message = `
    <h1>Welcome to CampusShare!</h1>
    <p>Please verify your account by clicking the link below:</p>
    <a href="${verifyUrl}" target="_blank">${verifyUrl}</a>
    <p>If you did not request this, please ignore this email.</p>
  `;

  if (!transporter) {
    console.log('\n=== EMAIL SIMULATION (SMTP Not Configured) ===');
    console.log(`To: ${email}`);
    console.log(`Subject: CampusShare Email Verification`);
    console.log(`Verify Link: ${verifyUrl}`);
    console.log('=============================================\n');
    return true;
  }

  try {
    await transporter.sendMail({
      from: `"CampusShare" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verify your CampusShare account',
      html: message,
    });
    return true;
  } catch (error) {
    console.error('Error sending verification email:', error.message);
    return false;
  }
};

export const sendResetPasswordEmail = async (email, token, req) => {
  const protocol = req.secure ? 'https' : 'http';
  const host = req.get('host');
  // In production this would link to the frontend password reset page
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const resetUrl = `${frontendUrl}/reset-password/${token}`;

  const transporter = getTransporter();

  const message = `
    <h1>CampusShare Password Reset</h1>
    <p>You requested a password reset. Please click the link below to set a new password:</p>
    <a href="${resetUrl}" target="_blank">${resetUrl}</a>
    <p>This link is valid for 10 minutes.</p>
    <p>If you did not request this, please ignore this email.</p>
  `;

  if (!transporter) {
    console.log('\n=== EMAIL SIMULATION (SMTP Not Configured) ===');
    console.log(`To: ${email}`);
    console.log(`Subject: CampusShare Password Reset`);
    console.log(`Reset Link: ${resetUrl}`);
    console.log('=============================================\n');
    return true;
  }

  try {
    await transporter.sendMail({
      from: `"CampusShare" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'CampusShare Password Reset Request',
      html: message,
    });
    return true;
  } catch (error) {
    console.error('Error sending reset password email:', error.message);
    return false;
  }
};
