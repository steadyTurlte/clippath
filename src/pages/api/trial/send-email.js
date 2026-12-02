import nodemailer from 'nodemailer';
import { getData } from '@/utils/dataUtils';
import { getAdminEmail } from '@/utils/emailUtils';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { name, email, service, message, cloudLink, termsAccepted } = req.body;

    if (!name || !email || !service) {
      return res.status(400).json({ success: false, message: 'Name, email and service are required' });
    }

    const [adminEmail, settings] = await Promise.all([
      getAdminEmail(),
      getData('settings'),
    ]);

    const emailSettings = (settings || {}).email || {};

    const html = `
      <h2>New Free Trial Request</h2>
      <table style="border-collapse:collapse;width:100%">
        <tr><td style="border:1px solid #ddd;padding:8px;font-weight:bold">Name</td><td style="border:1px solid #ddd;padding:8px">${name}</td></tr>
        <tr><td style="border:1px solid #ddd;padding:8px;font-weight:bold">Email</td><td style="border:1px solid #ddd;padding:8px">${email}</td></tr>
        <tr><td style="border:1px solid #ddd;padding:8px;font-weight:bold">Service</td><td style="border:1px solid #ddd;padding:8px">${service}</td></tr>
        <tr><td style="border:1px solid #ddd;padding:8px;font-weight:bold">Message</td><td style="border:1px solid #ddd;padding:8px">${message || 'No message provided'}</td></tr>
        <tr><td style="border:1px solid #ddd;padding:8px;font-weight:bold">Cloud Link</td><td style="border:1px solid #ddd;padding:8px">${cloudLink ? `<a href="${cloudLink}">${cloudLink}</a>` : 'None provided'}</td></tr>
        <tr><td style="border:1px solid #ddd;padding:8px;font-weight:bold">Terms Accepted</td><td style="border:1px solid #ddd;padding:8px">${termsAccepted ? 'Yes' : 'No'}</td></tr>
        <tr><td style="border:1px solid #ddd;padding:8px;font-weight:bold">Submitted At</td><td style="border:1px solid #ddd;padding:8px">${new Date().toLocaleString()}</td></tr>
      </table>
    `;

    const emailHost = process.env.EMAIL_HOST || emailSettings.emailHost;
    const emailPort = parseInt(process.env.EMAIL_PORT || emailSettings.emailPort || 587);
    const emailUser = process.env.EMAIL_USER || emailSettings.emailUser;
    const emailPass = process.env.EMAIL_PASS || emailSettings.emailPass;
    const emailSecure = process.env.EMAIL_SECURE === 'true' || emailSettings.emailSecure === true;
    const emailFrom = process.env.EMAIL_FROM || emailSettings.emailFrom || emailUser || adminEmail;

    console.log('[trial/send-email] resolved config:', {
      adminEmail,
      emailHost,
      emailPort,
      emailUser,
      emailFrom,
      hasPass: !!emailPass,
    });

    if (emailHost && emailUser && emailPass) {
      const transporter = nodemailer.createTransport({
        host: emailHost,
        port: emailPort,
        secure: emailSecure,
        auth: { user: emailUser, pass: emailPass },
        tls: { rejectUnauthorized: false, ciphers: 'SSLv3' },
      });

      await transporter.sendMail({
        from: emailFrom,
        to: adminEmail,
        subject: `New Free Trial Request from ${name}`,
        html,
        replyTo: email,
      });
    } else {
      console.log('Email not configured — trial request not emailed. Missing EMAIL_HOST / EMAIL_USER / EMAIL_PASS.');
    }

    return res.status(200).json({ success: true, message: 'Your trial request has been submitted successfully!' });
  } catch (error) {
    console.error('Error handling trial request:', error);
    return res.status(500).json({ success: false, message: 'An error occurred. Please try again later.' });
  }
}
