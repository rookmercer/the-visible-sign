const nodemailer = require('nodemailer');

module.exports = async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { kind, name, email, link, note } = req.body || {};

  if (!name || !email || !kind) {
    return res.status(400).json({ error: 'Missing required fields: name, email, kind' });
  }

  // Validate email format
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }

  const kindLabel = kind === 'film' ? 'I make films' : 'I know a story';
  const timestamp = new Date().toISOString();

  const emailBody = [
    `New inquiry from The Visible Sign`,
    ``,
    `Type: ${kindLabel}`,
    `Name: ${name}`,
    `Email: ${email}`,
    link ? `Work/Link: ${link}` : null,
    note ? `Note: ${note}` : null,
    ``,
    `Submitted: ${timestamp}`,
  ].filter(Boolean).join('\n');

  const htmlBody = `
    <div style="font-family: Georgia, serif; max-width: 600px; color: #131312;">
      <h2 style="font-weight: normal; font-size: 1.4em; margin-bottom: 0.3em;">New Inquiry — The Visible Sign</h2>
      <p style="color: #6a6964; margin-top: 0;">${kindLabel}</p>
      <hr style="border: none; border-top: 1px solid #d6d5cf;">
      <table style="border-collapse: collapse; width: 100%; font-size: 1em;">
        <tr><td style="padding: 8px 12px 8px 0; color: #6a6964; vertical-align: top; width: 80px;">Name</td><td style="padding: 8px 0;">${escapeHtml(name)}</td></tr>
        <tr><td style="padding: 8px 12px 8px 0; color: #6a6964; vertical-align: top;">Email</td><td style="padding: 8px 0;"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
        ${link ? `<tr><td style="padding: 8px 12px 8px 0; color: #6a6964; vertical-align: top;">Work</td><td style="padding: 8px 0;"><a href="${escapeHtml(link)}">${escapeHtml(link)}</a></td></tr>` : ''}
        ${note ? `<tr><td style="padding: 8px 12px 8px 0; color: #6a6964; vertical-align: top;">Note</td><td style="padding: 8px 0;">${escapeHtml(note)}</td></tr>` : ''}
      </table>
      <hr style="border: none; border-top: 1px solid #d6d5cf;">
      <p style="color: #6a6964; font-size: 0.85em;">${timestamp}</p>
    </div>
  `;

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"The Visible Sign" <${process.env.SMTP_USER}>`,
      to: 'luke@cluny.org',
      replyTo: email,
      subject: `${kindLabel} — ${name}`,
      text: emailBody,
      html: htmlBody,
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Email send failed:', err.message);
    return res.status(500).json({ error: 'Failed to send. Please try again.' });
  }
};

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
